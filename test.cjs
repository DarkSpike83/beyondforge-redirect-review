'use strict';
const fs=require("node:fs"), assert=require("node:assert/strict"), processRun=require('node:child_process').spawnSync;
const trace=require('./classifier.cjs'), base=require('./pass.json');
const a=base.plan[0].source,b=base.plan[0].expected;
function judge(current,reason){
 const item=trace({first:()=>({json:{plan:base.plan,current}})})[0].json;
 assert.equal(item.rows[0].current,reason);assert.equal(item.decision,reason==='correct'?'PASS':'REVIEW');
}
for (const status of [301,302,303,307,308])judge([{url:a,status,location:b},{url:b,status:200}],status===301||status===308?'correct':'temporary redirect');
judge([{url:a,status:404}],'HTTP 404');judge([],'missing observation');
judge([{url:a,status:301,location:a}],'loop');judge([{url:a,status:301}],'missing location');
judge([...base.current,base.current[1]],'ambiguous capture');
judge([{url:a,status:200}],'wrong destination');
for(const [file,out] of [['pass.json',0],['review.json',1],['../bad.json',2],['README.md',2]]){
 const env={...process.env,GITHUB_WORKSPACE:process.cwd(),BF_EXPORT:file,GITHUB_OUTPUT:''};
 const p=processRun(process.execPath,['check.cjs'],{env,encoding:'utf8'});assert.equal(p.status,out);assert(!/https?:/.test(p.stdout+p.stderr));
}
console.log("15 redirect checks passed");
