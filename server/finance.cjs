'use strict';
const accounts={cash:['Kas','asset'],bank:['Bank','asset'],qris:['QRIS clearing','asset'],ar:['Piutang','asset'],inventory:['Persediaan','asset'],transit:['Transit','asset'],advance:['Uang muka','liability'],wallet:['Deposit','liability'],ap:['Utang supplier','liability'],tax:['Utang pajak','liability'],capital:['Modal / penyesuaian','equity'],sales:['Pendapatan jasa','income'],materials:['Bahan produksi','expense'],stockloss:['Selisih stok','expense'],payroll:['Beban gaji','expense'],operating:['Operasional','expense']};
function finance({get,all,run,perm,branch,audit,must,str,int,uuid,now}){
const specs={employees:'employees',shifts:'attendance',productivity:'attendance',payroll:'payroll',costing:'costing',journals:'accounting',reports:'accounting',payables:'payables',receivables:'accounting',treasury:'treasury'},actions={employee:'employees',shift:'attendance','shift-status':'attendance','payroll-create':'payroll','payroll-status':'payroll',cost:'costing','supplier-pay':'payables',journal:'accounting','cash-open':'treasury','cash-close':'treasury'},deps={attendance:['employees'],payroll:['attendance'],costing:['consumption'],payables:['accounting','procurement'],treasury:['accounting']};
const select=(t,table)=>all(`SELECT * FROM ${table} WHERE tenant=?`,t),enabled=(u,f)=>must(get('SELECT enabled FROM features WHERE tenant=? AND feature=?',u.tenant,f)?.enabled,'Fitur '+f+' nonaktif',403),scope=(u,rows)=>rows.filter(x=>u.role==='Owner'||get('SELECT 1 FROM user_outlets WHERE tenant=? AND user_id=? AND outlet=?',u.tenant,u.id,x.outlet));
function row(u,table,id){const x=get(`SELECT * FROM ${table} WHERE tenant=? AND id=?`,u.tenant,id);must(x,'Dokumen tidak ditemukan',404);branch(u,x.outlet);return x}
const date=x=>{must(typeof x==='string'&&Number.isFinite(Date.parse(x)),'Tanggal tidak valid');return new Date(x).toISOString()};const method=x=>{must(['Tunai','Transfer','QRIS (manual)'].includes(x),'Metode tidak valid');return x},money=x=>x==='Tunai'?'cash':x==='Transfer'?'bank':x==='QRIS (manual)'?'qris':null;
function payable(t,p){const total=get("SELECT COALESCE(SUM(value),0) n FROM stock_moves WHERE tenant=? AND kind='receipt' AND ref=?",t,p.id).n,paid=get('SELECT COALESCE(SUM(amount),0) n FROM supplier_payments WHERE tenant=? AND po=?',t,p.id).n;return {...p,total,paid,balance:total-paid}}
// Scope source reads before materializing monetary data. Unscoped internal callers retain tenant-wide projection.
function ledger(t,selection={}){
 const source=(table,relation='')=>{
  if(!selection.outlet&&!selection.userId)return select(t,table);
  const join=relation==='order'?' JOIN orders o ON o.tenant=x.tenant AND o.id=x.order_id':relation==='customer'?' JOIN customers o ON o.tenant=x.tenant AND o.id=x.customer':'';
  const alias=relation?'o':'x';let where=' WHERE x.tenant=?',args=[t];
  if(selection.outlet){where+=' AND '+alias+'.outlet=?';args.push(selection.outlet)}
  if(selection.userId){where+=' AND EXISTS(SELECT 1 FROM user_outlets a WHERE a.tenant='+alias+'.tenant AND a.outlet='+alias+'.outlet AND a.user_id=?)';args.push(selection.userId)}
  return all('SELECT x.* FROM '+table+' x'+join+where,...args);
 };
 let entries=[],exceptions=[];
 const add=(id,outlet,at,description,debit,credit,amount)=>{if(!Object.hasOwn(accounts,debit)||!Object.hasOwn(accounts,credit)||debit===credit||!Number.isSafeInteger(amount)||amount<0||typeof at!=='string'||!Number.isFinite(Date.parse(at))){exceptions.push({outlet,id,reason:'Jurnal sumber tidak valid; periksa akun, nominal atau tanggal'});return}if(amount>0)entries.push({id,outlet,at,description,debit,credit,amount})};
 const os=source('orders'),om=new Map(os.map(x=>[x.id,x])),meta=new Map(source('order_commercial','order').map(x=>[x.order_id,x])),cm=new Map(source('customers').map(x=>[x.id,x])),completed=new Map();
 // Match first completion in the existing tenant/topic/time index order.
 // Only scoped order IDs enter the map; unrelated event payloads are never returned to clients.
 for(const e of all("SELECT payload,at FROM outbox WHERE tenant=? AND topic='order.stage_changed' ORDER BY at,rowid",t)){const p=JSON.parse(e.payload);if(p.stage==='Selesai'&&om.has(p.id)&&!completed.has(p.id))completed.set(p.id,e.at)}
 const payments=source('payments','order'),refunds=source('refunds','order'),allocated=new Map();
 for(const [rows,sign] of [[payments,1n],[refunds,-1n]])for(const p of rows){
  const at=completed.get(p.order_id);if(at&&p.at<=at)allocated.set(p.order_id,(allocated.get(p.order_id)||0n)+sign*BigInt(p.amount));
 }
 for(const o of os)if(o.stage==='Selesai'){
  const at=completed.get(o.id);if(!at){exceptions.push({outlet:o.outlet,id:o.id,reason:'Tanggal penyelesaian tidak tersedia'});continue}
  const tax=meta.get(o.id)?.tax||0;add('sale:'+o.id,o.outlet,at,'Pendapatan jasa','ar','sales',o.total-tax);add('tax:'+o.id,o.outlet,at,'Pajak','ar','tax',tax);
  const before=allocated.get(o.id)||0n,max=BigInt(Number.MAX_SAFE_INTEGER);must(before>=-max&&before<=max,'Alokasi uang muka melebihi batas nominal aman',409);
  add('allocate:'+o.id,o.outlet,at,'Alokasi uang muka','advance','ar',Number(before));
 }
 for(const [table,rows,refund] of [['payments',payments,false],['refunds',refunds,true]])for(const p of rows){
  const o=om.get(p.order_id),at=completed.get(o.id),other=at&&p.at>at?'ar':'advance',m=p.method==='Deposit'?'wallet':money(p.method);
  add(table+':'+p.id,o.outlet,p.at,refund?'Refund':'Pembayaran',refund?other:m,refund?m:other,p.amount);
 }
 for(const w of source('wallet_entries','customer'))if(['topup','withdraw'].includes(w.kind)){const m=money(w.method);add('wallet:'+w.id,cm.get(w.customer).outlet,w.at,'Mutasi deposit',w.amount>0?m:'wallet',w.amount>0?'wallet':m,Math.abs(w.amount))}
 const posting={'receipt':['inventory','ap'],'consume':['materials','inventory'],'transfer-out':['transit','inventory'],'transfer-in':['inventory','transit'],'adjust-in':['inventory','capital'],'adjust-out':['stockloss','inventory'],'count-in':['inventory','stockloss'],'count-out':['inventory','stockloss']};
 for(const s of source('stock_moves')){const a=posting[s.kind];if(a)add('stock:'+s.id,s.outlet,s.at,s.kind,...a,Math.abs(s.value));else exceptions.push({outlet:s.outlet,id:s.id,reason:'Jenis mutasi belum dipetakan'})}
 for(const p of source('supplier_payments'))add('supplier:'+p.id,p.outlet,p.at,'Pembayaran pemasok','ap',money(p.method),p.amount);
 for(const p of source('payroll_runs'))if(p.status==='paid')add('payroll:'+p.id,p.outlet,p.paid_at,'Payroll (net)','payroll',money(p.method),p.net);
 for(const j of source('manual_journals'))add('manual:'+j.id,j.outlet,j.at,j.description,j.debit,j.credit,j.amount);
 return {entries:entries.sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id)),exceptions}
}
// Aggregate exactly before converting to JSON numbers. Never display rounded IDR totals.
function balances(entries){
  const max=BigInt(Number.MAX_SAFE_INTEGER);
  const safe=n=>{must(n>=-max&&n<=max,'Laporan melebihi batas nominal aman',409);return Number(n)};
  const sums=Object.fromEntries(Object.keys(accounts).map(k=>[k,{debit:0n,credit:0n}]));
  for(const j of entries){
    must(Number.isSafeInteger(j.amount)&&j.amount>=0,'Jurnal sumber tidak valid',409);
    sums[j.debit].debit+=BigInt(j.amount);sums[j.credit].credit+=BigInt(j.amount);
  }
  const totals={asset:0n,liability:0n,equity:0n,income:0n,expense:0n};
  const lines=Object.entries(accounts).map(([code,[name,type]])=>{
    const {debit,credit}=sums[code],balance=['asset','expense'].includes(type)?debit-credit:credit-debit;
    totals[type]+=balance;return {code,name,type,debit:safe(debit),credit:safe(credit),balance:safe(balance)};
  });
  const {asset,liability,equity,income,expense}=totals;
  return {lines,...Object.fromEntries(Object.entries(totals).map(([k,v])=>[k,safe(v)])),profit:safe(income-expense),difference:safe(asset-liability-equity-income+expense)};
}
// Shared calculation: scoped, completed orders with positive outstanding balance.
function receivables(u,page){
  const restriction=u.role==='Owner'?'':' AND EXISTS(SELECT 1 FROM user_outlets a WHERE a.tenant=o.tenant AND a.outlet=o.outlet AND a.user_id=?)';
  const args=u.role==='Owner'?[u.tenant]:[u.tenant,u.id];
  let boundary='',limit='';
  if(page){
    if(page.q){boundary+=' AND (instr(lower(o.id),lower(?))>0 OR EXISTS(SELECT 1 FROM outlets x WHERE x.tenant=o.tenant AND x.id=o.outlet AND instr(lower(x.name),lower(?))>0))';args.push(page.q,page.q)}
    if(page.before){boundary+=' AND (o.created,o.id)<(?,?)';args.push(...page.before)}
    limit=' LIMIT ?';args.push(page.limit+1);
  }
  const rows=all("SELECT * FROM (SELECT o.*,o.total-COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.tenant=o.tenant AND p.order_id=o.id),0)+COALESCE((SELECT SUM(r.amount) FROM refunds r WHERE r.tenant=o.tenant AND r.order_id=o.id),0) balance FROM orders o WHERE o.tenant=? AND o.stage='Selesai'"+restriction+boundary+") WHERE balance>0 ORDER BY created DESC,id DESC"+limit,...args);
  if(!page)return rows;
  const more=rows.length>page.limit,items=rows.slice(0,page.limit),last=items.at(-1);
  return {rows:items,nextCursor:more?Buffer.from(JSON.stringify([last.created,last.id])).toString('base64url'):null};
}
function receivablesPage(u,params){
  perm(u,'accounting');
  const keys=[...params.keys()];
  must(keys.every(k=>['limit','cursor','q'].includes(k))&&new Set(keys).size===keys.length,'Parameter halaman tidak valid');
  const raw=params.get('limit')??'30';
  must(/^[1-9][0-9]{0,2}$/.test(raw)&&Number(raw)<=100,'Limit harus 1–100');
  let before;const cursor=params.get('cursor');
  if(cursor!==null){
    try{
      if(!/^[A-Za-z0-9_-]{1,512}$/.test(cursor))throw Error();
      const decoded=Buffer.from(cursor,'base64url');
      if(decoded.toString('base64url')!==cursor)throw Error();
      before=JSON.parse(decoded.toString('utf8'));
      if(!Array.isArray(before)||before.length!==2||!before.every(x=>typeof x==='string'&&x.length>0&&x.length<=128)||!Number.isFinite(Date.parse(before[0])))throw Error();
    }catch{must(false,'Cursor halaman tidak valid')}
  }
  const q=(params.get('q')??'').trim();must(q.length<=100,'Pencarian maksimal 100 karakter');
  return receivables(u,{limit:Number(raw),before,q});
}
function read(u,p,params){if(p==='/api/finance/receivables-page')return receivablesPage(u,params);const k=p.split('/').at(-1),f=specs[k];if(!f)return;perm(u,f);const t=u.tenant;if(k==='employees')return scope(u,select(t,'employees')).map(({salary,...x})=>({...x,...(u.role==='Owner'||get("SELECT 1 FROM permissions WHERE tenant=? AND role=? AND feature='payroll' AND access<>'none'",t,u.role)&&get("SELECT enabled FROM features WHERE tenant=? AND feature='payroll'",t)?.enabled?{salary}:{})}));if(k==='productivity'){const shifts=scope(u,select(t,'employee_shifts')).filter(x=>x.status==='done');return scope(u,select(t,'employees')).map(e=>{const xs=shifts.filter(x=>x.employee===e.id);return {id:e.id,outlet:e.outlet,name:e.name,completed:xs.length,minutes:xs.reduce((n,x)=>n+Math.floor((Date.parse(x.check_out)-Date.parse(x.check_in))/60000),0),lateMinutes:xs.reduce((n,x)=>n+Math.max(0,Math.floor((Date.parse(x.check_in)-Date.parse(x.start))/60000)),0)}})}if(k==='costing')return scope(u,select(t,'batch_costs')).map(x=>{const load=get('SELECT load FROM batches WHERE tenant=? AND id=?',t,x.batch).load;return {...x,kg:load/1000,perKg:Math.round(x.total*1000/load)}});const tables={shifts:'employee_shifts',payroll:'payroll_runs',costing:'batch_costs',treasury:'cash_shifts'};if(tables[k])return scope(u,select(t,tables[k]));if(k==='payables')return scope(u,select(t,'purchase_orders')).map(p=>payable(t,p)).filter(p=>p.total>0);if(k==='receivables')return receivables(u);
let selected='';if(k==='reports'){must([...params.keys()].every(x=>x==='outlet')&&params.getAll('outlet').length<=1,'Filter laporan tidak valid');selected=params.get('outlet')||'';if(selected)branch(u,selected)}
const {entries,exceptions}=ledger(t,{outlet:selected,userId:u.role==='Owner'?null:u.id});return k==='journals'?{accounts,entries,exceptions}:{...balances(entries),exceptions}}
function authorize(u,p,b){if(!p.startsWith('/api/finance/'))return false;const k=p.split('/').at(-1),f=actions[k];if(!f)return false;perm(u,f,true);for(const d of deps[f]||[])enabled(u,d);const refs={shift:['employees',b.employee],'shift-status':['employee_shifts',b.id],'payroll-create':['employees',b.employee],'payroll-status':['payroll_runs',b.id],cost:['batches',b.batch],'supplier-pay':['purchase_orders',b.po],'cash-close':['cash_shifts',b.id]};if(refs[k])row(u,...refs[k]);else branch(u,b.outlet);if(k==='employee'&&b.salary!==0)perm(u,'payroll',true);return true}
const shifts=(t,e,p)=>all('SELECT * FROM employee_shifts WHERE tenant=? AND employee=? AND substr(start,1,7)=? ORDER BY id',t,e,p),unlocked=(t,e,p)=>must(!get("SELECT 1 FROM payroll_runs WHERE tenant=? AND employee=? AND period=? AND status IN('approved','paid')",t,e,p),'Periode payroll terkunci');
function write(u,p,b){const k=p.split('/').at(-1),t=u.tenant,id=uuid();let target=id,result={id};if(k==='employee')run('INSERT INTO employees VALUES(?,?,?,?,?,?)',t,id,b.outlet,str(b.name),str(b.position),int(b.salary));
else if(k==='shift'){const e=row(u,'employees',b.employee),start=date(b.start),end=date(b.end);must(end>start&&Date.parse(end)-Date.parse(start)<=86400000,'Jadwal tidak valid');must(!get("SELECT 1 FROM employee_shifts WHERE tenant=? AND employee=? AND status<>'cancelled' AND start<? AND end>?",t,e.id,end,start),'Jadwal bentrok');unlocked(t,e.id,start.slice(0,7));run("INSERT INTO employee_shifts VALUES(?,?,?,?,?,?,NULL,NULL,'scheduled')",t,id,e.outlet,e.id,start,end)}
else if(k==='shift-status'){const s=row(u,'employee_shifts',b.id);unlocked(t,s.employee,s.start.slice(0,7));const at=date(b.at||now());if(b.status==='working'){must(s.status==='scheduled'&&Math.abs(Date.parse(at)-Date.parse(s.start))<=86400000,'Check-in tidak valid');must(!get("SELECT 1 FROM employee_shifts WHERE tenant=? AND employee=? AND status='working'",t,s.employee),'Shift lain aktif');run("UPDATE employee_shifts SET status='working',check_in=? WHERE tenant=? AND id=?",at,t,s.id)}else if(b.status==='done'){must(s.status==='working'&&at>s.check_in&&Date.parse(at)-Date.parse(s.check_in)<=86400000,'Checkout tidak valid');run("UPDATE employee_shifts SET status='done',check_out=? WHERE tenant=? AND id=?",at,t,s.id)}else{must(s.status==='scheduled'&&b.status==='cancelled','Transisi tidak valid');if(get('SELECT strict FROM operator_shift_policy WHERE tenant=?',t)?.strict)must(!get("SELECT 1 FROM operator_assignments a JOIN production_plans p ON p.tenant=a.tenant AND p.order_id=a.order_id JOIN orders o ON o.tenant=a.tenant AND o.id=a.order_id WHERE a.tenant=? AND a.employee=? AND o.outlet=? AND p.start>? AND p.start>=? AND p.end<=? AND o.stage NOT IN ('Selesai','Dibatalkan')",t,s.employee,s.outlet,now(),s.start,s.end),'Lepaskan penugasan mendatang sebelum membatalkan shift',409);run("UPDATE employee_shifts SET status='cancelled' WHERE tenant=? AND id=?",t,s.id)}target=s.id}
else if(k==='payroll-create'){const e=row(u,'employees',b.employee);must(typeof b.period==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(b.period),'Periode tidak valid');must(!get("SELECT 1 FROM payroll_runs WHERE tenant=? AND employee=? AND period=? AND status<>'cancelled'",t,e.id,b.period),'Payroll sudah ada',409);const sh=shifts(t,e.id,b.period);must(sh.every(x=>['done','cancelled'].includes(x.status)),'Absensi belum final');const bonus=int(b.bonus),commission=int(b.commission),rate=int(b.overtimeRate),deduction=int(b.deduction),minutes=sh.filter(x=>x.status==='done').reduce((n,x)=>n+Math.max(0,Math.floor((Date.parse(x.check_out)-Math.max(Date.parse(x.end),Date.parse(x.check_in)))/60000)),0),ot=Math.round(minutes*rate/60),net=int(e.salary+bonus+commission+ot-deduction);run("INSERT INTO payroll_runs VALUES(?,?,?,?,?,?,?,?,?,?,?,?,'draft',NULL,NULL)",t,id,e.outlet,e.id,b.period,e.salary,bonus,commission,ot,deduction,net,JSON.stringify(sh))}
else if(k==='payroll-status'){const x=row(u,'payroll_runs',b.id);if(b.status==='approved'){must(x.status==='draft','Payroll bukan draft');must(JSON.stringify(shifts(t,x.employee,x.period))===x.snapshot,'Absensi berubah',409);run("UPDATE payroll_runs SET status='approved' WHERE tenant=? AND id=?",t,x.id)}else if(b.status==='paid'){must(x.status==='approved','Payroll belum disetujui');run("UPDATE payroll_runs SET status='paid',paid_at=?,method=? WHERE tenant=? AND id=?",now(),method(b.method),t,x.id)}else{must(x.status==='draft'&&b.status==='cancelled','Transisi payroll tidak valid');run("UPDATE payroll_runs SET status='cancelled' WHERE tenant=? AND id=?",t,x.id)}target=x.id}
else if(k==='cost'){const x=row(u,'batches',b.batch);must(x.status==='done','Batch belum selesai');must(!get('SELECT 1 FROM batch_costs WHERE tenant=? AND batch=?',t,x.id),'Biaya sudah final',409);const material=-get("SELECT COALESCE(SUM(value),0) n FROM stock_moves WHERE tenant=? AND kind='consume' AND ref=?",t,x.id).n,utility=int(b.utility),labor=int(b.labor),overhead=int(b.overhead),total=int(material+utility+labor+overhead);run('INSERT INTO batch_costs VALUES(?,?,?,?,?,?,?,?,?,?)',t,id,x.outlet,x.id,material,utility,labor,overhead,total,now());result={id,total,material}}
else if(k==='supplier-pay'){const x=row(u,'purchase_orders',b.po),a=int(b.amount,1);require('./inventory-integrity.cjs').guardPurchase(get,must,t,x.id);must(a<=payable(t,x).balance,'Pembayaran melebihi utang');run('INSERT INTO supplier_payments VALUES(?,?,?,?,?,?,?)',t,id,x.outlet,x.id,a,method(b.method),now())}
else if(k==='journal'){const allowed=['cash','bank','qris','capital','operating'];must(allowed.includes(b.debit)&&allowed.includes(b.credit)&&b.debit!==b.credit,'Akun kontrol atau jurnal tidak valid');run('INSERT INTO manual_journals VALUES(?,?,?,?,?,?,?,?)',t,id,b.outlet,str(b.description,300),now(),b.debit,b.credit,int(b.amount,1))}
else if(k==='cash-open'){must(!get("SELECT 1 FROM cash_shifts WHERE tenant=? AND outlet=? AND status='open'",t,b.outlet),'Shift kas aktif');run("INSERT INTO cash_shifts VALUES(?,?,?,?,NULL,?,NULL,NULL,NULL,'open')",t,id,b.outlet,now(),int(b.opening))}
else if(k==='cash-close'){const x=row(u,'cash_shifts',b.id);must(x.status==='open','Shift kas final');const end=now(),actual=int(b.actual),delta=ledger(t).entries.filter(j=>j.outlet===x.outlet&&j.at>=x.opened&&j.at<=end).reduce((n,j)=>n+(j.debit==='cash'?j.amount:0)-(j.credit==='cash'?j.amount:0),0),expected=x.opening+delta,reason=actual===expected?String(b.reason||'').slice(0,300):str(b.reason,300);run("UPDATE cash_shifts SET closed=?,actual=?,expected=?,reason=?,status='closed' WHERE tenant=? AND id=?",end,actual,expected,reason,t,x.id);target=x.id;result={id:x.id,actual,expected,variance:actual-expected}}
else must(false,'Endpoint tidak ditemukan',404);audit(u,'finance.'+k,target);return result}
function guardEnable(u,f){for(const d of deps[f]||[])enabled(u,d)}function guardFeature(u,f){const t=u.tenant;if(f==='attendance')must(!get('SELECT strict FROM operator_shift_policy WHERE tenant=?',t)?.strict,'Nonaktifkan kebijakan shift ketat terlebih dahulu',409);for(const [k,ds] of Object.entries(deps))if(ds.includes(f)&&get('SELECT enabled FROM features WHERE tenant=? AND feature=?',t,k)?.enabled)must(false,'Nonaktifkan '+k+' terlebih dahulu');const qs={attendance:"SELECT 1 FROM employee_shifts WHERE tenant=? AND status IN('scheduled','working')",payroll:"SELECT 1 FROM payroll_runs WHERE tenant=? AND status IN('draft','approved')",treasury:"SELECT 1 FROM cash_shifts WHERE tenant=? AND status='open'"};if(qs[f])must(!get(qs[f],t),'Dokumen masih aktif');if(f==='payables')must(!select(t,'purchase_orders').some(p=>payable(t,p).balance>0),'Utang supplier aktif')}
return {read,authorize,write,guardEnable,guardFeature,ledger,balances}}module.exports={finance};
