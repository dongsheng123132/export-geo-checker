#!/usr/bin/env node
'use strict';
// Local CLI for one owner-supplied URL or file. Do not expose as a public proxy.
const fs=require('node:fs');
const {audit,report,LIMIT}=require('./engine');
const args=process.argv.slice(2);
const json=args.includes('--json')||!process.stdout.isTTY;
function fail(code,message){
  process.exitCode=code;
  if(json)console.log(JSON.stringify({ok:false,error:message}));
  else console.error(message);
}
async function main(){
  const params=args.filter(a=>!['--json','--no-input'].includes(a));
  if(params[0]==='--help')return console.log('node cli.js <https://site/product | file.html> [--json]');
  if(params.length!==1||params[0].startsWith('-'))return fail(2,'Specify one URL or local HTML file');
  const [target]=params;
  let html,robots='',status=null;
  if(/^[a-z]+:\/\//i.test(target)){
    let url;
    try{url=new URL(target);}catch{return fail(2,'Invalid URL');}
    if(!['http:','https:'].includes(url.protocol)||url.username||url.password)return fail(3,'Only credential-free HTTP(S) allowed');
    const res=await fetch(url,{signal:AbortSignal.timeout(12000),redirect:'error',headers:{accept:'text/html,application/xhtml+xml'}});
    status=res.status;
    if(!res.ok)return fail(4,'HTTP '+status+'; no readable page');
    if(!/text\/html|application\/xhtml/i.test(res.headers.get('content-type')||''))return fail(4,'Expected HTML');
    robots=res.headers.get('x-robots-tag')||'';
    const chunks=[];let size=0;
    for await(const chunk of res.body){
      size+=chunk.length;
      if(size>LIMIT)return fail(4,'Page exceeds 2 MiB');
      chunks.push(chunk);
    }
    html=Buffer.concat(chunks).toString('utf8');
  }else{
    const stat=fs.statSync(target);
    if(!stat.isFile()||stat.size>LIMIT)return fail(4,'Expected a regular HTML file up to 2 MiB');
    html=fs.readFileSync(target,'utf8');
  }
  const result=audit(html,{robots});
  console.log(json?JSON.stringify({ok:true,http_status:status,...result}):report(result));
}
main().catch(e=>fail(4,e.name==='TimeoutError'?'Timed out':'Cannot read HTML; check the final URL, file, response and network.'));
