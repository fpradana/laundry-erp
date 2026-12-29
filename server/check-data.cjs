// Read-only business consistency checks. No auto-repair; report references only.
const {DatabaseSync}=require('node:sqlite');
const rules={
 stock_ledger:`SELECT s.tenant,s.id FROM stock_items s LEFT JOIN stock_moves m ON m.tenant=s.tenant AND m.item=s.id GROUP BY s.tenant,s.id HAVING s.qty<>COALESCE(SUM(m.qty),0) OR s.value<>COALESCE(SUM(m.value),0) OR (s.qty=0 AND s.value<>0)`,
 payment_balance:`SELECT o.tenant,o.id FROM orders o WHERE (SELECT COALESCE(SUM(amount),0) FROM payments p WHERE p.tenant=o.tenant AND p.order_id=o.id)-(SELECT COALESCE(SUM(amount),0) FROM refunds r WHERE r.tenant=o.tenant AND r.order_id=o.id) NOT BETWEEN 0 AND o.total`,
 wallet_negative:`SELECT tenant,customer AS id FROM wallet_entries GROUP BY tenant,customer HAVING SUM(amount)<0`,
 points_negative:`SELECT tenant,customer AS id FROM points_entries GROUP BY tenant,customer HAVING SUM(amount)<0`,
 payroll_net:`SELECT tenant,id FROM payroll_runs WHERE net<>base+bonus+commission+overtime-deduction`,
 batch_cost_total:`SELECT tenant,id FROM batch_costs WHERE total<>material+utility+labor+overhead`,
 batch_duplicate_active:`SELECT bo.tenant,bo.order_id AS id FROM batch_orders bo JOIN batches b ON b.tenant=bo.tenant AND b.id=bo.batch WHERE b.status='active' GROUP BY bo.tenant,bo.order_id HAVING count(*)>1`,
 batch_capacity:`SELECT b.tenant,b.id FROM batches b JOIN machines m ON m.tenant=b.tenant AND m.id=b.machine WHERE b.load>m.capacity AND b.status='active'`,
 supplier_overpayment:`SELECT p.tenant,p.id FROM purchase_orders p WHERE (SELECT COALESCE(SUM(amount),0) FROM supplier_payments s WHERE s.tenant=p.tenant AND s.po=p.id)>(SELECT COALESCE(SUM(value),0) FROM stock_moves m WHERE m.tenant=p.tenant AND m.kind='receipt' AND m.ref=p.id)`
};
function auditData(file){const db=new DatabaseSync(file,{readOnly:true});try{db.exec('PRAGMA busy_timeout=5000; BEGIN');const checks=Object.entries(rules).map(([rule,sql])=>{const count=db.prepare('SELECT count(*) n FROM ('+sql+')').get().n;return {rule,count,sample:db.prepare(sql+' LIMIT 20').all()}});db.exec('COMMIT');return {ok:checks.every(x=>!x.count),checks}}finally{db.close()}}
if(require.main===module){try{if(!process.argv[2])throw Error('Usage: node server/check-data.cjs DATABASE');const report=auditData(process.argv[2]);console.log(JSON.stringify(report,null,2));if(!report.ok)process.exitCode=2}catch(e){console.error(e.message);process.exitCode=1}}
module.exports={auditData};
