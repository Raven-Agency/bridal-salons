import Image from "next/image"
import resolveCover from "./cover-loader"
import dims from "@/content/dimensions.json"
import {isExample,type Item,type ImageRole,priceFor} from "@/content/catalog"
import {brand} from "@/content/catalog"
import {Icon} from "./icons"
export type ArtId=keyof typeof dims
export function Art({art,desc="",style="",sizes="(min-width: 1024px) 32vw, 85vw",priority=false,eager=false,token}:{
 art:ArtId;desc?:string;style?:string;sizes?:string;priority?:boolean;eager?:boolean;token?:string
}){
 const [width,height]=dims[art]
 const line=["mast","claim","side","story","v","u","a","l","soft"].includes(art)
 return <Image data-art={art} data-part={token||art} alt={desc} width={width} height={height} className={"art "+style}
  src={"/art/"+art+".webp"} unoptimized={line} preload={priority} loader={priority?resolveCover:undefined} fetchPriority={priority?"high":eager?"low":undefined} loading={eager?"eager":undefined}
  quality={line?undefined:90} sizes={line?undefined:sizes} draggable={false}/>
}
export function Brand({subtitle=false}:{subtitle?:boolean}){
 return <a className="brand" href="#cover">
   {subtitle&&<Icon kind="back"/>}
   <span className="brand-type"><Art art="mast" desc={brand.name} eager={subtitle}/>{subtitle&&<small>{brand.subtitle}</small>}</span>
 </a>
}
const photo:Record<ImageRole,ArtId>={line:"line",wave:"wave",iris:"iris",mira:"portrait",veil:"veil",comb:"comb",belt:"belt",neck:"wave",rental:"wave",tape:"tape",waist:"wave",bun:"iris",back:"reverse",detail:"reverse"}
export function Still({role,size="card",alt=""}:{role:ImageRole;size?:"card"|"directory"|"detail"|"editorial"|"object";alt?:string}){
 const prop=["veil","comb","belt","tape"].includes(role)
 const surface=size==="directory"&&role==="comb"?"silk":"table"
 const basis=size==="detail"?"(min-width: 860px) 560px, 97vw":size==="directory"?"(min-width: 1080px) 21vw, 51vw":size==="object"?"(min-width: 701px) 23vw, 72vw":"(min-width: 1081px) 34vw, (min-width: 701px) 55vw, 83vw"
 return <span className={"still frame-"+role+" use-"+size+(prop?" still-prop":"")} data-object={role}>
   {prop&&size!=="object"&&<Art art={surface} sizes={basis} style="surface"/>}
   <span className="photo-plane">
    <Art art={photo[role]} desc={alt} style="primary-layer" sizes={basis}/>
    {role==="back"&&<Art art="tulle" style="acc-veil" sizes={basis}/>}
    {role==="bun"&&<Art art="comb" style="acc-comb" sizes="160px"/>}
    {role==="waist"&&<span data-part="belt-fit" className="acc-belt"><Art art="belt" sizes="190px"/></span>}
   </span>
 </span>
}
export function Example({children,style=""}:{children:React.ReactNode;style?:string}){
 return <p className={"disclosure "+style}>{children}</p>
}
export function Price({item,rent=false}:{item:Item;rent?:boolean}){
 const label=priceFor(item,rent?"rent":"buy")
 return <span className="price">{label}{label.includes("₽")&&(isExample(item)||item.priceStatus==="illustrative")&&<small>Пример</small>}</span>
}
export function ContactPlane(){
 return <span className="stance" aria-hidden="true" data-object="stride">
   <span className="penumbra" data-part="floor-penumbra"/>
   <span className="foot rear" data-part="rear-toe"/>
   <span className="foot heel" data-part="front-heel"/>
   <span className="foot fore" data-part="front-sole"/>
   <span className="lap" data-part="coat-fold"><span/></span>
   <span className="satin"><i/></span>
   <Art art="cover" style="walker" priority sizes="(max-width: 700px) 67vw, (max-width: 1050px) 42vw, 34vw"/>
 </span>
}
export function FittingPlate(){
 return <div className="visit-photo" role="img" aria-label="Подол из атласа над светлой туфлей на каблуке">
   <div className="visit-register">
   <span className="shoe-plane" data-object="shoe"><i data-part="foot-shadow"/><i data-part="foot-touch"/><Art art="shoe" sizes="(max-width: 690px) 100vw, 44vw"/></span>
   <span className="fabric-plane" data-object="silk"><i data-part="hem-contact"/><span className="hem-motion"><Art art="hem" sizes="(max-width: 690px) 145vw, 65vw"/></span></span>
   </div>
 </div>
}
