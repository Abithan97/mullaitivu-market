import mongoose from 'mongoose'
import defaults from '../../../cms/tamil-dictionary.json' with {type:'json'}

// Both services use the same Mongo database. Payload stores non-localised globals here.
export async function readDictionary(){
  if(mongoose.connection.readyState!==1)return defaults
  const saved=await mongoose.connection.collection('globals').findOne(
    {globalType:'tamil-dictionary'},{projection:{products:1,extraTerms:1,_id:0}}
  )
  return saved?.products?.length?saved:defaults
}

export function speechHints({products,extraTerms}){
  const names=products.filter(row=>row.boost).map(row=>row.name)
  const all=[...names,...(extraTerms||'').split(/[,\n]/)]
  return [...new Set(all.map(term=>term.normalize().trim().replace(/\s+/g,' ')).filter(term=>term&&term.length<=64))].slice(0,50)
}

export async function productDictionary(_req,res,next){
  try{
    const {products}=await readDictionary()
    res.set('Cache-Control','no-store').json(products.map(({name,aliases,type,category})=>({name,aliases,type,category})))
  }catch(error){next(error)}
}
