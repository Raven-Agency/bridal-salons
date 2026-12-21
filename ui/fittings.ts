"use client"
import {gsap} from "gsap"
import {useLayoutEffect,useRef,type RefObject} from "react"
import type {Length,Outfit} from "./session"

const clamp=(v:number)=>Math.min(1,Math.max(0,v))
const phase=(v:number,a:number,b:number)=>{
 const f=clamp((v-a)/(b-a))
 return f*f*(3-2*f)
}
function playable(root:Element){
 const r=root.getBoundingClientRect()
 return !document.hidden&&document.documentElement.dataset.motion==="active"&&
  Math.min(r.bottom,innerHeight)-Math.max(r.y,0)>Math.min(innerHeight,r.height)*.26&&
  !root.closest("[inert]")&&Array.from(root.querySelectorAll("img")).every(i=>i.complete&&i.naturalWidth&&i.dataset.imageState==="decoded_or_ready")
}
// A reversible, single local clock. A new choice starts at the displayed pose,
// without holding back the accessible caption, pressed state or fitting plan.
function drive(node:Element,ms:number,draw:(t:number)=>void,finish:()=>void){
 const motion=matchMedia("(prefers-reduced-motion: reduce)")
 if(!playable(node)||motion.matches){finish();return}
 const compact=matchMedia("(max-width: 760px), (pointer:coarse)").matches
 const duration=ms*(compact?.67:1)
 const clock={time:0}
 let done=false
 const detach=()=>{
  tween.kill()
  motion.removeEventListener("change",settle)
  document.removeEventListener("visibilitychange",settle)
  removeEventListener("resize",settle);removeEventListener("pagehide",settle)
  observer?.disconnect()
 }
 // Visibility and source readiness were measured at entry. Do not read the
 // whole costume geometry on each frame of an interrupted fabric transition.
 const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)settle()})
 const settle=()=>{if(!done){done=true;detach();finish()}}
 observer.observe(node)
 motion.addEventListener("change",settle);document.addEventListener("visibilitychange",settle)
 addEventListener("resize",settle);addEventListener("pagehide",settle)
 draw(0)
 const tween=gsap.to(clock,{time:1,duration:duration/1000,ease:"none",
  onUpdate:()=>draw(phase(clock.time,0,1)),onComplete:settle})
 return ()=>{detach();done=true}
}

// All three approved outlines become two cubics per side plus the unaltered
// quadratic hem and fixed attachment. Splitting a cubic at its midpoint is exact.
type P=[number,number]
const mid=(a:P,b:P):P=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
const split=(a:P,b:P,c:P,d:P)=>{
 const ab=mid(a,b),bc=mid(b,c),cd=mid(c,d),m=mid(ab,bc),n=mid(bc,cd)
 return [...ab,...m,...mid(m,n),...n,...cd,...d]
}
const q=(a:P,b:P,c:P)=>[(a[0]+2*b[0])/3,(a[1]+2*b[1])/3,(c[0]+2*b[0])/3,(c[1]+2*b[1])/3,...c]
const pin:P=[459,166],end:P=[552,166]
const shapes:Record<Length,number[]>={
 shoulders:[...q(pin,[430,187],[394,208]),...q([394,208],[368,225],[321,299]),495,353,692,299,
  ...q([692,299],[649,228],[615,208]),...q([615,208],[585,186],end)],
 waist:[...split(pin,[414,206],[309,285],[275,467]),478,568,744,467,...split([744,467],[711,304],[610,207],end)],
 floor:[...split(pin,[304,364],[296,929],[78,1428]),507,1599,931,1428,...split([931,1428],[716,929],[695,364],end)]
}
function curve(a:number[]){
 return "M459 166C"+a.slice(0,12).join(" ")+"Q"+a.slice(12,16).join(" ")+"C"+a.slice(16).join(" ")+"Q512 181 459 166Z"
}
export function useLength(ref:RefObject<SVGPathElement|null>,length:Length){
 const current=useRef(shapes[length])
 useLayoutEffect(()=>{
  const path=ref.current,root=path?.closest(".drawing")
  const old=current.current,next=shapes[length]
  if(!path||!root||old===next)return
  const exact=path.getAttribute("d")!
  return drive(root,Math.min(690,420+Math.abs(old[11]-next[11])*.23),t=>{
   current.current=old.map((v,i)=>+(v+(next[i]-v)*t).toFixed(2))
   path.setAttribute("d",curve(current.current))
  },()=>{current.current=next;path.setAttribute("d",exact)})
 },[ref,length])
}

export function useStyling(ref:RefObject<HTMLDivElement|null>,option:Outfit){
 const current=useRef(option==="ceremony"?0:1)
 useLayoutEffect(()=>{
  const root=ref.current,to=option==="ceremony"?0:1,from=current.current
  if(!root)return
  const train=root.querySelector<HTMLElement>(".train")!
  const shadow=root.querySelector<HTMLElement>("[data-part=train-contact]")!
  const left=root.querySelector<HTMLElement>(".arm-left")!
  const right=root.querySelector<HTMLElement>(".arm-right")!
  const tulle=root.querySelector<HTMLElement>(".look-veil")!
  const comb=root.querySelector<HTMLElement>(".look-comb")!
  const ribbon=root.querySelector<HTMLElement>(".look-belt")!
  const cloth=(n:HTMLElement,p:number,angle=180)=>{
   const y=114-127*p
   n.style.maskImage="linear-gradient("+angle+"deg,#000 "+(y-12)+"%,transparent "+y+"%)"
  }
  const finish=()=>{
   current.current=to
   delete root.dataset.dressing
   for(const node of [train,shadow,tulle,left,right,comb,ribbon]){
    node.style.removeProperty("mask-image")
    node.style.removeProperty("opacity")
   }
  }
  if(from===to){finish();return}
  // All end positions, clipping outlines and optical anchors are the originals.
  // Never interpolate photos, move anatomy or overwrite the base dress.
  return drive(root,Math.max(270,950*Math.abs(to-from)),u=>{
   root.dataset.dressing="true"
   const t=current.current=from+(to-from)*u
   cloth(train,phase(t,.02,.56))
   shadow.style.opacity=String(1-phase(t,.02,.27))
   cloth(left,phase(t,.14,.56),179)
   cloth(right,phase(t,.17,.59),181)
   cloth(tulle,phase(t,.24,.63))
   const length=phase(t,.52,.86)*61
   ribbon.style.maskImage="linear-gradient(90deg,black 0%,black "+(length-10)+"%, transparent "+length+"%, transparent "+(100-length)+"%,black "+(110-length)+"%,black 100%)"
   ribbon.style.opacity=String(phase(t,.52,.6))
   comb.style.opacity=String(phase(t,.64,.92))
  },finish)
 },[ref,option])
}
