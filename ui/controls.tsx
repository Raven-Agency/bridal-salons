"use client"
import {localItem} from "@/content/variants"
import {useState,type ReactNode} from "react"
import {capacity,expandLabel,type Item,type Link,type Edition,type Alter, type Rate} from "@/content/catalog"
import {data, getItem,mixed} from "@/content/edition"
import {Icon} from "./icons"
import {Still,Price,Brand} from "./art"
import {useSalon,setIntent,chosen,alterText,toggle} from "./session"
export function Expand({name,children}:{name:keyof Edition;children:ReactNode}){
 const [open,setOpen]=useState(false)
 const left=data[name].length-capacity[name]
 if(left<=0)return null
 return <div className={"extra-row extra-"+name}>
   <button type="button" className="textlink" aria-controls={"more-"+name} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?"Свернуть":expandLabel[name]+" ("+left+")"} <Icon kind="arrow"/></button>
   <div id={"more-"+name} hidden={!open} inert={!open}>{children}</div>
 </div>
}
function NavParts({links,hide}:{links:Link[];hide?:()=>void}){
 return <>{links.map(v=><a href={"#"+v.to} key={v.id} data-row={v.id} onClick={hide}>{v.title}</a>)}</>
}
export function NavBar({footer=false,menu=false}:{footer?:boolean;menu?:boolean}){
 const {show,profile}=useSalon()
 const [open,setOpen]=useState(false)
 const section=footer?"foot":"head"
 const c=capacity[section],links=data[section].map(l=>profile&&l.id==="rental"&&!profile.rental?{...l,title:"Сравнить"}:l)
 const close=()=>{setOpen(false);if(menu)show(null)}
 return <nav aria-label={footer?"Разделы внизу страницы":menu?"Все разделы":"Разделы"} className="nav" data-menu={section} onKeyDown={e=>{if(e.key==="Escape")setOpen(false)}}>
    <NavParts links={links.slice(0,c)} hide={close}/>
    {links.length>c&&<div className="menu-extra">
     <button type="button" aria-expanded={open} onClick={()=>setOpen(!open)}>{expandLabel[section]}</button>
     <div hidden={!open} inert={!open}><NavParts links={links.slice(c)} hide={close}/></div>
    </div>}
 </nav>
}
export function Utilities({menu=false}:{menu?:boolean}){
 const {s,show}=useSalon(),count=chosen(s).length
 const dismiss=menu?()=>show(null):undefined
 return <div className="tools">
  <button type="button" onClick={()=>show("search")}><Icon kind="search"/>Поиск</button>
  <button type="button" onClick={()=>show("saved")}><Icon kind="heart" on={!!s.saved.length}/>Избранное{s.saved.length>0&&" ("+s.saved.length+")"}</button>
  <a href="#fitting" onClick={dismiss}><Icon kind="hanger"/>Примерка{count>0&&" ("+count+")"}</a>
  <a href="#contacts" onClick={dismiss}><Icon kind="message"/>Связь</a>
 </div>
}
export function Mast(){
 const {panel,show,s,profile}=useSalon()
 const compact=data.head.length>capacity.head||data.head.reduce((n,x)=>n+x.title.length,0)>38||data.head.some(x=>x.title.length>12)
 return <header id="mast" data-compact={compact}>
   <NavBar/>
   <button className="open-menu" aria-label="Меню" aria-expanded={panel==="menu"} onClick={()=>show("menu")} type="button"><Icon kind="menu"/></button>
   <Brand subtitle profile={profile}/><Utilities/>
   <button className="open-menu" aria-label="Избранное" onClick={()=>show("saved")} type="button"><Icon kind="heart" on={!!s.saved.length}/></button>
   <p className="mast-note">{profile?.archive?"Архивная демонстрация":profile?.venue?"Гид по торговому центру":"Демонстрация салона"}</p>
  </header>
}
export function Product({item:baseItem,context,small=false}:{item:Item;context:string;small?:boolean}){
 const {show,s,set,say,profile}=useSalon()
 const item=localItem(baseItem,s.variant);
 const loved=s.saved.includes(item.id)
 const key=context+"-"+item.id
 function onLove(){set(p=>({...p,saved:toggle(p.saved,item.id)}));say(item.title+(loved?" убрано из избранного":" добавлено в избранное"))}
 return <article className="product" data-row={item.id} id={key}>
   <button className="item-open" type="button" onClick={()=>show("item",item.id)} aria-haspopup="dialog">
     <Still role={item.images[0]} verifiedPhoto={item.photo} alt={profile?item.title:""}/>
     <span className="name">{item.title}{item.status==="verified"&&<small>Из каталога салона</small>}{item.status==="illustrative"&&(!!s.productRows?.length||mixed("collection")||mixed("extras"))&&<small>Пример модели</small>}</span><Price item={item}/>
   </button>
   <button className="heart" type="button" aria-label={(loved?"Убрать из избранного: ":"В избранное: ")+item.title} aria-pressed={loved} onClick={onLove}><Icon kind="heart" on={loved}/></button>
   {small&&<Add item={item}/>}
 </article>
}
export function Add({item}:{item:Item}){
 const {s,set,say,focusPlan}=useSalon()
 const active=chosen(s).some(v=>v.id===item.id)
 function act(){
  if(active){focusPlan();return}
  set(p=>({...p,manual:[...p.manual,item.id]}))
  say("В плане примерки: "+item.title)
 }
 return <button type="button" className={"add "+(active?"added":"")} onClick={act} data-add={item.id}>{active?<><Icon kind="check"/>К плану примерки</>:"Добавить к примерке"}</button>
}
export function Browse({all=false}:{all?:boolean}){
 const {show}=useSalon()
 return <button type="button" className={all?"textlink":"btn"} onClick={()=>show("search")}>{all?expandLabel.collection:"Составить список"} <Icon kind="arrow"/></button>
}
export function Reveal({itemId,children,className="btn"}:{itemId:string;children:ReactNode;className?:string}){
 const {show}=useSalon()
 return <button type="button" className={className} onClick={()=>show("item",itemId)}>{children}<Icon kind="arrow"/></button>
}
export function Cost({rate}:{rate:Rate}){
 const {set,focusPlan,profile}=useSalon()
 const item=getItem(rate.item)
 const rent=rate.mode==="rent"
 const unavailable=!!profile&&(rent?!profile.rental:!profile.sale)
 return <div className="rate" id={"rate-"+rate.id} data-row={rate.id}>
   <div><h3>{rate.title}{unavailable?"*":""}</h3>{mixed("terms")&&rate.status==="illustrative"&&<small>Пример условий</small>}<span>{item.title}</span></div>
   <div><Price item={item} rent={rent}/><p>{unavailable?"Только иллюстрация вариантов расчёта, не услуга этого салона.":rate.questions.join(" ")}</p></div>
   <button type="button" className="textlink" onClick={()=>{
    if(!unavailable)set(p=>({...setIntent(p,rate.mode),condition:rate.id}));focusPlan()
   }}>{unavailable?"К плану примерки":"Уточнить стоимость"} <Icon kind="arrow"/></button>
 </div>
}
export function Ask({zone}:{zone:Alter}){
 const {s,set}=useSalon()
 const active=s.questions.includes(zone.id)
 return <div className="zone" data-row={zone.id}>
  <h3>{zone.title}</h3>{mixed("alterations")&&zone.status==="illustrative"&&<small>Пример изменения</small>}
  <p>{alterText(zone.id,s.intent,s.variant)}</p>
  <button type="button" className="add" aria-pressed={active} onClick={()=>set(p=>({...p,questions:toggle(p.questions,zone.id)}))}>{active?<><Icon kind="check"/>Убрать вопрос</>:"Добавить вопрос"}</button>
 </div>
}

