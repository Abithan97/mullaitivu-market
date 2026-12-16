import type { Access, GlobalConfig } from 'payload'
import defaults from './tamil-dictionary.json'

type Entry={name?:string; aliases?:string; boost?:boolean}
const terms=(s?:string)=>(s||'').split(/[,\n]/).map(x=>x.normalize().trim().replace(/\s+/g,' ')).filter(Boolean)
export function tamilDictionary(staff:Access):GlobalConfig{
  return {
    slug:'tamil-dictionary',label:'Tamil dictionary',
    access:{read:staff,update:staff},
    admin:{description:'Edit product names and spoken variants. Save and refresh the listing form. Only selected names and extra hints go to Sarvam. Use public vocabulary only.'},
    fields:[
      {name:'extraTerms',type:'textarea',label:'Extra Sarvam hints',defaultValue:defaults.extraTerms,
        admin:{description:'Separate places, units and other hints with commas. These count towards the 50 hints per recording.'}},
      {name:'products',type:'array',required:true,minRows:1,
        labels:{singular:'Product',plural:'Products'},
        defaultValue:()=>structuredClone(defaults.products),
        admin:{initCollapsed:true,components:{RowLabel:'./TamilProductLabel#TamilProductLabel'}},
        validate:(rows,{data})=>{
          if(!Array.isArray(rows)||!rows.length)return 'Keep at least one product.'
          const hints=new Set(terms((data as {extraTerms?:string})?.extraTerms))
          const seen=new Map<string,number>()
          for(const [i,row] of (rows as Entry[]).entries()){
            const name=terms(row.name)[0]
            if(!name || /[,\n]/.test(row.name||'') || !/[\u0b80-\u0bff]/u.test(name))return 'Enter one Tamil name in row '+(i+1)
            if(row.boost)hints.add(name)
            for(const term of [name,...terms(row.aliases)]){
              if(!/^[\p{L}\p{M} ]+$/u.test(term))return 'Use letters and spaces for product names and aliases in row '+(i+1)
              const key=term.toLowerCase()
              if(seen.has(key))return 'Duplicate “'+term+'” in rows '+seen.get(key)+' and '+(i+1)
              seen.set(key,i+1)
            }
          }
          if(hints.size>50)return 'You selected '+hints.size+' Sarvam hints. Uncheck some names or remove extra hints to keep 50 or fewer.'
          if([...hints].some(x=>x.length>64))return 'Keep each Sarvam hint within 64 characters.'
          return true
        },
        fields:[
          {name:'name',type:'text',label:'Tamil product name',required:true,maxLength:64},
          {name:'aliases',type:'textarea',label:'Other spoken names or spellings',admin:{description:'Separate aliases with commas. Leave blank if there are none.'}},
          {name:'type',type:'select',label:'Department',required:true,options:[{label:'Seafood',value:'seafood'},{label:'Agriculture',value:'agri'}]},
          {name:'category',type:'text',required:true,maxLength:60,admin:{description:'Use the English category used in listings, e.g. tuna.'}},
          {name:'boost',type:'checkbox',label:'Send this name to Sarvam as a speech hint',defaultValue:false}
        ]}
    ]
  }
}
