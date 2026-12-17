import multer from 'multer'
import {randomUUID} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {writeFile} from 'node:fs/promises'
import {S3Client,PutObjectCommand,GetObjectCommand} from '@aws-sdk/client-s3'
const dir=fileURLToPath(new URL('../../uploads/',import.meta.url))
const {S3_BUCKET,S3_REGION,S3_ENDPOINT,S3_ACCESS_KEY_ID,S3_SECRET_ACCESS_KEY}=process.env
const settings=[S3_BUCKET,S3_REGION,S3_ENDPOINT,S3_ACCESS_KEY_ID,S3_SECRET_ACCESS_KEY]
if ((settings.some(Boolean)||process.env.RENDER==='true')&&!settings.every(Boolean))throw Error('Missing S3 settings')
const s3=S3_BUCKET?new S3Client({
  region:S3_REGION,endpoint:S3_ENDPOINT,forcePathStyle:true,
  requestChecksumCalculation:'WHEN_REQUIRED',responseChecksumValidation:'WHEN_REQUIRED',
  credentials:{accessKeyId:S3_ACCESS_KEY_ID,secretAccessKey:S3_SECRET_ACCESS_KEY}
}):null
const extensions={'image/png':'.png','image/jpeg':'.jpg','image/webp':'.webp'}
export const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:5_000_000,files:4,fields:28}})
export function photoMime(file){
  const body=file.buffer
  const mime=body.subarray(0,8).toString('hex')==='89504e470d0a1a0a'?'image/png':
    body.subarray(0,3).toString('hex')==='ffd8ff'?'image/jpeg':
    body.toString('ascii',0,4)==='RIFF' && body.toString('ascii',8,12)==='WEBP'?'image/webp':null
  if(!mime || file.mimetype!==mime)throw Object.assign(new Error('Use JPEG, PNG or WebP.'),{status:400})
  return mime
}
export async function storePhoto(file){
  const mime=photoMime(file)
  const body=file.buffer
  const filename=randomUUID()+extensions[mime]
  if(s3)await s3.send(new PutObjectCommand({Bucket:S3_BUCKET,Key:'listings/'+filename,Body:body,ContentType:mime}))
  else await writeFile(dir+filename,body,{flag:'wx'})
  return '/uploads/'+filename
}
export async function getPhoto(req,res,next){
  if(!s3)return next()
  const name=req.params.name
  if(!/^[a-f0-9-]{36}\.(jpg|webp|png)$/.test(name))return res.sendStatus(404)
  try{
    const result=await s3.send(new GetObjectCommand({Bucket:S3_BUCKET,Key:'listings/'+name}))
    res.type(name.split('.').pop()).set('Cache-Control','public, max-age=3600')
    result.Body.on('error',()=>res.destroy()).pipe(res)
  }catch(e){if(e.$metadata?.httpStatusCode===404)return res.sendStatus(404);next(e)}
}
