'use client'
import { useRowLabel } from '@payloadcms/ui'
export function TamilProductLabel(){
  const {data}=useRowLabel<{name?:string;category?:string;boost?:boolean}>()
  return <span>{data?.name || 'New product'}{data?.category && ' · '+data.category}{data?.boost && ' · Sarvam'}</span>
}
