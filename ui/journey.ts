import {atelier} from "./atelier"
import type {BoundScene,BindScene} from "./sequence"

type Layer={node:HTMLElement;owner:HTMLElement;key:string;part:string;ink:number;from:number;to:number;offset:number;value:number}
const clamp=(v:number)=>Math.min(1,Math.max(0,v))
const ramp=(t:number)=>t*t*(3-2*t)
const mode="(min-width:1024px) and (min-height:700px)"
const within=(n:Element,q:string)=>n.closest(q)
const pageTop=(n:Element)=>n.getBoundingClientRect().top+scrollY
function printed(n:HTMLElement) {
 return Array.from(n.querySelectorAll<HTMLImageElement>("img")).every(img=>
  !img.getClientRects().length||img.dataset.imageState==="decoded_or_ready")
}
function offset(t:number,begin:number,end:number){return ramp(clamp((t-begin)/(end-begin)))}

// Reversible crop coordinates are based on ink, not observer entry. Empty
// space around the edge of a subject must not consume its visible action.
function paperLayers(pinned:boolean,compact:boolean){
 const layers:Layer[]=[]
 const letters=document.querySelector<HTMLElement>(".word")!
 const word={top:pageTop(letters)-scrollY-(parseFloat(letters.style.translate.split(" ")[1])||0),height:letters.offsetHeight}
 const begin=word.top+scrollY-word.height*.74,span=word.height*1.52
 let ink=-1
 function insert(scope:string,part:string,from:number,to:number,ink=0,ownerSelector="",spread=0){
  const nodes=Array.from(document.querySelectorAll<HTMLElement>(scope))
  const rows=new Map<number,HTMLElement[]>()
  for(const node of nodes){
   if(!node.getClientRects().length)continue
   const owner=ownerSelector?node.closest<HTMLElement>(ownerSelector)!:node
   if(!printed(owner))continue
   const y=Math.round(pageTop(owner))
   const row=rows.get(y)||[]
   row.push(node);rows.set(y,row)
  }
  for(const row of rows.values()){
   const rowWidth=row.length
   for(const node of row){
    const owner=ownerSelector?node.closest<HTMLElement>(ownerSelector)!:node
    const box=owner.getBoundingClientRect()
    const factor=rowWidth>1?(box.left+.5*box.width)/innerWidth:0
    const key=(node.closest<HTMLElement>("[data-row]")?.dataset.row||node.closest("section")?.id||"")+":"+part
    const shift=factor*spread
    const offset=box.top+scrollY+box.height*ink
    // On a tall tablet, the top row may already be visible below the cover.
    // Leave room to complete its turn as the visitor enters the directory.
    const peek=part==="directory"&&offset<innerHeight
    const start=peek?Math.min(from-shift,offset/innerHeight+.14):from-shift
    const stop=peek?Math.min(to-shift*.45,offset/innerHeight-.196):to-shift*.45
    layers.push({node,owner,part,key,ink,from:start,to:stop,offset,value:-1})
   }
  }
 }
 insert(".services>a>.still","directory",.963,.695,.05,"",compact?.035:.105)
 insert(".editorial-copy h2 img","story",.925,compact?.77:.71,.025)
 insert(".editorial .environment","studio",.964,.025,0,".editorial")
 insert(".portrait .scarf","scarf",.897,.27,.12,".portrait")
 insert("#collection>.grid .item-open>.still","selection",.944,.55,.09,"",compact?.035:.09)
 insert(".look-frame .look-veil","tulle",.918,.44,.05,".look-frame")
 insert(".object-photo .still","object",.934,.663,.135,"",.057)
 insert(".paired>.still","paired",.915,.585,.04,"",.049)
 insert(".garment img","hem",.913,compact?.447:.38,.035,".garment")
 if(!pinned){
  insert(".edge .veil-study","study",.932,.506,.09,".drawing")
  insert(".visit-photo .fabric-plane","silk",.855,.311,.07,".visit-photo")
 }
 function paint(scroll:number){
  // Separate scroll track behind the fixed silhouette, after the first
  // reading interval. Vertical parallax never moves the CTA or the model.
  const pan=offset(scroll,begin,begin+span)
  if(ink!==pan){
   ink=pan
   if(!pan)letters.style.removeProperty("--travel")
   else letters.style.setProperty("--travel",(pan*word.height*(compact?.085:.127)).toFixed(2)+"px")
  }
  const height=innerHeight
  for(const l of layers){
   const {node,offset:top,from,to,part}=l
   const p=ramp(clamp((from-(top-scroll)/height)/(from-to)))
   if(p===l.value)continue
   l.value=p
   if(part==="studio"){
    // Fit the photograph at the midpoint. Raise zoom only where travel
    // calls for overscan; its nominal resting crop is exact.
    const u=p*2-1,depth=compact?.014:.023
    node.style.translate=(-u*depth*100)+"% "+(u*depth*70)+"%"
    node.style.scale=String(1+Math.abs(u)*depth*2.15)
    continue
   }
   // The veil pivots at its comb. Neither the face nor the dress follows
   // it. Keep a complete silhouette even at a one-pixel scroll stop.
   if(part==="scarf"||part==="tulle"){
    const tilt=part==="scarf"?-1:1
    node.style.rotate=(tilt*(1-p)*(compact?5.8:8.5))+"deg"
    continue
   }
   if(part==="study"){
    node.style.transformOrigin="49.4% 10.8%"
    node.style.rotate=(3.6*(1-p))+"deg"
    continue
   }
   if(part==="silk"){
    node.style.translate=(2.2*(1-p))+"% "+(10*(1-p))+"%"
    continue
   }
   if(part==="hem"){
    node.style.transformOrigin="left bottom"
    node.style.translate="0 "+(4.8*(1-p))+"%"
    continue
   }
   if(part==="story"){
    // The full two-line inscription stays readable on every frame.
    node.style.opacity=String(.8+.2*p)
    continue
   }
   if(part==="object"){
    node.style.translate=(1-p)*(compact?3:6)+"% 0"
    continue
   }
   if(p===1){node.style.removeProperty("clip-path");continue}
   // Trim the paper corners instead of cropping faces and accessories.
   // The heart sits on the untouched upper-right corner of each photo.
   const trim=(1-p)*(part==="directory"?17:part==="selection"?21:16)
   node.style.clipPath=part==="directory"?
    "polygon(0 0,"+(100-trim)+"% 0,100% 100%,0 100%)":
    part==="paired"?"polygon(0 0,100% 0,100% "+(100-trim)+"%,"+(100-trim*.78)+"% 100%,0 100%)":
    "polygon(0 "+trim+"%,"+(trim*.86)+"% 0,100% 0,100% 100%,0 100%)"
  }
 }
 function restore(){
  letters.style.removeProperty("--travel")
  for(const {node,part} of layers){
   const styles=part==="studio"?["translate","scale"]:
    part==="scarf"||part==="tulle"||part==="study"?["rotate","transform-origin"]:
    part==="silk"||part==="hem"||part==="object"?["translate","transform-origin"]:
    part==="story"?["opacity"]:["clip-path"]
   for(const k of styles)node.style.removeProperty(k)
  }
 }
 return {paint,restore}
}

// The group's translate channel is independent of every letter's entrance,
// and never touches the woman, the supports or the interactive foreground.
function repel(node:HTMLElement,scope:AbortSignal){
 let x=0,y=0,dx=0,dy=0,tick=0,previous=0
 function settle(now:number){
  tick=0
  const factor=1-Math.exp(-Math.min((now-previous)||16,48)/105);previous=now
  x+=(dx-x)*factor;y+=(dy-y)*factor
  const still=Math.abs(dx-x)+Math.abs(dy-y)<.035
  if(still){x=dx;y=dy}
  if(x||y)node.style.translate=x.toFixed(2)+"px "+y.toFixed(2)+"px"
  else node.style.removeProperty("translate")
  if(!still)tick=requestAnimationFrame(settle)
 }
 const request=()=>{if(!tick)tick=requestAnimationFrame(settle)}
 function reset(){if(dx||dy||x||y){dx=0;dy=0;request()}}
 function clear(){if(tick)cancelAnimationFrame(tick);x=y=dx=dy=tick=0;node.style.removeProperty("translate")}
 function off(){document.documentElement.removeAttribute("data-salon-mouse");reset()}
 function point(e:PointerEvent){
  if(e.pointerType!=="mouse"){off();return}
  if(document.hidden)return
  if(!document.documentElement.hasAttribute("data-salon-mouse"))document.documentElement.setAttribute("data-salon-mouse","")
  if(!(e.target instanceof Element)||!e.target.closest("#cover")||document.querySelector("dialog[open]")){reset();return}
  const r=node.getBoundingClientRect(),a=r.left-x,b=r.top-y
  const vx=a+r.width/2-e.clientX,vy=b+r.height/2-e.clientY
  const distance=Math.hypot(vx,vy),out=Math.hypot(Math.max(0,Math.abs(vx)-r.width/2),Math.max(0,Math.abs(vy)-r.height/2))
  const power=(1-ramp(clamp(out/(r.height*.46))))*offset(distance,9,r.height*.30)
  const reach=Math.max(0,Math.min(a*.56,(innerWidth-a-r.width)*.54,r.width*.021))
  dx=reach*power*vx/Math.max(1,distance)
  dy=r.height*.042*power*vy/Math.max(1,distance)
  request()
 }
 document.addEventListener("pointermove",point,{signal:scope,passive:true})
 const clearAll=()=>{document.documentElement.removeAttribute("data-salon-mouse");clear()}
 document.documentElement.addEventListener("pointerleave",off,{signal:scope})
 addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse")off()},{signal:scope,passive:true})
 addEventListener("blur",off,{signal:scope})
 addEventListener("scroll",reset,{signal:scope,passive:true})
 document.addEventListener("visibilitychange",clearAll,{signal:scope})
 scope.addEventListener("abort",clearAll,{once:true})
}

export function direct(signal:AbortSignal){
 const root=document.documentElement
 const fine=matchMedia("(hover:hover) and (pointer:fine)")
 const large=matchMedia(mode)
 const secondary=matchMedia("(any-hover:hover) and (any-pointer:fine)")
 let touchIntent=!fine.matches
 const touchFirst=()=>touchIntent||!(fine.matches||secondary.matches)
 const leaf=document.querySelector<HTMLElement>(".turn")!
 const reel=document.querySelector<HTMLElement>(".reel")!
 const catalog=document.getElementById("collection")!
 const afterStage=document.getElementById("alterations")!
 const firstPlate=document.getElementById("veil-edge")!
 const studio=atelier(signal,()=>queue())
 let bind:BindScene|undefined,scene:BoundScene|undefined,reveals:ReturnType<typeof paperLayers>|undefined
 let mouse:AbortController|undefined,frame=0,refreshNeeded=true,requesting=false,failed=false,reading=false
 let navigation=0,first=true,lastHash=location.hash
 let earlyTarget=""
 const eligible=()=>large.matches&&!touchFirst()&&!reading
 function deepLink(){
  const target=document.getElementById(location.hash.slice(1))
  if(target&&scene?.belongs(target))jump(target.id,true)
 }
 function requestScene(){
  if(!eligible()||bind||requesting||failed)return
  requesting=true
  import("./sequence").then(lib=>{
   if(signal.aborted)return
   bind=lib.bindScene
   if(eligible()){
    refresh()
    if(earlyTarget)jump(earlyTarget,true)
    else if(first&&location.hash===lastHash)deepLink()
   }
   first=false
  }).catch(()=>{failed=true;queue(true)}).finally(()=>{requesting=false})
 }
 function controls(){
  mouse?.abort();mouse=undefined
  if(!touchFirst()&&innerWidth>=1024){
   mouse=new AbortController()
   repel(document.querySelector<HTMLElement>(".word")!,mouse.signal)
  }
  requestScene()
 }
 function refresh(){
  if(signal.aborted)return
  refreshNeeded=false
  const previous=scene?.snapshot()
  const oldSpace=parseFloat(leaf.style.paddingBottom)||0
  // display:contents wrappers have no box; their top cannot tell us
  // whether the reader is already below the new overlap. Keep an actual
  // reading landmark, including if native scroll anchoring also fires.
  const sheetTop=catalog.getBoundingClientRect().top
  const wasAfter=sheetTop<=1
  const below=afterStage.getBoundingClientRect().top
  const readingPaper=wasAfter&&firstPlate.getBoundingClientRect().top>1
  reveals?.restore()
  studio.clear(true)
  if(!eligible()||!bind){scene?.drop(true);scene=undefined}
  else if(scene){
   if(!scene.refresh()){scene.drop(true);scene=undefined}
  }else if(!failed){
   try{scene=bind(reel)}catch{failed=true}
  }
  root.dataset.flow=scene?"held":"paper"
  studio.measure(eligible(),innerWidth<=760||touchFirst(),!!scene)
  const space=parseFloat(leaf.style.paddingBottom)||0
  if(scene&&previous){scene.recover(previous);scene.sync()}
  else if(below<innerHeight*.42){
   const delta=afterStage.getBoundingClientRect().top-below
   if(Math.abs(delta)>1)scrollBy(0,delta)
  }else if(readingPaper&&space!==oldSpace){
   const top=catalog.getBoundingClientRect().top+(space?space:0)
   if(Math.abs(top-sheetTop)>1)scrollBy(0,top-sheetTop)
  }else if(wasAfter&&space!==oldSpace)scrollBy(0,space-oldSpace)
  reveals=paperLayers(!!scene,innerWidth<=760||touchFirst())
  reveals.paint(scrollY)
  studio.paint(scrollY)
 }
 function queue(remeasure=false){
  if(signal.aborted)return
  if(remeasure)refreshNeeded=true
  if(frame||document.hidden)return
  frame=requestAnimationFrame(()=>{
   frame=0
   if(refreshNeeded)refresh()
   // The fitting plates have their own bounded ScrollTrigger; this frame is
   // only for paper cuts, page edges and natural-flow material registration.
   else {reveals?.paint(scrollY);studio.paint(scrollY)}
  })
 }
 function stop(){if(navigation)cancelAnimationFrame(navigation);navigation=0;earlyTarget=""}
 function jump(id:string,now=false){
  const target=document.getElementById(id)
  if(!target||signal.aborted)return
  stop()
  const start=scrollY
  if(requesting&&!scene&&reel.contains(target))earlyTarget=id
  const measure=()=>Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,scene?.anchor(target)??((studio.anchor(target)??pageTop(target))-document.getElementById("mast")!.offsetHeight)))
  const finish=()=>{
   navigation=0
   const focus=id==="rental"?document.getElementById("terms")!:target
   scene?.sync()
   if(!focus.matches("button,a,input,[tabindex]"))focus.setAttribute("tabindex","-1")
   focus.focus({preventScroll:true})
   queue()
  }
  const span=Math.abs(start-measure()),duration=Math.min(730,165+Math.sqrt(span)*6.8)
  const arrival=performance.now()
  // A native scroll position can settle one frame after scrollTo. Focus only
  // after the matching plate has been made active (including late image refresh).
  if(now||span<4){scrollTo(0,measure());navigation=requestAnimationFrame(finish);return}
  function step(time:number){
   const t=clamp((time-arrival)/duration)
   scrollTo(0,start+(measure()-start)*ramp(t))
   if(t>=1)navigation=requestAnimationFrame(finish)
   else navigation=requestAnimationFrame(step)
  }
  navigation=requestAnimationFrame(step)
 }
 function go(id:string){
  const hash="#"+id
  if(location.hash!==hash)history.pushState(null,"",hash)
  lastHash=hash
  stop()
  // React commits the menu dismissal and lays out any selected items first.
  navigation=requestAnimationFrame(()=>{if(refreshNeeded)refresh();jump(id)})
 }
 function links(e:MouseEvent){
  if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||!(e.target instanceof Element))return
  const link=within(e.target,"a[href^='#']") as HTMLAnchorElement|null
  if(!link||!link.hash||!document.getElementById(link.hash.slice(1)))return
  e.preventDefault();go(link.hash.slice(1))
 }
 function keys(e:KeyboardEvent){
  if(["ArrowDown","ArrowUp","Space"," ","PageDown","PageUp","Home","End","Tab","Escape"].includes(e.key))stop()
  // Keep the entire sequence directly addressable in reading order. Never
  // move focus to a hidden frame or trap keyboard users in a pinned stage.
  if(e.key==="Tab"&&!reading&&!document.querySelector("dialog[open]")){
   reading=true;refresh()
  }
 }
 function hashChange(){
  stop();lastHash=location.hash
  if(lastHash)requestAnimationFrame(()=>jump(lastHash.slice(1),true))
 }
 function resize(){controls();queue(true)}
 function choosePointer(e:PointerEvent){
  // Touch support alone is not touch intent. A hybrid can start with a
  // mouse, change to a real swipe, and return without reloading.
  if(!(fine.matches||secondary.matches)||e.pointerType==="pen")return
  const next=e.pointerType==="touch"
  if(next===touchIntent)return
  touchIntent=next
  controls()
  queue(true)
 }
 const observe=new ResizeObserver(()=>queue(true))
 for(const node of document.querySelectorAll("header,section,footer,.wardrobe,.edge,.extra-row,.plate,.questions,.gallery"))observe.observe(node)
 const monitor=new MutationObserver(changes=>{
  if(changes.some(x=>x.target instanceof Element&&!x.target.closest("dialog")))queue(true)
  else studio.updateDialog()
 })
 monitor.observe(document.getElementById("edition")!,{subtree:true,childList:true,attributeFilter:["hidden","open","aria-expanded"]})
 controls()
 refresh()
 if(!requesting)first=false
 addEventListener("resize",resize,{signal})
 window.visualViewport?.addEventListener("resize",()=>queue(true),{signal,passive:true})
 fine.addEventListener("change",()=>{touchIntent=!fine.matches;resize()},{signal})
 secondary.addEventListener("change",resize,{signal})
 addEventListener("pointermove",choosePointer,{signal,passive:true,capture:true})
 addEventListener("pointerdown",choosePointer,{signal,passive:true,capture:true})
 large.addEventListener("change",resize,{signal})
 document.fonts.addEventListener("loadingdone",()=>queue(true),{signal})
 document.addEventListener("click",links,{signal})
 addEventListener("edition:go",e=>{e.preventDefault();go((e as CustomEvent<string>).detail)},{signal})
 addEventListener("edition:decoded",()=>queue(true),{signal})
 addEventListener("hashchange",hashChange,{signal})
 addEventListener("pageshow",()=>{queue(true);deepLink()},{signal})
 document.addEventListener("keydown",keys,{signal,capture:true})
 document.addEventListener("visibilitychange",()=>{stop();if(!document.hidden)queue(true)},{signal})
 addEventListener("wheel",()=>{
  stop()
  if(reading&&!(document.activeElement&&reel.contains(document.activeElement))){
   reading=false;requestScene();queue(true)
  }
 },{signal,passive:true})
 addEventListener("pointerdown",e=>{
  stop()
  if(reading&&e.pointerType==="mouse"&&!reel.contains(e.target as Node)){reading=false;requestScene();queue(true)}
 },{signal,passive:true})
 addEventListener("touchstart",stop,{signal,passive:true})
 addEventListener("scroll",()=>queue(),{signal,passive:true})
 signal.addEventListener("abort",()=>{
  stop();mouse?.abort();cancelAnimationFrame(frame);monitor.disconnect();observe.disconnect()
  reveals?.restore();scene?.drop(true);delete root.dataset.flow
 },{once:true})
}
