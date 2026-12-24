"use client"
import {createContext,useContext} from "react"
export const VariantContext=createContext<string|undefined>(undefined)
export const useVariant=()=>useContext(VariantContext)
export function VariantProvider({value,children}:{value?:string;children:React.ReactNode}){return <VariantContext.Provider value={value}>{children}</VariantContext.Provider>}
