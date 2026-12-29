'use strict';
// Copy only evidence from a single current-source UAT run. Never copies databases or credentials intentionally.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const {inventory}=require('./qa-evidence.cjs'),{sourceFingerprint}=require('./source-fingerprint.cjs'),{assess,template}=require('./acceptance.cjs');
const pkg=require('../package.json');
function collect(run,destination){
 run=path.resolve(run);destination=path.resolve(destination);
 if(destination===run||destination.startsWith(run+path.sep))throw Error('Destination must be outside UAT run');
 const index=inventory(run),summary=JSON.parse(fs.readFileSync(path.join(run,'summary.json'),'utf8'));
 if(summary.version!==pkg.version||summary.sourceFingerprint!==sourceFingerprint()||summary.finishedFingerprint!==sourceFingerprint())throw Error('Stale source or version; rerun UAT');
 if(fs.existsSync(destination))throw Error('Destination already exists; choose a new directory');
 fs.mkdirSync(destination,{recursive:false});
 try{
  for(const entry of [index.summary,...index.logs,...index.screenshots]){const file=path.join(run,entry.path),data=fs.readFileSync(file);if(data.length!==entry.bytes||createHash('sha256').update(data).digest('hex')!==entry.sha256)throw Error('Evidence changed during collection: '+entry.path);const target=path.join(destination,entry.path);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,data,{flag:'wx'})}
  const result=assess(summary);const write=(name,data)=>fs.writeFileSync(path.join(destination,name),JSON.stringify(data,null,2)+'\n',{flag:'wx'});
  write('QA-EVIDENCE.json',index);write('ACCEPTANCE.json',result);write('ACCEPTANCE-TEMPLATE.json',template(result.technical));
  fs.writeFileSync(path.join(destination,'READ-ME.txt'),'Synthetic QA evidence only. Review logs and screenshots for sensitive information before sharing. Do not add real customer data, database files, credentials or unrelated files. A blocked assessment is not release approval.\n',{flag:'wx'});
  return {destination,logs:index.logs.length,screenshots:index.screenshots.length,technicalGate:result.technical.technicalGate,assessment:result.assessment,releaseApproved:false};
 }catch(e){fs.rmSync(destination,{recursive:true,force:true});throw e}
}
if(require.main===module){try{if(process.argv.length!==4)throw Error('Usage: node tools/qa-handover.cjs UAT_RUN_DIRECTORY NEW_DESTINATION_DIRECTORY');console.log(JSON.stringify(collect(process.argv[2],process.argv[3]),null,2))}catch(e){console.error(e.message);process.exitCode=1}}
module.exports={collect};
