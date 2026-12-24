"use client"
import {useState,useRef,useEffect,useLayoutEffect,type RefObject} from "react"
import {contact,intent,type Nav} from "@/content/catalog"
import {resolveItem,accessibleItems} from "@/content/profile-catalog"

import {useSalon,unique,setIntent,composeMessage,type View} from "./session"
import {NavBar,Utilities,Product,Add} from "./controls"
import {Still,Price,Example} from "./art"
import {Icon} from "./icons"
const limit=5
function Collection({view,scroll}:{view:View;scroll:RefObject<HTMLDivElement|null>}){
 const {show,s,set,say}=useSalon()
 const [text,search]=useState("")
 const [count,display]=useState(limit)
 const firstNew=useRef<number|null>(null)
 const grid=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
   const start=firstNew.current
   if(start===null||!grid.current)return
   firstNew.current=null
   const additions=Array.from(grid.current.children).slice(start) as HTMLElement[]
   for(const card of additions)card.classList.add("addition")
   additions.at(0)?.querySelector<HTMLElement>(".item-open")?.focus({preventScroll:true})
 },[count])
 const items=accessibleItems(s.productRows,s.variant);
 const liked=view==="saved"
 const direct=items.filter(v=>match(v.title+" "+v.keys,text))
 const results=liked?items.filter(v=>s.saved.includes(v.id)):direct.length?direct:items.filter(v=>match(v.title+" "+v.fit+" "+v.keys,text))
 const remaining=results.length-count
 const toggleView=(target:View)=>{search("");display(limit);show(target);scroll.current?.scrollTo(0,0)}
 const addAll=()=>{
   set(p=>({...p,manual:unique([...p.manual,...p.saved])}))
   say("Избранное добавлено к примерке")
 }
 function match(title:string,query:string){
  const clean=(v:string)=>v.trim().toLocaleLowerCase("ru").replace(/ё/g,"е").replace(/[^a-zа-я0-9]+/g," ")
  return clean(query).split(" ").every(part=>clean(title).includes(part))
 }
 return <div className="results">
   <div role="group" aria-label="Режим просмотра" className="choices">
    <button type="button" aria-pressed={!liked} onClick={()=>toggleView("search")}>Поиск</button>
    <button type="button" aria-pressed={liked} onClick={()=>toggleView("saved")}>Избранное ({s.saved.length})</button>
   </div>
   {!liked?<label className="searchbox"><Icon kind="search"/><input type="search" aria-label="Найти по названию или крою" placeholder="Название, крой или аксессуар" value={text} onChange={e=>{search(e.target.value);display(limit)}}/></label>:s.saved.length>0?<button type="button" className="btn" onClick={addAll}>Добавить всё к примерке</button>:null}
   <p role="status">{results.length?"Показано "+Math.min(count,results.length)+" из "+results.length:liked?"Здесь будут вещи, у которых вы отметите сердце.":"Ничего не нашли. Попробуйте «линия» или «фата»."}</p>
   {results.length===0&&<button type="button" className="textlink" onClick={()=>toggleView("search")}>{liked?"Смотреть коллекцию":"Сбросить поиск"}</button>}
   <div ref={grid} className="grid gallery">{results.slice(0,count).map(v=><Product key={v.id} item={v} context="results" small/>)}</div>
   {remaining>0&&<button type="button" className="textlink" onClick={()=>{firstNew.current=count;display(n=>n+limit)}}>Показать ещё (осталось {remaining})</button>}
   <Example>{s.productRows?.length?"Позиции с отметкой «Из каталога салона» названы по каталогу организации. Фотографии реальных моделей отмечены в карточках; остальные изображения и позиции с отметкой «Пример модели» иллюстративные. Наличие уточняйте у салона.":"Фотографии и цены служат примером. Наличие и условия нужно уточнить у салона."}</Example>
 </div>
}
function Detail(){
 const {itemId,s,set,profile}=useSalon()
 const [expanded,all]=useState(false),[seen,visited]=useState(false)
 const item=resolveItem(itemId,s.productRows,s.variant)
 return <div className="detail">
  <div className="detail-art">
   <Still size="detail" verifiedPhoto={item.photo} role={item.images[0]} alt={item.title+", вид 1"}/>
   {item.images.length>1&&<div id="detail-views" className="detail-views" hidden={!expanded} inert={!expanded}>
     {seen&&item.images.slice(1).map((role,i)=><Still key={role+"-"+i} size="detail" role={role} alt={item.title+", вид "+(i+2)}/>)}
   </div>}
   {item.images.length>1&&<button type="button" className="textlink" aria-controls="detail-views" aria-expanded={expanded} onClick={()=>{visited(true);all(!expanded)}}>{expanded?"Одно фото":"Все фото ("+item.images.length+")"}</button>}
  </div>
  <div className="detail-info">
   {item.kind==="dress"&&<fieldset><legend>Вариант для примерки</legend><div className="choices">{(Object.keys(intent) as Nav[]).filter(k=>!profile||k==="both"&&profile.sale===profile.rental||k==="buy"&&profile.sale||k==="rent"&&profile.rental).map(k=><button type="button" key={k} aria-pressed={s.intent===k} onClick={()=>set(p=>setIntent(p,k))}>{intent[k]}</button>)}</div></fieldset>}
   <Price item={item} rent={s.intent==="rent"}/>
   {item.kind==="dress"&&s.intent==="both"&&<small>Выше цена покупки. Для аренды выберите «Прокат».</small>}
   <p>{item.fit}</p><p>{item.detail}</p>
   <Add item={item}/>
   <Example>{item.photo?"Фото модели из каталога салона. Актуальные условия и наличие уточняйте перед визитом.":"Изображения иллюстративные. Примеры цен не являются предложением. Размеры и наличие уточняйте."}</Example>
  </div>
 </div>
}
function Message(){
 const {s,set}=useSalon()
 const profile=useSalon().profile
 const source=profile?.archive?["Мой список образов: «"+profile.name+"».", "Архивная демонстрация. Не заказ и не запись.",...(s.day?["Заметка о дате: "+s.day+"."]:[]),...composeMessage({...s,day:"",askVisit:false}).split("\n").slice(1,-1)].join("\n"):profile?.venue?["Личный план посещения ТЦ «"+profile.name+"».",profile.address+".","Ориентиры для посещения отдельных салонов, не заказ и не запись.",...(s.day?["День визита: "+s.day+"."]:[]),...composeMessage({...s,day:"",askVisit:false}).split("\n").slice(1,-1),"Наличие, условия и примерку уточню у выбранного продавца."].join("\n"):profile?.temporary?"Личные заметки. «"+profile.name+"» временно не работает.\n"+composeMessage(s).split("\n").slice(1).join("\n"):(profile?"Для «"+profile.name+"». "+profile.ask+"\n":"")+composeMessage(s)
 const prior=!!s.edit&&s.edit.source!==source
 const draft=s.edit&&!prior?s.edit.text:source
 const [status,feedback]=useState("")
 const ref=useRef<HTMLTextAreaElement>(null)
 async function copy(){
  if(!draft.trim()){feedback("Напишите сообщение или восстановите текст.");ref.current?.focus();return}
  try{
   await navigator.clipboard.writeText(draft)
   feedback("Скопировано. Ничего не отправлено.")
  }catch{ref.current?.focus();ref.current?.select();feedback("Текст выделен. Выберите «Копировать» на устройстве. Ничего не отправлено.")}
 }
 return <div className="message">
   <label htmlFor="draft">Проверьте и поправьте черновик</label>
   <textarea ref={ref} id="draft" rows={10} value={draft} onChange={e=>{const text=e.target.value;set(p=>({...p,edit:{source,text}}));feedback("")}}/>
   {prior&&<details><summary>Предыдущая правка до изменения списка</summary><p>{s.edit?.text}</p></details>}
   {draft!==source&&<button type="button" className="add" onClick={()=>{set(p=>({...p,edit:undefined}));feedback("")}}>Восстановить текст из списка</button>}
   {!profile?.archive&&!profile?.venue&&<><fieldset><legend>Куда хотите написать?</legend>
    <div className="choices">{contact.channels.map(c=><button key={c.id} type="button" aria-pressed={c.id===s.channel} onClick={()=>{set(p=>({...p,channel:c.id}));feedback("")}}>{c.title} <small>Демо</small></button>)}</div>
   </fieldset>
   <p>Получатель не подключён. Можно скопировать текст для {contact.channels.find(v=>v.id===s.channel)?.title}. Чат не откроется.</p></>}
   <button className="btn" type="button" onClick={copy}>Скопировать</button>
   <p role="status">{status}</p>
   <Example>Пример цен и условий. Сообщение не отправляется, запись не создаётся.</Example>
 </div>
}
export function Dialogs(){
 const {panel,back,close,note,itemId,previous,focusPlan,profile}=useSalon()
 const root=useRef<HTMLDialogElement>(null),scroller=useRef<HTMLDivElement>(null),returnTo=useRef<HTMLElement|null>(null),oldScroll=useRef(0)
 const leaving=useRef<Animation|null>(null)
 // Keep native modal focus/scroll lock through a short closing fold. If
 // the visitor changes their mind before it finishes, discard the stale exit.
 const interrupt=()=>{leaving.current?.cancel();leaving.current=null}
 function dismiss(action:()=>void){
  const el=root.current
  if(!el||leaving.current)return
  if(document.documentElement.dataset.motion!=="active"||matchMedia("(prefers-reduced-motion:reduce)").matches){action();return}
  const job=el.animate([{opacity:1,clipPath:"inset(0)"},{opacity:.66,clipPath:"inset(0 0 7% 0)"}],
   {duration:155,easing:"cubic-bezier(.43,0,.72,.36)",fill:"forwards"})
  leaving.current=job
  job.finished.then(()=>{if(leaving.current===job){interrupt();action()}},()=>{})
 }
 useLayoutEffect(()=>()=>{leaving.current?.cancel();leaving.current=null},[panel])
 const open=!!panel
 const kind=panel==="item"?"item":panel==="message"?"message":panel==="menu"?"menu":"collection"
 const {s}=useSalon();
 const title=panel==="item"?resolveItem(itemId,s.productRows,s.variant).title:panel==="message"?(profile?.archive?"Личный список образов":profile?.venue?"План посещения ТЦ":"Сообщение в салон"):panel==="menu"?"Меню":"Коллекция"
 useEffect(()=>{
  const el=root.current
  if(!el||!open)return
  el.showModal()
  return ()=>{el.close()}
 },[open])
 useLayoutEffect(()=>{
   if(!open)return
   if(kind==="collection"&&returnTo.current?.isConnected){
     if(scroller.current)scroller.current.scrollTop=oldScroll.current
     returnTo.current.focus({preventScroll:true})
     returnTo.current=null
   }else{
     if(scroller.current)scroller.current.scrollTop=0
     root.current?.querySelector<HTMLElement>(".exit")?.focus({preventScroll:true})
   }
 },[kind,open])
 function capture(ev:React.MouseEvent){
   const b=(ev.target as Element).closest<HTMLElement>(".item-open")
   if(kind==="collection"&&b){returnTo.current=b;oldScroll.current=scroller.current?.scrollTop||0}
 }
 return <dialog data-sheet={kind} ref={root} id={"dialog-"+kind} aria-labelledby="dialog-title" onPointerDownCapture={interrupt} onCancel={e=>{e.preventDefault();if(kind==="item"&&previous){interrupt();back()}else dismiss(back)}} onClickCapture={capture} onMouseDown={e=>{if(e.target===root.current){const r=root.current.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss(close)}}}>
  {open&&<>
   <div className="bar">
    {kind==="item"||kind==="message"?<button type="button" className="go-back" onClick={()=>kind==="item"&&previous?back():dismiss(back)}><Icon kind="arrow"/>Назад</button>:null}
    <h2 id="dialog-title">{title}</h2><button className="exit" type="button" onClick={()=>dismiss(close)} aria-label="Закрыть"><Icon kind="close"/></button>
   </div>
   <div className="scroll-area" ref={scroller}>
     {kind==="menu"&&<><NavBar menu/><Utilities menu/><Example>Пример навигации салона.</Example></>}
     {(kind==="collection"||(kind==="item"&&previous))&&<div hidden={kind!=="collection"}><Collection scroll={scroller} view={panel==="item"?previous||"search":panel==="saved"?"saved":"search"}/></div>}
     {kind==="item"&&<Detail key={itemId}/>}
     {kind==="message"&&<Message/>}
   </div>
   {kind==="collection"&&<div className="result-footer"><span role="status">{note}</span><button className="textlink" onClick={focusPlan}>План примерки <Icon kind="arrow"/></button></div>}
   {kind==="item"&&<span className="sr" role="status">{note}</span>}
  </>}
 </dialog>
}
