'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/app.js','utf8');
(async()=>{
 let response;const ctx=vm.createContext({fetch:async()=>response,me:null});vm.runInContext(source.slice(source.indexOf('async function api('),source.indexOf('function error(')),ctx);
 response={ok:false,status:401,json:async()=>{throw Error('HTML')}};await assert.rejects(vm.runInContext("api('me')",ctx),e=>e.status===401&&e.message.includes('401')&&!e.message.includes('HTML'));
 response={ok:false,status:503,json:async()=>null};await assert.rejects(vm.runInContext("api('me')",ctx),e=>e.status===503);
 response={ok:true,status:200,json:async()=>{throw Error('HTML')}};await assert.rejects(vm.runInContext("api('me')",ctx),/Respons server tidak valid/);
 response={ok:true,status:200,json:async()=>({ok:true})};assert.equal((await vm.runInContext("api('me')",ctx)).ok,true);console.log('PASS malformed HTTP responses preserve status and safe error text');
 let resolve,reject,closed=0,rendered=0,toasted=0,active=true;const controls={'.primary':{},'#close':{},'.error':{setAttribute(){},focus(){}}};const form={dataset:{},isConnected:true,querySelector:k=>controls[k],setAttribute(){},removeAttribute(){}};const dialog={classList:{remove(){}},setAttribute(){},showModal(){},querySelector:()=>form,contains:()=>active,close(){closed++}};
 const context=vm.createContext({dialog,me:{},prepareForm80(){},crypto:{randomUUID:()=> 'key'},FormData:class { *[Symbol.iterator](){yield ['x','1']} },error(el,msg){el.textContent=msg},render:async()=>rendered++,toast80:()=>toasted++,save:()=>new Promise((a,b)=>{resolve=a;reject=b})});vm.runInContext(source.slice(source.indexOf('function modal('),source.indexOf('function createCustomer(')),context);
 vm.runInContext("modal('Edit','',save)",context);const pending=form.onsubmit({preventDefault(){}});active=false;form.isConnected=false;resolve();await pending;assert.equal(closed,0);assert.equal(rendered,0);assert.equal(toasted,0);
 active=true;form.isConnected=true;vm.runInContext("modal('Edit','',save)",context);const failed=form.onsubmit({preventDefault(){}});active=false;form.isConnected=false;reject(Error('stale'));await failed;assert.equal(controls['.error'].textContent,'');console.log('PASS detached modal response cannot close or refresh a replacement workspace');
 active=true;form.isConnected=true;vm.runInContext("modal('Edit','',save)",context);const normal=form.onsubmit({preventDefault(){}});resolve();await normal;assert.equal(closed,1);assert.equal(rendered,1);assert.equal(toasted,1);console.log('PASS active modal success remains functional');
})().catch(e=>{console.error(e);process.exitCode=1});
