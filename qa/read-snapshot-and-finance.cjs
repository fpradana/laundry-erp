'use strict';
// Synthetic deterministic interleaving: a second SQLite connection commits immediately
// after the first order read, before the remaining detail queries.
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {randomUUID,open,bootstrap,tx}=require('../server/db.cjs');
const {app}=require('../server/server.cjs');
(async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'laundry-snapshot-'));
  const file=path.join(dir,'synthetic.sqlite'),db=open(file),peer=open(file);
  const password='SyntheticSnapshot123',a=bootstrap(db,{name:'Snapshot QA',username:'snapshot-owner',password});
  let interleave=null;
  const wrapped={
    exec:sql=>db.exec(sql),
    prepare(sql){
      const stmt=db.prepare(sql);
      if(sql!=='SELECT * FROM orders WHERE tenant=? AND id=?')return stmt;
      return {get(...args){
        const row=stmt.get(...args);
        if(interleave&&row){
          const callback=interleave;interleave=null;callback(row);
        }
        return row;
      }};
    }
  };
  const server=app(wrapped);await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port+'/api/';
  let session;
  async function req(p,b,expected=200){
    const r=await fetch(base+p,{method:b===undefined?'GET':'POST',headers:{
      ...(session?{Cookie:session.cookie,'X-CSRF-Token':session.csrf}:{}),
      ...(b===undefined?{}:{'Content-Type':'application/json','Idempotency-Key':randomUUID()})
    },body:b===undefined?undefined:JSON.stringify(b)});
    const data=await r.json();assert.equal(r.status,expected,p+' '+JSON.stringify(data));
    return {data,cookie:r.headers.get('set-cookie')?.split(';')[0]};
  }
  const call=async(...args)=>(await req(...args)).data;
  try{
    const login=await req('login',{username:'snapshot-owner',password});session={cookie:login.cookie,csrf:login.data.csrf};
    const c=await call('customers',{outlet:a.branch,name:'Synthetic customer'});
    const s=await call('services',{name:'Synthetic service',price:10000,unit:'kg'});
    const o=await call('orders',{outlet:a.branch,customer:c.id,due:new Date(Date.now()+86400000).toISOString(),items:[{service:s.id,qty:2}]});
    interleave=row=>tx(peer,()=>{
      peer.prepare('INSERT INTO payments VALUES(?,?,?,?,?,?)').run(a.tenant,randomUUID(),row.id,5000,'Tunai',new Date().toISOString());
      peer.prepare('UPDATE orders SET version=version+1 WHERE tenant=? AND id=?').run(a.tenant,row.id);
    });
    const read=await call('orders/'+o.id);
    assert.equal(interleave,null,'interleaving did not occur');
    assert.equal(read.version,o.version);
    assert.equal(read.paid,0,'mixed order version and payment snapshot');
    const fresh=await call('orders/'+o.id);
    assert.equal(fresh.version,o.version+1);assert.equal(fresh.paid,5000);
    console.log('PASS one GET observes a coherent SQLite snapshot; next GET observes committed payment');
    // Transaction releases even on a denied/missing read; subsequent normal write must succeed.
    await call('orders/nonexistent',undefined,404);
    const after=await call('orders/'+o.id+'/pay',{version:fresh.version,amount:3000,method:'Tunai'});
    assert.equal(after.paid,8000);assert.equal(after.version,fresh.version+1);
    console.log('PASS failed GET releases read transaction; valid next write succeeds');
    // Existing valid individual IDR amounts must not silently produce unsafe report numbers.
    const amount=Number.MAX_SAFE_INTEGER-100000;
    await call('finance/journal',{outlet:a.branch,description:'Synthetic high-value fixture 1',debit:'cash',credit:'capital',amount});
    const exact=await call('finance/reports');assert.equal(exact.equity,amount);
    await call('finance/journal',{outlet:a.branch,description:'Synthetic high-value fixture 2',debit:'cash',credit:'capital',amount});
    const rejected=await call('finance/reports',undefined,409);
    assert.match(rejected.error,/batas nominal aman/i);
    const source=await call('finance/journals');assert.ok(source.entries.some(x=>x.amount===amount));
    assert.equal(db.prepare('SELECT count(*) n FROM manual_journals WHERE tenant=?').get(a.tenant).n,2);
    assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
    console.log('PASS exact safe amount; oversized report fails closed without changing source journals');
    console.log('READ SNAPSHOT & FINANCIAL AGGREGATE 3/3 PASS');
  }finally{await new Promise(r=>server.close(r));peer.close();db.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
