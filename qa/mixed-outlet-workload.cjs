'use strict';
// 4 outlet lanes across 2 processes/tenants, using genuine HTTP business workflows.
// Synthetic bounded rehearsal, not a production capacity certification.
const assert=require('node:assert/strict'),{fork}=require('node:child_process');
const {mkdtempSync,rmSync}=require('node:fs'),{tmpdir}=require('node:os'),{join}=require('node:path');
const {randomUUID}=require('node:crypto'),{open,bootstrap}=require('../server/db.cjs'),{app}=require('../server/server.cjs');
const {sourceAudit}=require('../server/source-audit.cjs'),{verifiedRestore}=require('../server/recovery.cjs');
if(process.argv[2]==='worker'){
  const db=open(process.argv[3]),server=app(db);
  server.listen(0,'127.0.0.1',()=>process.send(server.address().port));
  process.on('message',m=>{if(m==='stop')server.close(()=>{db.close();process.exit(0)})});
}else (async()=>{
  const dir=mkdtempSync(join(tmpdir(),'laundry-workload-')),file=join(dir,'source.sqlite'),db=open(file),workers=[];
  const password='SyntheticWorkload123',tenants=[0,1].map(i=>bootstrap(db,{name:'Synthetic tenant '+i,username:'load-owner-'+i,password}));
  const launch=()=>new Promise((resolve,reject)=>{
    const w=fork(__filename,['worker',file],{stdio:['ignore','ignore','inherit','ipc']});workers.push(w);
    w.once('message',p=>resolve('http://127.0.0.1:'+p+'/api/'));w.once('error',reject);w.once('exit',code=>reject(Error('worker exited '+code)));
  });
  try{
    const bases=[await launch(),await launch()],timings={read:[],write:[]};
    async function request(i,actor,p,b,expected=200,key=randomUUID(),measure=false){
      const start=performance.now();
      const response=await fetch(bases[i]+p,{method:b===undefined?'GET':'POST',headers:{
        ...(actor?{Cookie:actor.cookie,'X-CSRF-Token':actor.csrf}:{}),
        ...(b===undefined?{}:{'Content-Type':'application/json','Idempotency-Key':key})
      },body:b===undefined?undefined:JSON.stringify(b),signal:AbortSignal.timeout(20000)});
      const data=await response.json();assert.equal(response.status,expected,p+' '+JSON.stringify(data).slice(0,250));
      if(measure)timings[b===undefined?'read':'write'].push(performance.now()-start);
      return {data,cookie:response.headers.get('set-cookie')?.split(';')[0]};
    }
    const call=async(...args)=>(await request(...args)).data;
    const login=async name=>{const r=await request(0,null,'login',{username:name,password});return {cookie:r.cookie,csrf:r.data.csrf}};
    const owners=await Promise.all(tenants.map((_,i)=>login('load-owner-'+i))),lanes=[];
    for(let t=0;t<2;t++){
      const owner=owners[t],service=(await call(0,owner,'services',{name:'Synthetic wash',price:10000,unit:'kg'})).id;
      const outlets=[tenants[t].branch,(await call(0,owner,'admin/outlets',{name:'Synthetic outlet 2'})).id];
      for(let b=0;b<2;b++){
        const outlet=outlets[b],customer=(await call(0,owner,'customers',{outlet,name:'Synthetic customer '+b})).id;
        const user=async(role,abbr)=>{const username='load-'+t+'-'+b+'-'+abbr;await call(0,owner,'admin/users',{username,name:'Synthetic '+role,role,outlets:[outlet],password});return login(username)};
        lanes.push({t,b,owner,outlet,customer,service,cashier:await user('Kasir','cash'),operator:await user('Operator','ops')});
      }
    }
    const started=performance.now(),ids=[];
    await Promise.all(lanes.map(async lane=>{
      const {t,b,outlet,customer,service,cashier,operator,owner}=lane,other=owners[1-t];
      for(let n=0;n<30;n++){
        const i=(n+b)%2,write=(actor,p,body,key)=>call(i,actor,p,body,200,key??randomUUID(),true);
        let o=await write(cashier,'orders',{outlet,customer,due:new Date(Date.now()+86400000).toISOString(),items:[{service,qty:2}]});
        ids.push(o.id);assert.equal(o.total,20000);assert.ok(o.receipt);
        const p='orders/'+o.id,first={version:o.version,amount:10000,method:'Tunai'},key='workload-pay-'+o.id;
        const [paid,replay]=await Promise.all([write(cashier,p+'/pay',first,key),call(1-i,cashier,p+'/pay',first,200,key,true)]);
        assert.deepEqual(paid,replay);o=paid;
        const read=await call(1-i,operator,p,undefined,200,randomUUID(),true);
        assert.equal(read.version,o.version);assert.ok(!Object.hasOwn(read,'paid'));
        if(n%10===0)await call(i,other,p,undefined,404,randomUUID(),true);
        if(n<24){
          for(const stage of ['Cuci','Kering','Setrika','QC']){
            o=await write(operator,p+'/advance',{version:o.version});assert.equal(o.stage,stage);
          }
          o=await write(operator,p+'/qc',{version:o.version,checks:[true,true,true,true]});
          o=await write(cashier,p+'/pay',{version:o.version,amount:10000,method:'Transfer'});
          o=await write(operator,p+'/advance',{version:o.version});assert.equal(o.stage,'Selesai');
        }
        const page=await call(1-i,owner,'orders/page?limit=30',undefined,200,randomUUID(),true);
        assert.ok(page.rows.every(row=>row.tenant===tenants[t].tenant));
      }
    }));
    const duration=performance.now()-started;
    assert.equal(new Set(ids).size,120);
    const counts=db.prepare("SELECT tenant,outlet,COUNT(*) orders,SUM(CASE WHEN stage='Selesai' THEN 1 ELSE 0 END) completed FROM orders GROUP BY tenant,outlet").all();
    assert.equal(counts.length,4);for(const c of counts){assert.equal(c.orders,30);assert.equal(c.completed,24)}
    const payments=db.prepare('SELECT count(*) n,sum(amount) amount FROM payments').get();assert.equal(payments.n,216);assert.equal(payments.amount,2160000);
    const receipts=db.prepare('SELECT count(*) n FROM receipt_numbers').get();assert.equal(receipts.n,120);
    for(let t=0;t<2;t++){const report=await call(t,owners[t],'finance/reports');assert.equal(report.income,960000);assert.equal(report.difference,0);assert.equal(report.exceptions.length,0)}
    assert.equal(sourceAudit(file).ok,true);assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
    console.log('PASS 120 HTTP orders, 96 completed, 24 active, 216 exact payments, four outlets, two tenant reports and source audit');
    const restored=verifiedRestore(file,join(dir,'verified.sqlite'));assert.equal(restored.ok,true);assert.equal(restored.structural.orders,120);
    console.log('PASS mixed-workload verified restore copy');
    const stats=xs=>{const sorted=xs.slice().sort((a,b)=>a-b),at=p=>+sorted[Math.ceil(sorted.length*p)-1].toFixed(2);return {requests:xs.length,p50Ms:at(.5),p95Ms:at(.95),maxMs:at(1)}};
    console.log('RC103_WORKLOAD '+JSON.stringify({orders:120,completed:96,active:24,tenants:2,outlets:4,processes:2,lanes:4,payments:216,amount:2160000,durationMs:Math.round(duration),reads:stats(timings.read),writes:stats(timings.write),node:process.version,platform:process.platform}));
    console.log('MIXED OUTLET WORKLOAD 2/2 PASS');
  }finally{
    for(const w of workers)if(w.connected)await new Promise(resolve=>{w.once('exit',resolve);w.send('stop')});
    db.close();rmSync(dir,{recursive:true,force:true});
  }
})().catch(e=>{console.error(e);process.exitCode=1});
