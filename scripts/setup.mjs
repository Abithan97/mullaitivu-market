import {existsSync,writeFileSync,readFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
if(!existsSync('server/.env')){
  writeFileSync('server/.env',readFileSync('server/.env.example','utf8')+'\nJWT_SECRET='+randomBytes(48).toString('hex')+'\n',{flag:'wx',mode:0o600})
}
if(!existsSync('cms/.env')){
  process.chdir('cms')
  await import('../cms/setup.mjs')
}
console.log('Environment files ready. Start MongoDB, then npm run dev.')
