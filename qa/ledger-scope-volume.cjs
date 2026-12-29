'use strict';
// Synthetic projection stress fixture: direct SQL only for volume setup, no external data.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {open,bootstrap,tx,randomUUID}=require('../server/db.cjs'),{app}=require('../server/server.cjs'),{finance}=require('../server/finance.cjs');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'laundry-ledger-')),db=open(path.join(dir,'ledger.sqlite'));
 const password='SyntheticLedgerQA123',a=bootstrap(db,{name:'Ledger A',username:'ledger-owner-a',password}),b=bootstrap(db,{name:'Ledger B',username:'ledger-owner-b',password});
 const server=app(db);await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/api/';
 async function req(p,body,s,status=200){const r=await fetch(base+p,{method:body===undefined?'GET':'POST',headers:{...(s?{Cookie:s.cookie,'X-CSRF-Token':s.csrf}:{}),...(body===undefined?{}:{'Content-Type':'application/json','Idempotency-Key':randomUUID()})},body:body===undefined?undefined:JSON.stringify(body)});const data=await r.json();assert.equal(r.status,status,p+' '+JSON.stringify(data).slice(0,160));return {data,cookie:r.headers.get('set-cookie')?.split(';')[0]}}
 const call=async(...args)=>(await req(...args)).data,login=async username=>{const r=await req('login',{username,password});return {cookie:r.cookie,csrf:r.data.csrf}};
 try{
  const A=await login('ledger-owner-a'),B=await login('ledger-owner-b'),other=(await call('admin/outlets',{name:'Large other outlet'},A)).id;
  await call('admin/users',{username:'ledger-manager',name:'Scope',role:'Manager',outlets:[a.branch],password},A);
  await call('admin/permissions',{role:'Manager',feature:'accounting',access:'viewer'},A);
  const M=await login('ledger-manager'),uid=db.prepare("SELECT id FROM users WHERE username='ledger-manager'").get().id;
  const t0='2026-01-01T00:00:00.000Z',t1='2026-01-02T00:00:00.000Z',t2='2026-01-03T00:00:00.000Z';
  tx(db,()=>{
   const customer=db.prepare('INSERT INTO customers VALUES(?,?,?,?,?)'),order=db.prepare('INSERT INTO orders VALUES(?,?,?,?,?,?,?,?,?)'),pay=db.prepare('INSERT INTO payments VALUES(?,?,?,?,?,?)'),refund=db.prepare('INSERT INTO refunds VALUES(?,?,?,?,?,?,?)'),event=db.prepare('INSERT INTO outbox VALUES(?,?,?,?,?)');
   for(const [tenant,outlet,prefix,n] of [[a.tenant,a.branch,'small',12],[a.tenant,other,'large',1200],[b.tenant,b.branch,'foreign',20]]){
    customer.run(tenant,prefix,outlet,'Synthetic','');
    for(let i=0;i<n;i++){const id=prefix+'-'+i;order.run(tenant,id,outlet,prefix,'Selesai',10000,t0,t2,1);
      pay.run(tenant,id+'p1',id,6000,'Tunai',t0);refund.run(tenant,id+'r1',id,1000,'Tunai','Synthetic',t1);
      event.run(randomUUID(),tenant,'order.stage_changed',JSON.stringify({id,stage:'Selesai'}),t1);
      pay.run(tenant,id+'p2',id,4000,'Tunai',t2);refund.run(tenant,id+'r2',id,500,'Tunai','Synthetic',t2);
    }
   }
   order.run(a.tenant,'missing-event',other,'large','Selesai',10000,t0,t2,1);
  });
  const report=(s,q='',status=200)=>call('finance/reports'+(q?'?'+q:''),undefined,s,status);
  const verify=(r,n,exceptions)=>{assert.equal(r.income,n*10000);assert.equal(r.asset,n*10000);assert.equal(r.difference,0);assert.equal(r.exceptions.length,exceptions);assert.equal(r.lines.find(x=>x.code==='ar').balance,n*1500);assert.equal(r.lines.find(x=>x.code==='cash').balance,n*8500);assert.equal(r.lines.find(x=>x.code==='advance').balance,0)};
  verify(await report(A),1212,1);verify(await report(A,'outlet='+a.branch),12,0);verify(await report(M),12,0);verify(await report(B),20,0);
  await report(M,'outlet='+other,403);await report(A,'outlet='+b.branch,404);
  const journals=await call('finance/journals',undefined,M);assert.equal(journals.entries.length,72);assert.ok(journals.entries.every(x=>x.outlet===a.branch));assert.equal(journals.entries.find(x=>x.id==='allocate:small-0').amount,5000);assert.equal(journals.entries.find(x=>x.id==='refunds:small-0r1').debit,'advance');assert.equal(journals.entries.find(x=>x.id==='refunds:small-0r2').debit,'ar');
  console.log('PASS exact pre/equal/post completion allocations, scope isolation and exception parity on 1233 synthetic orders');
  let queries=0,materialized=0,orderRows=0;const F=finance({all:(sql,...args)=>{queries++;const rows=db.prepare(sql).all(...args);materialized+=rows.length;if(sql.startsWith('SELECT x.* FROM orders x')||sql==='SELECT * FROM orders WHERE tenant=?')orderRows+=rows.length;return rows},get:(sql,...args)=>{queries++;return db.prepare(sql).get(...args)},must:(c,m)=>assert.ok(c,m)});
  function measure(selection){queries=materialized=orderRows=0;const begin=performance.now();const l=F.ledger(a.tenant,selection);return {l,queries,materialized,orderRows,ms:Math.round((performance.now()-begin)*100)/100}}
  const full=measure({}),small=measure({outlet:a.branch,userId:uid});
  assert.deepEqual(small.l.entries,full.l.entries.filter(x=>x.outlet===a.branch));assert.deepEqual(small.l.exceptions,[]);
  assert.equal(full.queries,small.queries);assert.ok(full.queries<=12);assert.equal(small.orderRows,12);assert.equal(full.orderRows,1213);assert.ok(small.materialized<full.materialized/3);
  console.log('PASS fixed projection query count and source rows materialized only for authorized outlet');
  console.log('RC106_LEDGER '+JSON.stringify({full:{queries:full.queries,rows:full.materialized,orders:full.orderRows,ms:full.ms},scoped:{queries:small.queries,rows:small.materialized,orders:small.orderRows,ms:small.ms}}));
  // Corrupt/unrepresentable other-outlet fixture verifies SQL filtering precedes JS integer decoding.
  db.prepare("INSERT INTO manual_journals VALUES(?,?,?,?,?,?,?,?)").run(a.tenant,'unsafe-other',other,'Synthetic outside safe range',t0,'cash','capital',9007199254740992n);
  verify(await report(M),12,0);verify(await report(A,'outlet='+a.branch),12,0);
  assert.throws(()=>F.ledger(a.tenant),/too large|safe integer|out of range/i);
  await call('admin/permissions',{role:'Manager',feature:'accounting',access:'none'},A);await report(M,'',403);
  console.log('PASS other outlet unrepresentable amount cannot break the permitted report; permission revocation');
  console.log('LEDGER SCOPE VOLUME 3/3 PASS');
 }finally{await new Promise(r=>server.close(r));db.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
