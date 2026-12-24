import {capacity,type Item} from "./catalog"
import {data,items,getItem} from "./edition"
import {localItem} from "./variants"
import type {Profile} from "./profile"
type Rows=Profile["products"]
export function factual(rows:Rows):Item[]{return (rows||[]).map((v,n)=>({id:"salon-model-"+n,status:"verified",title:v.name,kind:"dress",photo:v.photo,price:v.amount,priceStatus:v.amount==null?undefined:"verified",images:[data.collection[n%4].images[0]],fit:v.photo?"Фотография и название этой модели опубликованы в каталоге салона.":"Название модели взято из публичного каталога. Изображение показывает пример силуэта, не фотографию этой модели.",detail:"Уточните наличие, актуальную цену и условия примерки непосредственно у салона.",keys:v.name+" платье каталог салона"}))}
export function catalog(rows:Rows,v?:string){const real=factual(rows);return [...real,...data.collection.slice(0,Math.max(0,capacity.collection-real.length)).map(i=>localItem(i,v))]}
export function accessibleItems(rows:Rows,v?:string){if(!rows?.length)return items.map(i=>localItem(i,v));return [...new Map([...catalog(rows,v),...data.extras.map(i=>localItem(i,v))].map(i=>[i.id,i])).values()]}
export function resolveItem(id:string,rows:Rows,v?:string){return factual(rows).find(i=>i.id===id)||localItem(getItem(id),v)}
