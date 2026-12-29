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
    const p='orders/'+order.id;
    const read=()=>call(owner,p);
    const advance=async()=>{const current=await read();await call(operator,p+'/advance',{version:current.version});return read();};
    await test('P01/P03 tenant/outlet ACL, financial redaction, role and CSRF denial',async()=>{
      await call(outsider,p,undefined,404);await call(otherOperator,p,undefined,403);
      await call(otherOperator,p+'/advance',{version:order.version},403);
      const visible=await call(operator,p); assert.ok(!Object.hasOwn(visible,'paid'));assert.ok(!Object.hasOwn(visible,'total'));
      assert.ok(visible.items.every(x=>!Object.hasOwn(x,'price')));
      await call(operator,p+'/pay',{version:order.version,amount:10000,method:'Tunai'},403);
      await call(cashier,p+'/pay',{version:order.version,amount:10000,method:'Tunai'},403,randomUUID(),false);
      assert.equal((await read()).version,order.version);
    });
    await test('P05 partial payment replay, stale version and overpayment rejected',async()=>{
      const v=order.version, body={version:v,amount:10000,method:'Tunai'};
      order=await call(cashier,p+'/pay',body,200,'pilot-pay-once');
      const replay=await call(cashier,p+'/pay',body,200,'pilot-pay-once');assert.equal(replay.version,order.version);
      await call(cashier,p+'/pay',{...body,version:v},409);
      await call(cashier,p+'/pay',{version:order.version,amount:21000,method:'Tunai'},400);
      assert.equal((await read()).paid,10000);
    });
    await test('P03/P04 stages, required QC, failed QC rewash and passed checklist',async()=>{
      for (const stage of ['Cuci','Kering','Setrika','QC']) assert.equal((await advance()).stage,stage);
      order=await read();await call(operator,p+'/advance',{version:order.version},400);
      await call(operator,p+'/qc',{version:order.version,checks:[false,true,true,true]},400);
      await call(operator,p+'/qc',{version:order.version,checks:[false,true,true,true],note:'Synthetic QC rewash'});
      assert.equal((await read()).stage,'Cuci');
      for (const stage of ['Kering','Setrika','QC']) assert.equal((await advance()).stage,stage);
      order=await read();await call(operator,p+'/qc',{version:order.version,checks:[true,true,true,true]});
      assert.equal((await read()).stage,'Siap diambil');
    });
    await test('P05/P06 unpaid handover denial then refund, settle and final handover',async()=>{
      order=await read();await call(operator,p+'/advance',{version:order.version},400);
      order=await call(owner,p+'/refund',{version:order.version,amount:2000,method:'Tunai',reason:'Synthetic partial refund'});
      assert.equal(order.paid,8000);
      order=await call(cashier,p+'/pay',{version:order.version,amount:22000,method:'Transfer'});
      assert.equal(order.paid,30000);
      const v=order.version;
      await call(operator,p+'/advance',{version:v},200,'pilot-handover-once');
      await call(operator,p+'/advance',{version:v},200,'pilot-handover-once');
      order=await read();assert.equal(order.stage,'Selesai');assert.equal(order.paid,order.total);
      await call(operator,p+'/advance',{version:order.version},400);
      await call(cashier,p+'/pay',{version:order.version,amount:1,method:'Tunai'},400);
    });
    await test('P07 exact reconciliation, single completion, audit, DB integrity',async()=>{
      const report=await call(owner,'finance/reports');assert.equal(report.income,30000);
      assert.equal(report.difference,0);assert.equal(report.exceptions.length,0);
      const audit=await call(owner,'audit');
      assert.equal(audit.filter(x=>x.action==='order.pay'&&x.target===order.id).length,2);
      assert.equal(audit.filter(x=>x.action==='order.qc'&&x.target===order.id).length,2);
      const outbox=await call(owner,'outbox');
      assert.equal(outbox.filter(x=>x.topic==='order.stage_changed'&&JSON.parse(x.payload).id===order.id&&JSON.parse(x.payload).stage==='Selesai').length,1);
      assert.equal((await call(outsider,'orders')).length,0);
      assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
      assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0);
      assert.equal(sourceAudit(file).ok,true);
    });
    console.log('CORE PILOT '+passed+'/6 PASS');
  } finally {
    await new Promise(resolve=>server.close(resolve));
    db.close();rmSync(dir,{recursive:true,force:true});
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
