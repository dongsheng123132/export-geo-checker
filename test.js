const test=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs');
const {audit,report}=require('./engine');
const page=fs.readFileSync(__dirname+'/example.html','utf8');
const states=x=>Object.fromEntries(x.rows.map(r=>[r.label,r.state]));
test('Distinguish promises from concrete terms',()=>{
  const a=audit(page);
  assert.equal(a.rows.length,14);
  assert.equal(states(a)['起订量'],'发现');
  assert.equal(states(a)['交期与单位'],'复核');
  assert.equal(states(a)['产品结构化数据'],'发现');
  assert.match(report(a),/50 units/);
});
test('Ignore hidden script text, preserve unknowns',()=>{
  let a=audit('<html><script>MOQ 90, 5 mm</script><h1>Get a quote</h1></html>');
  assert.equal(states(a)['起订量'],'复核');
  assert.equal(states(a)['索引限制'],'未知');
  assert.throws(()=>audit('Forbidden'));
  assert.throws(()=>audit(''));
});
test('Index restrictions from page and HTTP, invalid markup',()=>{
  assert.equal(states(audit(page,{robots:'noindex'}))['索引限制'],'限制');
  assert.equal(states(audit('<meta name=robots content=noindex>'+page))['索引限制'],'限制');
  assert.equal(states(audit(page.replace('"Product"','oops')))['产品结构化数据'],'按需');
});
test('Lead times with units and graph nodes',()=>{
  const a=audit('<h1>Test</h1><p>Lead time 7 working days</p><script type="application/ld+json">{"@graph":[{"@type":"Product"}]}</script>');
  assert.equal(states(a)['交期与单位'],'发现');
  assert.equal(states(a)['产品结构化数据'],'发现');
});
test('CLI exits clearly without network or readable data',()=>{
  const run=(...args)=>require('node:child_process').spawnSync(process.execPath,[__dirname+'/cli.js',...args,'--json'],{encoding:'utf8',timeout:3000});
  assert.equal(run().status,2);
  assert.equal(run('ftp://example.org').status,3);
  assert.equal(run('missing-file').status,4);
  const good=run(__dirname+'/example.html');
  assert.equal(good.status,0);
  assert.equal(JSON.parse(good.stdout).rows.length,14);
});
