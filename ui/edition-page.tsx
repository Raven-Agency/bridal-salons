import type {Profile} from "@/content/profile"
import {VariantProvider} from "./variant-context"
import {catalog} from "@/content/profile-catalog"
import {localItem} from "@/content/variants"
import {Frame} from "./frame"
import {ClientWord} from "./client-word"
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
function Hero({p}:{p?:Profile}){
 return <section id="cover" aria-labelledby="main-title">
   <div className="spread">
     <h1 id="main-title">{p?<span className="client-claim">{p.kind}</span>:<Art art="claim" desc={brand.claim} eager/>}</h1>
     <div className="word" aria-hidden="true" data-object="name">
       {p?<ClientWord name={p.name}/>: (["v","u","a","l","soft"] as const).map(a=><Art key={a} style={"letter letter-"+a} art={a} eager/>)}
     </div>
     <ContactPlane/>
     <div className="side">{p?<span className="client-side">{p.directions[0]}</span>:<Art art="side" desc={brand.side} eager/>}</div>
     <div className="actions">
      <Jump id="fitting" label={p?.venue?"План визита":p?.temporary||p?.archive?"Личный список":brand.first}/>
      <a href="#collection" className="btn reverse">{brand.second}</a>
     </div>
   </div>
   <Example style="cover-note">{p?.venue?"Гид для посетителей ТЦ. Модели и цены иллюстративные, не ассортимент торгового центра или конкретного салона.":p?.archive?"Демо по архивному сайту. Работа салона и наличие сейчас не подтверждены; запись не ведётся.":p?.temporary?"Временно не работает. Иллюстративная коллекция, запись не ведётся.":"Демонстрационная коллекция. Изображения созданы для примера."}</Example>
 </section>
}
function Directory({p}:{p?:Profile}){
 return <section id="services" aria-label="Услуги">
  <div className="index-black">
    {p?<><div className="services" data-group="services">{p.directions.slice(0,4).map((v,i)=><a href={["#collection","#terms","#accessories","#fitting"][i]} key={v}><Still role={["neck","rental","comb","tape"][i] as "neck"} size="directory"/><span className="service-copy"><strong>{v}</strong><span>{["Соберите ориентиры для примерки.","Сравните варианты образа.","Отметьте детали для обсуждения.","Добавьте вопрос в свой список."][i]}</span><span className="directory-link">Смотреть<Icon kind="arrow"/></span></span></a>)}</div>{p.directions.length>4&&<details><summary>Все направления</summary><ul>{p.directions.slice(4).map(v=><li key={v}>{v}</li>)}</ul></details>}</>:<Shelf name="services" style="services" render={v=><a href={"#"+v.to} data-row={v.id} key={v.id}>
      <Still role={v.image} size="directory"/>
      <span className="service-copy"><strong>{v.title}</strong>{mixed("services")&&isExample(v)&&<small>Пример услуги</small>}<span>{v.detail}</span><span className="directory-link">{v.label}<Icon kind="arrow"/></span></span>
    </a>}/>}
    <Example>{p?.venue?"Направления магазинов торгового центра. Наличие и условия различаются у каждого продавца.":p?"* — пример темы для обсуждения, а не подтверждённая услуга. Изображения иллюстративные.":"Варианты услуг показаны для примера, условия уточняйте в салоне."}</Example>
  </div>
 </section>
}
function Spread({p}:{p?:Profile}){
 return <section id="shoulder" aria-label={p?.variant==="nikah-v1"?"Линия воротника":p?.variant?"Линия силуэта":brand.story}>
   <div className="editorial">
    <Art art="wall" style="environment" sizes="(max-width: 700px) 140vw, 100vw"/>
    <div className="portrait" data-object="shoulders">
      <Art art="tulle" style="scarf" sizes="(max-width: 700px) 44vw, 27vw"/>
      <Art art="portrait" sizes="(max-width: 700px) 114vw, 68vw" style="model" desc={p?.variant==="nikah-v1"?"Закрытое платье и платок":p?.variant?"Вечерний образ":"Невеста с открытыми плечами и фатой за спиной"}/>
    </div>
    <div className="editorial-copy">
      <h2>{p?.variant?<span className="variant-story">{p.variant==="nikah-v1"?"Линия воротника":"Линия силуэта"}</span>:<Art art="story" desc={brand.story}/>}</h2>
      <p>{p?p.note:brand.caption}</p>
      <Reveal itemId={scene.story.id}>{p?.variant?"Посмотреть накидку":"Посмотреть фату"}</Reveal>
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
function Collection({p}:{p?:Profile}){
 return <section id="collection" className="range" aria-labelledby="collection-title">
   <div className="flex-heading"><h2 id="collection-title">К примерке</h2><Browse all/></div>
   <div className="grid gallery" data-group="collection">
    {catalog(p?.products,p?.variant).slice(0,capacity.collection).map(v=><Product key={v.id} item={v} context="range"/>)}
   </div>
   <Example>{p?.products?.some(v=>v.photo)?"Карточки с фотографиями из каталога подписаны именами моделей. Актуальную стоимость и наличие размеров уточняйте перед визитом.":p?.products?.length?"Иллюстрации показывают примеры силуэтов, а не фотографии конкретных моделей. Модели из каталога помечены отдельно; цены и наличие нужно уточнить. Остальные позиции — демонстрационные примеры.":"Иллюстративные модели и цены. Это не предложение и не подтверждение наличия."}</Example>
   {p?.products?.length?<details className="source-catalog"><summary>Модели из каталога {p.name} ({p.products.length})</summary><ul>{p.products.map(v=><li key={v.name}>{v.name}{v.amount?" · "+new Intl.NumberFormat("ru-RU").format(v.amount)+" ₽":""}</li>)}</ul><p>Названия из каталога салона. Наличие и актуальную стоимость уточняйте перед визитом.</p></details>:null}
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
function Accessories({p}:{p?:Profile}){
 return <section id="accessories" aria-label="Аксессуары">
  <div className="intro"><h2>С чем примерить платье</h2><p>Сначала посмотрите на деталь отдельно. Затем на то, как она меняет силуэт.</p></div>
  <Shelf name="extras" style="walnut" render={v=><Pair key={v.id} item={localItem(v,p?.variant)}/>}/>
  <Example>Примеры сочетаний. Изображения не показывают реальные работы салона.</Example>
 </section>
}
function Terms({p}:{p?:Profile}){
 return <section id="terms" className="paper" aria-labelledby="terms-title">
   <h2 id="terms-title">{p&&!p.sale&&!p.rental?"Сравнение условий*":p&&!p.sale?"Условия проката":p?.noRental?"Покупка: как сравнивать":p&&!p.rental?"Сравнение условий*":"Покупка и прокат"}</h2>
   <span id="rental"/><Shelf name="terms" style="rate-list" render={v=><Cost key={v.id} rate={v}/>}/>
   <Example>{p?.venue?"Цены показаны для сравнения и не являются тарифами ТЦ или предложениями его арендаторов.":p?.noRental?"В карточке салона не указан прокат как услуга. Сравнение аренды здесь только учебный пример, не предложение салона.":"Пример расчёта для сравнения, не предложение. Залог и подгонка в суммы не включены."}</Example>
 </section>
}
function Visit({p}:{p?:Profile}){
 return <section id="visit" className="paper" aria-labelledby="visit-title">
   <div className="visit-intro"><h2 id="visit-title">{p?.venue?"Как спланировать визит":"Как проходит личная примерка"}</h2><p>{p?p.ask:"В салоне можно начать с двух разных силуэтов. Посмотрите, в каком из них легче двигаться."}</p></div>
   <FittingPlate/>
   <Shelf name="steps" style="visit-steps" render={v=><div key={v.id} data-row={v.id}><h3>{v.title}</h3>{mixed("steps")&&isExample(v)&&<small>Пример</small>}<p>{v.detail}</p></div>}/>
   <Browse/>
   <Example>Один из возможных сценариев. На иллюстрации не показан реальный салон.</Example>
 </section>
}
function Alterations({p}:{p?:Profile}){
 return <section id="alterations" aria-labelledby="alter-title">
   <div className="garment" data-object="alteration"><div className="garment-motion"><Art art="wave" desc={p?.variant==="nikah-v1"?"Закрытый лиф и расклешённая юбка":"Платье с широкими бретелями, прилегающим лифом и расклешённой юбкой"} sizes="(max-width: 700px) 90vw, 48vw"/></div></div>
   <div className="alter-list">
     <h2 id="alter-title">Подгонка по фигуре</h2>
     <p>Что хотите уточнить у мастера? Выбранные вопросы попадут в план примерки.</p>
     <Shelf name="alterations" style="zones" render={v=><Ask key={v.id} zone={p?.variant==="nikah-v1"&&v.id==="strap"?{...v,title:"Рукав"}:v}/>}/>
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
function FAQ({p}:{p?:Profile}){
 return <section id="questions" className="paper" aria-labelledby="questions-title">
   <h2 id="questions-title">Частые вопросы</h2>
   {p?.venue&&<details className="branch-question"><summary>Можно ли забронировать платье через ТЦ?</summary><p>Нет, этот гид помогает только собрать идеи для визита. Примерку, стоимость и наличие уточняйте в выбранном салоне.</p></details>}{p&&<details className="branch-question"><summary>{p.archive?"Какой адрес указывал": "Где находится"} {p.name}?</summary><p>{p.address}.</p></details>}
   <Shelf name="questions" style="questions" render={v=><details key={v.id} data-row={v.id}>
    <summary><span>{v.title}{mixed("questions")&&isExample(v)&&<small className="summary-mark">Пример</small>}</span><Icon kind="arrow"/></summary><p>{v.answer}</p>
    <Jump id={v.link.to} label={v.link.title} style="textlink"/>
   </details>}/>
   <Example>Ответы даны для примера. Правила покупки и аренды уточняйте у салона.</Example>
 </section>
}
export function EditionPage({p}:{p?:Profile}){
 return <Frame p={p}><VariantProvider value={p?.variant}><Studio profile={p}>
  <a className="skip" href="#collection">К коллекции</a>
  <Mast/>
  <main>
   <Hero p={p}/><Directory p={p}/><Spread p={p}/><div className="turn"><Checklist/><Collection p={p}/></div><Accessories p={p}/>
   <div className="reel">
    <div className="plates">
     <div className="paper-tone" aria-hidden="true"/>
     <section id="veil-edge" aria-label={p?.variant?"Край накидки":"Край фаты"}><Edge/></section>
     <Terms p={p}/><Visit p={p}/>
    </div>
   </div>
   <Alterations p={p}/><Reviews/><FAQ p={p}/>
   <section id="fitting" className="paper" aria-labelledby="fitting-title" tabIndex={-1}>
     <h2 id="fitting-title">Что хотите примерить?</h2>
     <Plan/>
     <Example>Модели и цены из примеров не подтверждены салоном. Черновик не отправляется и не сохранится при перезагрузке.</Example>
   </section>
   <section id="contacts" className="paper" aria-label="Контакты">
    <ContactBlock/><Example>{p?"Каналы в черновике не отправляют сообщений. Желаемый день не подтверждается автоматически.":"Каналы показаны для демонстрации. Адрес и время примерки не подтверждены."}</Example>
   </section>
  </main>
  <footer id="footer"><Brand profile={p}/><NavBar footer/><p>Черновик остаётся на этой странице.</p><Example>{p?"Персональная демонстрация для «"+p.name+"». Запись не создаётся.":"«"+brand.name+"». Условное название."}</Example></footer>
  <Dialogs/>
 </Studio></VariantProvider></Frame>
}
