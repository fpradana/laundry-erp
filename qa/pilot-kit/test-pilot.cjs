'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),net=require('node:net'),{spawn,spawnSync}=require('node:child_process'),{createHash}=require('node:crypto');
const candidate=path.resolve(process.argv[2]),helper=path.join(__dirname,'pilot.cjs'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rc110-pilot-kit-test-')),work=path.join(tmp,'new pilot');let proc,passed=0;
const run=(...args)=>spawnSync(process.execPath,[helper,...args],{encoding:'utf8',timeout:60000});
const hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const pass=s=>{passed++;console.log('PASS '+s)};
(async()=>{try{
 const missing=run('prepare',tmp,work);assert.notEqual(missing.status,0);assert.equal(fs.existsSync(work),false);pass('wrong source rejected before workspace creation');
 const prep=run('prepare',candidate,work);assert.equal(prep.status,0,prep.stderr);const credentials=Object.fromEntries([...prep.stdout.matchAll(/^(pilot-\w+) : (\S+)$/gm)].map(m=>[m[1],m[2]]));assert.equal(Object.keys(credentials).length,3);const marker=JSON.parse(fs.readFileSync(path.join(work,'PILOT.json')));assert.equal(marker.enabled.length,18);assert.equal(marker.disabled.length,30);assert.equal(marker.realDataAllowed,false);assert.equal(marker.releaseApproved,false);pass('new directory, exact restricted flags, three generated accounts');
 const db=path.join(work,'synthetic.sqlite'),before=hash(db);const repeat=run('prepare',candidate,work);assert.notEqual(repeat.status,0);assert.equal(hash(db),before);pass('existing workspace refused with identical database hash');
 const wrong=run('start',candidate,tmp);assert.notEqual(wrong.status,0);pass('non-pilot directory rejected');
 const port=await new Promise((r,j)=>{const s=net.createServer();s.on('error',j);s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>r(p))})});
 proc=spawn(process.execPath,[helper,'start',candidate,work,String(port)],{stdio:'ignore'});const base='http://127.0.0.1:'+port+'/api/';let healthy=false;for(let i=0;i<120;i++){if(proc.exitCode!==null)throw Error('start failed');try{if((await fetch(base+'health')).ok){healthy=true;break}}catch{}await new Promise(r=>setTimeout(r,100))}assert.ok(healthy);
 for(const [username,password] of Object.entries(credentials)){const r=await fetch(base+'login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username,password})});assert.equal(r.status,200);const cookie=r.headers.get('set-cookie').split(';')[0];const me=await fetch(base+'me',{headers:{Cookie:cookie}});assert.equal(me.status,200);const data=await me.json();assert.deepEqual(data.features.filter(f=>f.enabled).map(f=>f.feature).sort(),marker.enabled);}
 pass('launch on local port, all three roles authenticate and see exact 18 flags');
 console.log('RESULT '+JSON.stringify({passed,platform:process.platform,node:process.version,releaseApproved:false,realDataAllowed:false}));
 }finally{if(proc&&proc.exitCode===null){const done=new Promise(r=>proc.once('exit',r));if(process.platform==='win32'){spawnSync('taskkill',['/PID',String(proc.pid),'/T','/F'],{stdio:'ignore'});}else proc.kill();await done}fs.rmSync(tmp,{recursive:true,force:true,maxRetries:5,retryDelay:100})}})().catch(e=>{console.error(e.message);process.exitCode=1});
