import {NextResponse,type NextRequest} from "next/server"
import aliases from "./clients/legacy-routes.json"

const legacy:ReadonlyMap<string,string>=new Map(Object.entries(aliases))
export function proxy(request:NextRequest){
 const encoded=request.nextUrl.pathname.slice("/clients/".length)
 if(/%25|%2f|%5c/i.test(encoded))return new NextResponse(null,{status:404})
 let key:string
 try{key=decodeURIComponent(encoded)}catch{return new NextResponse(null,{status:404})}
 const target=legacy.get(key)
 if(target){
  const destination=request.nextUrl.clone()
  destination.pathname="/clients/"+target
  return NextResponse.redirect(destination,308)
 }
 return NextResponse.next()
}
export const config={matcher:"/clients/:path*"}
