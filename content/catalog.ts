export type Status = "illustrative" | "verified"
export type Base = { id: string; status: Status }
export type Route = { title: string; to: string }
export type Link = Base & Route
export type Nav = "buy" | "rent" | "both"
export type ImageRole = "line" | "wave" | "iris" | "mira" | "veil" | "comb" | "belt" | "neck" | "rental" | "tape" | "waist" | "bun" | "back" | "detail"
export type Item = Base & {
  title:string; kind:"dress"|"extra"; price?:number; priceStatus?:Status; rental?:number;
  days?:number;photo?:string; images:ImageRole[]; fit: string; detail: string; keys:string
}
export type Hint = Base & { title: string; detail: string }
export type Service = Link & {image:ImageRole; detail:string; label:string}
export type Check = Hint & {icon:"bodice"|"length"|"turn"|"back"}
export type Rate = Base & {title: string; mode:Nav; item:string; questions:string[]}
export type Alter = Base & {title: string; question: string; buy?:string}
export type Review = Base & {line:string}
export type FAQ = Base & {title:string; answer:string; link:Route}
export type Edition = {
  head:Link[]; foot:Link[]; services:Service[]; checks:Check[]; collection: Item[]; extras:Item[];
  terms:Rate[]; steps: Hint[]; alterations:Alter[]; reviews:Review[]; questions:FAQ[]
}
export const capacity={head:5,foot:5,services:4,checks:4,collection:5,extras:3,terms:2,steps:3,alterations:3,reviews:2,questions:5} satisfies Record<keyof Edition, number>
export const expandLabel={head:"Ещё",foot:"Ещё",services:"Все услуги",checks:"Все советы",collection:"Вся коллекция",extras:"Все аксессуары",terms:"Все условия",steps:"Все шаги",alterations:"Все варианты",reviews:"Все отзывы",questions:"Все вопросы"}
// Verified records lead. Stable identities are never padded with duplicates.
export function complete<T extends Base>(real:T[], examples:T[], n:number):T[] {
 const seen=new Set<string>()
 const eligible=(v:T)=>!seen.has(v.id)&&Boolean(seen.add(v.id))
 const kept=real.filter(eligible)
 return [...kept,...examples.filter(eligible).slice(0,Math.max(0,n-kept.length))]
}
const fixture={status:"illustrative"} as const
const nav=(id:string,title:string,to=id):Link=>({...fixture,id,title,to})
const choice=(id:string,title:string,detail:string):Hint=>({...fixture,id,title,detail})
const question=(id:string,title:string,answer:string,to:string,label:string):FAQ=>({...fixture,id,title,answer,link:{title:label,to}})
const veil:Item={...fixture,id:"mist",title:"Фата «Дымка»",kind:"extra",price:6000,images:["veil","back"],fit:"Тонкий тюль с узким кантом. Край не должен пересекать ту деталь платья, которую хочется показать.",detail:"Приложите фату ниже пучка и посмотрите, останутся ли видны пуговицы.",keys:"аксессуар фата фаты спина тюль"}
export const sample:Edition={
 head:[nav("collection","Платья"),nav("rental","Прокат"),nav("accessories","Аксессуары"),nav("alterations","Подгонка"),nav("terms","Цены")],
 foot:[nav("collection","Платья"),nav("terms","Цены"),nav("questions","Вопросы"),nav("fitting","Примерка"),nav("contacts","Контакты")],
 services:[
  {...nav("sale","Покупка","collection"),detail:"Сравните крой и вырез.",image:"neck",label:"Платья"},
  {...nav("hire","Прокат","rental"),detail:"Узнайте, что входит в цену.",image:"rental",label:"Условия"},
  {...nav("extra","Аксессуары","accessories"),detail:"С фатой или без неё?",image:"comb",label:"Подобрать"},
  {...nav("fit","Подгонка","alterations"),detail:"Что спросить у мастера.",image:"tape",label:"Вопросы"}
 ],
 checks:[{...choice("lift","Лиф","Поднять руки"),icon:"bodice"},{...choice("heel","Длина","В своей обуви"),icon:"length"},{...choice("train","Шлейф","Сделать поворот"),icon:"turn"},{...choice("veil","Фата","Вид со спины"),icon:"back"}],
 collection:[
  {...fixture,id:"line",kind:"dress",title:"Платье «Линия»",price:48000,rental:16000,days:3,images:["line","back"],fit:"Прямой силуэт и открытые плечи. Вертикальные швы продолжают линию лифа.",detail:"Поднимите руки, потом сядьте. Проверьте, держится ли верхний край без бретелей.",keys:"прямое гладкое платье платья открытые плечи атлас без бретелей"},
  {...fixture,id:"wave",kind:"dress",title:"Платье «Волна»",price:52000,images:["wave","neck","waist"],fit:"А-силуэт с мягкими складками от талии. Широкие бретели образуют V-образный вырез.",detail:"Сделайте несколько шагов и посмотрите, как движется юбка. Попробуйте тонкий пояс.",keys:"А-силуэт а силуэт платье платья атлас бретели пышное v вырез"},
  {...fixture,id:"iris",kind:"dress",title:"Платье «Ирис»",price:56000,images:["iris","bun"],fit:"Кружевной лиф с мелким цветочным рисунком. На спине ряд обтяжных пуговиц.",detail:"Попросите показать спинку в зеркале. Сравните, как смотрятся открытое кружево и кружево под фатой.",keys:"кружевное кружево платье платья кружевной лиф спинка пуговицы"},
  {...fixture,id:"mira",kind:"dress",title:"Платье «Мира»",price:44000,images:["mira"],fit:"Широкий отворот атласа лежит ниже плеч. В центре выреза сходятся две складки.",detail:"Повернитесь к зеркалу боком и обнимите себя за плечи. Отворот не должен сковывать руки.",keys:"открытые плечи платье платья вырез атлас"},
  veil
 ],
 extras:[
   veil,
   {...fixture,id:"leaf",title:"Гребень «Лист»",kind:"extra",price:3000,images:["comb","bun"],fit:"Веточка с листьями и светлыми бусинами. Крупные жемчужины хорошо видны на тёмных волосах.",detail:"Сравните, как лежит гребень сбоку и над низким пучком.",keys:"шпилька гребень жемчуг аксессуар причёска"},
   {...fixture,id:"thread",title:"Пояс «Нить»",kind:"extra",price:4000,images:["belt","waist"],fit:"Узкая тёмная лента с небольшим плоским бантом подчёркивает линию талии.",detail:"Приложите пояс к шву. Сядьте в нём и проверьте, остаётся ли бант на месте.",keys:"лента пояс аксессуар бант чёрный"}
 ],
 terms:[
   {...fixture,id:"sale",title:"Покупка",mode:"buy",item:"line",questions:["Сколько стоит подгонка по фигуре?","Когда можно будет забрать платье?"]},
   {...fixture,id:"hire",title:"Прокат",mode:"rent",item:"line",questions:["Какой нужен залог?","Входит ли чистка в цену?","Когда и в каком виде вернуть платье?"]}
 ],
 steps:[
  choice("choose","Выберите платья","Покажите свой список или начните с выреза, который хотите примерить."),
  choice("walk","Пройдитесь в своей обуви","Повернитесь и сядьте. Проверьте, не задеваете ли подол каблуком."),
  choice("discuss","Обсудите посадку","Попросите отметить нужную длину и уточните цену изменений до выбора платья.")
 ],
 alterations:[
  {...fixture,id:"strap",title:"Бретели",question:"Как изменить длину бретелей, чтобы вырез не смещался?"},
  {...fixture,id:"bodice",title:"Лиф",question:"Можно ли подогнать лиф в талии и сколько это стоит?"},
  {...fixture,id:"hem",title:"Длина",question:"Можно ли изменить длину этого платья на время проката?",buy:"Можно ли подшить подол под высоту моих туфель?"}
 ],
 reviews:[{...fixture,id:"heels",line:"С туфлями стало понятно, где должен заканчиваться подол"},{...fixture,id:"buttons",line:"Попросила снять меня со спины, чтобы увидеть пуговицы под фатой"}],
 questions:[
  question("empty","Можно без списка?","Да, в плане можно оставить пожелания без конкретной модели. Например, напишите, какой вырез вам нравится.","fitting","Начать с пожеланий"),
  question("length","Как выбрать длину?","Ориентируйтесь на обувь, в которой будете на свадьбе. Пройдитесь, сделайте шаг назад и попробуйте подняться на ступеньку.","checks","Что проверить на примерке"),
  question("rent","Что входит в прокат?","Уточните, входят ли чистка и подгонка в цену. Отдельно спросите о залоге и сроке возврата.","rental","Условия проката"),
  question("change","Можно ли менять платье?","Это зависит от конструкции и условий проката. Покажите мастеру, где ткань тянет или собирается в складки.","alterations","Вопросы мастеру"),
  question("bring","Что взять с собой?","Пригодятся туфли, бельё того же кроя, что на свадьбе, и украшение, с которым вы не хотите расставаться.","accessories","Примерить с аксессуарами")
 ]
}
export const brand = {name:"Салон Вуаль",subtitle:"Индивидуальные примерки",claim:"Свадебные платья. Покупка или прокат",side:"Подгонка по фигуре",story:"Линия плеча",caption:"Чтобы оставить плечи открытыми, примерьте фату за спиной.",first:"План примерки",second:"Смотреть платья",title:"Свадебные платья • Покупка и прокат",description:"Сравните силуэты, подберите фату и составьте список вопросов к примерке. Демонстрация свадебного салона."}
export const contact={channels:[{id:"telegram",title:"Telegram"},{id:"max",title:"MAX"},{id:"whatsapp",title:"WhatsApp"}],recipient:null,display:null,mode:"demo",question:"Куда приехать и в какое время можно примерить платье?"} as const
export const intent:Record<Nav,string>={buy:"Покупка",rent:"Прокат",both:"Ещё не решила"}
export const backs={buttons:"Пуговицы",open:"Открытая спина"} as const
export const lengths={shoulders:"До плеч",waist:"До талии",floor:"До пола"} as const
export const looks={
 ceremony:{title:"Церемония",detail:"К прямому платью добавлены фата до талии, съёмные рукава из органзы и длинный шлейф.",extra:["mist"]},
 dinner:{title:"Ужин",detail:"Без фаты, рукавов и шлейфа. Линию талии подчёркивает тёмный пояс, в пучке жемчужный гребень.",extra:["leaf","thread"]}
}
export const fittingGuide={buttons:{shoulders:"Край ложится у плеч. Ряд пуговиц ниже остаётся открытым.",waist:"Тюль накрывает пуговицы до талии. Край ложится у последней.",floor:"Ткань закрывает пуговицы и спускается по юбке до самого пола."},open:{shoulders:"Под короткой фатой виден весь вырез на спине.",waist:"Тюль прикрывает вырез. Нижний край фаты проходит у талии.",floor:"Открытая спина под тюлем. Край фаты повторяет линию подола."}}
export const money=(p?:number)=>p==null?"Уточнить стоимость":new Intl.NumberFormat("ru-RU").format(p)+" ₽"
export const priceFor=(item:Item,mode:Nav="buy")=>mode==="rent"&&item.kind==="dress"?
  item.rental==null?"Прокат по запросу":money(item.rental)+(item.days?" за "+item.days+" "+(item.days===1?"день":item.days<5?"дня":"дней"):""):money(item.price)
export const isExample=(row:Base)=>row.status==="illustrative"
export const entry=(id:string,rows:Item[])=>rows.find(v=>v.id===id)
export function compose(data:Partial<Edition>):Edition{
 const result={} as Edition
 const fill=<K extends keyof Edition>(k:K)=>{ result[k]=complete<Base>(data[k]??[],sample[k],capacity[k]) as Edition[K] }
 for(const key of Object.keys(capacity))fill(key as keyof Edition)
 return result
}

