'use strict';
const fs=require('node:fs'),path=require('node:path');
const check=require('./classifier.cjs');
function output(decision,issues,missing,rows) {
  const values = {decision};
  if (Number.isSafeInteger(issues)) {
    Object.assign(values,{issues,missing});
    for(const [name,state] of Object.entries({changed:'different wrong target',repeated:'same wrong target',introduced:'new wrong target',repaired:'fixed target',incomplete:'insufficient evidence',stable:'same correct target'})){
      values[name]=rows.filter(r=>r.targetChange===state).length;
    }
  }
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT,
    Object.entries(values).map(([k,v])=>k+'='+v+'\n').join(''));
}
try {
  const base=fs.realpathSync(process.env.GITHUB_WORKSPACE||process.cwd());
  const raw=process.env.BF_EXPORT||process.argv[2];
  if (!raw || path.isAbsolute(raw) || raw.split(/[\\/]/).includes('..')) throw Error();
  const file=fs.realpathSync(path.resolve(base,raw)), rel=path.relative(base,file);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) throw Error();
  const st=fs.statSync(file);
  if(!st.isFile() || st.size>8000000) throw Error();
  const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(fs.readFileSync(file)));
  if (!Array.isArray(data.current)||Object.keys(data).some(k=>!['current','previous','plan'].includes(k))) throw Error();
  for(const rows of [data.current,data.previous||[]])for(const x of rows)
    if (x.location!==undefined && typeof x.location!=='string') throw Error();
  const result=check({first:()=>({json:data})},true)[0].json;
  const issues=result.rows.filter(x=>x.priority===1).length;
  const gaps=result.rows.filter(x=>x.priority===2).length;
  output(result.decision,issues,gaps,result.rows);
  console.log(result.decision+' | checked '+result.rows.length+' | investigate '+issues+' | collect '+gaps);
  if(result.decision!=='PASS') process.exitCode=1;
} catch {
  output('INVALID');
  console.error('INVALID | Check the workspace path, UTF-8 encoding, size and field names.');
  process.exitCode=2;
}
