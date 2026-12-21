import type {ReactNode} from "react"
import {brand,capacity,isExample,type Edition,type Item} from "@/content/catalog"
import {data,scene,mixed} from "@/content/edition"
import {Art,Brand,ContactPlane,Example,FittingPlate,Still,Price} from "@/ui/art"
import {Jump,Icon} from "@/ui/icons"
import {Mast,NavBar,Product,Expand,Browse,Reveal,Add,Ask,Cost} from "@/ui/controls"
import {Studio} from "@/ui/session"
import {Dialogs} from "@/ui/dialogs"
import {ContactBlock,Plan} from "@/ui/plan"
import {Wardrobe,Edge} from "@/ui/experiences"

function Shelf<K extends keyof Edition>({name,style,render}:{name:K;style:string;render:(v:Edition[K][number],i:number)=>ReactNode}){
  const values=data[name] as Edition[K][number][]
  const n=capacity[name]
  const range=(a:number,b?:number)=><div className={style} data-group={name}>{values.slice(a,b).map((v,i)=>render(v,a+i))}</div>
  return <>{range(0,n)}{values.length>n&&<Expand name={name}>{range(n)}</Expand>}</>
}
function Hero(){
 return <section id="cover" aria-labelledby="main-title">
   <div className="spread">
     <h1 id="main-title"><Art art="claim" desc={brand.claim} eager/></h1>
     <div className="word" aria-hidden="true" data-object="name">
       {(["v","u","a","l","soft"] as const).map(a=><Art key={a} style={"letter letter-"+a} art={a} eager/>)}
     </div>
     <ContactPlane/>
     <div className="side"><Art art="side" desc={brand.side} eager/></div>
     <div className="actions">
      <Jump id="fitting" label={brand.first}/>
      <a href="#collection" className="btn reverse">{brand.second}</a>
     </div>
   </div>
   <Example style="cover-note">Демонстрационная коллекция. Изображения созданы для примера.</Example>
 </section>
}
function Directory(){
 return <section id="services" aria-label="Услуги">
  <div className="index-black">
    <Shelf name="services" style="services" render={v=><a href={"#"+v.to} data-row={v.id} key={v.id}>
      <Still role={v.image} size="directory"/>
      <span className="service-copy"><strong>{v.title}</strong>{mixed("services")&&isExample(v)&&<small>Пример услуги</small>}<span>{v.detail}</span><span className="directory-link">{v.label}<Icon kind="arrow"/></span></span>
    </a>}/>
    <Example>Варианты услуг показаны для примера, условия уточняйте в салоне.</Example>
  </div>
 </section>
}
function Spread(){
 return <section id="shoulder" aria-label={brand.story}>
   <div className="editorial">
    <Art art="wall" style="environment" sizes="(max-width: 700px) 140vw, 100vw"/>
    <div className="portrait" data-object="shoulders">
      <Art art="tulle" style="scarf" sizes="(max-width: 700px) 44vw, 27vw"/>
      <Art art="portrait" sizes="(max-width: 700px) 114vw, 68vw" style="model" desc="Невеста с открытыми плечами и фатой за спиной"/>
    </div>
    <div className="editorial-copy">
      <h2><Art art="story" desc={brand.story}/></h2>
      <p>{brand.caption}</p>
      <Reveal itemId={scene.story.id}>Посмотреть фату</Reveal>
    </div>
   </div>
   <Example>Пример стилизации, не фотография работы салона.</Example>
 </section>
}
function Checklist(){
 return <section id="checks" aria-label="Что проверить">
  <Shelf name="checks" style="checks" render={v=><div key={v.id} data-row={v.id}><Icon kind={v.icon}/><p>{v.title}<span>{v.detail}</span>{mixed("checks")&&isExample(v)&&<small>Пример</small>}</p></div>}/>
  <Example>Подсказки для примерки. Посадка зависит от кроя и ткани.</Example>
 </section>
}
function Collection(){
 return <section id="collection" className="range" aria-labelledby="collection-title">
   <div className="flex-heading"><h2 id="collection-title">К примерке</h2><Browse all/></div>
   <div className="grid gallery" data-group="collection">
    {data.collection.slice(0,capacity.collection).map(v=><Product key={v.id} item={v} context="range"/>)}
   </div>
   <Example>Иллюстративные модели и цены. Это не предложение и не подтверждение наличия.</Example>
   <section id="two-looks" aria-label="Одно платье, два образа"><Wardrobe/></section>
 </section>
}
function Pair({item}:{item:Item}){
 return <article className="pair" data-row={item.id}>
  <Art art="table" style="tabletop" sizes="100vw"/>
  <div className="object-photo"><Still role={item.images[0]} size="object" alt={item.title}/></div>
  <div className="paired">
   <Still role={item.images[1]||item.images[0]} size="editorial"/>
   <div><h3><Reveal itemId={item.id} className="pair-link">{item.title}{mixed("extras")&&isExample(item)&&<small>Пример</small>}</Reveal></h3><Price item={item}/>
   <p>{item.fit}</p><Add item={item}/></div>
  </div>
 </article>
}
function Accessories(){
 return <section id="accessories" aria-label="Аксессуары">
  <div className="intro"><h2>С чем примерить платье</h2><p>Сначала посмотрите на деталь отдельно. Затем на то, как она меняет силуэт.</p></div>
  <Shelf name="extras" style="walnut" render={v=><Pair key={v.id} item={v}/>}/>
  <Example>Примеры сочетаний. Изображения не показывают реальные работы салона.</Example>
 </section>
}
function Terms(){
 return <section id="terms" className="paper" aria-labelledby="terms-title">
   <h2 id="terms-title">Покупка и прокат</h2>
   <span id="rental"/><Shelf name="terms" style="rate-list" render={v=><Cost key={v.id} rate={v}/>}/>
   <Example>Пример расчёта для сравнения, не предложение. Залог и подгонка в суммы не включены.</Example>
 </section>
}
function Visit(){
 return <section id="visit" className="paper" aria-labelledby="visit-title">
   <div className="visit-intro"><h2 id="visit-title">Как проходит личная примерка</h2><p>В салоне можно начать с двух разных силуэтов. Посмотрите, в каком из них легче двигаться.</p></div>
   <FittingPlate/>
   <Shelf name="steps" style="visit-steps" render={v=><div key={v.id} data-row={v.id}><h3>{v.title}</h3>{mixed("steps")&&isExample(v)&&<small>Пример</small>}<p>{v.detail}</p></div>}/>
   <Browse/>
   <Example>Один из возможных сценариев. На иллюстрации не показан реальный салон.</Example>
 </section>
}
function Alterations(){
 return <section id="alterations" aria-labelledby="alter-title">
   <div className="garment" data-object="alteration"><div className="garment-motion"><Art art="wave" desc="Платье с широкими бретелями, прилегающим лифом и расклешённой юбкой" sizes="(max-width: 700px) 90vw, 48vw"/></div></div>
   <div className="alter-list">
     <h2 id="alter-title">Подгонка по фигуре</h2>
     <p>Что хотите уточнить у мастера? Выбранные вопросы попадут в план примерки.</p>
     <Shelf name="alterations" style="zones" render={v=><Ask key={v.id} zone={v}/>}/>
     <Jump id="fitting" label={brand.first} style="textlink"/>
     <Example>Примеры изменений. Для прокатных платьев могут действовать ограничения.</Example>
   </div>
 </section>
}
function Reviews(){
 return <section id="reviews" className="paper" aria-labelledby="reviews-title">
   <h2 id="reviews-title">Отзывы</h2>
   <Shelf name="reviews" style="quotes" render={v=><figure key={v.id} data-row={v.id}>
    <blockquote>«{v.line}»</blockquote>{isExample(v)&&<figcaption>Вымышленный пример</figcaption>}
   </figure>}/>
   <Jump id="accessories" label="С чем примерить платье" style="textlink"/>
   <Example>Реплики с пометкой «Вымышленный пример» не принадлежат реальным клиентам.</Example>
 </section>
}
function FAQ(){
 return <section id="questions" className="paper" aria-labelledby="questions-title">
   <h2 id="questions-title">Частые вопросы</h2>
   <Shelf name="questions" style="questions" render={v=><details key={v.id} data-row={v.id}>
    <summary><span>{v.title}{mixed("questions")&&isExample(v)&&<small className="summary-mark">Пример</small>}</span><Icon kind="arrow"/></summary><p>{v.answer}</p>
    <Jump id={v.link.to} label={v.link.title} style="textlink"/>
   </details>}/>
   <Example>Ответы даны для примера. Правила покупки и аренды уточняйте у салона.</Example>
 </section>
}
export default function Home(){
 return <Studio>
  <a className="skip" href="#collection">К коллекции</a>
  <Mast/>
  <main>
   <Hero/><Directory/><Spread/><div className="turn"><Checklist/><Collection/></div><Accessories/>
   <div className="reel">
    <div className="plates">
     <div className="paper-tone" aria-hidden="true"/>
     <section id="veil-edge" aria-label="Край фаты"><Edge/></section>
     <Terms/><Visit/>
    </div>
   </div>
   <Alterations/><Reviews/><FAQ/>
   <section id="fitting" className="paper" aria-labelledby="fitting-title" tabIndex={-1}>
     <h2 id="fitting-title">Что хотите примерить?</h2>
     <Plan/>
     <Example>Модели и цены из примеров не подтверждены салоном. Черновик не отправляется и не сохранится при перезагрузке.</Example>
   </section>
   <section id="contacts" className="paper" aria-label="Контакты">
    <ContactBlock/><Example>Каналы показаны для демонстрации. Адрес и время примерки не подтверждены.</Example>
   </section>
  </main>
  <footer id="footer"><Brand/><NavBar footer/><p>Черновик остаётся на этой странице.</p><Example>«{brand.name}». Условное название.</Example></footer>
  <Dialogs/>
 </Studio>
}
