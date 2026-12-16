import {randomBytes} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {parse} from 'dotenv'
const {MONGO_URI,CLIENT_URL}=parse(readFileSync('../server/.env'))
if(!MONGO_URI) throw new Error('Set MONGO_URI in server/.env first')
writeFileSync('.env','MONGO_URI="'+MONGO_URI+'"\nCLIENT_URL='+(CLIENT_URL||'http://localhost:5173').split(',')[0]+'\nPAYLOAD_SECRET='+randomBytes(48).toString('hex')+'\n',{flag:'wx',mode:0o600})
