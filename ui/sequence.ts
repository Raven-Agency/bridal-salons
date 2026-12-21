// Loaded only for a mouse desktop with measured room for all three plates.
import {gsap} from "gsap"
import {ScrollTrigger} from "gsap/ScrollTrigger"
gsap.registerPlugin(ScrollTrigger)

type Pose={p:number;y:number;end:number;top:number}
type Shape="sketch"|"satin"|"shoe"|"rule"|"text"|"title"|"paper"
type Track={node:HTMLElement;plate:number;shape:Shape;state:{amount:number};last:number;action:boolean}
const clamp=(v:number)=>Math.max(0,Math.min(v,1))
export type BoundScene={
 belongs:(n:HTMLElement)=>boolean
 anchor:(n:HTMLElement)=>number|undefined
 refresh:()=>boolean
 sync:()=>void
 snapshot:()=>Pose
 recover:(v:Pose)=>void
 drop:(keep:boolean)=>void
}
export type BindScene=(reel:HTMLElement)=>BoundScene|undefined

// Only material and the artwork interpolate. A complete reading group is
// printed in one impression. At any resting progress a price, its terms and
// the associated action are either all readable or all absent. No sliced type.
function render(track:Track,reading:number,changed:boolean){
 const {node,shape,state}=track
 const gain=clamp(state.amount)
 if(track.last===gain&&!changed)return
 track.last=gain
 const x=node.style,d=1-gain
 if(shape==="rule"){x.setProperty("--rule-gain",String(gain));return}
 if(shape==="paper"){x.opacity=String(gain);return}
 const show=shape==="title"||shape==="text"?track.plate===reading&&(gain>=.499||track.plate!==2||shape==="title"):shape==="sketch"?gain>.005:gain>0
 if(track.action&&node.inert===show)node.inert=!show
 x.visibility=show||shape==="satin"?"":"hidden"
 if(shape==="text")return
 if(shape==="title"){
  // A small settling of display ink, not of its body text.
  x.scale=show&&d>0?String(1+d*.065):""
  return
 }
 if(shape==="sketch"){
  // Only in the last part of the hold does a proof tuck into the margin; it never sits
  // behind the terms or loses a piece of the silhouette.
  x.scale=gain===1?"":String(.19+.81*gain)
  x.rotate=gain===1?"":(-6*d)+"deg"
  return
 }
 if(shape==="shoe"){
  // The frame, heel and floor are registered. Move the material, not
  // the photograph. Its studio tone develops behind the foreground.
  x.setProperty("--studio",String(gain))
  return
 }
 if(shape==="satin"){
  x.translate=gain===1?"":(d*2.7)+"% "+(d*12.2)+"%"
  x.rotate=gain===1?"":(-d*3.4)+"deg"
 }
}

export const bindScene:BindScene=(reel)=>{
 const get=(q:string)=>reel.querySelector<HTMLElement>(q)!
 const plates=get(".plates")
 const views=Array.from(plates.querySelectorAll<HTMLElement>(":scope > section"))
 const mast=document.getElementById("mast")!
 const available=()=>innerHeight-mast.offsetHeight
 const heights=()=>views.map(n=>n.getBoundingClientRect().height)
 function fits(){
  return views.length===3&&heights().every(h=>h>0&&h+3<=available())
   &&!get("#terms").querySelector('[aria-expanded="true"]')
   &&!get("#visit").querySelector('[aria-expanded="true"]')
 }
 if(!fits())return
 const origin=views.map(n=>n.getBoundingClientRect())
 const lower=origin.at(-1)!.bottom
 const painted=Array.from(plates.querySelectorAll<HTMLImageElement>("img"))
 const clock=gsap.timeline({paused:true})
 const records:Track[]=[]
 let cue:number[]=[],previousFrame=-1,distance=0,sceneHeight=0,clean=false,settled=-1,decoded=false
 const triggerFor=(el:HTMLElement)=>views.findIndex(v=>v.contains(el))
 const top=()=>reel.getBoundingClientRect().top+scrollY-mast.offsetHeight
 const end=()=>top()+distance
 let driver:ScrollTrigger|undefined
 const progress=()=>clamp((scrollY-(driver?.start??top()))/distance)
 const hold=(index:number)=>index===0?cue[0]*.45:index===1?(cue[1]+cue[2])/2:(cue[3]+1)/2
 function paint(p:number){
  if(clean)return
  const reading=p<cue[0]+.48*(cue[1]-cue[0])?0:p<cue[2]+.5*(cue[3]-cue[2])?1:2
  // A fast jump into a not-yet-decoded scene gets a finished, registered
  // proof, never a partial animation of a missing shoe or dress.
  const at=decoded?p:hold(reading)
  if(at===previousFrame&&settled===reading)return
  previousFrame=at
  clock.progress(at,true)
  for(const entry of records)render(entry,reading,settled!==reading)
  if(settled!==reading){
   views.forEach((v,i)=>{v.inert=reading!==i})
   reel.dataset.reading=views[reading].id
   settled=reading
  }
 }
 function sync(){
  // Direct anchors and recovery may jump before the next native scroll event.
  driver?.update();paint(progress())
 }
 function restore(){
  previousFrame=-1
  clock.clear()
  for(const {node,action} of records){
   if(action)node.inert=false
   for(const k of ["opacity","visibility","scale","rotate","translate","--rule-gain","--studio"])node.style.removeProperty(k)
  }
  get(".drawing").style.removeProperty("transform-origin")
  records.length=0
 }
 function calibrate(){
  restore()
  const [a,b,c]=heights()
  const words=views.map(n=>n.textContent!.trim().length)
  const rates=Array.from(get("#terms .rate-list").querySelectorAll<HTMLElement>(".rate[data-row]"))
  const steps=Array.from(get("#visit .visit-steps").querySelectorAll<HTMLElement>(":scope > [data-row]"))
  const reading=(h:number,i:number)=>.22*innerHeight+.24*h+Math.min(words[i]*.32,.19*innerHeight)
  const periods=[reading(a,0),(.46+.019*rates.length)*innerHeight,reading(b,1),(.48+.027*steps.length)*innerHeight,reading(c,2)]
  distance=Math.round(periods.reduce((x,y)=>x+y))
  sceneHeight=available()
  const total=periods.reduce((x,y)=>x+y)
  let sum=0
  cue=periods.slice(0,4).map(n=>(sum+=n)/total)
  const first=(f:number)=>cue[0]+f*(cue[1]-cue[0])
  const second=(f:number)=>cue[2]+f*(cue[3]-cue[2])
  const erase=(a:number,b:number):[number,number]=>[first(a),first(b)]
  const enter=(a:number,b:number):[number,number]=>[second(a),second(b)]
  const push=(el:HTMLElement|string,shape:Shape,incoming?:[number,number],outgoing?:[number,number])=>{
   const node=typeof el==="string"?get(el):el
   if(!node)return
   const state={amount:incoming?0:1}
   const action=node.matches("button,a")||!!node.querySelector("button,a")
   records.push({node,shape,state,last:-1,action,plate:triggerFor(node)})
   if(incoming)clock.to(state,{amount:1,duration:incoming[1]-incoming[0],ease:"power1.inOut"},incoming[0])
   if(outgoing)clock.to(state,{amount:0,duration:outgoing[1]-outgoing[0],ease:"power1.inOut"},outgoing[0])
  }
  clock.addLabel("veil",0).addLabel("terms",cue[1]).addLabel("fitting",cue[3])
  clock.to({p:0},{p:1,duration:1,ease:"none"},0)
  push(".paper-tone","paper",undefined,erase(.06,.97))
  push(".edge-description h2","title",undefined,erase(.36,.60))
  push(".edge-description>p:first-of-type","text",undefined,erase(.42,.54))
  for(const node of get(".edge-description").querySelectorAll<HTMLElement>("fieldset,.edge-answer,.control-pair,.disclosure")){
   push(node,"text",undefined,erase(.42,.54))
  }
  push(".drawing","sketch",undefined,erase(.295,.535))
  push("#terms h2","title",erase(.36,.60),enter(.38,.62))
  push("#terms>.disclosure","text",erase(.42,.54),enter(.42,.58))
  push("#terms .rate-list","rule",erase(.46,.93),enter(.14,.55))
  // While the sketch occupies the right margin, the title is already in
  // place. Issue each row as a unit, only after the illustration has cleared.
  for(const node of rates){
   push(node,"text",erase(.42,.54),enter(.42,.58))
  }
  push("#terms>.extra-row","text",erase(.42,.54),enter(.42,.58))
  push(".visit-photo","shoe",enter(.5,.848))
  push(".fabric-plane","satin",enter(.52,.94))
  push(".visit-intro h2","title",enter(.38,.62))
  push(".visit-intro p","text",enter(.432,.568))
  for(const [index,step] of steps.entries()){
   const i=index/Math.max(1,steps.length-1)
   push(step,"text",enter(.45+i*.042,.59+i*.042))
  }
  push("#visit>.extra-row","text",enter(.50,.66))
  push("#visit>.btn","text",enter(.49,.65))
  push("#visit>.disclosure","text",enter(.43,.57))
  decoded=painted.every(n=>n.dataset.imageState==="decoded_or_ready")
  reel.dataset.held=decoded?"live":"proof"
  reel.dataset.phases=cue.map(n=>n.toFixed(5)).join(" ")
  reel.style.height=sceneHeight+distance+"px"
  plates.style.height=sceneHeight+"px"
  plates.style.setProperty("--split",get(".design-sheet").getBoundingClientRect().left+"px")
  // At the first whole-price impression the tilted sketch occupies at
  // most 31% of its original height. Reserve actual space above the rule
  // rather than shrinking the dress earlier on every page and breakpoint.
  const drawing=get(".drawing")
  const frame=drawing.getBoundingClientRect()
  if(rates.length){
   const room=rates[0].getBoundingClientRect().top-frame.top
   const rise=Math.max(0,Math.min(frame.top-plates.getBoundingClientRect().top-10,frame.height*.31+12-room))
   if(rise)drawing.style.transformOrigin="88% "+(frame.height*.02-rise/.72)+"px"
  }
  driver?.refresh();sync()
 }
 calibrate()
 // Keep the CSS sticky sheet; ScrollTrigger alone drives the three material
 // impressions. No pin spacer, ScrollSmoother or second timeline clock.
 driver=ScrollTrigger.create({id:"bridal:fitting-plates",trigger:reel,start:top,end,
  invalidateOnRefresh:true,onUpdate:self=>paint(self.progress),onRefresh:self=>paint(self.progress)})
 sync()
 function restoreReading(p:number){
  scrollTo(0,top()+p*distance);sync()
 }
 // Preserve position if deferred code arrives after a native hash jump.
 if(lower<0)scrollBy(0,views[0].parentElement!.parentElement!.getBoundingClientRect().bottom-lower)
 else if(origin[0].top<mast.offsetHeight)restoreReading(hold(Math.max(0,origin.findIndex(v=>v.bottom>innerHeight*.32))))
 else sync()
 const snapshot=()=>({p:progress(),y:scrollY,end:end(),top:top()})
 function recover(v:Pose){
  if(v.y>v.end){
   const delta=end()-v.end
   if(Math.abs(delta)>1)scrollTo(0,v.y+delta)
  }else if(v.y>=v.top&&Math.abs(v.p*distance+top()-v.y)>1)restoreReading(v.p)
 }
 function drop(keep:boolean){
  if(clean)return
  const v=snapshot(),oldBottom=reel.getBoundingClientRect().bottom
  clean=true
  driver?.kill();driver=undefined
  restore();clock.kill()
  views.forEach(n=>{n.inert=false})
  delete reel.dataset.held;delete reel.dataset.reading;delete reel.dataset.phases
  reel.style.removeProperty("height")
  plates.style.removeProperty("height");plates.style.removeProperty("--split")
  if(keep){
   if(v.y>v.end)scrollBy(0,views.at(-1)!.getBoundingClientRect().bottom-oldBottom)
   else if(v.y>=v.top){
    const target=views[settled].getBoundingClientRect()
    scrollBy(0,target.top-mast.offsetHeight-Math.max(0,(available()-target.height)/2))
   }
  }
 }
 return {
  belongs:n=>triggerFor(n)>=0,
  anchor:n=>{const i=triggerFor(n);return i<0?undefined:top()+hold(i)*distance},
  refresh:()=>{if(!fits())return false;calibrate();return true},
  sync,snapshot,recover,drop
 }
}
