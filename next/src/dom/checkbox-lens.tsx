import {createRoot} from 'react-dom/client'
import {useRef} from 'react'
import {useCheckboxLens} from '../glass/controls/Checkbox'
import {bridgeProperty} from './control-helpers.mjs'

// Only the optical layer is mounted. The original input retains its focus,
// label, form validation, reset, submission, and delegated event handlers.
function Lens({source,marked,color,circle}:{source:HTMLInputElement;marked:boolean|'indeterminate';color:string;circle:boolean}){
  const pressedRef=useRef(false)
  pressedRef.current=source.matches(':active') && !source.disabled
  return useCheckboxLens({box:18,shape:circle?'circle':'rounded',marked,pressedRef,swell:1.18,color})
}

export function mountCheckboxLens(source:HTMLInputElement){
  const doc=source.ownerDocument
  const holder=doc.createElement('span')
  holder.className='tblu-check-host'
  const visual=doc.createElement('span')
  visual.setAttribute('aria-hidden','true')
  visual.dataset.glassSkip=''
  source.before(holder)
  holder.append(source,visual)
  const root=createRoot(visual)
  let disposed=false, last=''
  function refresh(){
    if(disposed)return
    const marked=source.indeterminate?'indeterminate':source.checked
    const theme=source.closest<HTMLElement>('[data-tblu-theme]')??doc.documentElement
    const color=theme.style.getPropertyValue('--tblu-color-accent').trim()
    const radius=theme.style.getPropertyValue('--tblu-radius-checkbox')
    const circle=parseFloat(radius)>=9||doc.documentElement.dataset.checkboxShape==='circle'
    const key=[marked,color,circle,source.matches(':active'),source.disabled].join(':')
    if(key===last)return
    last=key
    root.render(<Lens source={source} marked={marked} color={color||'#3291ff'} circle={circle}/>)
  }
  const events=['input','change','pointerdown','pointerup','pointercancel','pointerleave','keydown','keyup','blur']
  const schedule=()=>queueMicrotask(refresh)
  for(const type of events)source.addEventListener(type,schedule)
  const restore=['checked','indeterminate'].map(key=>bridgeProperty(source,key,schedule))
  refresh()
  return {refresh,destroy(){
    disposed=true
    for(const type of events)source.removeEventListener(type,schedule)
    restore.forEach(fn=>fn())
    root.unmount()
    if(holder.contains(source)){
      if(holder.parentNode)holder.replaceWith(source)
      else source.remove()
    }
    else holder.remove()
  }}
}
