import defaults from '../../cms/tamil-dictionary.json' with {type:'json'}
// 1-nearest-neighbour classifier. Each alias is a labelled training example.
// Synthetic examples only. Product names are deliberately separate from prices.
const examples={
  seafood:{
    prawn:'prawn prawns shrimp shrimps ඉස්සන් ඉස්සා',
    crab:'crab crabs කකුළුවන් කකුළුවා',
    fish:'fish mackerel sardine sardines seer මාළු මාලු',
    tuna:'tuna කෙලවල්ලා', squid:'squid cuttlefish දැල්ලන්',
    lobster:'lobster පොකිරිස්සන්'
  },
  agri:{
    banana:'banana bananas කෙසෙල්',
    tomato:'tomato tomatoes තක්කාලි', mango:'mango mangoes අඹ',
    brinjal:'brinjal brinjals eggplant aubergine වම්බටු',
    coconut:'coconut coconuts පොල්', onion:'onion onions shallots ළූණු ලූනු',
    chilli:'chilli chillies chili මිරිස්', beans:'bean beans බෝංචි',
    pumpkin:'pumpkin වට්ටක්කා', rice:'rice paddy සහල් වී'
  }
}
function vector(word){
  const s='^'+word+'$'
  const grams=new Set()
  for(let i=0;i<s.length-1;i++) grams.add(s.slice(i,i+2))
  return grams
}
const training=Object.entries(examples).flatMap(([type,classes])=>Object.entries(classes).flatMap(
  ([category,aliases])=>aliases.normalize().split(' ').map(word=>({category,type,grams:vector(word)}))))
function suggestOther(title){
  const best=new Map()
  for(const word of title.slice(0,600).normalize().toLowerCase().match(/[\p{L}\p{M}]+/gu)||[]){
    const input=vector(word)
    for(const {category,type,grams} of training){
      let common=0
      for(const gram of input) if(grams.has(gram)) common++
      const score=common/Math.sqrt(input.size*grams.size)
      if(score>=0.66 && score>(best.get(category)?.score||0)) best.set(category,{category,type,score,title:word})
    }
  }
  const [first,second]=[...best.values()].sort((a,b)=>b.score-a.score)
  if(!first || (second && first.score-second.score<0.08)) return null
  return {category:first.category,type:first.type,title:first.title}
}

// Longest phrase at each position wins. Distinct products still need human review.
const indices=new WeakMap()
function indexFor(products){
  if(indices.has(products))return indices.get(products)
  const index=new Map()
  for(const row of products){
    for(const term of [row.name,...(row.aliases||'').split(/[,\n]/)]){
      const words=term.normalize().toLowerCase().trim().split(/\s+/)
      if(!words[0])continue
      if(!index.has(words[0]))index.set(words[0],[])
      index.get(words[0]).push({words,row})
    }
  }
  for(const options of index.values())options.sort((a,b)=>b.words.length-a.words.length)
  indices.set(products,index)
  return index
}

export function matchProduct(text,products=defaults.products){
  const tokens=text.slice(0,600).normalize().toLowerCase().replace(/[\u200b-\u200d]/g,'')
    .match(/[\p{L}\p{M}]+|\d+|[,.;!?]/gu)||[]
  const index=indexFor(products)
  const rest=[]
  let selected
  for(let i=0;i<tokens.length;){
    const match=index.get(tokens[i])?.find(option=>option.words.every((w,j)=>tokens[i+j]===w))
    if(!match){rest.push(tokens[i++]);continue}
    if(selected&&selected!==match.row)return null
    selected=match.row
    i+=match.words.length
  }
  const other=suggestOther(rest.filter(w=>!/[\u0b80-\u0bff]/.test(w)).join(' '))
  if(!selected)return other
  const category=selected.category.trim().toLowerCase()
  if(other && other.category!==category)return null
  return {title:selected.name.normalize().trim(),category,type:selected.type}
}

export function suggest(title,products){
  const match=matchProduct(title,products)
  return match?{category:match.category,type:match.type}:null
}
