import {useState,useEffect} from 'react'
import {useParams,Link} from 'react-router-dom'
import {useLang} from '../context/LangContext.jsx'
import {api} from '../api.js'
import {display,useNow} from '../components/Harvest.jsx'
import ListingCard from '../components/ListingCard.jsx'
import {useAuth} from '../context/AuthContext.jsx'
import {PhotoInfo} from '../components/Camera.jsx'
import {Rating,ProductReview} from '../components/Reviews.jsx'
import {Avatar} from './Profile.jsx'
import ShareProduct from '../components/ShareProduct.jsx'

export default function Product(){
  const {user}=useAuth()
  const [revision,update]=useState(0)
  const {id}=useParams()
  const [item,setItem]=useState()
  const [photo,pick]=useState(0)
  const {t}=useLang()
  const now=useNow()
  useEffect(()=>{
    let active=true
    setItem(old=>old?._id===id?old:undefined);pick(0)
    if(!/^[a-f0-9]{24}$/.test(id)){setItem(null);return}
    api('/community/products/'+id).then(d=>{if(active)setItem(d)}).catch(()=>{if(active)setItem(null)})
    return ()=>{active=false}
  },[id,revision])
  const back=<Link to="/market">← {t('market')}</Link>
  if(!item||Date.parse(item.expiresAt)<=now)return <div className="panel">{back}<p>{item===undefined?'…':t('unavailable')}</p></div>
  const pictures=item.photos?.length?item.photos:item.imageUrl?[item.imageUrl]:[]
  return <section className="product-view">
    <div className="order-top">{back}<ShareProduct item={item}/></div>
    <div className="product-layout">
      <div className="gallery">
        {pictures.length?<img src={pictures[photo]} alt={item.title}/>:<div className="noimg">{t('noImage')}</div>}
        {pictures.length>1&&<div className="thumbnails">{pictures.map((src,i)=>
          <button key={src} aria-pressed={i===photo} onClick={()=>pick(i)}><img src={src} alt={item.title+' '+(i+1)}/></button>)}</div>}
        {pictures.length>0&&<PhotoInfo info={item.photoChecks?.[photo]}/>}
        {user && item.producer && <><div className="identity"><Avatar person={item.producer}/><div><small>{t('producer')}</small><h3>{item.producer?.name}</h3>
          <span>{item.producer?.location}</span></div></div>
        {item.producer?.bio&&<p>{item.producer.bio}</p>}</>}
      </div>
      <div>
        <ListingCard l={item} detail/>
        <div className="harvest">
          <strong>{t('freshness')}</strong>
          {item.harvestedAt&&<p>{t('harvested')} · {display(item.harvestedAt)} LK</p>}
          {item.storage&&<p>{t('storage')} · {t(item.storage)}</p>}
          <p className="meta">{t('clockNote')}</p>
        </div>
      </div>
    </div>
    <div className="reviews"><h2>{t('reviews')} <Rating value={item.rating}/></h2>
      {user?.role==='buyer'&&<ProductReview key={item._id} item={item} refresh={()=>update(n=>n+1)}/>}
      {item.reviews.map(r=><article key={r._id}>
        <b>{'★'.repeat(r.stars)}</b> · {t('verifiedDemo')} · {display(r.createdAt)}
        <p>{r.comment}</p>
      </article>)}</div>
  </section>
}
