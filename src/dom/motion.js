/* Derived from tblu-bookmark / Pintree. MIT, Copyright (c) 2024 Pintree.io. */
import { animate, stagger } from 'motion';
import { morphPopup, stopPopupMotion } from './liquid-popup.js';
export {stopPopupMotion};

const curve = [.22, 1, .36, 1];
const themeFor = element => element?.closest?.('[data-tblu-motion]') || element?.ownerDocument?.documentElement || document.documentElement;
const seconds = (element, name, fallback) => {
  const value = getComputedStyle(themeFor(element)).getPropertyValue(name).trim();
  const amount = Number.parseFloat(value);
  return Number.isFinite(amount) ? amount / (value.endsWith('ms') ? 1000 : 1) : fallback;
};
const running = new WeakMap();
const travel = element => {
  const value=Number.parseFloat(getComputedStyle(themeFor(element)).getPropertyValue('--tblu-motion-distance'));
  return Number.isFinite(value)?value:14;
};
function animateOverlay(element, frames, duration) {
  running.get(element)?.stop();
  const animation = animate(element, frames, { duration, ease:curve });
  running.set(element, animation); return animation;
}
export const reducedMotion = element => matchMedia('(prefers-reduced-motion: reduce)').matches || themeFor(element).dataset.tbluMotion === 'reduced';

/** Animate stable item identities between grid/list geometries without delaying state. */
export function transitionLayout(host,update){
  if(reducedMotion(host)||!host.animate){update();return;}
  const before=new Map([...host.querySelectorAll('[data-tblu-layout-key]')].map(item=>[item.dataset.tbluLayoutKey,item.getBoundingClientRect()]));
  update();const animations=[];
  for(const item of host.querySelectorAll('[data-tblu-layout-key]')){const old=before.get(item.dataset.tbluLayoutKey),rect=item.getBoundingClientRect();if(!old||!rect.width||!rect.height)continue;
    const animation=item.animate([{transformOrigin:'0 0',transform:`translate(${old.left-rect.left}px,${old.top-rect.top}px) scale(${old.width/rect.width},${old.height/rect.height})`,opacity:.65},{transformOrigin:'0 0',transform:'none',opacity:1}],{duration:seconds(host,'--tblu-motion-enter',.32)*1000,easing:'cubic-bezier(.22,1,.36,1)'});animations.push(animation);
  }return animations;
}

export function enter(target, distance) {
  const elements = typeof target === 'string' ? [...document.querySelectorAll(target)].slice(0, 36) : target?.nodeType ? [target] : Array.from(target || []).slice(0, 36);
  if (!elements.length || reducedMotion(elements[0])) return;
  if(distance===undefined){const value=Number.parseFloat(getComputedStyle(themeFor(elements[0])).getPropertyValue('--tblu-motion-distance'));distance=Number.isFinite(value)?value:14;}
  const animation = animate(elements, { opacity:[0,1], y:[distance,0], filter:['blur(3px)','blur(0px)'] }, {
    duration:seconds(elements[0], '--tblu-motion-enter', .44), ease:curve, delay:stagger(.022, { ease:'easeOut' }),
  });
  // Even blur(0px) creates a backdrop root. Clear it once motion settles.
  animation.then(() => elements.forEach(element => { if (element.style.filter === 'blur(0px)') element.style.removeProperty('filter'); }));
  return animation;
}
export function reveal(element) { if (!reducedMotion(element)) return animateOverlay(element, { opacity:[0,1], scale:[.97,1], y:[travel(element),0] }, seconds(element, '--tblu-motion-enter', .44)); }
export async function leave(element) { if (!reducedMotion(element)) await animateOverlay(element, { opacity:0, y:travel(element), scale:.97 }, seconds(element, '--tblu-motion-exit', .32)); }
export function menuEnter(element, anchor, placement) {
  if (reducedMotion(element)) return;
  return morphPopup(element, anchor, placement, {
    opening:true, duration:seconds(element,'--tblu-motion-enter',.32)*1000,
    liquid:themeFor(element).dataset.tbluMaterial==='liquid',
  });
}
export function menuLeave(element, anchor, placement) {
  if (reducedMotion(element)) { stopPopupMotion(element);return; }
  return morphPopup(element, anchor, placement, {
    opening:false, duration:seconds(element,'--tblu-motion-exit',.22)*1000,
    liquid:themeFor(element).dataset.tbluMaterial==='liquid',
  });
}
const selections = new WeakMap();
export function slideSelection(element, from, x) {
  selections.get(element)?.cancel();
  if (reducedMotion(element) || Math.abs(new DOMMatrixReadOnly(from).m41 - x) < .1) return;
  const animation = element.animate([{ transform:from }, { transform:`translateX(${x}px)` }], {
    duration:seconds(element, '--tblu-motion-enter', .44) * 1000, easing:'cubic-bezier(.22,1,.36,1)',
  });
  selections.set(element, animation); return animation;
}
export function tooltipEnter(element) { return reveal(element); }
const previews=new WeakMap();
export function playMotion(element,{preset='slide',duration,distance}={}){
  if(!['slide','scale','fade'].includes(preset))throw new TypeError('Unknown motion preset');previews.get(element)?.cancel();
  if(reducedMotion(element)||!element.animate)return {finished:Promise.resolve(),cancel(){}};
  const style=getComputedStyle(themeFor(element));duration??=seconds(element,'--tblu-motion-enter',.32)*1000;distance??=Number.parseFloat(style.getPropertyValue('--tblu-motion-distance'))||0;
  const start=preset==='slide'?{opacity:0,transform:`translateY(${distance}px)`}:preset==='scale'?{opacity:0,transform:'scale(.94)'}:{opacity:0};
  const animation=element.animate([start,{opacity:1,transform:'none'}],{duration,easing:style.getPropertyValue('--tblu-ease').trim()||'ease-out'});previews.set(element,animation);return animation;
}
export function tooltipLeave(element) { return leave(element).then(() => element.remove()); }
const folds = new WeakMap();
export function fold(element, expanded) {
  folds.get(element)?.animation?.stop();
  const token = {}; folds.set(element, token);
  const start = element.hidden ? 0 : element.getBoundingClientRect().height;
  element.hidden = false;
  const finish = () => {
    if (folds.get(element) !== token) return;
    element.hidden = !expanded;
    element.style.removeProperty('height'); element.style.removeProperty('opacity');
    element.classList.remove('tblu-expanding'); folds.delete(element);
  };
  if (reducedMotion(element)) { finish(); return; }
  element.classList.add('tblu-expanding');
  const opacity = start ? Number(getComputedStyle(element).opacity) : 0;
  element.style.height = 'auto';
  const end = expanded ? element.getBoundingClientRect().height : 0;
  element.style.height = `${start}px`; element.style.opacity = String(opacity);
  token.animation = animate(element, { height:[start,end], opacity:[opacity,expanded ? 1 : 0] }, {
    duration:seconds(element, expanded ? '--tblu-motion-enter' : '--tblu-motion-exit', expanded ? .44 : .32), ease:curve,
  });
  token.animation.then(finish); return token.animation;
}
