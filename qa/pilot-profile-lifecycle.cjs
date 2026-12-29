'use strict';
// Proposed minimal pilot profile and real CLI process lifecycle, synthetic only.
// Always creates unique temp folders; cannot target existing DB.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn,spawnSync}=require('node:child_process'),{randomUUID,createHash}=require('node:crypto'),net=require('node:net');
const root=path.resolve(process.argv[2]||'rc110-package/extracted/laundry-erp'),scope=require(root+'/tools/acceptance-scope.json'),fp=require(root+'/tools/source-fingerprint.cjs').sourceFingerprint(root),pkg=require(root+'/package.json');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'laundry-final-review-')),source=path.join(dir,'synthetic.sqlite'),copy=path.join(dir,'restored.sqlite'),username='synthetic-owner',password='SyntheticLifecycle-1234';
let child,base,requests=0,cases=[],profile;
function cli(script,args=[],env={}){const r=spawnSync(process.execPath,[script,...args],{cwd:root,env:{...process.env,...env},encoding:'utf8',timeout:30000});assert.equal(r.status,0,script+' '+r.stderr);return r.stdout}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function start(file){const port=await new Promise(r=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>r(p))})});base='http://127.0.0.1:'+port+'/api/';child=spawn(process.execPath,['server/server.cjs'],{cwd:root,env:{...process.env,DB_PATH:file,PORT:String(port)},stdio:'ignore'});for(let i=0;i<100;i++){if(child.exitCode!==null)throw Error('server exited');try{const r=await fetch(base+'health');if(r.ok){assert.equal((await r.json()).version,pkg.version);return}}catch{}await wait(50)}throw Error('server start timeout')}
async function stop(){if(child&&child.exitCode===null){const p=new Promise(r=>child.once('exit',r));child.kill();await p}child=null}
async function req(actor,p,body,key=randomUUID(),expect=200){const r=await fetch(base+p,{method:body===undefined?'GET':'POST',headers:{...(actor?{Cookie:actor.cookie,'X-CSRF-Token':actor.csrf}:{}),...(body===undefined?{}:{'Content-Type':'application/json','Idempotency-Key':key})},body:body===undefined?undefined:JSON.stringify(body)});requests++;const d=await r.json();if(expect!==null)assert.equal(r.status,expect,p+' '+JSON.stringify(d).slice(0,180));return {status:r.status,d,cookie:r.headers.get('set-cookie')?.split(';')[0]}}
const call=async(...args)=>(await req(...args)).d;
async function login(name=username){const r=await req(null,'login',{username:name,password});return {csrf:r.d.csrf,cookie:r.cookie}}
const test=async(name,fn)=>{await fn();cases.push({name,status:'PASS'});console.log('PASS '+name)};
const hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
(async()=>{
 try{
  await test('CP38 exact source package preflight and clean CLI bootstrap',async()=>{
   const p=JSON.parse(cli('tools/preflight.cjs',['--manifest']));assert.equal(p.ok,true);assert.equal(p.manifest.verified,1353);
   assert.equal(fs.existsSync(source),false);cli('server/bootstrap.cjs',[],{DB_PATH:source,ERP_BUSINESS:'Synthetic lifecycle',ERP_USERNAME:username,ERP_PASSWORD:password});
   assert.equal(JSON.parse(cli('tools/preflight.cjs',['--db',source])).database.tenants,1);await start(source);
  });
  let owner=await login();
  await test('CP38 proposed 18-feature pilot profile with dependency-aware disable/enable and server verification',async()=>{
   const core=scope.groups.filter(g=>g.classification==='core').flatMap(g=>g.features),requiredForP07=['accounting','enterprise_dashboard'],desired=new Set([...core,...requiredForP07]);
   const all=(await call(owner,'me')).features;assert.equal(all.length,48);
   assert.equal(desired.size,18);
   // Remove dependent modules first where guards need ordering; never bypass API.
   let pending=all.filter(x=>x.enabled&&!desired.has(x.feature)).map(x=>x.feature),passes=0,attempts=0;
   while(pending.length){const next=[];for(const f of pending){const r=await req(owner,'admin/features',{feature:f,enabled:false},randomUUID(),null);attempts++;if(r.status===200)continue;assert.ok([400,409].includes(r.status),f+' '+r.status);next.push(f)}assert.ok(next.length<pending.length,'Could not disable remaining modules: '+next.join(', '));pending=next;passes++;}
   for(const f of desired){const x=(await call(owner,'me')).features.find(x=>x.feature===f);if(!x.enabled)await call(owner,'admin/features',{feature:f,enabled:true});}
   const now=(await call(owner,'me')).features;
   for(const f of now)assert.equal(Boolean(f.enabled),desired.has(f.feature),f.feature);
   for(const endpoint of ['staff-portal/grants','staff-portal/bookings','staff-portal/notifications','enterprise/events','finance/payables','finance/treasury','resources/delivery'])await call(owner,endpoint,undefined,randomUUID(),403);
   await call(owner,'finance/reports');await call(owner,'enterprise/dashboard-summary');await call(owner,'outbox');
   profile={enabled:now.filter(x=>x.enabled).map(x=>x.feature).sort(),disabled:now.filter(x=>!x.enabled).map(x=>x.feature).sort(),dependencyPasses:passes,disableAttempts:attempts,requiredConditionalForP07:requiredForP07};
   console.log('PROFILE '+JSON.stringify(profile));
  });
  let order,prior,service,customer,outlet,cashier,operator;
  await test('CP39 core cashier/operator/owner flow under exact restricted feature profile',async()=>{
   outlet=(await call(owner,'me')).outlets[0].id;
   for(const [name,role] of [['synthetic-cash','Kasir'],['synthetic-ops','Operator']])await call(owner,'admin/users',{username:name,name,role,outlets:[outlet],password});
   cashier=await login('synthetic-cash');operator=await login('synthetic-ops');
   service=(await call(owner,'services',{name:'Synthetic wash',unit:'kg',price:9000})).id;
   customer=(await call(cashier,'customers',{outlet,name:'Synthetic customer'})).id;
   prior={outlet,customer,items:[{service,qty:3}],due:new Date(Date.now()+86400000).toISOString()};
   order=await call(cashier,'orders',prior,'lifecycle-order-key');assert.equal(order.total,27000);
   const p='orders/'+order.id;
   await call(operator,p+'/pay',{version:order.version,amount:1000,method:'Tunai'},randomUUID(),403);
   order=await call(cashier,p+'/pay',{version:order.version,amount:10000,method:'Tunai'},'lifecycle-pay-key');
   for(const stage of ['Cuci','Kering','Setrika','QC']){order=await call(operator,p+'/advance',{version:order.version});assert.equal(order.stage,stage)}
   order=await call(operator,p+'/qc',{version:order.version,checks:[true,true,true,true]});
   await call(operator,p+'/advance',{version:order.version},randomUUID(),400);
   order=await call(cashier,p+'/pay',{version:order.version,amount:17000,method:'Transfer'});
   order=await call(operator,p+'/advance',{version:order.version},'lifecycle-finish-key');assert.equal(order.stage,'Selesai');
   const report=await call(owner,'finance/reports');assert.equal(report.income,27000);assert.equal(report.difference,0);
  });
  await test('CP39 actual stop/restart persists orders, restricted flags and idempotency',async()=>{
   await stop();await start(source);const o=await call(owner,'orders/'+order.id);assert.equal(o.paid,27000);assert.equal(o.stage,'Selesai');
   assert.deepEqual((await call(owner,'me')).features.filter(x=>x.enabled).map(x=>x.feature).sort(),profile.enabled);
   const replay=await call(cashier,'orders',prior,'lifecycle-order-key');assert.equal(replay.id,order.id);
   assert.equal((await call(owner,'orders')).length,1);
   assert.deepEqual(await call(cashier,'transaction-status?key=lifecycle-pay-key'),{committed:true});
  });
  await test('CP40 CLI upgrade copy, source unchanged and restored session isolation',async()=>{
   await stop();const before=hash(source);const result=JSON.parse(cli('tools/upgrade-copy.cjs',[source,copy]));assert.equal(result.ok,true);assert.equal(hash(source),before);
   assert.equal(JSON.parse(cli('tools/preflight.cjs',['--db',copy])).database.orders,1);
   const overwrite=spawnSync(process.execPath,['tools/upgrade-copy.cjs',source,copy],{cwd:root,encoding:'utf8'});assert.notEqual(overwrite.status,0);assert.equal(hash(source),before);
   await start(copy);await call(owner,'me',undefined,randomUUID(),401);await call(cashier,'me',undefined,randomUUID(),401);
   const fresh=await login(),o=await call(fresh,'orders/'+order.id);assert.equal(o.paid,27000);assert.equal(o.stage,'Selesai');
   assert.deepEqual((await call(fresh,'me')).features.filter(x=>x.enabled).map(x=>x.feature).sort(),profile.enabled);
   const report=await call(fresh,'finance/reports');assert.equal(report.income,27000);assert.equal(report.difference,0);
  });
  console.log('RESULT '+JSON.stringify({version:pkg.version,sourceFingerprint:fp,platform:process.platform,node:process.version,requests,cases,profile,releaseApproved:false,realDataAllowed:false}));
 }finally{await stop();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
