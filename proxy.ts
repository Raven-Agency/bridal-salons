import {NextResponse,type NextRequest} from "next/server"
// Reject double-encoded/traversing segments before the framework normalizes
// them. The page itself looks up only exact known keys, never filesystem paths.
export function proxy(request:NextRequest){
 const value=request.nextUrl.pathname.slice("/clients/".length)
 if(/%25|%2f|%5c/i.test(value))return new NextResponse(null,{status:404})
 return NextResponse.next()
}
export const config={matcher:"/clients/:path*"}
