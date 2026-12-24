import proofs from "./proofs.json"

type Status="pending"|"loading"|"decoded_or_ready"|"failed"|"fallback_ready"
type Task={id:string;state:Status}
type Source=keyof typeof proofs
const imgKey=(n:HTMLImageElement)=>n.currentSrc||n.src
const art=(n:HTMLImageElement)=>n.dataset.art as Source
const ready=(n:HTMLImageElement)=>n.naturalWidth>0&&n.complete
const success="decoded_or_ready" as const
const fallback="fallback_ready" as const
const visible=(n:Element)=>{
 const b=n.getBoundingClientRect()
 return b.width>0&&b.height>0&&b.bottom>0&&b.top<innerHeight
}
function frame(signal:AbortSignal){
 return new Promise<void>((resolve,reject)=>{
  requestAnimationFrame(()=>signal.aborted?reject(signal.reason):resolve())
 })
}
async function decode(img:HTMLImageElement){
 if(img.decode)await img.decode()
 else if(!img.complete)await new Promise<void>((ok,bad)=>{
  img.addEventListener("load",()=>ok(),{once:true})
  img.addEventListener("error",bad,{once:true})
 })
 if(!ready(img))throw new Error("Image not decodable")
}
async function type(role:string,weight:number){
 const name=getComputedStyle(document.documentElement).getPropertyValue(role).split(",")[0].trim()
 const face=weight+" 16px "+name
 const probe="Ёж Вуаль 123 • ₽ м² ABC xyz 00"
 const fonts=await document.fonts.load(face,probe)
 if(!fonts.some(f=>f.status==="loaded")||!document.fonts.check(face,probe))throw new Error(role)
}
const all=(n:ParentNode=document)=>Array.from(n.querySelectorAll<HTMLImageElement>("img[data-art]"))
const primary=(i:HTMLImageElement)=>Boolean(i.closest("#mast,#cover"))
// Public lower-resolution proofs are derived from the same registered artwork.
// They sit behind undecoded originals, including transparent fabric and shadows.
export function resources(signal:AbortSignal){
 const root=document.documentElement
 const preface=document.getElementById("frontispiece")!
 const line=preface.querySelector<HTMLElement>(".thread i")!
 const content=document.getElementById("edition")!
 const statuses=new Map<string,Task>()
 const assets=new WeakMap<HTMLImageElement,Promise<Status>>()
 const resolved=new WeakMap<HTMLImageElement,string>()
 const previews=new Map<string,Promise<void>>()
 let timer=0,staging=true
 function progress(){
  if(!staging||signal.aborted)return
  const queue=Array.from(statuses.values())
  const done=queue.filter(q=>q.state===success||q.state===fallback).length
  line.style.setProperty("--done",String(done/Math.max(1,queue.length)))
  preface.dataset.done=String(done)
  preface.dataset.required=String(queue.length)
 }
 function job(id:string,work:()=>Promise<void|Status>){
  let state=statuses.get(id)
  if(!state){state={id,state:"pending"};statuses.set(id,state)}
  state.state="loading"
  const task=state
  return work().then(res=>{task.state=res||success;progress()},err=>{
   task.state="failed";progress()
   if(!signal.aborted)preface.dataset.problem=id
   throw err
  })
 }
 // The original proof URL remains registered on every pending layer. Its
 // decoded bitmap is an initial gate only for a layer in the first viewport.
 // listen() registers distant plates just before unlock, with the same
 // CSS fallback and without a foreground decode or duplicate style write.
 function proof(img:HTMLImageElement,predecode=false){
  const key=art(img),src=img.dataset.native?undefined:proofs[key]
  if(!src)return
  if(!ready(img))img.style.backgroundImage="url("+src+")"
  if(!predecode)return
  if(!previews.has(key)){
   const picture=new Image();picture.src=src
   previews.set(key,decode(picture))
  }
  return previews.get(key)
 }
 async function load(img:HTMLImageElement){
  img.loading="eager"
  img.dataset.imageState="loading"
  for(let n=0;n<3;n++){
   const url=imgKey(img)
   try{
    await decode(img)
    if(imgKey(img)!==url)continue
    return success
   }catch{
    if(signal.aborted||!img.isConnected)throw Error("detached")
    if(imgKey(img)!==url)continue
    // One bounded retry against the canonical local image, bypassing a failed
    // optimizer or a broken responsive variant. Never credit failed bytes.
    const native=img.dataset.native||"/art/"+art(img)+".webp"
    if(n===0){
     img.removeAttribute("srcset")
     img.src=native+(url.endsWith(native)?"?retry=1":"")
     try{await decode(img);return fallback}catch{break}
    }
    break
   }
  }
  if(!img.dataset.native&&proofs[art(img)]&&!primary(img)){
   img.removeAttribute("srcset")
   img.src=proofs[art(img)];await decode(img)
   return fallback
  }
  throw Error("missing "+art(img))
 }
 function image(img:HTMLImageElement):Promise<Status>{
  const running=assets.get(img)
  if(running)return running
  if(ready(img)&&resolved.get(img)===imgKey(img))return Promise.resolve(img.dataset.imageState===fallback?fallback:success)
  const promise=load(img).then(v=>{
   if(!signal.aborted){
    resolved.set(img,imgKey(img))
    img.dataset.imageState=v
    img.style.removeProperty("background-image")
    if(!staging)notify()
   }
   return v
  },e=>{
   if(!signal.aborted)img.dataset.imageState="failed"
   throw e
  }).finally(()=>assets.delete(img))
  assets.set(img,promise)
  return promise
 }
 function notify(){
  if(timer||signal.aborted)return
  timer=requestAnimationFrame(()=>{timer=0;dispatchEvent(new Event("edition:decoded"))})
 }
 function warm(img:HTMLImageElement){
  if(signal.aborted)return
  void image(img).catch(()=>{/* Remain on the registered paper proof. */})
 }
 function listen(){
  const io=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting){
    const target=e.target
    if(target instanceof HTMLImageElement)warm(target)
    else all(target).forEach(warm)
    io.unobserve(target)
   }
  },{rootMargin:"110% 0px"})
  function observe(node:ParentNode){
   for(const img of all(node)){
    if(!ready(img)){void proof(img)?.catch(()=>{});io.observe(img)}
    else warm(img)
   }
   node.querySelectorAll(".look-frame,.drawing,.visit-photo,.editorial").forEach(el=>io.observe(el))
  }
  const additions=new MutationObserver(changes=>{
   for(const change of changes){
    change.addedNodes.forEach(n=>{if(n instanceof Element)observe(n)})
    change.removedNodes.forEach(n=>{if(n instanceof Element){io.unobserve(n);all(n).forEach(img=>io.unobserve(img))}})
   }
  })
  observe(content)
  additions.observe(content,{childList:true,subtree:true})
  const recheck=(event:Event)=>{
   const n=event.target
   if(n instanceof HTMLImageElement&&n.dataset.art&&resolved.get(n)!==imgKey(n))warm(n)
  }
  content.addEventListener("load",recheck,{signal,capture:true})
  content.addEventListener("error",recheck,{signal,capture:true})
  addEventListener("pageshow",()=>all().filter(visible).forEach(warm),{signal})
  signal.addEventListener("abort",()=>{io.disconnect();additions.disconnect();cancelAnimationFrame(timer)},{once:true})
 }
 async function prepare(){
  const waiting=root.dataset.edition==="waiting"
  if(waiting){content.inert=true;content.setAttribute("aria-busy","true")}
  const images=all()
  const initial=images.filter(i=>visible(i)||primary(i))
  const foreground=initial.filter(i=>!primary(i))
  const readySet=[
   ...initial.map((img,i)=>job("art:"+art(img)+":"+i,()=>image(img))),
   job("previews",async()=>{await Promise.all(foreground.map(img=>proof(img,true)))}),
   job("type:roman",()=>type("--roman",400)),
   job("type:caption",()=>type("--sans",500)),
   job("hydration",async()=>{while(content.dataset.salon!=="ready")await frame(signal)})
  ]
  statuses.set("frame",{id:"frame",state:"pending"})
  progress()
  await Promise.all(readySet)
  await document.fonts.ready
  await job("frame",async()=>{
   let settled=false
   while(!settled){
    if(signal.aborted||root.dataset.edition==="fault")throw Error("loading interrupted")
    const size=[innerWidth,innerHeight],first=all().filter(i=>visible(i)||primary(i))
    await Promise.all(first.map(image))
    await frame(signal)
    settled=size[0]===innerWidth&&size[1]===innerHeight&&first.every(i=>ready(i)&&resolved.get(i)===imgKey(i))&&
      !!document.querySelector(".actions a")?.getBoundingClientRect().width
   }
  })
  staging=false
  listen()
 }
 function unlock(){
  content.inert=false
  content.removeAttribute("aria-busy")
  dispatchEvent(new Event("edition:unlock"))
 }
 function fail(){
  if(signal.aborted||root.dataset.edition==="calm")return
  root.dataset.edition="fault";content.removeAttribute("aria-busy")
  document.getElementById("load-retry")?.focus({preventScroll:true})
 }
 return {prepare,unlock,fail}
}
