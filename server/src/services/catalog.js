import {problem} from './otp.js'
import {evidence} from './photoCheck.js'
import {storePhoto} from '../middleware/upload.js'

export const current=()=>({$or:[{expiresAt:null},{expiresAt:{$gt:new Date()}}]})
export const visible=()=>({...current(),status:'active',hiddenFromMarket:{$ne:true},quantity:{$gt:0}})
export const objectId=v=>typeof v==='string' && /^[a-f0-9]{24}$/.test(v)
export const nonempty=(v,max)=>typeof v==='string' && v.trim().length>0 && v.length<=max
export const route=fn=>async(req,res,next)=>{
  try{res.json(await fn(req,res))}catch(err){next(err)}
}
export async function productDetails(body,files=[],seller,id){
  const update={}
  for(const k of ['harvestedAt','expiresAt']){
    if(body[k]===undefined)continue
    const d=new Date(body[k])
    if(typeof body[k]!=='string'||!Number.isFinite(+d)||(k==='expiresAt'?+d<=Date.now():+d>Date.now()))throw problem(400,'badDates')
    update[k]=d
  }
  if(body.storage!==undefined){
    if(!['ambient','iced','chilled','frozen',''].includes(body.storage))throw problem(400,'badStorage')
    update.storage=body.storage
  }
  if(files.length||body.clearPhotos==='true'){
    if(files.length||seller)Object.assign(update,await evidence(body,files,seller,id))
    const urls=[]
    for(const file of files)urls.push(await storePhoto(file))
    update.photos=urls
    update.imageUrl=urls[0]||null
  }
  return update
}
