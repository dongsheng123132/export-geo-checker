'use strict';
const fs=require('node:fs');
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const data=fs.existsSync(__dirname+'/data.json')?JSON.parse(read('data.json')):{example:read('example.html')};
const script=read('engine.js')+'\nconst data='+JSON.stringify(data).replace(/</g,'\\u003c')+';\n'+read('app.js');
const page=read('page.html').replace('<!-- CSS -->',()=>'<style>\n'+read('style.css')+'</style>')
  .replace('<!-- JS -->',()=>'<script>\n'+script+'</script>');
fs.writeFileSync(__dirname+'/index.html',page);
