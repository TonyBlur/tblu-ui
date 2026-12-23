export const collectionCoverage=Object.freeze(['59','60','61','63','65','66','67','69','70','86','87','88','89','90','91','92','93','94']);

/** Typed local filter data only: no eval, SQL or code generation. */
export function evaluateQuery(item,query) {
  if(!query)return true;
  if(Array.isArray(query.rules)){if(!['and','or'].includes(query.operator))throw new RangeError('Unknown query join');return query.operator==='or'?query.rules.some(rule=>evaluateQuery(item,rule)):query.rules.every(rule=>evaluateQuery(item,rule));}
  const value=item[query.field];
  switch(query.operator){
    case 'contains':return String(value??'').toLocaleLowerCase().includes(String(query.value??'').toLocaleLowerCase());
    case 'equals':return String(value??'')===String(query.value??'');
    case 'greater':return Number.isFinite(Number(value))&&Number.isFinite(Number(query.value))&&Number(value)>Number(query.value);
    case 'less':return Number.isFinite(Number(value))&&Number.isFinite(Number(query.value))&&Number(value)<Number(query.value);
    default:throw new RangeError('Unknown query operator');
  }
}
export function fileAcceptance(file,{accept='',maxBytes=10*1024*1024}={}) {
  if(file.size>maxBytes)return `File exceeds ${Math.round(maxBytes/1024/1024)} MB`;
  const rules=accept.split(',').map(rule=>rule.trim().toLocaleLowerCase()).filter(Boolean),name=String(file.name).toLocaleLowerCase(),type=String(file.type).toLocaleLowerCase();
  if(rules.length&&!rules.some(rule=>rule.startsWith('.')?name.endsWith(rule):rule.endsWith('/*')?type.startsWith(rule.slice(0,-1)):type===rule))return 'File type is not accepted';
  return null;
}

/** Stable identities, selection, filtering and sorting. Rendering and persistence are caller-owned. */
export function mountCollection(host,{items=[],getId=item=>item.id,onChange}={}) {
  let data=[],selected=new Set(),query=null,sort=null,stopped=false;
  const validate=value=>{if(!Array.isArray(value))throw new TypeError('Collection items must be an array');const ids=value.map(getId);if(ids.some(id=>id===undefined||id===null)||new Set(ids).size!==ids.length)throw new TypeError('Collection identities must be unique');return [...value];};
  data=validate(items);
  const snapshot=()=>({items:data.filter(item=>evaluateQuery(item,query)).sort((a,b)=>sort?String(a[sort.field]??'').localeCompare(String(b[sort.field]??''),undefined,{numeric:true})*(sort.direction==='descending'?-1:1):0),selected:new Set(selected),query,sort});
  const emit=()=>{if(stopped)return;const value=snapshot();host.dispatchEvent(new host.ownerDocument.defaultView.CustomEvent('tblu-collection-change',{bubbles:true,detail:value}));onChange?.(value);};
  return {getState:snapshot,setItems(value){data=validate(value);selected=new Set([...selected].filter(id=>data.some(item=>getId(item)===id)));emit();},select(id,value=true){if(!data.some(item=>getId(item)===id))throw new RangeError('Unknown collection identity');value?selected.add(id):selected.delete(id);emit();},selectAll(value=true){snapshot().items.forEach(item=>value?selected.add(getId(item)):selected.delete(getId(item)));emit();},setQuery(value){query=value;emit();},setSort(field,direction='ascending'){sort=field?{field,direction}:null;emit();},move(id,index){const old=data.findIndex(item=>getId(item)===id);if(old<0)throw new RangeError('Unknown collection identity');const next=[...data],[item]=next.splice(old,1);next.splice(Math.max(0,Math.min(next.length,index)),0,item);data=next;sort=null;emit();},destroy(){stopped=true;selected.clear();}};
}

export function validateFileTree(items) {
  if(!Array.isArray(items)||items.some(item=>typeof item.id!=='string'||!item.id||typeof item.name!=='string'||!['folder','file'].includes(item.type))||new Set(items.map(item=>item.id)).size!==items.length)throw new TypeError('File entries require unique string IDs, a name and file/folder type');
  const byId=new Map(items.map(item=>[item.id,item]));
  for(const item of items){const seen=new Set([item.id]);let id=item.parent;while(id!==null&&id!==undefined){const parent=byId.get(id);if(!parent||parent.type!=='folder')throw new TypeError('File parents must reference existing folders');if(seen.has(id))throw new TypeError('File tree contains a cycle');seen.add(id);id=parent.parent;}}
  return items.map(item=>({...item}));
}
