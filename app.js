function el(tag,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;}
const $=id=>document.getElementById(id);
function save(name,text){
  const a=el('a');a.download=name;
  a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
$('upload').onclick=()=>$('file').click();
const source=$('source');
let current,revision=0,originLabel='虚构样例';
function clearReport(note='内容已改动，请重新检测。'){
  revision++; current=null;$('results').replaceChildren();$('count').textContent=note;$('export').disabled=true;
}
function inspect(){
  clearReport();
  try{
    current=audit(source.value);
    const hits=current.rows.filter(r=>r.state==='发现').length;
    $('count').textContent=originLabel+' · '+current.rows.length+' 项检查 · '+hits+' 项发现线索 · 其余请按场景复核';
    $('export').disabled=false;
    for(const row of current.rows){
      const item=el('article'),heading=el('h2',row.label),tag=el('span',row.state);
      tag.className=row.state==='发现'?'ok':'warn';heading.append(tag);
      item.append(heading,el('p',row.proof),el('b',row.tip));$('results').append(item);
    }
  }catch(e){clearReport(e.message);}
}
$('run').onclick=inspect;
$('example').onclick=()=>{$('url').value='';originLabel='虚构样例';source.value=data.example;inspect();};
source.oninput=()=>{$('url').value='';originLabel='手动输入';clearReport();};
$('file').onchange=async e=>{
  const file=e.target.files[0]; if(!file)return;
  clearReport('正在读取文件…');source.value='';e.target.value='';
  const now=revision;
  if(file.size>LIMIT)return clearReport('文件超过 2 MiB。');
  try{const html=await file.text();if(now!==revision)return;$('url').value='';originLabel='本地文件';source.value=html;inspect();}
  catch{if(now===revision)clearReport('读取失败，请重新选择。');}
};
$('url').oninput=()=>{if(originLabel==='虚构样例')source.value='';clearReport('点击读取网址。下方检测按钮只分析文本框里的源码。');};
$('fetch').onclick=async()=>{
  clearReport('正在读取网址…');source.value='';
  const now=revision;
  try{
    const u=new URL($('url').value);
    if(!/^https?:$/.test(u.protocol)||u.username||u.password)throw Error();
    const response=await fetch(u,{signal:AbortSignal.timeout(12000),referrerPolicy:'no-referrer',credentials:'omit',redirect:'error'});
    if(now!==revision)return;
    if(!response.ok)return clearReport('HTTP '+response.status+'，未获得可分析的页面。');
    if(!/text\/html|application\/xhtml/i.test(response.headers.get('content-type')||''))return clearReport('响应不是 HTML。');
    const reader=response.body.getReader(), decoder=new TextDecoder();
    let size=0,html='';
    for(;;){
      const {value,done}=await reader.read();
      if(now!==revision){reader.cancel();return;}
      if(done)break;
      size+=value.length;
      if(size>LIMIT){reader.cancel();return clearReport('页面超过 2 MiB。');}
      html+=decoder.decode(value,{stream:true});
    }
    originLabel=u.hostname;source.value=html+decoder.decode();inspect();
  }catch{if(now===revision)clearReport('浏览器无法读取。请检查网址、跨域限制或重定向，改用最终网址、上传 HTML 或运行 CLI。');}
};
$('export').onclick=()=>{if(current)save('geo-audit.txt',originLabel+'\n'+report(current));};
$('example').click();
