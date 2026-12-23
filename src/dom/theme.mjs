export const radiusDefaults=Object.freeze({button:'pill',iconButton:'pill',closeButton:'pill',input:'pill',textarea:20,tag:'pill',menu:28,menuItem:14,sidebarItem:14,card:28,panel:28,dialog:28,table:28,tableHeader:'pill',tab:'pill',checkbox:6,switch:'pill',tooltip:'pill',toast:'pill'});
export const radiusToken=key=>'--tblu-radius-'+key.replace(/[A-Z]/g,letter=>'-'+letter.toLowerCase());
export function normalizeRadii(value={}){
  if(!value||typeof value!=='object'||Array.isArray(value))throw new TypeError('Component radii must be an object');
  for(const [key,radius] of Object.entries(value))if(!Object.hasOwn(radiusDefaults,key)||(radius!=='pill'&&(!Number.isFinite(radius)||radius<0||radius>64)))throw new TypeError(`Invalid component radius: ${key}`);
  return Object.freeze({...radiusDefaults,...value});
}
export function normalizeTheme(value = {}) {
  const result = {theme:'system',material:'liquid',motion:'full',lighting:true,accent:'#0284c7',blur:3,contrast:.18,refraction:1,dispersion:.12,motionDuration:320,motionDistance:14,pressScale:.97,textOverflow:'wrap',...value};
  if (!['system','light','dark'].includes(result.theme) || !['liquid','frosted','solid'].includes(result.material) || !['full','reduced'].includes(result.motion) || !/^#[0-9a-f]{6}$/i.test(result.accent)) throw new TypeError('Invalid UI theme');
  if (typeof result.lighting !== 'boolean') throw new TypeError('Invalid lighting option');
  for (const [key,min,max] of [['blur',1,16],['contrast',0,.4],['refraction',0,2],['dispersion',0,.3],['motionDuration',100,1000],['motionDistance',0,48],['pressScale',.9,1]]) if (!Number.isFinite(result[key]) || result[key] < min || result[key] > max) throw new TypeError(`Invalid ${key}`);
  if(!['wrap','ellipsis','clamp'].includes(result.textOverflow))throw new TypeError('Invalid text overflow mode');
  return {...Object.fromEntries(['theme','material','motion','lighting','accent','blur','contrast','refraction','dispersion','motionDuration','motionDistance','pressScale','textOverflow'].map(key=>[key,result[key]])),radii:normalizeRadii(result.radii)};
}
