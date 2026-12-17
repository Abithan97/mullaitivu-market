import {tamilDictionary} from './tamilDictionary'
import {s3Storage} from '@payloadcms/storage-s3'
import {buildConfig, type Access, type Field} from 'payload'
import {mongooseAdapter} from '@payloadcms/db-mongodb'
import sharp from 'sharp'
import path from 'node:path'

const staff:Access=({req})=>req.user?.collection==='admins'
const locked={create:staff,read:staff,update:staff,delete:staff}
const publicContent={...locked,read:()=>true}
const image=(name:string):Field=>({name,type:'upload',relationTo:'media'})
const copy=(name:string):Field=>({name,type:'textarea',localized:true})
const website=process.env.CLIENT_URL || 'http://localhost:5173'
const {S3_BUCKET,S3_REGION,S3_ENDPOINT,S3_ACCESS_KEY_ID,S3_SECRET_ACCESS_KEY}=process.env
const settings=[S3_BUCKET,S3_REGION,S3_ENDPOINT,S3_ACCESS_KEY_ID,S3_SECRET_ACCESS_KEY]
if ((settings.some(Boolean) || process.env.RENDER==='true') && !settings.every(Boolean)) {
  throw new Error('Set all five S3 settings in the CMS environment')
}
export default buildConfig({
  plugins:[s3Storage({
    enabled:!!S3_BUCKET,alwaysInsertFields:true,
    bucket:S3_BUCKET || 'local',collections:{media:{prefix:'cms'}},
    config:{region:S3_REGION,endpoint:S3_ENDPOINT,forcePathStyle:true,
      requestChecksumCalculation:'WHEN_REQUIRED',responseChecksumValidation:'WHEN_REQUIRED',
      credentials:{accessKeyId:S3_ACCESS_KEY_ID||'',secretAccessKey:S3_SECRET_ACCESS_KEY||''}}
  })],
  admin:{user:'admins',components:{beforeDashboard:['./MarketOverview#MarketOverview']},meta:{titleSuffix:' · Mullaitivu Market'},importMap:{baseDir:process.cwd(),importMapFile:path.resolve('app/admin/importMap.js')}},
  secret:process.env.PAYLOAD_SECRET || '',
  cors:[website], graphQL:{disable:true},
  localization:{locales:['en','ta','si'],defaultLocale:'en',fallback:false},
  db:mongooseAdapter({url:process.env.MONGO_URI || '',transactionOptions:false}),
  sharp,upload:{limits:{fileSize:5000000},abortOnLimit:true},
  collections:[
    {slug:'admins',auth:{maxLoginAttempts:5,lockTime:600000},access:locked,admin:{useAsTitle:'email'},fields:[]},
    {slug:'media',access:publicContent,admin:{useAsTitle:'alt'},upload:{
      staticDir:path.resolve(process.env.MEDIA_DIR || 'media'),mimeTypes:['image/jpeg','image/png','image/webp']
    },fields:[{name:'alt',type:'text',required:true}]},
    {slug:'listings',access:{...locked,create:()=>false,delete:()=>false},
      admin:{useAsTitle:'title',defaultColumns:['title','category','location','status','featured','hiddenFromMarket'],
        description:'Feature a listing or hide it from browsing and new requests. Producers own the listing details.'},
      fields:[
        ...['title','category','location','status','descTamil','descEng','descSinhala','imageUrl'].map((name):Field=>({
          name,type:'text',admin:{readOnly:true},access:{update:()=>false}
        })),
        {name:'featured',type:'checkbox',label:'Show first in the market'},
        {name:'hiddenFromMarket',type:'checkbox',label:'Hide from public market'}
      ]},
    {slug:'messages',access:{...locked,create:()=>false},admin:{useAsTitle:'subject',defaultColumns:['subject','email','resolved','createdAt']},
      fields:[...['subject','email','message'].map((name):Field=>({name,type:'textarea',admin:{readOnly:true}})),{name:'resolved',type:'checkbox'}]}
  ],
  globals:[tamilDictionary(staff),{slug:'site',label:'Website content',access:{read:()=>true,update:staff},
    admin:{description:'Choose a language to edit copy. Blank fields use the built-in translations. Images apply to every language.'},
    fields:[{type:'tabs',tabs:[
      {label:'Home',fields:[copy('headline'),copy('intro'),image('hero'),image('seafoodPhoto'),image('producePhoto'),copy('announcement')]},
      {label:'About',fields:[copy('aboutTitle'),copy('story'),copy('mission'),image('aboutPhoto'),image('vendorPhoto')]},
      {label:'How it works',fields:[copy('stepOne'),copy('stepTwo'),copy('stepThree'),copy('translationInfo')]},
      {label:'Help',fields:[{name:'contactEmail',type:'email'},{name:'questions',type:'array',localized:true,
        fields:[{name:'question',type:'text',required:true},{name:'answer',type:'textarea',required:true}]}]}
    ]}]
  }]
})
