import {gsap} from "gsap"
// A proof is an existing, readable typographic or photographic unit. Its
// window is measured once, from the *undisturbed* printed line. The paper
// travels natively. No element is hidden until a callback happens to run.
type Stop = {
 el: HTMLElement
 from: number
 span: number
 last: number
}
const clamp=(v:number)=>Math.min(1,Math.max(0,v))
const soften=(v:number)=>v*v*(3-2*v)
const turn=(v:number)=>soften(clamp(v))
const root=document.documentElement
type Binding=[string,string,number,number]
// Printed explanations, labels, prices and form fields deliberately have
// no track. Only the supporting rules and physical surfaces turn with scroll.
const page:Binding[]=[
 ["line",".checks .icon",.198,.083],
 ["thin",".zone, .questions>details, .selection li",.222,.03],
 ["voice",".quotes blockquote",.236,.05],
 ["colophon","footer .brand img",.19,0],
 ["rule","#questions,#contacts",.235,0],
 ["register",".index-black,.editorial",.281,0]
]
const flow:Binding[]=[["thin",".rate",.263,.027]]
const panels:Binding[]=[["folio",".product .still",.20,.04]]
function press(scope:ParentNode, bindings:Binding[], small:boolean, skipStage=false, tray?:HTMLElement){
 const vv=window.visualViewport
 const h=tray?.clientHeight||Math.min(innerHeight,vv?.height||innerHeight)
 const off=tray?tray.getBoundingClientRect().top-tray.scrollTop:-scrollY
 const end=Math.max(0,tray?tray.scrollHeight-h:root.scrollHeight-innerHeight)
 const tracks:Stop[]=[]
 const marked=new Set<HTMLElement>()
 const toMark:[HTMLElement,string][]=[]
 const paths:SVGPathElement[]=[]
 for(const [kind,selector,depth,overlap] of bindings){
  const nodes=scope.querySelectorAll<HTMLElement>(selector)
  for(const el of nodes){
   if((!tray&&el.closest("dialog"))||marked.has(el)||(skipStage&&el.closest(".plates"))||el.closest("[hidden]"))continue
   const box=el.getBoundingClientRect()
   if(!box.width||!box.height)continue
   // The contour and the last colophon need different windows.
   const fraction=clamp((box.x+box.width/2)/innerWidth)
   const at=box.top-off
   const open=at-h+Math.min(.047*h,box.height*.12)+h*fraction*overlap
   const travel=Math.max(26,h*(small?.74:1)*(depth-.24*overlap*fraction)+Math.min(.075*h,.16*box.height))
   const finalLine=at>end+h-100
   const reserve=finalLine?0:Math.min(34,.03*h)
   const until=Math.min(end-reserve,open+travel)
   // If a line is already visible at y=0 leave it typeset. Very tall devices
   // may show some services below the cover. No borrowed time or extra space.
   let start=Math.max(0,finalLine?at-h-Math.min(28,box.height):open)
   if(start>=until-18)start=Math.max(0,until-Math.min(travel,Math.max(28,end*.62)))
   if(until-start<18)continue
   marked.add(el)
   toMark.push([el,kind])
   tracks.push({el,from:start,span:until-start,last:-1})
   if(kind==="line")paths.push(...Array.from(el.querySelectorAll<SVGPathElement>("path")))
  }
 }
 for(const [node,kind] of toMark)node.dataset.print=kind
 for(const part of paths)part.setAttribute("pathLength","100")
 function paint(position:number){
  for(const stop of tracks){
   const initial=1-turn((position-stop.from)/stop.span)
   if(initial===stop.last)continue
   stop.last=initial
   if(initial===0)stop.el.style.removeProperty("--unfold")
   else stop.el.style.setProperty("--unfold",initial.toFixed(4))
  }
 }
 function restore(){
  for(const {el} of tracks){
   delete el.dataset.print
   el.style.removeProperty("--unfold")
  }
  for(const part of paths)part.removeAttribute("pathLength")
 }
 return {paint,restore}
}

// The catalogue covers the stationary, non-interactive fitting checks.
// Only the measured fold is slowed: the paper remains one continuous sheet.
// A matching desktop allowance keeps the release at native 1:1 speed.
function binding(eligible:boolean,held:boolean){
 const paper=document.querySelector<HTMLElement>(".turn")!
 const tips=document.getElementById("checks")!
 const collection=document.getElementById("collection")!
 const canHold=eligible&&!tips.querySelector("a,button,input,[tabindex]:not([tabindex='-1'])")
 // Unstick for one geometry read. Otherwise refreshing in the middle of
 // the overlap would mistake the stuck position for the document origin.
 // Preserve a measured allowance while refreshing after deferred image
 // decode. Removing and reinserting it in a single frame makes native
 // scroll anchoring double the shift below the catalogue.
 const retained=paper.dataset.turn==="held"
 if(retained)tips.style.position="relative"
 const b=tips.getBoundingClientRect()
 if(retained)tips.style.removeProperty("position")
 const from=b.top+scrollY-document.getElementById("mast")!.offsetHeight
 const during=canHold&&b.height<innerHeight*.32
 const travel=during?Math.round(b.height+Math.min(innerHeight*.185,b.height*1.35)):0
 const spare=during?travel-b.height:0
 if(during){
  paper.dataset.turn="held"
  paper.style.paddingBottom=spare+"px"
 }else{
  paper.dataset.turn="flow"
  paper.style.removeProperty("padding-bottom")
 }
 const stage=document.querySelector<HTMLElement>(".reel")!
 const mount=stage.getBoundingClientRect().top+scrollY
 const down=stage.getBoundingClientRect().bottom+scrollY-innerHeight
 const h=innerHeight
 let start=-1,finish=-1,shift=0,last=-1
 function sync(y:number){
  if(held){
   const incoming=turn(((mount-y)/h-.12)/.77)
   const departing=turn(((y-down)/h-.11)/.66)
   if(incoming!==start){
    start=incoming;stage.style.setProperty("--opening",incoming.toFixed(5))
   }
   if(departing!==finish){
    finish=departing;stage.style.setProperty("--closing",departing.toFixed(5))
   }
  }
  const p=during?clamp((y-from)/travel):clamp((y-(from-h*.61))/(h*.42))
  if(p===last)return
  last=p
  if(during){
   // Tangent close to native at both ends; a shaded paper edge stays
   // over the actual icons rather than only the blank margin.
   shift=spare*(.22*p+.78*turn(p))
   if(shift)collection.style.translate="0 "+shift+"px"
   else collection.style.removeProperty("translate")
  }
  paper.style.setProperty("--seam",String(Math.sin(p*Math.PI)))
 }
 function reset(remeasuring=false){
  if(!remeasuring){
   delete paper.dataset.turn
   paper.style.removeProperty("padding-bottom")
  }
  paper.style.removeProperty("--seam")
  collection.style.removeProperty("translate")
  stage.style.removeProperty("--opening");stage.style.removeProperty("--closing")
 }
 function anchor(el:HTMLElement){
  if(el===tips)return from+document.getElementById("mast")!.offsetHeight
  if(during&&collection.contains(el))return el.getBoundingClientRect().top+scrollY+spare-shift
 }
 return {sync,reset,anchor}
}

function light(signal:AbortSignal){
 const surface=document.querySelector<HTMLElement>(".satin")!
 const cover=document.getElementById("cover")!
 let onPage=cover.getBoundingClientRect().bottom>0
 // The wind moves only the free wool below the pocket. Use the already
 // decoded responsive source. No substitute bitmap and no duplicate request.
 const support=surface.closest<HTMLElement>(".stance")!
 const image=support.querySelector<HTMLImageElement>(".walker")!
 const lap=support.querySelector<HTMLElement>(".lap span")!
 const sheen=surface.querySelector<HTMLElement>("i")!
 // One short, tangible gust, rather than a forever-loop that would require
 // a stop control. Repeat only on a fresh entrance, not while reading.
 const fold={angle:0,stretch:1}
 const draw=()=>{lap.style.transform="skewX(-12.5288deg) skewY("+fold.angle+"deg) scaleX("+fold.stretch+") skewX(12.5288deg)"}
 const gust=gsap.timeline({paused:true,defaults:{ease:"sine.inOut"}})
 gust.addLabel("lift",0)
  .to(fold,{angle:14,stretch:1.28,duration:.98,onUpdate:draw},"lift")
  .addLabel("return",1.01).to(fold,{angle:-2.2,stretch:.97,duration:1.16,onUpdate:draw},"return")
  .to(fold,{angle:4.5,stretch:1.11,duration:.71,onUpdate:draw},2.17)
  .to(fold,{angle:0,stretch:1,duration:1.31,onUpdate:draw},2.88)
  .fromTo(sheen,{yPercent:-42,opacity:0},{yPercent:60,opacity:.64,duration:1.02},.20)
  .to(sheen,{yPercent:205,opacity:0,duration:1.73},1.22)
 let was=false
 function state(){
  const show=onPage&&!document.hidden&&!document.querySelector("dialog[open]")&&support.dataset.cut==="true"
  support.classList.toggle("running",show)
  if(show&&!was)gust.restart()
  if(!show&&was)gust.pause()
  was=show
 }
 function register(){
  if(!image.complete||!image.naturalWidth||!image.currentSrc)return
  lap.style.backgroundImage="url("+JSON.stringify(image.currentSrc)+")"
  support.dataset.cut="true";state()
 }
 image.addEventListener("load",register,{signal});register()
 document.addEventListener("visibilitychange",state,{signal})
 const eye=new IntersectionObserver(events=>{onPage=events[0].isIntersecting;state()})
 eye.observe(support)
 const sheet=new MutationObserver(state)
 sheet.observe(document.querySelector("dialog")!,{attributes:true,attributeFilter:["open"]})
 state()
 signal.addEventListener("abort",()=>{
  eye.disconnect();sheet.disconnect();gust.kill()
  support.classList.remove("running");delete support.dataset.cut
  lap.style.removeProperty("background-image");lap.style.removeProperty("transform")
  gsap.set(sheen,{clearProps:"transform,opacity"})
 },{once:true})
}

export function atelier(signal:AbortSignal,queue:()=>void){
 let sheets:ReturnType<typeof press>|undefined
 let leaves:ReturnType<typeof binding>|undefined
 let mini:ReturnType<typeof press>|undefined
 let dialog:HTMLElement|null=null,dirty=true,small=false
 light(signal)
 function clear(remeasuring=false){
  leaves?.reset(remeasuring);sheets?.restore();mini?.restore()
  leaves=sheets=mini=undefined
 }
 function updateDialog(){dirty=true;queue()}
 function measure(eligible:boolean,compact:boolean,held:boolean){
  small=compact
  leaves=binding(eligible,held)
  sheets=press(document.getElementById("edition")!,held?page:[...page,...flow],small,held)
  dirty=true
 }
 function paint(y:number){
  if(dirty){
   dirty=false
   mini?.restore()
   dialog=document.querySelector<HTMLElement>("dialog[open] .scroll-area")
   mini=dialog?press(dialog,panels,small,false,dialog):undefined
  }
  mini?.paint(dialog?.scrollTop||0)
  sheets?.paint(y)
  leaves?.sync(y)
 }
 // Dialog scrolling belongs to its own scrollport; ordinary document
 // scrolling is driven by the existing shared animation frame in journey.
 document.addEventListener("scroll",e=>{if(e.target===dialog)queue()},{capture:true,passive:true,signal})
 signal.addEventListener("abort",()=>{
  // Release the paper allowance before the pinned chapter measures its
  // own teardown. Use an absolute position, so scroll clamping at the
  // footer cannot subtract the same height a second time.
  const sheet=document.getElementById("collection")!
  const shift=parseFloat(sheet.style.translate.split(" ")[1])||0
  const y=scrollY
  clear()
  if(shift)scrollTo(0,y-shift)
 },{once:true})
 return {measure,paint,clear,updateDialog,anchor:(el:HTMLElement)=>leaves?.anchor(el)}
}
