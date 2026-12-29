'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{open,bootstrap,tx,randomUUID}=require('../server/db.cjs'),{app}=require('../server/server.cjs');
(async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'laundry-report-')),db=open(path.join(dir,'report.sqlite')),a=bootstrap(db,{name:'A',username:'owner-a',password:'SyntheticPassword123'}),b=bootstrap(db,{name:'B',username:'owner-b',password:'SyntheticPassword123'}),server=app(db);await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/api/';async function req(p,body,s,status=200){const start=performance.now(),r=await fetch(base+p,{method:body===undefined?'GET':'POST',headers:{...(s?{Cookie:s.cookie,'X-CSRF-Token':s.csrf}:{}),...(body===undefined?{}:{'Content-Type':'application/json','Idempotency-Key':randomUUID()})},body:body===undefined?undefined:JSON.stringify(body)}),raw=await r.text(),data=JSON.parse(raw);assert.equal(r.status,status,p+': '+raw.slice(0,300));return p==='login'?{cookie:r.headers.get('set-cookie').split(';')[0],csrf:data.csrf}:{data,ms:performance.now()-start,bytes:Buffer.byteLength(raw)}}
try{const login=username=>req('login',{username,password:'SyntheticPassword123'}),A=await login('owner-a'),B=await login('owner-b'),call=(p,x)=>req(p,x,A);const other=(await call('admin/outlets',{name:'Other'})).data.id;await call('admin/users',{username:'manager-a',name:'Manager',password:'SyntheticPassword123',role:'Manager',outlets:[a.branch]});await call('admin/permissions',{role:'Manager',feature:'accounting',access:'viewer'});const M=await login('manager-a');const at='2020-01-01T00:00:00Z',due='2020-01-02T00:00:00Z';tx(db,()=>{const cust=db.prepare('INSERT INTO customers VALUES(?,?,?,?,?)'),order=db.prepare('INSERT INTO orders VALUES(?,?,?,?,?,?,?,?,?)'),pay=db.prepare('INSERT INTO payments VALUES(?,?,?,?,?,?)'),refund=db.prepare('INSERT INTO refunds VALUES(?,?,?,?,?,?,?)');for(const [tenant,outlet,c,count] of [[a.tenant,a.branch,'a',2000],[a.tenant,other,'b',2000],[b.tenant,b.branch,'a',100]]){cust.run(tenant,c,outlet,'Synthetic','');for(let i=0;i<count;i++){const id=c+'-'+String(i).padStart(5,'0');order.run(tenant,id,outlet,c,i%4===3?'Diterima':'Selesai',10000,at,due,1);pay.run(tenant,id+'-p1',id,4000,'Tunai',at);pay.run(tenant,id+'-p2',id,i%4===0?6000:3000,'Tunai',at);if(i%4===2){refund.run(tenant,id+'-r1',id,500,'Tunai','synthetic',at);refund.run(tenant,id+'-r2',id,500,'Tunai','synthetic',at)}}}});
const legacy=async s=>(await req('finance/receivables',undefined,s)).data;
const page=(s,query='',status=200)=>req('finance/receivables-page'+(query?'?'+query:''),undefined,s,status);
const expected=await legacy(A),managerExpected=await legacy(M),otherExpected=await legacy(B);
for(const [session,all] of [[A,expected],[M,managerExpected],[B,otherExpected]]){
  let cursor=null,seen=[],pages=0;
  do{
    const q=new URLSearchParams({limit:'100'});if(cursor)q.set('cursor',cursor);
    const data=(await page(session,q.toString())).data;
    assert.ok(data.rows.length<=100);seen.push(...data.rows);cursor=data.nextCursor;
    assert.ok(++pages<=21,'cursor loop');
  }while(cursor);
  assert.deepEqual(seen,all);
  assert.equal(new Set(seen.map(x=>x.id)).size,seen.length);
}
console.log('PASS complete keyset traversal matches legacy, exact balances, date ties and scoped rows');
const first=await page(A),m=await page(M),foreign=await page(B,'cursor='+first.data.nextCursor);
assert.equal(first.data.rows.length,30);assert.ok(first.data.nextCursor);
assert.ok(foreign.data.rows.every(x=>x.tenant===b.tenant&&x.outlet===b.branch));
assert.ok((await page(M,'cursor='+first.data.nextCursor)).data.rows.every(x=>x.outlet===a.branch));
for(const q of ['limit=0','limit=101','limit=1.5','limit=01','limit=1&limit=2','cursor=***','cursor=','cursor=e30','tenant='+b.tenant,'q='+('x'.repeat(101))])await page(A,q,400);
const search=(await page(A,'q=b-00001')).data;
assert.equal(search.rows.length,1);assert.equal(search.rows[0].id,'b-00001');assert.equal(search.nextCursor,null);
assert.deepEqual((await page(M,'q=b-00001')).data,{rows:[],nextCursor:null});
assert.deepEqual((await page(A,'q=NOTFOUND')).data,{rows:[],nextCursor:null});
assert.ok((await page(A,'q=Other')).data.rows.every(x=>x.outlet===other));
await call('admin/permissions',{role:'Manager',feature:'accounting',access:'none'});
await page(M,'cursor='+m.data.nextCursor,403);await page(undefined,'',401);
await call('admin/permissions',{role:'Manager',feature:'accounting',access:'viewer'});
console.log('PASS validation, search, foreign cursor isolation, revoked permissions, unauthenticated request');
const old=[],bounded=[];
for(let j=0;j<5;j++){
  old.push(...await Promise.all(Array.from({length:4},()=>req('finance/receivables',undefined,M))));
  bounded.push(...await Promise.all(Array.from({length:4},()=>page(M))));
}
const measure=xs=>({maxBytes:Math.max(...xs.map(x=>x.bytes)),p95Ms:+xs.map(x=>x.ms).sort((a,b)=>a-b)[Math.ceil(xs.length*.95)-1].toFixed(2)});
assert.ok(bounded.every(x=>x.data.rows.length===30));assert.ok(measure(bounded).maxBytes<measure(old).maxBytes/10);
assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
console.log('PASS bounded response volume and read integrity');
console.log('RC102_REPORT '+JSON.stringify({tenantOrders:4000,otherTenantOrders:100,legacyRows:1000,pageRows:30,requestsPerMode:20,concurrency:4,legacy:measure(old),bounded:measure(bounded),node:process.version,platform:process.platform}));
}finally{await new Promise(r=>server.close(r));db.close();fs.rmSync(dir,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1});
