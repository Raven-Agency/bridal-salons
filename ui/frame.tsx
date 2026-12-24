import {brand} from "@/content/catalog"
import {Motion} from "@/ui/motion"
import type {Profile} from "@/content/profile"
const prepare=`(()=>{const h=document.documentElement;
h.dataset.edition="waiting";
// A slow decode is not an asset failure. Offer the existing escape without
// locking out a successful late response or stealing a reader's focus.
const timer=setTimeout(()=>{if(h.dataset.edition==="waiting")h.dataset.slow="true"},15000);
addEventListener("edition:unlock",()=>{clearTimeout(timer);delete h.dataset.slow},{once:true});
addEventListener("click",e=>{if(e.target.id==="load-retry")location.reload();
 if(e.target.id==="load-still"){clearTimeout(timer);h.dataset.edition="calm";delete h.dataset.slow;const content=document.getElementById("edition");content?.removeAttribute("inert");content?.removeAttribute("aria-busy");dispatchEvent(new Event("edition:still"))}});
})();`

export function Frame({p,children}:{p?:Profile;children:React.ReactNode}){return <div className={p?"edition-frame client-edition":"edition-frame"} data-variant={p?.variant} style={{display:"contents",...p?.color}}>   <script dangerouslySetInnerHTML={{__html:prepare}}/><div id="frontispiece">
    <div role="status" aria-live="polite">
     <strong>{p?.name||brand.name}</strong>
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
   <Motion key={p?.name||"home"}/>
</div>}