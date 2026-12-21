"use client"
import type {ImageLoaderProps} from "next/image"

import art240 from "@/public/art/cover-240.webp"
import art320 from "@/public/art/cover-320.webp"
import art360 from "@/public/art/cover-360.webp"
import art430 from "@/public/art/cover-430.webp"
import art640 from "@/public/art/cover-640.webp"
import art768 from "@/public/art/cover-768.webp"
import art960 from "@/public/art/cover-960.webp"
import cover from "@/public/art/cover.webp"

// The same alpha-preserving optical sizes, addressed by the build's content
// hash. Preserve the exact existing width/rounding and preload selection.
const variants=[[240,art240.src],[320,art320.src],[360,art360.src],[430,art430.src],[640,art640.src],[768,art768.src],[960,art960.src]] as const
export default function resolveCover({width}:ImageLoaderProps){
 return variants.find(([pixels])=>pixels>=width)?.[1]??cover.src
}
