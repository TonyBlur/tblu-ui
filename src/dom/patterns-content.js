const textNode=(doc,value)=>doc.createTextNode(String(value));
export const contentCoverage=Object.freeze([{ids:[105,107,108,109,110],level:'local-pattern',limits:'Sample metrics and documented safe Markdown subset. Optional professional engines are exported separately.'}]);

export function normalizeChartData(value) {
  if(!Array.isArray(value?.labels)||!value.labels.length||value.labels.length>1000||value.labels.some(label=>typeof label!=='string'||label.length>100))throw new TypeError('Chart labels must contain 1–1000 short strings.');
  if(!Array.isArray(value.series)||!value.series.length||value.series.length>10)throw new TypeError('Charts require 1–10 series.');
  const ids=new Set();
  const series=value.series.map((item,index)=>{
    const id=String(item.id??index),name=String(item.name??id);if(!id||ids.has(id))throw new TypeError('Chart series IDs must be unique.');ids.add(id);
    if(!Array.isArray(item.values)||item.values.length!==value.labels.length||item.values.some(number=>number!==null&&!Number.isFinite(number)))throw new TypeError('Chart values must be finite numbers or null, matching the labels.');
    return {id,name,values:[...item.values]};
  });
  return {labels:[...value.labels],series};
}

/** Small SVG line/bar geometry. Missing values create gaps, never invented zeroes. */
export function chartGeometry(value,{width=600,height=220,visible}={}) {
  const data=normalizeChartData(value),shown=data.series.filter(series=>!visible||visible.includes(series.id));
  if(!Number.isFinite(width)||width<100||!Number.isFinite(height)||height<80)throw new RangeError('Chart dimensions are too small.');
  const values=shown.flatMap(series=>series.values.filter(Number.isFinite));
  const min=Math.min(0,...values),rawMax=Math.max(0,...values),max=rawMax===min?min+1:rawMax;
  const left=46,right=16,top=16,bottom=38,plotWidth=width-left-right,plotHeight=height-top-bottom;
  const y=value=>top+(max-value)/(max-min)*plotHeight,x=index=>data.labels.length===1?left+plotWidth/2:left+index/(data.labels.length-1)*plotWidth;
  const series=shown.map((item,seriesIndex)=>{
    let connected=false,path='';const points=[];
    item.values.forEach((value,index)=>{if(value===null){connected=false;return;}const point={index,value,x:x(index),y:y(value)};points.push(point);path+=`${connected?'L':'M'}${point.x.toFixed(2)},${point.y.toFixed(2)} `;connected=true;});
    const slot=plotWidth/data.labels.length,barWidth=Math.min(36,slot*.72/Math.max(1,shown.length));
    const bars=points.map(point=>({index:point.index,value:point.value,x:left+slot*(point.index+.5)+(seriesIndex-(shown.length-1)/2)*barWidth-barWidth/2,y:Math.min(y(0),point.y),width:barWidth*.88,height:Math.abs(point.y-y(0))}));
    return {...item,points,path:path.trim(),bars};
  });
  return {width,height,min,max,left,top,plotWidth,plotHeight,baseline:y(0),series};
}

function dom(doc) {
  const el=(tag,className,text)=>{const node=doc.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=String(text);return node;};
  return {el};
}

function inlineMarkdown(doc,text) {
  const fragment=doc.createDocumentFragment(),pattern=/(\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)]+)\))/g;let cursor=0;
  for(const match of text.matchAll(pattern)){
    fragment.append(textNode(doc,text.slice(cursor,match.index)));let node;
    if(match[2]!==undefined){node=doc.createElement('strong');node.textContent=match[2];}
    else if(match[3]!==undefined){node=doc.createElement('code');node.textContent=match[3];}
    else{let url;try{url=new URL(match[5]);}catch{}if(url&&['https:','http:','mailto:'].includes(url.protocol)){node=doc.createElement('a');node.textContent=match[4];node.href=url.href;node.rel='noopener noreferrer';}else node=textNode(doc,match[0]);}
    fragment.append(node);cursor=match.index+match[0].length;
  }
  fragment.append(textNode(doc,text.slice(cursor)));return fragment;
}

/** Safe, limited Markdown renderer: no raw HTML, embedded media or HTML insertion. */
export function renderMarkdown(document,value) {
  const text=String(value??'');if(text.length>100000)throw new RangeError('Markdown preview is limited to 100,000 characters.');
  const root=document.createElement('div');root.className='tblu-prose';let paragraph=[],list=null,code=null;
  const flush=()=>{if(paragraph.length){const node=document.createElement('p');node.append(inlineMarkdown(document,paragraph.join(' ')));root.append(node);paragraph=[];}list=null;};
  for(const line of text.replace(/\r\n/g,'\n').split('\n')){
    if(/^```/.test(line)){flush();if(code)code=null;else{const pre=document.createElement('pre');pre.className='tblu-code';code=document.createElement('code');pre.append(code);root.append(pre);}continue;}
    if(code){code.append(textNode(document,`${line}\n`));continue;}
    if(!line.trim()){flush();continue;}
    const heading=/^(#{1,3})\s+(.+)$/.exec(line),bullet=/^[-*]\s+(.+)$/.exec(line);
    if(heading){flush();const node=document.createElement(`h${heading[1].length}`);node.append(inlineMarkdown(document,heading[2]));root.append(node);}
    else if(bullet){if(paragraph.length)flush();if(!list){list=document.createElement('ul');root.append(list);}const li=document.createElement('li');li.append(inlineMarkdown(document,bullet[1]));list.append(li);}
    else if(line.startsWith('> ')){flush();const quote=document.createElement('blockquote');quote.append(inlineMarkdown(document,line.slice(2)));root.append(quote);}
    else{list=null;paragraph.push(line);}
  }
  flush();return root;
}

/** Lazy engine boundary. The factory must return a destroyable engine, not markup only. */
export function createIntegrationSlot(host,{label='Professional engine'}={}) {
  if(!host?.ownerDocument)throw new TypeError('Integration slot requires an Element');
  const {el}=dom(host.ownerDocument),root=el('div','tblu-stack tblu-integration-slot'),status=el('p','tblu-muted',`${label}: not connected`),target=el('div','tblu-integration-target');status.setAttribute('role','status');root.append(status,target);host.append(root);
  let current,abort,generation=0,destroyed=false;
  const detach=async()=>{generation++;abort?.abort();abort=null;const previous=current;current=null;try{await previous?.destroy();}finally{target.replaceChildren();if(!destroyed)status.textContent=`${label}: not connected`;}};
  return {element:root,target,async attach(factory,options={}){
    if(destroyed)throw new Error('Integration slot was destroyed');if(typeof factory!=='function')throw new TypeError('Engine adapter must be a function');
    const token=++generation;abort?.abort();const previous=current;current=null;abort=new AbortController();const signal=abort.signal;
    await previous?.destroy();if(destroyed||token!==generation)return false;target.replaceChildren();status.textContent=`${label}: connecting`;
    let instance,released=false;
    const release=async()=>{if(released||typeof instance?.destroy!=='function')return;released=true;await instance.destroy();};
    try{instance=await factory(target,{...options,signal});if(!instance||typeof instance.destroy!=='function')throw new TypeError('Engine adapter must return { destroy() }');if(destroyed||token!==generation){await release();return false;}current=instance;status.textContent=`${label}: connected`;return true;}
    catch(error){if(instance!==current)await release();if(!destroyed&&token===generation){target.replaceChildren();status.textContent=`${label}: ${error.message}`;}throw error;}
  },detach,async destroy(){if(destroyed)return;destroyed=true;try{await detach();}finally{root.remove();}}};
}
