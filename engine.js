'use strict';
// Bounded static-source checks, no DOM insertion, script execution or secondary fetches.
const LIMIT=2*1024*1024;
function attr(tag,name){
  const rx=/\s([:\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+))/g;
  for(const item of tag.matchAll(rx))if(item[1].toLowerCase()===name)return (item[2]??item[3]??item[4]).trim();
  return '';
}
function plain(html) {
  return html.replace(/<[^<>]*>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/&amp;/gi,'&').replace(/\s+/g,' ').trim();
}
function hasProduct(node){
  if(!node||typeof node!=='object')return false;
  if(Array.isArray(node))return node.some(hasProduct);
  return [node['@type']].flat().includes('Product')||hasProduct(node['@graph'])||hasProduct(node.mainEntity);
}
function audit(input,headers={}) {
  if(typeof input!=='string'||input.length>LIMIT)throw Error('请使用不超过 2 MiB 的 HTML。');
  const source=input.replace(/<!--[\s\S]*?-->/g,'');
  let broken=0,product=false;
  const clean=source.replace(/<(script|style|template|noscript)\b([^<>]*)>([\s\S]*?)<\/\1\s*>/gi,(_,tag,attrs,body)=>{
    if(tag.toLowerCase()==='script'&&attr(' '+attrs,'type').toLowerCase()==='application/ld+json'){
      try{if(hasProduct(JSON.parse(body)))product=true;}catch{broken++;}
    }
    return ' ';
  });
  const tags=name=>Array.from(clean.matchAll(new RegExp('<'+name+'\\b[^<>]*>','gi')),m=>m[0]);
  const title=plain(clean.match(/<title\b[^<>]*>([\s\S]*?)<\/title\s*>/i)?.[1]||'');
  const body=plain(clean.replace(/<head\b[^<>]*>[\s\S]*?<\/head\s*>/i,' '));
  if(!/<(?:html|title|body|main|h1|article|p|div)\b/i.test(clean)||(!body&&!title))throw Error('未读到可分析的 HTML，请检查来源。');
  const metas=tags('meta'), links=tags('link');
  const meta=name=>metas.filter(t=>name.test(attr(t,'name'))).map(t=>attr(t,'content')).join(' ').trim();
  const robots=[meta(/^(robots|googlebot)$/i),headers.robots||''].join(' ').trim();
  const absolute=u=>{try{return ['http:','https:'].includes(new URL(u).protocol);}catch{return false;}};
  const canon=links.filter(t=>attr(t,'rel').toLowerCase().split(/\s+/).includes('canonical')).map(t=>attr(t,'href'));
  const langs=links.filter(t=>/\balternate\b/i.test(attr(t,'rel'))&&attr(t,'hreflang')&&absolute(attr(t,'href'))).map(t=>attr(t,'hreflang'));
  const h1=Array.from(clean.matchAll(/<h1\b[^<>]*>([\s\S]*?)<\/h1\s*>/gi),m=>plain(m[1]));
  const rows=[];
  const add=(label,hit,proof,tip,missing='复核')=>rows.push({label,state:hit?'发现':missing,proof:(proof||'未在静态源码中找到').slice(0,140),tip});
  add('页面标题',title,title,'写出产品、用途和目标买家。');
  add('主标题',h1.length===1&&h1[0],h1.join(' / '),'检查标题层次和实际产品是否对应。');
  const desc=meta(/^description$/i);
  add('搜索摘要',desc,desc,'给采购一个继续阅读的具体理由。');
  const language=attr(tags('html')[0]||'','lang');
  add('页面语言',language,language,'检查声明是否与正文语言相符。');
  add('规范地址',canon.length===1&&absolute(canon[0]),canon.join(' / '),'核对 canonical 指向的实际产品，优先完整网址。');
  add('多语版本',langs.length>0,langs.join(', '),'只在有不同语言或地区版本时检查双向关联。','按需');
  const blocked=/\b(noindex|none)\b/i.test(robots);
  add('索引限制',false,robots||'未见显式限制，收录状态未知','复查 robots 指令的适用对象、响应头和站长平台。',blocked?'限制':'未知');
  add('产品结构化数据',product&&!broken,(product?'Product ':'')+(broken?'无法解析的 JSON-LD 块 '+broken:''),'仅核对 JSON-LD 线索，字段、价格和可见正文仍需逐项核实。','按需');
  function signal(label,re,tip){
    const m=re.exec(body);
    add(label,m,m&&body.slice(Math.max(0,m.index-18),m.index+m[0].length+34),tip);
  }
  signal('起订量',/(?:\bmoq\b|minimum order(?: quantity)?|起订量)[^\d.。]{0,24}\d[\d,]*/i,'说明每个规格的最小数量、单位和打样例外。');
  signal('交期与单位',/(?:lead time|dispatch|ship(?:ping)?|交期|寄出)[^。.!?]{0,45}?\d+\s*(?:(?:working|business|calendar)\s*)?(?:days?|weeks?|个?工作日|天|周)/i,'写清起算点、工作日或自然日、寄出或到货。');
  signal('首件与打样',/\b(?:samples?|prototype|first article)\b|首件|打样/i,'列出首件费用、确认规则和余量安排。');
  signal('规格与公差',/(?:±\s*)?\d+(?:\.\d+)?\s*(?:mm\b|cm\b|毫米|μm\b|英寸)/i,'为关键尺寸标注单位、允许偏差和图纸版次。');
  signal('检验资料',/inspection report|test report|dimensional report|检测报告|检验报告|尺寸报告/i,'说明可提供的报告种类与交付时间。');
  const contact=tags('a').map(t=>attr(t,'href')).find(u=>/^(?:mailto:|tel:).+|contact|inquiry|request[-_]?quote/i.test(u)&&!/^(javascript|data):/i.test(u));
  add('询价入口',contact||tags('form').length,contact||(tags('form').length?'表单，需实测提交':''),'实际点击一次，核对收件人和询价必填项。');
  return {title:title.slice(0,160),text_length:body.length,rows};
}
function report(result){
  return [result.title||'未命名页面','静态正文字符数 '+result.text_length,'发现表示存在文本或标签，需人工确认。',...result.rows.map(r=>[r.label,r.state,r.proof,r.tip].join(' | '))].join('\n');
}
if(typeof module!=='undefined')module.exports={audit,report,LIMIT};
