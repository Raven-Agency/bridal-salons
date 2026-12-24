"use client"
import {createContext,useContext,useState,type Dispatch,type SetStateAction,type ReactNode,useEffect,useRef} from "react"
import {backs, lengths,looks,contact,intent,priceFor,isExample, type Nav,type Item} from "@/content/catalog"
import {resolveItem} from "@/content/profile-catalog"
import type {Profile} from "@/content/profile"
import {labels,localItem} from "@/content/variants"
import {data, getItem, scene} from "@/content/edition"
export type Back=keyof typeof backs
export type Length=keyof typeof lengths
export type Outfit=keyof typeof looks
export type LookChoice=Outfit|"pair"
export type View="search"|"saved"
export type Panel=View|"message"|"item"|"menu"|null
export type Selection={
 variant?:string; productRows?:Profile["products"]; saved:string[]; manual:string[]; questions:string[]; intent:Nav; condition:string;
 option:LookChoice|null; veil:{back:Back;length:Length}|null
 day:string; note:string; askVisit:boolean; channel:string; edit?:{source:string;text:string}
}
export const initial:Selection={saved:[],manual:[],questions:[],intent:"both",condition:"",option:null,veil:null,day:"",note:"",askVisit:false,channel:contact.channels[0].id}
export const unique=(items:string[])=>[...new Set(items)]
export const strip=(list:string[],x:string)=>list.filter(v=>v!==x)
export const toggle=(list:string[],x:string)=>list.includes(x)?strip(list,x):[...list,x]
export const setIntent=(s:Selection,v:Nav):Selection=>{
 if(v===s.intent)return s
 const old=lookupRate(s)
 return {...s,manual:old?unique([...s.manual,old.item]):s.manual,intent:v,condition:"",questions:v==="buy"?strip(s.questions,"hem"):s.questions}
}
export function lookupRate(s:Selection){return data.terms.find(x=>x.id===s.condition&&x.mode===s.intent)}
export function chosen(s:Selection){
 const rate=lookupRate(s)
 return unique([...s.manual,...(s.option?[scene.looks.id]:[]),...(rate?[rate.item]:[])]).map(x=>resolveItem(x,s.productRows,s.variant)).filter(Boolean)
}
export function removeItem(s:Selection,id:string):Selection{
 const rate=lookupRate(s)
 return {...s,manual:strip(s.manual,id),option:id===scene.looks.id?null:s.option,condition:rate?.item===id?"":s.condition}
}
export const alterText=(id:string,v:Nav,variant?:string)=>{
 if(variant==="nikah-v1"&&id==="strap")return "Можно ли уточнить длину рукава и свободу движения в плече?";
 const a=data.alterations.find(x=>x.id===id)
 return v==="buy"&&a?.buy?a.buy:a?.question
}
export function unit(i:Item,m:Nav){
 const value=priceFor(i,m)
 if(!value.includes("₽"))return value
 const kind=i.kind==="dress"?(m==="rent"?"прокат: ":"покупка: "):""
 return (isExample(i)||i.priceStatus==="illustrative"?"пример, ":"")+kind+value
}
export function lookCaption(c:LookChoice,variant?:string){
 const {looks}=labels(variant);
 return (c==="pair"?(["ceremony","dinner"] as const):[c]).map(x=>looks[x].title+": "+looks[x].detail+" "+looks[x].extra.map(id=>localItem(getItem(id),variant).title).join(", ")+".").join("\n")
}
export function veilCaption(v:NonNullable<Selection["veil"]>,variant?:string){
 if(variant)return "Хочу проверить спинку: "+labels(variant).backs[v.back]+". Длина накидки: "+lengths[v.length].toLowerCase()+".";
 return "Хочу проверить, как выглядит спинка («"+backs[v.back]+"») под фатой "+lengths[v.length].toLowerCase()+"."
}
export const localDate=()=>{const d=new Date();return [String(d.getFullYear()).padStart(4,"0"),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
export function composeMessage(s:Selection){
 const rate=lookupRate(s),picked=chosen(s)
 const ls=[
 s.variant==="nikah-v1"?"Здравствуйте! Хочу обсудить примерку закрытого платья на никах.":s.variant==="evening-v1"?"Здравствуйте! Хочу обсудить примерку вечернего наряда.":"Здравствуйте! Хочу записаться на примерку свадебных платьев.",
 "Мой выбор: "+intent[s.intent].toLocaleLowerCase("ru")+".",
 s.day?"Желаемый день: "+s.day.split("-").reverse().join(".")+". Подскажите, есть ли свободное время?":"",
 picked.length?"К примерке:":"",
 ...picked.map(i=>"• "+i.title+" ("+unit(i,s.intent)+")"),
 s.option?scene.looks.title+": хочу примерить "+(s.option==="pair"?"два образа":"образ")+":\n"+lookCaption(s.option,s.variant):"",
 s.veil?veilCaption(s.veil,s.variant):"",
 rate?"Уточните, пожалуйста, стоимость. "+rate.questions.join(" "):"",
 ...s.questions.map(id=>alterText(id,s.intent,s.variant)),
 s.askVisit?contact.question:"",
 s.note.trim(),
 "Это черновик. Уточните, пожалуйста, доступные модели и условия."
 ]
 return ls.filter(Boolean).join("\n")
}
type Update=Dispatch<SetStateAction<Selection>>
type Session={ profile?:import("@/content/profile").Profile;
 s:Selection; set:Update; panel:Panel; itemId:string; previous:View|null;
 show:(target:Panel,id?:string)=>void; close:()=>void; back:()=>void; 
 focusPlan:()=>void; note:string; say:(value:string)=>void
}
const State=createContext<Session|null>(null)
export function useSalon(){const v=useContext(State);if(!v)throw Error("Нет контекста");return v}
export function Studio({children,profile}:{children:ReactNode;profile?:import("@/content/profile").Profile}){
 const [s,set]=useState<Selection>(()=>profile?{...initial,variant:profile.variant,productRows:profile.products,intent:profile.sale&&!profile.rental?"buy":profile.rental&&!profile.sale?"rent":"both"}:initial),[panel,setPanel]=useState<Panel>(null),[itemId,item]=useState(""),[previous,remember]=useState<View|null>(null)
 const [note,say]=useState(""),trigger=useRef<HTMLElement|null>(null)
 const show:Session["show"]=(target,id)=>{
  if(!panel&&document.activeElement instanceof HTMLElement)trigger.current=document.activeElement
  if(target==="item"){remember(panel==="search"||panel==="saved"?panel:null);item(id||"")}
  setPanel(target)
 }
 function close(){setPanel(null);requestAnimationFrame(()=>trigger.current?.focus({preventScroll:true}))}
 function back(){if(panel==="item"&&previous)setPanel(previous);else close()}
 function focusPlan(){
  setPanel(null)
  requestAnimationFrame(()=>{
    if(!dispatchEvent(new CustomEvent("edition:go",{cancelable:true,detail:"fitting"})))return
    const p=document.getElementById("fitting")
    p?.scrollIntoView()
    p?.focus({preventScroll:true})
   })
 }
 useEffect(()=>{
    const node=document.getElementById("edition")
    if(node)node.dataset.salon="ready"
    return ()=>{if(node)delete node.dataset.salon}
  },[])
 useEffect(()=>{if(!note)return;const id=setTimeout(()=>say(""),5000);return ()=>clearTimeout(id)},[note])
 return <State.Provider value={{profile,s,set,panel,itemId,show,close,back,previous,note,say,focusPlan}}>{children}<div className="sr" role="status">{note}</div></State.Provider>
}
