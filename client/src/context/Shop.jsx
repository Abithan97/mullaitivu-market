import {createContext,useContext,useEffect,useState} from 'react'
import {api} from '../api.js'
import {useAuth} from './AuthContext.jsx'

const Store=createContext(null)
export const useShop=()=>useContext(Store)
export const money=cents=>'LKR '+(cents/100).toLocaleString('en-LK',{minimumFractionDigits:cents%100?2:0,maximumFractionDigits:2})
export function ShopProvider({children}){
  const {user}=useAuth()
  return <StoreState key={user?.id||'public'} user={user}>{children}</StoreState>
}
function StoreState({user,children}){
  const key='mm-cart-'+user?.id
  const [cart,setCart]=useState(()=>{
    try{return user?.role==='buyer'?JSON.parse(localStorage.getItem(key))||[]:[]}catch{return []}
  })
  const [count,setCount]=useState(0)
  const [delivery,setDelivery]=useState(null)
  const update=items=>{
    setCart(items)
    try{localStorage.setItem(key,JSON.stringify(items))}catch{}
  }
  const refresh=()=>{if(user?.role==='producer')api('/orders/count').then(v=>setCount(v.count)).catch(()=>{})}
  useEffect(()=>{
    api('/orders/pricing').then(v=>setDelivery(v.delivery)).catch(()=>{})
    if(user?.role!=='producer')return
    refresh()
    const timer=setInterval(()=>{if(!document.hidden)refresh()},30000)
    window.addEventListener('focus',refresh)
    return ()=>{clearInterval(timer);window.removeEventListener('focus',refresh)}
  },[])
  function add(l,qty){
    const old=cart.find(i=>i.id===l._id)
    const quantity=Math.round((Number(old?.quantity||0)+Number(qty))*1000)/1000
    if(!Number(qty)||quantity<=0||quantity>l.quantity)return 'lowStock'
    if(!old && cart.length>=40)return 'checkCart'
    const line={id:l._id,title:l.title,unit:l.unit,quantity,photo:l.imageUrl,seller:l.producer?.name}
    update(old?cart.map(i=>i===old?line:i):[...cart,line])
    return 'added'
  }
  return <Store.Provider value={{cart,add,update,count,refresh,delivery}}>{children}</Store.Provider>
}
