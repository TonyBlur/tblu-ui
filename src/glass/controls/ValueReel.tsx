import { useLayoutEffect, useRef } from 'react'

// One strip per decimal place. Retarget the running strip instead of restarting
// a keyframe from a previous value on every pointermove.
function Digit({digit, value}:{digit:number; value:number}) {
  const strip=useRef<HTMLSpanElement>(null)
  const motion=useRef({digit,value,at:digit,goal:digit,velocity:0})
  useLayoutEffect(()=>{
    const el=strip.current!
    const state=motion.current
    const sign=Math.sign(value-state.value)
    const delta=digit-state.digit
    state.goal+=sign>0&&delta<0?delta+10:sign<0&&delta>0?delta-10:delta
    state.value=value
    state.digit=digit
    const paint=()=>{el.style.transform='translateY('+(-((state.at%10+10)%10)*1.25)+'em)'}
    const settle=()=>{state.at=state.goal=digit;state.velocity=0;paint()}
    if(matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(state.goal-state.at)<.001)return settle()
    // Skip complete turns if events arrive faster than a strip can travel.
    if(Math.abs(state.goal-state.at)>10)state.at+=Math.trunc((state.goal-state.at)/10)*10
    let last=performance.now(),frame=0
    function tick(now:number){
      const dt=Math.min(.032,Math.max(0,(now-last)/1000))
      last=now
      const x=state.at-state.goal
      const b=(state.velocity+26*x)/17
      const c=Math.cos(17*dt),s=Math.sin(17*dt),decay=Math.exp(-26*dt)
      state.at=state.goal+decay*(x*c+b*s)
      state.velocity=decay*((17*b-26*x)*c-(17*x+26*b)*s)
      if(Math.abs(state.goal-state.at)<.002&&Math.abs(state.velocity)<.1)return settle()
      paint()
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(frame)
  },[digit,value])
  return <span className="tblu-reel-digit"><span ref={strip}>{'0\n1\n2\n3\n4\n5\n6\n7\n8\n9\n0'}</span></span>
}

export function ValueReel({value,format}:{value:number;format:(n:number)=>string}){
  const text=format(value)
  const decimal=text.indexOf('.')<0?text.length:text.indexOf('.')
  return <span className="tblu-reel"><span className="sr-only">{text}</span>
    <span aria-hidden="true">{Array.from(text,(char,i)=>/[0-9]/.test(char)?<Digit key={i-decimal} digit={Number(char)} value={value}/>:char)}</span>
  </span>
}
