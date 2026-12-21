import localFont from "next/font/local"
import type {Metadata} from "next"
import {brand} from "@/content/catalog"
import "./style.css"
import "./motion.css"
import "./atelier.css"
import {Motion} from "@/ui/motion"

const roman=localFont({src:"../fonts/stix.woff2",weight:"400 600",display:"swap",variable:"--roman",adjustFontFallback:"Times New Roman"})
const utility=localFont({src:"../fonts/source.woff2",weight:"500",display:"swap",variable:"--sans",adjustFontFallback:"Arial"})
export const metadata: Metadata = {
 title: brand.title, description:brand.description, robots:{index:false,follow:false}
}
// The interlock belongs to the collection at /, not the native error page.
// Without scripting, the original server-rendered page stays accessible.
const prepare=`(()=>{if(location.pathname!=="/")return;
const h=document.documentElement;
h.dataset.edition="waiting";
// A slow decode is not an asset failure. Offer the existing escape without
// locking out a successful late response or stealing a reader's focus.
const timer=setTimeout(()=>{if(h.dataset.edition==="waiting")h.dataset.slow="true"},15000);
addEventListener("edition:unlock",()=>{clearTimeout(timer);delete h.dataset.slow},{once:true});
addEventListener("click",e=>{if(e.target.id==="load-retry")location.reload();
 if(e.target.id==="load-still"){clearTimeout(timer);h.dataset.edition="calm";delete h.dataset.slow;const content=document.getElementById("edition");content?.removeAttribute("inert");content?.removeAttribute("aria-busy");dispatchEvent(new Event("edition:still"))}});
})();`
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="ru" className={roman.variable+" "+utility.variable} suppressHydrationWarning>
  <head><script dangerouslySetInnerHTML={{__html:prepare}}/></head>
  <body>
   <div id="frontispiece">
    <div role="status" aria-live="polite">
     <strong>{brand.name}</strong>
     <p className="load-note">Загружаем коллекцию</p>
     <div className="thread" aria-hidden="true"><i/></div>
     <p className="load-error">Не удалось загрузить коллекцию.</p>
    </div>
    <div className="load-error">
     <button className="btn" type="button" id="load-retry">Повторить</button>
     <button className="add" type="button" id="load-still">Открыть доступную часть</button>
    </div>
   </div>
   <div id="edition">{children}</div>
   <Motion/>
  </body>
 </html>
}
