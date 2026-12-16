import {useEffect,useState} from 'react'
import {api} from './api.js'

// Use bundled products until the latest dictionary arrives. Reload when returning from Payload.
export function useTamilProducts(){
  const [products,setProducts]=useState()
  useEffect(()=>{
    let request=0
    async function refresh(){
      const current=++request
      try{
        const rows=await api('/tamil-products')
        if(current===request && Array.isArray(rows) && rows.length)setProducts(rows)
      }catch{ /* Keep the last working dictionary. */ }
    }
    refresh()
    window.addEventListener('focus',refresh)
    return ()=>{request++;window.removeEventListener('focus',refresh)}
  },[])
  return products
}
