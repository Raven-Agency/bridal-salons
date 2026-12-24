import {notFound} from "next/navigation"
import type {Metadata} from "next"
import {registry} from "@/clients/registry"
import {EditionPage} from "@/ui/edition-page"
// Next may expose the once-encoded dynamic segment; allow only the original
// registry key or its one exact canonical encoding. Never decode twice.
const encoded=new Map(Object.keys(registry).map(k=>[encodeURIComponent(k),k]))
const runtimeKey=(k:string)=>Object.hasOwn(registry,k)?k:encoded.get(k)||""
type Args={params:Promise<{clientKey:string}>}
export const dynamic="force-dynamic"
export async function generateMetadata({params}:Args):Promise<Metadata>{const {clientKey:key}=await params;const clientKey=runtimeKey(key);const p=Object.hasOwn(registry,clientKey)?registry[clientKey]:null;if(!p)return {};return {title:p.name+" · "+p.kind,description:p.note,robots:{index:false,follow:false}}}
export default async function Client({params}:Args){const {clientKey:key}=await params;const clientKey=runtimeKey(key);if(!Object.hasOwn(registry,clientKey))notFound();const p=registry[clientKey];return <EditionPage key={clientKey} p={p}/>}
