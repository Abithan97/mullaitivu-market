import {matchProduct} from './category.js'

const numbers=new Map()
function add(names,values){
  names.split(' ').forEach((name,i)=>numbers.set(name,values[i]))
}
add('ஒரு ஒன்று இரண்டு மூன்று நான்கு ஐந்து ஆறு ஏழு எட்டு ஒன்பது பத்து பதினொன்று பன்னிரண்டு பதின்மூன்று பதினான்கு பதினைந்து பதினாறு பதினேழு பதினெட்டு பத்தொன்பது',[1,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19])
add('இருபது முப்பது நாற்பது ஐம்பது அறுபது எழுபது எண்பது தொண்ணூறு',[20,30,40,50,60,70,80,90])
add('இருபத்து முப்பத்து நாற்பத்து ஐம்பத்து அறுபத்து எழுபத்து எண்பத்து தொண்ணூற்று',[20,30,40,50,60,70,80,90])
add('நூறு நூற்று இருநூறு முந்நூறு நானூறு ஐநூறு அறுநூறு எழுநூறு எண்ணூறு தொள்ளாயிரம் ஆயிரம் ஆயிரத்து ஆயிரத்தி இரண்டாயிரம் மூவாயிரம் ஐயாயிரம்',[100,100,200,300,400,500,600,700,800,900,1000,1000,1000,2000,3000,5000])
const units={கிலோ:'kg',கிலோகிராம்:'kg',கிலோக்கள்:'kg',kg:'kg',kgs:'kg',கட்டு:'bundles',கட்டுகள்:'bundles',bundles:'bundles',pieces:'pieces',துண்டுகள்:'pieces',எண்ணிக்கை:'pieces',பீஸ்:'pieces'}
function value(words){
  let total=0,group=0
  for(const x of words){
    const n=numbers.get(x)??Number(x)
    if(n===1000 && group<100){total+=(group||1)*1000;group=0}
    else if(n===100 && group>0 && group<10)group*=100
    else group+=n
  }
  return total+group
}
export function parseVoice(source,products){
  const text=source.trim().normalize()
  if(!text)return {}
  const tokens=text.toLowerCase().replace(/[௦-௯]/g,c=>String(c.charCodeAt(0)-0xbe6))
    .replace(/(\d),(?=\d{3}(?!\d))/g,'$1').replace(/கிலோ\s*கிராம்/g,'கிலோ')
    .match(/[\p{L}\p{M}]+|\d+(?:\.\d+)?|₹|₨/gu)||[]
  const draft={descTamil:text}
  const guess=matchProduct(text,products)
  if(guess) Object.assign(draft,guess)
  const amounts=[],prices=[]
  const money=/^(ரூபாய்|ரூபா|ரூபாய்கள்|ரூ|rs|lkr|₹|₨)$/
  for(let i=0;i<tokens.length;){
    const start=i
    if(numbers.has(tokens[i])){
      while(numbers.has(tokens[i]))i++
      // Transcripts can mix written place values with digits, e.g. ஆயிரத்து 500.
      if(/^(ஆயிரத்து|ஆயிரத்தி|நூற்று|இருபத்து|முப்பத்து|நாற்பத்து|ஐம்பத்து|அறுபத்து|எழுபத்து|எண்பத்து|தொண்ணூற்று)$/.test(tokens[i-1]) && /^\d/.test(tokens[i]))i++
    }else if(/^\d/.test(tokens[i])){
      i++
      if(['ஆயிரம்','ஆயிரத்து','ஆயிரத்தி','நூறு','நூற்று'].includes(tokens[i])){
        while(numbers.has(tokens[i]))i++
        if(['ஆயிரத்து','ஆயிரத்தி','நூற்று'].includes(tokens[i-1]) && /^\d/.test(tokens[i]))i++
      }
    }
    else{i++;continue}
    const n=value(tokens.slice(start,i))
    const next=tokens[i],before=tokens[start-1]
    if(!(n>0 && Number.isFinite(n)))continue
    if(Object.hasOwn(units,next) && !(n===1 && (amounts.length || tokens[i+1]==='விலை' || numbers.has(tokens[i+1]) || /^\d/.test(tokens[i+1])))){
      amounts.push({quantity:String(n),unit:units[next]})
    }else if(money.test(next)||money.test(before)||/^(விலை|கிலோவுக்கு|ஒன்றுக்கு|ஒன்றிற்கு|கிலோவிற்கு)$/.test(before||'')){
      prices.push(String(n))
    }
  }
  if(amounts.length===1)Object.assign(draft,amounts[0])
  if(prices.length===1 && !/மொத்த|total/i.test(text))draft.price=prices[0]
  return draft
}
