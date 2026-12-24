"use client"
import {useState,useRef} from "react"
import {intent,contact,type Nav} from "@/content/catalog"
import {useSalon,localDate,chosen,unit,setIntent,removeItem,lookupRate,strip,veilCaption,lookCaption,alterText} from "./session"
import {Icon} from "./icons"
export function ContactBlock(){
 const {set,show,s,profile}=useSalon()
 function ask(){
  if(s.day&&s.day<localDate()){document.getElementById("day")?.focus();return}
  set(p=>({...p,askVisit:true}))
  show("message")
 }
 return <div className="contact-body">
  <div><h2>{profile?.archive?"Архив салона":"Контакты"}</h2><p>{profile?<>{profile.name} · {profile.address}{profile.publicHours&&<> · {profile.publicHours}</>}{profile.businessPhone&&<> · <a href={"tel:"+profile.businessPhone.replace(/[^+0-9]/g,"")}>{profile.businessPhone}</a></>}{profile.map&&<> · <a className="textlink" href={profile.map} target="_blank" rel="noopener noreferrer">{profile.venue?"Карточка торгового центра":"Карточка салона"}</a></>}{profile.site&&<> · <a className="textlink" href={profile.site} target="_blank" rel="noopener noreferrer">{profile.archive?"Фотоархив салона":profile.venue?"Сайт торгового центра":"Сайт салона"}</a></>}</>:"Спросите, где проходит примерка и какое время свободно."}</p></div>
  <div><p className="kicker">Деморежим</p><p className="people">{profile?.archive?"Личные заметки":contact.channels.map(x=><span key={x.id}>{x.title}</span>)}</p>
   <button type="button" className="textlink" onClick={ask}>{profile?.archive?"Открыть личный список":profile?.venue?"Подготовиться к визиту":"Спросить о визите"} <Icon kind="arrow"/></button></div>
 </div>
}
function Remove({label,act}:{label:string;act:()=>void}){
 return <button type="button" className="remove" aria-label={"Убрать: "+label} onClick={act}>Убрать</button>
}
export function Plan(){
 const {s,set,show,profile}=useSalon()
 const selected=chosen(s)
 const rate=lookupRate(s)
 const day=useRef<HTMLInputElement>(null)
 const [bad,setBad]=useState(false)
 const invalid=bad||(!!s.day&&s.day<localDate())
 return <form id="request" noValidate onSubmit={e=>{
   e.preventDefault()
   if(invalid||day.current?.validity.badInput){setBad(true);day.current?.focus();return}
   show("message")
 }}>
  <div className="picks">
    <h3>Ваш список</h3>
    <ul className="selection" aria-live="polite">
     {selected.map(v=><li key={v.id} data-selected={v.id}>
       <div>{v.title}<small>{unit(v,s.intent)}</small></div>
       <Remove label={v.title} act={()=>set(p=>removeItem(p,v.id))}/>
     </li>)}
     {s.option&&<li data-selected="outfit"><div>Образ к платью<small>{lookCaption(s.option,s.variant)}</small></div><Remove label="образы" act={()=>set(p=>({...p,option:null}))}/></li>}
     {s.veil&&<li data-selected="veil-choice"><div>{veilCaption(s.veil,s.variant)}</div><Remove label={s.variant?"длина накидки":"длина фаты"} act={()=>set(p=>({...p,veil:null}))}/></li>}
     {rate&&<li data-selected="rate"><div>Уточнить стоимость<small>{rate.questions.join(" ")}</small></div><Remove label="условия" act={()=>set(p=>({...p,condition:""}))}/></li>}
     {s.questions.map(id=><li key={id} data-selected={id}><div>{alterText(id,s.intent,s.variant)}</div><Remove label={alterText(id,s.intent,s.variant)||"вопрос"} act={()=>set(p=>({...p,questions:strip(p.questions,id)}))}/></li>)}
     {s.askVisit&&<li><div>{contact.question}</div><Remove label="вопрос о визите" act={()=>set(p=>({...p,askVisit:false}))}/></li>}
    </ul>
    {!selected.length&&!s.questions.length&&!s.askVisit&&!s.veil&&<p>Пока ничего не выбрано. Для первого визита можно просто описать, какое платье вы ищете.</p>}
    <button className="textlink" type="button" onClick={()=>show("search")}>Добавить из коллекции <Icon kind="arrow"/></button>
  </div>
  <div className="fields">
    <fieldset><legend>Как рассматриваете платье?</legend>
    <div className="choices">{(Object.keys(intent) as Nav[]).filter(k=>!profile||k==="both"&&profile.sale===profile.rental||k==="buy"&&profile.sale||k==="rent"&&profile.rental).map(k=><button type="button" key={k} aria-pressed={s.intent===k} data-mode={k} onClick={()=>set(p=>setIntent(p,k))}>{intent[k]}</button>)}</div></fieldset>
    <label htmlFor="day">Желаемый день <small>необязательно</small></label>
    <input id="day" type="date" ref={day} value={s.day} aria-describedby={invalid?"day-error":"day-note"} aria-invalid={invalid} onChange={e=>{const value=e.currentTarget.value;setBad(e.currentTarget.validity.badInput);set(p=>({...p,day:value}))}}/>
    {invalid?<small id="day-error" role="alert">Выберите сегодня или будущий день либо очистите поле.</small>:<small id="day-note">Это пожелание, а не бронь.</small>}
    <label htmlFor="wish">Пожелания <small>необязательно</small></label>
    <textarea id="wish" rows={3} value={s.note} onChange={e=>{const note=e.currentTarget.value;set(p=>({...p,note}))}} placeholder={profile?.variant==="nikah-v1"?"Например, хочу закрытый воротник и свободный рукав":profile?.variant?"Например, ищу платье для торжественного вечера":"Например, хочу платье с открытой спиной"}/>
    <button type="submit" className="btn">{profile?.archive?"Собрать личный список":profile?.venue?"Собрать план визита":"Составить сообщение"} <Icon kind="arrow"/></button>
  </div>
 </form>
}

