import type { Payload, TypedUser } from 'payload'

const money = (v:number=0) => 'LKR '+(v/100).toLocaleString('en-LK',{maximumFractionDigits:2})
const count=(value:number,label:string)=>value+' '+label+(value===1?'':'s')
const grid = {display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,185px),1fr))',gap:12}
const card = {padding:18,border:'1px solid var(--theme-elevation-150)',borderRadius:14,background:'var(--theme-elevation-50)'}
type Props={user?:TypedUser,payload:Payload,searchParams?:Record<string,string>}
type Rank={label:string,value:number}
function Bars({name,rows}:{name:string,rows:Rank[]}) {
  const max=Math.max(1,...rows.map(r=>r.value))
  return <div style={card}><h4>{name}</h4>
    {!rows.length && <p>Waiting for completed orders.</p>}
    {rows.map((row,i)=><div key={i} style={{marginTop:12}}>
      <div style={{display:'flex',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}><span>{row.label}</span><strong>{money(row.value)}</strong></div>
      <div style={{background:'var(--theme-elevation-150)',borderRadius:8,marginTop:6}}><div style={{height:7,borderRadius:8,background:'#23a58d',width:100*row.value/max+'%'}}/></div>
    </div>)}
  </div>
}
export async function MarketOverview({user,payload,searchParams}:Props) {
  if(user?.collection!=='admins')return null
  try {
    const db=payload.db.connection.db
    if(!db)return null
    const days=searchParams?.period==='7'?7:searchParams?.period==='all'?0:30
    const now=new Date()
    const since=new Date(now.getTime()-days*86400000)
    const complete={status:'completed',payment:'demo'}
    const [counts,available,expired,openRequests,notifications,stats]=await Promise.all([
      db.collection('users').aggregate([{$group:{_id:'$role',n:{$sum:1}}}]).toArray(),
      db.collection('listings').countDocuments({status:'active',hiddenFromMarket:{$ne:true},quantity:{$gt:0},$or:[{expiresAt:null},{expiresAt:{$gt:now}}]}),
      db.collection('listings').countDocuments({status:'active',expiresAt:{$lte:now}}),
      db.collection('buyingrequests').countDocuments({status:'open',deadline:{$gt:now}}),
      db.collection('ordermails').countDocuments({state:'failed'}),
      db.collection('orders').aggregate([
        ...(days?[{$match:{createdAt:{$gte:since}}}]:[]),
        {$facet:{
          statuses:[{$group:{_id:'$status',n:{$sum:1}}}],
          totals:[{$match:complete},{$group:{_id:null,goods:{$sum:'$subtotal'},fees:{$sum:'$commission'},delivery:{$sum:'$delivery'},gross:{$sum:'$total'}}}],
          sellers:[{$match:complete},{$group:{_id:'$seller',label:{$last:'$sellerName'},value:{$sum:'$net'}}},{$sort:{value:-1}},{$limit:5}],
          products:[{$match:complete},{$unwind:'$items'},{$group:{_id:'$items.listing',label:{$last:'$items.title'},value:{$sum:'$items.amount'}}},{$sort:{value:-1}},{$limit:5}],
          trend:[{$match:complete},{$group:{_id:{$dateToString:{date:'$createdAt',format:days?'%Y-%m-%d':'%Y-%m',timezone:'Asia/Colombo'}},value:{$sum:'$commission'}}},{$sort:{_id:-1}},{$limit:7}]
        }}
      ]).next()
    ])
    const tally=(key:string)=>stats?.statuses.find((s:{_id:string})=>s._id===key)?.n||0
    const sum=stats?.totals[0]||{}
    const people=(role:string)=>counts.find(r=>r._id===role)?.n||0
    return <section style={{margin:'1.5rem 0 2rem'}}>
      <div style={{...card,background:'#08433e',color:'white',padding:24}}>
        <div style={{letterSpacing:2,color:'#f8cd74',fontSize:12}}>MULLAITIVU MARKET / DEMO</div>
        <h2 style={{color:'white',margin:'8px 0'}}>Market overview</h2>
        <div>Now · {count(people('producer'),'seller')} · {count(people('buyer'),'buyer')} · {count(available,'live product')} · {expired} expired · {count(openRequests,'buying request')} · {count(notifications,'failed email')}</div>
      </div>
      <nav style={{display:'flex',gap:8,margin:'16px 0'}}>{[7,30,0].map(n=><a key={n} href={'?period='+(n||'all')} style={{padding:'7px 12px',borderRadius:15,background:days===n?'#ffc865':'var(--theme-elevation-100)',color:days===n?'#123c35':'inherit'}}>{n?n+' days':'All time'}</a>)}</nav>
      <p style={{margin:'14px 0'}}>Grouped by order date in Sri Lanka. Values include completed demo orders only. No money has moved.</p>
      <div style={grid}>{[['Goods sold',sum.goods],['Buyer fees',sum.fees],['Delivery charges',sum.delivery],['Buyer total',sum.gross]].map(([name,v])=>
        <div key={name} style={card}><div>{name}</div><h4 style={{marginTop:5}}>{money(v)}</h4></div>)}</div>
      <p style={{margin:'14px 0'}}>{tally('placed')} waiting · {tally('confirmed')} confirmed · {tally('completed')} delivered · {tally('cancelled')+tally('declined')} reversed</p>
      <div style={{...grid,gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,250px),1fr))'}}>
        <Bars name="Buyer fees · latest periods" rows={(stats?.trend||[]).reverse().map((v:{_id:string,value:number})=>({label:v._id,value:v.value}))}/>
        <Bars name="Top sellers" rows={stats?.sellers||[]}/><Bars name="Top products" rows={stats?.products||[]}/>
      </div>
    </section>
  }catch{ return <p role="alert">Market analytics unavailable. Check the marketplace database connection.</p> }
}
