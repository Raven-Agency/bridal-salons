"use client"
import {useVariant} from "./variant-context"
import {labels} from "@/content/variants"
import {useState,useRef} from "react"
import {useStyling,useLength} from "./fittings"
import {Art, Example} from "./art"
import {lengths} from "@/content/catalog"
import {scene} from "@/content/edition"
import {useSalon,type Back,type Length,type Outfit} from "./session"
import {Icon} from "./icons"
export function Wardrobe(){
 const {s,set,focusPlan}=useSalon()
 const {looks}=labels(useVariant());
 const [option,choose]=useState<Outfit>("ceremony")
 const ceremony=option==="ceremony"
 const outfit=useRef<HTMLDivElement>(null)
 useStyling(outfit,option)
 const saved=s.option===option||s.option==="pair"
 return <div className="wardrobe">
   <div ref={outfit} className="look-frame" role="img" aria-label={scene.looks.title+". "+looks[option].detail} data-outfit={option}>
    <div className="look-stage" data-object="line-styling">
     <i data-part="dress-contact"/>
     <span data-object="train-kit" hidden={!ceremony}>
      <i data-part="train-contact"/><Art art="train" sizes="(max-width: 700px) 96vw, 55vw" style="train"/>
     </span>
     <Art art="tulle" style="look-veil formal" sizes="25vw"/>
     <Art art="line" style="look-base" sizes="(max-width: 700px) 83vw, 500px"/>
     <Art art="sleeve-left" style="arm arm-left formal" sizes="95px"/>
     <Art art="sleeve-right" style="arm arm-right formal" sizes="95px"/>
     <Art art="comb" style="look-comb evening" sizes="85px"/>
     <span className="look-belt evening" data-part="look-belt"><Art art="belt" sizes="140px"/></span>
    </div>
   </div>
   <div className="look-text">
    <h2>Одно платье,<br/>два образа</h2>
    <p>{scene.looks.title}. Основа остаётся той же. Меняются только съёмные детали.</p>
    <div className="choices" role="group" aria-label="Выберите образ">
     {(Object.keys(looks) as Outfit[]).map(k=><button type="button" key={k} aria-pressed={option===k} data-look={k} onClick={()=>choose(k)}>{looks[k].title}</button>)}
    </div>
    <p aria-live="polite" className="look-result">{looks[option].detail}</p>
    <div className="control-pair">
     <button type="button" className="btn" onClick={()=>saved&&s.option!=="pair"?focusPlan():set(p=>({...p,option}))}>{s.option==="pair"?"Оставить только этот":saved?<><Icon kind="check"/>К плану примерки</>:"Добавить образ"}</button>
     <button type="button" className="add" onClick={()=>s.option==="pair"?focusPlan():set(p=>({...p,option:"pair"}))}>{s.option==="pair"?"Оба образа в плане":"Примерить оба образа"}</button>
    </div>
    {s.option&&!saved&&<button type="button" className="textlink" onClick={focusPlan}>К плану примерки <Icon kind="arrow"/></button>}
    <Example>Вариант стилизации. Комплектацию и наличие нужно уточнить.</Example>
   </div>
 </div>
}
function BackSketch({back,length}:{back:Back;length:Length}){
 const {backs,guide:fittingGuide,layer}=labels(useVariant());
 const contour=useRef<SVGPathElement>(null)
 useLength(contour,length)
 return <div className="design-sheet" role="img" aria-label={backs[back]+". "+layer+" "+lengths[length].toLowerCase()+". "+fittingGuide[back][length]}>
  <div className="drawing" data-object="veil-study" data-back={back} data-length={length}>
   <Art art="diagram" style="mannequin" sizes="(max-width: 650px) 77vw, 430px"/>
   <svg className="yoke" data-part="back-panel" viewBox="0 0 1024 1536" aria-hidden="true">
     <defs>
      <linearGradient id="satin"><stop stopColor="#f6edda"/><stop offset=".36" stopColor="#fffdf7"/><stop offset=".7" stopColor="#f8efdf"/><stop offset="1" stopColor="#e7d8c0"/></linearGradient>
     </defs>
     {back==="buttons"&&<g>
      <path d="M408 357Q510 382 610 355L598 458L578 505Q508 530 437 505Q433 457 408 357Z" fill="url(#satin)" stroke="#927c64" strokeWidth="1.8"/>
      <path d="m508 370v148M422 361Q509 383 592 362" stroke="#998363" strokeWidth="2" fill="none"/>
      {Array.from({length:7},(_,i)=><circle cx={508} cy={383+i*20} key={i} r="7" strokeWidth="2.6" stroke="#7b6751" fill="#fffffc"/>)}
     </g>}
   </svg>
   <svg className="veil-study" viewBox="0 0 1024 1536" aria-hidden="true" data-part={"veil-"+length}>
    <defs>
     <pattern id="net" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M6 0 12 6 6 12 0 6Z" fill="none" stroke="#fff" strokeWidth="1.3"/></pattern>
     <path ref={contour} id="edge-shape" d={length==="shoulders"?"M459 166Q430 187 394 208Q368 225 321 299Q495 353 692 299Q649 228 615 208Q585 186 552 166Q512 181 459 166Z":length==="waist"?"M459 166C414 206 309 285 275 467Q478 568 744 467C711 304 610 207 552 166Q512 181 459 166Z":"M459 166C304 364 296 929 78 1428Q507 1599 931 1428C716 929 695 364 552 166Q512 181 459 166Z"}/>
     <clipPath id="veil-cut"><use href="#edge-shape"/></clipPath>
    </defs>
    <use href="#edge-shape" stroke="#a18b71" strokeWidth="4.3" fill="#fffdf9" fillOpacity=".53"/>
    <use href="#edge-shape" fill="url(#net)" stroke="#fff" strokeWidth="2.5"/>
    <g clipPath="url(#veil-cut)" fill="none" stroke="#fff" strokeWidth="5.6" opacity=".8">
     <path d="M461 165Q355 263 279 385M472 168Q361 355 269 847M481 171Q346 651 266 1537M550 166Q655 268 745 385M539 168Q667 390 774 816M527 171Q726 770 772 1520"/>
    </g>
   </svg>
  </div>
 </div>
}
export function Edge(){
 const {s,set,focusPlan}=useSalon()
 const {backs,guide:fittingGuide,edge,layer}=labels(useVariant());
 const [back,pick]=useState<Back>(s.veil?.back??"buttons")
 const [length,measure]=useState<Length>(s.veil?.length??"waist")
 const matches=s.veil?.length===length&&s.veil?.back===back
 return <div className="edge">
  <BackSketch back={back} length={length}/>
  <div className="edge-description">
   <h2>{edge}</h2>
   <p>Посмотрите со спины: где закончится {layer.toLowerCase()} и что останется видно?</p>
   <fieldset><legend>Спинка платья</legend><div className="choices">{(Object.keys(backs) as Back[]).map(k=><button type="button" data-choice={k} aria-pressed={k===back} key={k} onClick={()=>pick(k)}>{backs[k]}</button>)}</div></fieldset>
   <fieldset><legend>{edge==="Край фаты"?"Длина фаты":"Длина накидки"}</legend><div className="choices">{(Object.keys(lengths) as Length[]).map(k=><button type="button" data-choice={k} aria-pressed={k===length} key={k} onClick={()=>measure(k)}>{lengths[k]}</button>)}</div></fieldset>
   <p className="edge-answer" aria-live="polite">{fittingGuide[back][length]}</p>
   <div className="control-pair">
    <button type="button" className="btn" onClick={()=>matches?focusPlan():set(p=>({...p,veil:{back,length}}))}>{matches?"К плану примерки":s.veil?"Обновить пожелание":"Добавить пожелание"}</button>
    <button type="button" className="add" onClick={()=>{measure("waist");pick("buttons");set(p=>({...p,veil:null}))}}>Сбросить выбор</button>
   </div>
   <Example>Это схема, не расчёт по меркам. Пожелание можно добавить отдельно от готового образа.</Example>
  </div>
 </div>
}
