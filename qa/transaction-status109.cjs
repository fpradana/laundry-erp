'use strict';
// Independent synthetic, disk-backed pilot rehearsal. No production data or direct writes after bootstrap.
const assert = require('node:assert/strict');
const {mkdtempSync, rmSync} = require('node:fs');
const {tmpdir} = require('node:os');
const {join} = require('node:path');
const {randomUUID} = require('node:crypto');
const {open, bootstrap} = require('../server/db.cjs');
const {app} = require('../server/server.cjs');
const {sourceAudit} = require('../server/source-audit.cjs');

(async () => {
  const dir = mkdtempSync(join(tmpdir(), 'laundry-core-pilot-'));
  const file = join(dir, 'pilot.sqlite');
  const db = open(file);
  const password = 'SyntheticPilot-QA123';
  const a = bootstrap(db, {name:'Pilot A',username:'pilot-owner-a',password});
  const b = bootstrap(db, {name:'Pilot B',username:'pilot-owner-b',password});
  const server = app(db);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port + '/api/';
  let passed = 0;
  async function request(actor, path, body, expected=200, key=randomUUID(), csrf=true) {
    const response = await fetch(base+path, {
      method: body===undefined ? 'GET' : 'POST',
      headers: {
        ...(body===undefined ? {} : {'Content-Type':'application/json','Idempotency-Key':key}),
        ...(actor ? {Cookie:actor.cookie,...(csrf ? {'X-CSRF-Token':actor.csrf} : {})} : {})
      },
      body: body===undefined ? undefined : JSON.stringify(body)
    });
    const data = await response.json();
    assert.equal(response.status,expected,path+' '+JSON.stringify(data));
    return {data,cookie:response.headers.get('set-cookie')?.split(';')[0]};
  }
  const call = async (...args) => (await request(...args)).data;
  const login = async username => {
    const r = await request(null,'login',{username,password});
    return {csrf:r.data.csrf,cookie:r.cookie};
  };
  const test = async (label, fn) => {await fn(); console.log('PASS '+label); passed++;};
  try {
    const owner=await login('pilot-owner-a'), outsider=await login('pilot-owner-b');
    const otherOutlet=(await call(owner,'admin/outlets',{name:'Other outlet'})).id;
    for (const [username,role,outlet] of [
      ['pilot-cashier','Kasir',a.branch],['pilot-operator','Operator',a.branch],
      ['pilot-other-operator','Operator',otherOutlet]
    ]) await call(owner,'admin/users',{username,name:username,role,outlets:[outlet],password});
    const cashier=await login('pilot-cashier'), operator=await login('pilot-operator'),
      otherOperator=await login('pilot-other-operator');
    const service=(await call(owner,'services',{name:'Wash and fold',unit:'kg',price:10000})).id;
    const customer=(await call(cashier,'customers',{outlet:a.branch,name:'Synthetic customer'})).id;
    const booking={outlet:a.branch,customer,due:new Date(Date.now()+86400000).toISOString(),items:[{service,qty:3}]};
    let order;
    await test('P02 cashier order receipt, authoritative price, exact idempotent replay',async()=>{
      order=await call(cashier,'orders',booking,200,'pilot-order-once');
      assert.equal(order.total,30000);assert.equal(order.paid,0);assert.equal(order.stage,'Diterima');assert.ok(order.receipt);
      const replay=await call(cashier,'orders',booking,200,'pilot-order-once');
      assert.equal(replay.id,order.id);
      assert.equal((await call(owner,'orders')).length,1);
      await call(cashier,'orders',{...booking,items:[{service,qty:4}]},409,'pilot-order-once');
    });
    await test('transaction status exact actor and tenant scope; no result payload',async()=>{
      const q='transaction-status?key=pilot-order-once';
      assert.deepEqual(await call(cashier,q),{committed:true});
      for(const actor of [owner,operator,otherOperator,outsider])assert.deepEqual(await call(actor,q),{committed:false});
      assert.deepEqual(await call(cashier,'transaction-status?key=never-submitted'),{committed:false});
      await call(null,q,undefined,401);
      for(const suffix of ['', '?key=x','?key=pilot-order-once&key=second-key','?key=pilot-order-once&other=x'])await call(cashier,'transaction-status'+suffix,undefined,400);
      assert.equal((await call(owner,'orders')).length,1);
    });
    console.log('TRANSACTION STATUS '+passed+'/2 PASS');
  }finally{await new Promise(resolve=>server.close(resolve));db.close();rmSync(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1});
