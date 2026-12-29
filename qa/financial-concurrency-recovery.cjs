'use strict';
// Synthetic cross-process write race and verified recovery; not a production performance certification.
const assert=require('node:assert/strict');
const {fork}=require('node:child_process');
const {mkdtempSync,rmSync}=require('node:fs');
const {tmpdir}=require('node:os');
const {join}=require('node:path');
const {randomUUID}=require('node:crypto');
const {DatabaseSync}=require('node:sqlite');
const {open,bootstrap}=require('../server/db.cjs');
const {app}=require('../server/server.cjs');
const {verifiedRestore}=require('../server/recovery.cjs');
const {sourceAudit}=require('../server/source-audit.cjs');
if(process.argv[2]==='worker'){
  const db=open(process.argv[3]),server=app(db);
  server.listen(0,'127.0.0.1',()=>process.send(server.address().port));
  process.on('message',m=>{if(m==='stop')server.close(()=>{db.close();process.exit(0)})});
}else (async()=>{
  const dir=mkdtempSync(join(tmpdir(),'laundry-finance-race-')),file=join(dir,'source.sqlite'),db=open(file);
  const password='SyntheticRace-QA123',a=bootstrap(db,{name:'Race A',username:'race-owner-a',password}),
    b=bootstrap(db,{name:'Race B',username:'race-owner-b',password});
  const workers=[];
  const launch=()=>new Promise((resolve,reject)=>{
    const w=fork(__filename,['worker',file],{stdio:['ignore','ignore','inherit','ipc']});
    workers.push(w);w.once('message',port=>resolve('http://127.0.0.1:'+port+'/api/'));w.once('error',reject);w.once('exit',code=>reject(Error('worker exited '+code)));
  });
  try{
    const bases=[await launch(),await launch()];
    async function req(i,session,path,body,key=randomUUID()){
      const res=await fetch(bases[i]+path,{method:body===undefined?'GET':'POST',headers:{
        ...(session?{Cookie:session.cookie,'X-CSRF-Token':session.csrf}:{}),
        ...(body===undefined?{}:{'Content-Type':'application/json','Idempotency-Key':key})
      },body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(12000)});
      return {status:res.status,data:await res.json(),cookie:res.headers.get('set-cookie')?.split(';')[0]};
    }
    const ok=async(...args)=>{const r=await req(...args);assert.equal(r.status,200,JSON.stringify(r.data));return r.data};
    const login=async username=>{const r=await req(0,null,'login',{username,password});assert.equal(r.status,200);return {cookie:r.cookie,csrf:r.data.csrf}};
    const A=await login('race-owner-a'),B=await login('race-owner-b');
    const ca=(await ok(0,A,'customers',{outlet:a.branch,name:'Synthetic A'})).id,sa=(await ok(0,A,'services',{name:'Wash A',unit:'kg',price:10000})).id;
    const cb=(await ok(0,B,'customers',{outlet:b.branch,name:'Synthetic B'})).id,sb=(await ok(0,B,'services',{name:'Wash B',unit:'kg',price:15000})).id;
    const make=(i,s,t,c,service,n)=>ok(i,s,'orders',{outlet:t.branch,customer:c,due:new Date(Date.now()+86400000).toISOString(),items:[{service,qty:2}]},'race-order-'+n);
    const orders=[];
    for(let x=0;x<24;x+=4)orders.push(...await Promise.all(Array.from({length:4},(_,j)=>make(j%2,A,a,ca,sa,x+j))));
    const bOrder=await make(1,B,b,cb,sb,99);
    assert.equal(new Set(orders.map(x=>x.id)).size,24);
    assert.equal(new Set(orders.map(x=>x.receipt)).size,24);
    console.log('PASS 24 concurrent intake orders and unique receipts across two server processes');
    for(let x=0;x<orders.length;x+=4)await Promise.all(orders.slice(x,x+4).map(async order=>{
      const path='orders/'+order.id+'/pay',payload={version:order.version,amount:10000,method:'Tunai'},key='race-pay-'+order.id;
      const results=await Promise.all([req(0,A,path,payload,key),req(1,A,path,payload,key),req(1,A,'orders/page?limit=30')]);
      assert.deepEqual(results.map(r=>r.status),[200,200,200]);assert.deepEqual(results[0].data,results[1].data);
      const next={version:results[0].data.version,amount:10000,method:'Transfer'};
      const race=await Promise.all([req(0,A,path,next),req(1,A,path,next)]);
      assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);
      assert.equal((await ok(0,A,'orders/'+order.id)).paid,20000);
      assert.equal((await req(1,B,path,next)).status,404);
    }));
    console.log('PASS 24 same-key cross-process replays, 24 distinct-key stale races, 24 cross-tenant denials, 24 concurrent reads');
    const totals=db.prepare('SELECT tenant,count(*) count,sum(amount) amount FROM payments GROUP BY tenant').all();
    assert.deepEqual(totals.map(({tenant,count,amount})=>({tenant,count,amount})),[{tenant:a.tenant,count:48,amount:480000}]);
    assert.equal((await ok(0,B,'orders/'+bOrder.id)).paid,0);
    assert.equal(sourceAudit(file).ok,true);
    console.log('PASS exact 48 payment rows / IDR 480000, unaffected second tenant, source audit');
    const restored=join(dir,'verified-copy.sqlite');
    const result=verifiedRestore(file,restored);
    assert.equal(result.ok,true);assert.equal(result.structural.orders,25);assert.equal(result.requiresManualPromotion,true);
    const copy=new DatabaseSync(restored,{readOnly:true});
    try{
      assert.equal(copy.prepare('SELECT count(*) n FROM sessions').get().n,0);
      assert.equal(copy.prepare('SELECT sum(amount) n FROM payments').get().n,480000);
      assert.equal(copy.prepare('SELECT count(*) n FROM orders').get().n,25);
      assert.equal(copy.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
      assert.equal(copy.prepare('PRAGMA foreign_key_check').all().length,0);
      assert.ok(db.prepare('SELECT count(*) n FROM sessions').get().n>=2);
    }finally{copy.close()}
    console.log('PASS verified recovery copy, exact sums, session revocation and unchanged source');
    console.log('FINANCIAL CONCURRENCY & RECOVERY 4/4 PASS');
  }finally{
    for(const w of workers)if(w.connected)await new Promise(resolve=>{w.once('exit',resolve);w.send('stop')});
    db.close();rmSync(dir,{recursive:true,force:true});
  }
})().catch(e=>{console.error(e);process.exitCode=1});
