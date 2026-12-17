import {useState} from 'react'
import {Link} from 'react-router-dom'
import {useShop} from '../context/Shop.jsx'
import {useLang} from '../context/LangContext.jsx'
export default function AddCart({item}){
  const {t}=useLang()
  const {add}=useShop()
  const [qty,setQty]=useState(Math.min(1,item.quantity))
  const [msg,setMsg]=useState('')
  const step=item.unit==='kg'?0.001:1
  return <form className="cart-entry" onSubmit={event=>{event.preventDefault();setMsg(add(item,qty))}}>
    <label>{t('quantity')} ({item.unit})<input type="number" required min={step} step={step} max={item.quantity}
      value={qty} onChange={e=>{setQty(e.target.value);setMsg('')}}/></label>
    <button>{t('addCart')}</button>
    {msg&&<p role="status">{t(msg)} · <Link to="/cart">{t('cart')} →</Link></p>}
  </form>
}
