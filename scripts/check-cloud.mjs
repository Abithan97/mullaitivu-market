// Offline preflight for the local Atlas staging run. Never print credentials.
import {readFileSync} from 'node:fs'
import {parse} from '../server/node_modules/dotenv/lib/main.js'
function env(name){
  try{return parse(readFileSync(name+'/.env'))}
  catch{console.error('Run npm run setup first. Missing '+name+'/.env');process.exit(1)}
}
const app=env('server'),cms=env('cms')
function check(ok,message){
  if(!ok){console.error('Check '+message);process.exitCode=1}
}
for(const key of ['MONGO_URI','S3_BUCKET','S3_REGION','S3_ENDPOINT','S3_ACCESS_KEY_ID','S3_SECRET_ACCESS_KEY','CLIENT_URL']){
  check(app[key] && app[key]===cms[key],key+' in both files. Values must be present and identical.')
}
check(app.CLIENT_URL==='http://localhost:5173','CLIENT_URL for local testing.')
check(/^mongodb\+srv:\/\/[^/]+\.mongodb\.net\/mullaitivu_market(?:\?|$)/i.test(app.MONGO_URI)&&!/[<>]/.test(app.MONGO_URI),'MONGO_URI for the Atlas cluster and database name.')
check(/^https:\/\/[^/]+\.supabase\.co\/storage\/v1\/s3\/?$/i.test(app.S3_ENDPOINT),'S3_ENDPOINT from Supabase.')
check(app.S3_BUCKET==='market-media','S3_BUCKET for this guide.')
check(app.JWT_SECRET?.length>=32 && cms.PAYLOAD_SECRET?.length>=32 && app.JWT_SECRET!==cms.PAYLOAD_SECRET,'unique JWT_SECRET and PAYLOAD_SECRET.')
check(!cms.SARVAM_API_KEY && !cms.JWT_SECRET && !app.PAYLOAD_SECRET,'private variables. Keep SARVAM_API_KEY and JWT_SECRET only in server, PAYLOAD_SECRET only in cms.')
check(!app.SARVAM_API_KEY || (app.SARVAM_API_KEY.trim() && !app.SARVAM_API_KEY.startsWith('hf_') && Number.isSafeInteger(Number(app.VOICE_DAILY_LIMIT??30)) && Number(app.VOICE_DAILY_LIMIT??30)>0),'SARVAM_API_KEY and VOICE_DAILY_LIMIT, or leave SARVAM_API_KEY blank for typing only.')
if(!process.exitCode){
  console.log('Local settings match the cloud guide. Network connections and credentials still need a live test.')
  console.log(app.SARVAM_API_KEY?'Sarvam API key present.':'Typing only. No SARVAM_API_KEY.')
}
