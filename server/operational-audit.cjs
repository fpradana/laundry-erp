'use strict';
// Read-only active workflow integrity checks; no automatic repair.
const {DatabaseSync}=require('node:sqlite');
const {finance}=require('./finance.cjs');
function operationalAudit(file){const db=new DatabaseSync(file,{readOnly:true});try{
 db.exec('PRAGMA busy_timeout=5000; BEGIN');
 const get=(s,...a)=>db.prepare(s).get(...a),all=(s,...a)=>db.prepare(s).all(...a),must=(ok,msg)=>{if(!ok)throw Error(msg)};
 const checks=[];const sql=(rule,query)=>checks.push({rule,count:get('SELECT count(*) n FROM ('+query+')').n,sample:all('SELECT * FROM ('+query+') LIMIT 20')});
 sql('active_machine_duplicate',"SELECT tenant,machine AS id FROM batches WHERE status='active' GROUP BY tenant,machine HAVING COUNT(*)>1");
 sql('active_batch_machine',"SELECT b.tenant,b.id FROM batches b JOIN machines m ON m.tenant=b.tenant AND m.id=b.machine WHERE b.status='active' AND (b.outlet<>m.outlet OR m.status<>'ready' OR b.finished IS NOT NULL)");
 sql('active_batch_orders',"SELECT b.tenant,b.id FROM batches b JOIN machines m ON m.tenant=b.tenant AND m.id=b.machine LEFT JOIN batch_orders bo ON bo.tenant=b.tenant AND bo.batch=b.id LEFT JOIN orders o ON o.tenant=bo.tenant AND o.id=bo.order_id WHERE b.status='active' GROUP BY b.tenant,b.id HAVING COUNT(bo.order_id)=0 OR SUM(CASE WHEN o.outlet<>b.outlet OR o.stage<>CASE m.kind WHEN 'washer' THEN 'Cuci' ELSE 'Kering' END THEN 1 ELSE 0 END)>0");
 sql('active_batch_load',"SELECT b.tenant,b.id FROM batches b WHERE b.status='active' AND (b.load<>(SELECT COALESCE(SUM(ROUND(l.qty*1000)),0) FROM batch_orders bo JOIN order_lines l ON l.tenant=bo.tenant AND l.order_id=bo.order_id WHERE bo.tenant=b.tenant AND bo.batch=b.id) OR EXISTS(SELECT 1 FROM batch_orders bo JOIN order_lines l ON l.tenant=bo.tenant AND l.order_id=bo.order_id WHERE bo.tenant=b.tenant AND bo.batch=b.id AND l.unit<>'kg'))");
 sql('active_batch_capacity',"SELECT b.tenant,b.id FROM batches b JOIN machines m ON m.tenant=b.tenant AND m.id=b.machine WHERE b.status='active' AND b.load>m.capacity");
 sql('active_order_duplicate',"SELECT bo.tenant,bo.order_id AS id FROM batch_orders bo JOIN batches b ON b.tenant=bo.tenant AND b.id=bo.batch WHERE b.status='active' GROUP BY bo.tenant,bo.order_id HAVING COUNT(*)>1");
 sql('active_delivery_duplicate',"SELECT tenant,order_id AS id FROM deliveries WHERE status IN ('scheduled','enroute') GROUP BY tenant,order_id HAVING COUNT(*)>1");
 sql('active_delivery_order',"SELECT d.tenant,d.id FROM deliveries d JOIN orders o ON o.tenant=d.tenant AND o.id=d.order_id WHERE d.status IN ('scheduled','enroute') AND (d.outlet<>o.outlet OR o.stage<>CASE d.kind WHEN 'pickup' THEN 'Diterima' ELSE 'Siap diambil' END)");
 sql('active_batch_delivery_overlap',"SELECT DISTINCT bo.tenant,bo.order_id AS id FROM batch_orders bo JOIN batches b ON b.tenant=bo.tenant AND b.id=bo.batch JOIN deliveries d ON d.tenant=bo.tenant AND d.order_id=bo.order_id WHERE b.status='active' AND d.status IN ('scheduled','enroute')");
 for(const [rule,query] of Object.entries(require('./inventory-integrity.cjs').rules))sql(rule,query);
 sql('journal_reversal_integrity',`SELECT r.tenant,r.original AS id FROM journal_reversals r JOIN manual_journals a ON a.tenant=r.tenant AND a.id=r.original JOIN manual_journals b ON b.tenant=r.tenant AND b.id=r.reversal WHERE r.original=r.reversal OR a.outlet<>b.outlet OR a.amount<>b.amount OR a.debit<>b.credit OR a.credit<>b.debit OR EXISTS(SELECT 1 FROM journal_reversals x WHERE x.tenant=r.tenant AND x.original=r.reversal) OR EXISTS(SELECT 1 FROM claim_payouts p WHERE p.tenant=r.tenant AND p.journal=r.original)`);
 const active='NOT EXISTS(SELECT 1 FROM statement_releases r WHERE r.tenant=m.tenant AND r.match_id=m.id)';
 sql('statement_duplicate_row',`SELECT m.tenant,m.row_id AS id FROM statement_matches m WHERE ${active} GROUP BY m.tenant,m.row_id HAVING COUNT(*)>1`);
 sql('statement_duplicate_source',`SELECT m.tenant,m.source AS id,s.account FROM statement_matches m JOIN statement_rows s ON s.tenant=m.tenant AND s.id=m.row_id WHERE ${active} GROUP BY m.tenant,s.account,m.source HAVING COUNT(*)>1`);
 sql('statement_void_active_match',`SELECT m.tenant,m.id FROM statement_matches m JOIN statement_voids v ON v.tenant=m.tenant AND v.row_id=m.row_id WHERE ${active}`);
 const F=finance({get,all,must});let count=0;const sample=[];
 for(const {tenant} of all(`SELECT DISTINCT m.tenant FROM statement_matches m WHERE ${active}`)){
  const entries=new Map(F.ledger(tenant).entries.map(e=>[e.id,e]));
  for(const m of all(`SELECT m.*,s.outlet,s.account,s.day,s.amount AS imported_amount FROM statement_matches m JOIN statement_rows s ON s.tenant=m.tenant AND s.id=m.row_id WHERE m.tenant=? AND ${active}`,tenant)){
   const e=entries.get(m.source);const signed=e&&(e.debit===m.account?e.amount:e.credit===m.account?-e.amount:null);const day=e&&Number.isFinite(Date.parse(e.at))?new Date(Date.parse(e.at)+7*3600000).toISOString().slice(0,10):null;
   if(!e||e.outlet!==m.outlet||e.at!==m.source_at||signed!==m.amount||m.amount!==m.imported_amount||day!==m.day){count++;if(sample.length<20)sample.push({tenant,id:m.id,source:m.source})}
  }
 }
 checks.push({rule:'statement_source_drift',count,sample});db.exec('COMMIT');return {ok:checks.every(c=>c.count===0),checks};
}finally{db.close()}}
if(require.main===module){try{if(process.argv.length!==3)throw Error('Usage: node server/operational-audit.cjs DATABASE');const r=operationalAudit(process.argv[2]);console.log(JSON.stringify(r,null,2));if(!r.ok)process.exitCode=2}catch(e){console.error(e.message);process.exitCode=1}}
module.exports={operationalAudit};
