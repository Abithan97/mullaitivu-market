import {Demand} from '../models/Community.js'
import {queueNotice} from './orderMail.js'

const filler=new Set('for the of a and need fresh wanted hotel restaurant kitchen kg kilos fish vegetable vegetables மீன் கிலோ தேவை புதிய මාළු අවශ්‍ය'.split(' '))
const aliases=new Map()
for(const names of ['tuna சூரை කෙලවල්ලා','prawn prawns shrimp இறால் ඉස්සෝ','crab crabs நண்டு කකුළුවා','tomato tomatoes தக்காளி තක්කාලි','potato potatoes உருளைக்கிழங்கு අල','onion onions வெங்காயம் ලූනු','banana bananas வாழைப்பழம் කෙසෙල්','brinjal eggplant கத்தரிக்காய் වම්බටු']){
  for(const s of names.split(' '))aliases.set(s,names.split(' ')[0])
}
function tokens(text){
  return text.normalize('NFC').toLowerCase().split(/[^\p{L}\p{M}]+/u).filter(s=>s.length>1).map(s=>aliases.get(s)||s)
}
export function matches(r,l){
  if(r.unit!==l.unit||r.quantity>l.quantity)return false
  const terms=tokens(r.title)
  const words=new Set(tokens(l.title+' '+l.category))
  const main=terms.filter(s=>!filler.has(s))
  return (main.length?main:terms).some(s=>words.has(s))
}
export async function notifyMatches(l){
  if(l.status!=='active'||l.hiddenFromMarket||!(l.quantity>0)||(l.expiresAt&&l.expiresAt<=new Date()))return
  try{
    const buyers=new Set()
    const cursor=Demand.find({status:'open',deadline:{$gt:new Date()},unit:l.unit,quantity:{$lte:l.quantity}})
      .select('buyer title quantity unit').lean().cursor()
    for await(const r of cursor){
      const id=String(r.buyer)
      if(!buyers.has(id)&&matches(r,l)){
        buyers.add(id)
        await queueNotice('matchAlert',r.buyer,l._id,l.title,'/product/'+l._id)
      }
    }
  }catch{console.warn('Could not finish listing alerts')}
}
