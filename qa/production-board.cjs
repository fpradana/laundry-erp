'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {open,bootstrap,randomUUID}=require('../server/db.cjs'),{app}=require('../server/server.cjs');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'laundry-board-')),db=open(path.join(dir,'board.sqlite'));
 const password='SyntheticBoardQA123',a=bootstrap(db,{name:'Board A',username:'board-owner-a',password}),b=bootstrap(db,{name:'Board B',username:'board-owner-b',password}),server=app(db);
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/api/';
 async function request(p,body,s,status=200){
  const response=await fetch(base+p,{method:body===undefined?'GET':'POST',headers:{...(s?{Cookie:s.cookie,'X-CSRF-Token':s.csrf}:{}),...(body===undefined?{}:{'Content-Type':'application/json','Idempotency-Key':randomUUID()})},body:body===undefined?undefined:JSON.stringify(body)});
  const data=await response.json();assert.equal(response.status,status,p+' '+JSON.stringify(data).slice(0,250));return {data,cookie:response.headers.get('set-cookie')?.split(';')[0]};
 }
 const call=async(...args)=>(await request(...args)).data;
 const login=async username=>{const r=await request('login',{username,password});return {cookie:r.cookie,csrf:r.data.csrf}};
 try{
  const A=await login('board-owner-a'),B=await login('board-owner-b'),other=(await call('admin/outlets',{name:'Other'},A)).id;
  await call('admin/users',{username:'board-operator',name:'Operator',role:'Operator',outlets:[a.branch],password},A);
  await call('admin/users',{username:'board-finance',name:'Finance',role:'Finance',outlets:[a.branch],password},A);
  await call('admin/permissions',{role:'Finance',feature:'orders',access:'none'},A);
  const O=await login('board-operator'),F=await login('board-finance');
  const setup=async(s,outlet,name)=>[await call('customers',{outlet,name},s),await call('services',{name:'Wash '+name,unit:'kg',price:10000},s)];
  const [c,svc]=await setup(A,a.branch,'Scope-A'),[otherC,otherSvc]=await setup(A,other,'Other-scope'),[bC,bSvc]=await setup(B,b.branch,'Foreign-scope');
  const create=(s,outlet,customer,service,n)=>call('orders',{outlet,customer:customer.id,items:[{service:service.id,qty:2}],due:new Date(Date.now()+(100-n)*3600000).toISOString()},s);
  const created=[];for(let i=0;i<27;i++)created.push(await create(A,a.branch,c,svc,i));
  await create(A,other,otherC,otherSvc,0);await create(B,b.branch,bC,bSvc,0);
  let completed=created.pop();
  const p='orders/'+completed.id;
  completed=await call(p+'/pay',{version:completed.version,amount:20000,method:'Tunai'},A);
  for(const stage of ['Cuci','Kering','Setrika','QC']){completed=await call(p+'/advance',{version:completed.version},A);assert.equal(completed.stage,stage)}
  completed=await call(p+'/qc',{version:completed.version,checks:[true,true,true,true]},A);
  completed=await call(p+'/advance',{version:completed.version},A);
  const read=(s,q='',status=200)=>call('orders/board'+(q?'?'+q:''),undefined,s,status);
  const owner=(await read(A)).lanes;
  assert.deepEqual(owner.map(l=>l.stage),['Diterima','Cuci','Kering','Setrika','QC','Siap diambil']);
  assert.equal(owner[0].total,27);assert.equal(owner[0].rows.length,20);
  const op=(await read(O)).lanes;
  assert.equal(op[0].total,26);assert.equal(op[0].rows.length,20);
  assert.ok(op[0].rows.every(r=>r.outlet===a.branch&&!Object.hasOwn(r,'total')&&!Object.hasOwn(r,'paid')&&r.items.every(i=>!Object.hasOwn(i,'price'))));
  assert.ok(owner[0].rows.every((r,i,rows)=>!i||r.due>=rows[i-1].due));
  assert.equal((await read(B)).lanes[0].total,1);
  const first=(await read(O,'stage=Diterima')).lanes[0],second=(await read(O,'stage=Diterima&offset=20')).lanes[0];
  assert.equal(second.rows.length,6);assert.deepEqual(new Set([...first.rows,...second.rows].map(r=>r.id)),new Set(created.map(x=>x.id)));
  assert.equal((await read(A,'stage=Selesai')).lanes[0].rows[0].id,completed.id);
  console.log('PASS six active lanes, bounded 20 rows, earliest due, exact focused traversal; completed accessible separately');
  assert.equal((await read(O,'q=Scope-A')).lanes[0].total,26); // service name matches; no customer access required for service
  assert.equal((await read(O,'q=Other-scope')).lanes[0].total,0);
  assert.equal((await read(O,'q=Foreign-scope')).lanes[0].total,0);
  assert.equal((await read(O,'q=NO-SUCH-ORDER')).lanes[0].total,0);
  assert.equal((await read(A,'outlet='+other)).lanes[0].total,1);
  await read(O,'outlet='+other,403);await read(A,'outlet='+b.branch,404);await read(F,'',403);await read(undefined,'',401);
  for(const q of ['offset=20','stage=bad','stage=Cuci&offset=-1','stage=Cuci&offset=1.5','stage=Cuci&offset=1000001','stage=Cuci&stage=QC','limit=100','late=2'])await read(A,q,400);
  console.log('PASS scoped search, outlet/tenant permissions, financial redaction, malformed filters and authentication');
  await call('admin/permissions',{role:'Operator',feature:'orders',access:'none'},A);
  await read(O,'stage=Diterima',403);
  console.log('PASS revoked order permission blocks next board read');
  console.log('PRODUCTION BOARD 3/3 PASS');
 }finally{await new Promise(r=>server.close(r));db.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
