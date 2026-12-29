'use strict';
const defaults=Object.freeze({enabled:true,minPoints:10,maxPercent:100,version:null});
function policy(get,tenant){const r=get('SELECT enabled,min_points,max_percent,version FROM redemption_policy WHERE tenant=?',tenant);return r?{enabled:!!r.enabled,minPoints:r.min_points,maxPercent:r.max_percent,version:r.version}:{...defaults}}
function valid(p){return typeof p.enabled==='boolean'&&Number.isSafeInteger(p.minPoints)&&p.minPoints>=10&&p.minPoints<=100000&&p.minPoints%10===0&&Number.isSafeInteger(p.maxPercent)&&p.maxPercent>=1&&p.maxPercent<=100}
module.exports={policy,valid,defaults};
