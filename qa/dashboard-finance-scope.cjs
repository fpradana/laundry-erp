'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {open,bootstrap,randomUUID}=require('../server/db.cjs'),{app}=require('../server/server.cjs');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'laundry-dash-')),db=open(path.join(dir,'dash.sqlite'));
 const password='SyntheticBoardQA123',a=bootstrap(db,{name:'Board A',username:'dash-owner-a',password}),b=bootstrap(db,{name:'Board B',username:'dash-owner-b',password}),server=app(db);
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/api/';
 async function request(p,body,s,status=200){
  const response=await fetch(base+p,{method:body===undefined?'GET':'POST',headers:{...(s?{Cookie:s.cookie,'X-CSRF-Token':s.csrf}:{}),...(body===undefined?{}:{'Content-Type':'application/json','Idempotency-Key':randomUUID()})},body:body===undefined?undefined:JSON.stringify(body)});
  const data=await response.json();assert.equal(response.status,status,p+' '+JSON.stringify(data).slice(0,250));return {data,cookie:response.headers.get('set-cookie')?.split(';')[0]};
 }
 const call=async(...args)=>(await request(...args)).data;
 const login=async username=>{const r=await request('login',{username,password});return {cookie:r.cookie,csrf:r.data.csrf}};

 try{
  const A=await login('dash-owner-a'),B=await login('dash-owner-b'),hub=(await call('admin/outlets',{name:'Hub'},A)).id;
  await call('enterprise/outlet-profile',{outlet:hub,kind:'hub',address:'Synthetic hub'},A);
  await call('admin/users',{username:'dash-operator',name:'Operator',role:'Operator',outlets:[a.branch],password},A);
  await call('admin/users',{username:'dash-manager',name:'Manager',role:'Manager',outlets:[a.branch],password},A);
  for(const role of ['Operator','Manager'])for(const feature of ['enterprise_dashboard','orders','hub'])await call('admin/permissions',{role,feature,access:'editor'},A);
  await call('admin/permissions',{role:'Operator',feature:'payments',access:'none'},A);
  await call('admin/permissions',{role:'Operator',feature:'accounting',access:'none'},A);
  await call('admin/permissions',{role:'Manager',feature:'accounting',access:'editor'},A);
  const O=await login('dash-operator'),M=await login('dash-manager');
  const svc=await call('services',{name:'Wash',unit:'kg',price:10000},A);
  const create=async outlet=>{const c=await call('customers',{outlet,name:'Synthetic'},A);return call('orders',{outlet,customer:c.id,items:[{service:svc.id,qty:2}],due:'2099-01-01T00:00:00Z'},A)};
  const o=await create(a.branch),p=await create(hub);
  await call('enterprise/manifest',{outlet:a.branch,hub,orders:[o.id]},A);
  const dash=(s,q='',status=200)=>call('enterprise/dashboard-summary'+(q?'?'+q:''),undefined,s,status);
  const report=(s,q='',status=200)=>call('finance/reports'+(q?'?'+q:''),undefined,s,status);
  const d=await dash(A);assert.equal(d.totals.orders,2);assert.equal(d.totals.manifests,1);assert.equal(d.rows.reduce((n,r)=>n+r.manifests,0),2);
  assert.equal((await dash(A,'outlet='+hub)).totals.manifests,1);assert.equal((await dash(O)).totals.manifests,1);assert.equal((await dash(O)).rows.length,1);assert.equal((await dash(B)).totals.manifests,0);
  assert.equal((await call('enterprise/dashboard',undefined,A)).length,2);
  await dash(O,'outlet='+hub,403);await dash(A,'outlet='+b.branch,404);await dash(undefined,'',401);await dash(A,'outlet=&outlet=',400);await dash(A,'bad=1',400);
  console.log('PASS unique manifest count, legacy compatibility, scoped outlet selection and validation');
  for(const [outlet,amount] of [[a.branch,12345],[hub,67890]])await call('finance/journal',{outlet,description:'Synthetic capital',debit:'cash',credit:'capital',amount},A);
  assert.equal((await report(A)).equity,80235);assert.equal((await report(A,'outlet='+hub)).equity,67890);assert.equal((await report(M)).equity,12345);assert.equal((await report(M,'outlet='+a.branch)).asset,12345);assert.equal((await report(B)).equity,0);
  await report(M,'outlet='+hub,403);await report(A,'outlet='+b.branch,404);await report(O,'',403);await report(A,'outlet=&outlet=',400);await report(A,'date=2026',400);
  console.log('PASS exact report outlet selection, tenant isolation, permission and malformed filters');
  // Deliberately synthetic completed rows exercise unsafe aggregation without posting real journals.
  const update=db.prepare("UPDATE orders SET stage='Selesai',total=? WHERE tenant=? AND id=?"),amount=Number.MAX_SAFE_INTEGER-100000;
  update.run(amount,a.tenant,o.id);update.run(amount,a.tenant,p.id);
  assert.equal((await dash(A,'outlet='+a.branch)).totals.completedGross,amount);
  assert.equal((await dash(A,'outlet='+hub)).totals.completedGross,amount);
  await dash(A,'',409);
  const op=await dash(O);assert.equal(op.totals.orders,1);assert.ok(!Object.hasOwn(op.totals,'completedGross')&&!Object.hasOwn(op.rows[0],'completedGross'));
  assert.ok(!(await call('enterprise/dashboard',undefined,O)).some(r=>Object.hasOwn(r,'completedGross')));
  console.log('PASS safe nominal boundaries; unsafe combined gross rejected and operational roles unaffected');
  console.log('DASHBOARD FINANCE SCOPE 3/3 PASS');
 }finally{await new Promise(r=>server.close(r));db.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
