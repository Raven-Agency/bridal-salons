"use client"
import {useEffect} from "react"
import {resources} from "./readiness"

function intro(signal:AbortSignal){
 const nav=performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming
 if(location.hash||scrollY>0||nav?.type==="back_forward"||nav?.type==="reload"||document.hidden)return
 const compact=matchMedia("(max-width: 760px), (pointer:coarse)").matches
 const letters=Array.from(document.querySelectorAll<HTMLElement>(".word .letter,.word .brand-letter"))
 if(!letters.length||!letters[0].animate)return
 const actions=letters.map((node,i)=>node.animate([
  {clipPath:"polygon(-35% 0,-28% 0,-60% 100%,-66% 100%)"},
  {clipPath:"polygon(-35% 0,138% 0,106% 100%,-66% 100%)"}
 ],{delay:i*(compact?32:48),duration:compact?320:475,easing:"cubic-bezier(.28,.65,.31,1)",fill:"backwards"}))
 let ended=false
 const stop=()=>{if(!ended){ended=true;actions.forEach(a=>a.cancel())}}
 addEventListener("scroll",stop,{signal,once:true,passive:true})
 document.addEventListener("visibilitychange",stop,{signal,once:true})
 signal.addEventListener("abort",stop,{once:true})
 Promise.allSettled(actions.map(a=>a.finished)).then(()=>{ended=true;performance.mark("salon:word")})
}
export function Motion(){
 useEffect(()=>{
  if(!document.getElementById("cover"))return
  const root=document.documentElement
  const scope=new AbortController(),{signal}=scope
  const mast=document.getElementById("mast")!
  // The original mast can grow beyond its minimum when navigation wraps.
  const measureMast=()=>root.style.setProperty("--mast-height",mast.offsetHeight+"px")
  const mastSize=new ResizeObserver(measureMast)
  measureMast()
  mastSize.observe(mast)
  signal.addEventListener("abort",()=>{mastSize.disconnect();root.style.removeProperty("--mast-height")},{once:true})
  const resourcesForPage=resources(signal)
  const reduce=matchMedia("(prefers-reduced-motion: reduce)")
  let journey:AbortController|undefined
  let first=true
  function mount(){
   journey?.abort()
   const calm=reduce.matches||root.dataset.edition==="calm"
   root.dataset.motion=calm?"still":"active"
   if(!calm){
    journey=new AbortController()
    const active=journey.signal
    if(first)intro(active)
    import("./journey").then(module=>{
     if(!active.aborted)module.direct(active)
    }).catch(()=>{if(!active.aborted){journey?.abort();root.dataset.motion="still"}})
   }
   first=false
  }
  function emergency(){
   resourcesForPage.unlock();journey?.abort()
   root.dataset.motion="still";root.dataset.edition="calm"
  }
  addEventListener("edition:still",emergency,{signal})
  resourcesForPage.prepare().then(()=>{
   if(signal.aborted||root.dataset.edition==="fault")return
   if(root.dataset.edition==="calm"){emergency();return}
   mount()
   reduce.addEventListener("change",mount,{signal})
   resourcesForPage.unlock()
   root.dataset.edition="ready"
   performance.mark("salon:interactive")
  }).catch(resourcesForPage.fail)
  return ()=>{journey?.abort();scope.abort()}
 },[])
 return null
}
