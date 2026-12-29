'use strict';
// External RC110 pilot helper. No runtime modification or existing database import.
const fs=require('node:fs'), path=require('node:path'), net=require('node:net'), {spawn,spawnSync}=require('node:child_process'), {randomBytes,randomUUID}=require('node:crypto'), assert=require('node:assert/strict');
const FINGERPRINT='add6efd6e0064808db3c55552623d49358812fb24445cd2e6937fac027ddf36f';
const [mode,rootArg,workArg,portArg]=process.argv.slice(2);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const envClean=()=>{const e={...process.env};for(const key of ['DB_PATH','PORT','ERP_BUSINESS','ERP_USERNAME','ERP_PASSWORD','SECURE_COOKIE','NODE_OPTIONS'])delete e[key];return e};
let child;
function cli(root,script,args=[],extra={}){const r=spawnSync(process.execPath,[script,...args],{cwd:root,env:{...envClean(),...extra},encoding:'utf8',timeout:30000});if(r.status!==0)throw Error(script+' failed: '+r.stderr);return r.stdout}
async function stop(){if(child&&child.exitCode===null&&child.signalCode===null){const done=new Promise(r=>child.once('exit',r));child.kill();await done}}
async function freePort(){return await new Promise((resolve,reject)=>{const s=net.createServer();s.on('error',reject);s.listen(0,'127.0.0.1',()=>{const port=s.address().port;s.close(()=>resolve(port))})})}
async function main(){
 if(!['prepare','start'].includes(mode)||!rootArg||!workArg||(mode==='prepare'&&portArg)||process.argv.length>6)throw Error('Usage: node pilot.cjs prepare|start CANDIDATE_DIR PILOT_DIR [PORT for start]');
 const root=fs.realpathSync(rootArg),work=path.resolve(workArg),parent=fs.realpathSync(path.dirname(work));
 if(parent===root||parent.startsWith(root+path.sep))throw Error('Pilot must be outside candidate source');
 if(path.resolve(parent,path.basename(work))!==work)throw Error('Use direct, non-symlink workspace path');
 const p=JSON.parse(cli(root,'tools/preflight.cjs',['--manifest']));
 assert.equal(p.version,'1.0.0-rc.110');assert.equal(p.manifest.verified,1353);
 assert.equal(cli(root,'tools/source-fingerprint.cjs').trim(),FINGERPRINT);
 const db=path.join(work,'synthetic.sqlite'),marker=path.join(work,'PILOT.json');
 const scope=JSON.parse(fs.readFileSync(path.join(root,'tools/acceptance-scope.json')));
 const desired=new Set([...scope.groups.filter(g=>g.classification==='core').flatMap(g=>g.features),'accounting','enterprise_dashboard']);
 assert.equal(desired.size,18);
 if(mode==='start'){
   if(fs.lstatSync(work).isSymbolicLink()||fs.lstatSync(db).isSymbolicLink()||fs.lstatSync(marker).isSymbolicLink())throw Error('Symlinks refused');
   const m=JSON.parse(fs.readFileSync(marker));
   assert.equal(m.mode,'synthetic-only');assert.equal(m.sourceFingerprint,FINGERPRINT);assert.deepEqual(m.enabled,[...desired].sort());
   assert.equal(JSON.parse(cli(root,'tools/preflight.cjs',['--db',db])).ok,true);
   const port=portArg===undefined?8080:Number(portArg);
   assert.ok(Number.isInteger(port)&&port>=1024&&port<=65535,'Invalid port');
   console.log('Synthetic pilot only — http://127.0.0.1:'+port+' (Ctrl+C to stop)');
   child=spawn(process.execPath,['server/server.cjs'],{cwd:root,env:{...envClean(),DB_PATH:db,PORT:String(port)},stdio:'inherit'});
   const forward=()=>{if(child.exitCode===null)child.kill()};process.once('SIGINT',forward);process.once('SIGTERM',forward);
   const code=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',resolve)});
   process.removeListener('SIGINT',forward);process.removeListener('SIGTERM',forward);
   if(code!==0&&code!==null)process.exitCode=code;
   return;
 }
 // mkdir exclusive: never open or overwrite an existing target.
 fs.mkdirSync(work,{mode:0o700});
 const credentials=Object.fromEntries(['pilot-owner','pilot-cashier','pilot-operator'].map(user=>[user,'Pilot-'+randomBytes(18).toString('base64url')]));
 try{
   cli(root,'server/bootstrap.cjs',[],{DB_PATH:db,ERP_BUSINESS:'SYNTHETIC PILOT ONLY',ERP_USERNAME:'pilot-owner',ERP_PASSWORD:credentials['pilot-owner']});
   const port=await freePort(),base='http://127.0.0.1:'+port+'/api/';
   child=spawn(process.execPath,['server/server.cjs'],{cwd:root,env:{...envClean(),DB_PATH:db,PORT:String(port)},stdio:'ignore'});
   let healthy=false;for(let i=0;i<100;i++){if(child.exitCode!==null)throw Error('Server exited');try{if((await fetch(base+'health')).ok){healthy=true;break}}catch{}await wait(50)}
   assert.ok(healthy,'Server startup timeout');
   let auth;
   async function req(endpoint,body,allowed=[200]){const r=await fetch(base+endpoint,{method:body===undefined?'GET':'POST',headers:{...(auth?{Cookie:auth.cookie,'X-CSRF-Token':auth.csrf}:{}),...(body===undefined?{}:{'Content-Type':'application/json','Idempotency-Key':randomUUID()})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(10000)});const data=await r.json();assert.ok(allowed.includes(r.status),endpoint+' status '+r.status);return {status:r.status,data,cookie:r.headers.get('set-cookie')?.split(';')[0]}}
   const login=await req('login',{username:'pilot-owner',password:credentials['pilot-owner']});
   auth={cookie:login.cookie,csrf:login.data.csrf};
   const initial=(await req('me')).data;
   assert.equal(initial.features.length,48);
   let pending=initial.features.filter(x=>x.enabled&&!desired.has(x.feature)).map(x=>x.feature);
   while(pending.length){const next=[];for(const feature of pending){const r=await req('admin/features',{feature,enabled:false},[200,400,409]);if(r.status!==200)next.push(feature)}assert.ok(next.length<pending.length,'Unresolved feature dependencies');pending=next;}
   for(const feature of desired){const current=(await req('me')).data.features.find(x=>x.feature===feature);if(!current.enabled)await req('admin/features',{feature,enabled:true})}
   const current=(await req('me')).data;
   const enabled=current.features.filter(x=>x.enabled).map(x=>x.feature).sort(),disabled=current.features.filter(x=>!x.enabled).map(x=>x.feature).sort();
   assert.deepEqual(enabled,[...desired].sort());assert.equal(disabled.length,30);
   const outlet=current.outlets[0].id;
   for(const [username,role] of [['pilot-cashier','Kasir'],['pilot-operator','Operator']])await req('admin/users',{username,name:username,role,outlets:[outlet],password:credentials[username]});
   for(const endpoint of ['staff-portal/grants','staff-portal/bookings','staff-portal/notifications','enterprise/events','finance/payables','finance/treasury','resources/delivery'])await req(endpoint,undefined,[403]);
   await req('finance/reports');await req('enterprise/dashboard-summary');await req('outbox');
   await stop();assert.equal(JSON.parse(cli(root,'tools/preflight.cjs',['--db',db])).ok,true);
   fs.writeFileSync(marker,JSON.stringify({mode:'synthetic-only',version:p.version,sourceFingerprint:FINGERPRINT,enabled,disabled,releaseApproved:false,realDataAllowed:false},null,2)+'\n',{flag:'wx',mode:0o600});
   console.log('READY: synthetic workspace, 18 enabled / 30 disabled. No real data.');
   console.log('Save these locally; shown once, never written to evidence.');for(const [user,password] of Object.entries(credentials))console.log(user+' : '+password);
 }catch(e){console.error('Incomplete pilot directory retained for inspection; choose a new path for retry.');throw e}finally{await stop()}
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
