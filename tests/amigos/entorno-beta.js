import {iniciar} from '../../servidor/index.js'
import {compartida,escritorio} from '../../servidor/base.js'
import {createHash,randomBytes} from 'node:crypto'
import {request} from 'node:http'

export async function entorno({juego,origen='https://beta.example',cierre='2040-01-01T00:00:00Z'}={}){
 const claves=Array.from({length:3},()=>randomBytes(24).toString('base64url'))
 const huellas=claves.map(k=>createHash('sha256').update(k).digest('hex')).join(',')
 const google='12345-prueba.apps.googleusercontent.com'
 const prefijo=randomBytes(8).toString('hex')
 const base=process.env.PRUEBA_PG?await compartida(process.env.PRUEBA_PG):await escritorio(':memory:')
 const verificador={
  async verifyIdToken({idToken,audience}){
   if(audience!==google)throw Error('audiencia')
   const {sub,nonce}=JSON.parse(idToken)
   return {getPayload:()=>({sub:prefijo+sub,nonce})}
  }
 }
 const s=await iniciar({puerto:0,juego,google,base,verificador,beta:{origen,huellas,cierre}})
 function enviar(ruta,datos,cookie='',origenPeticion=origen,token){
  return new Promise((resolve,reject)=>{
   const headers={Host:new URL(origen).host,cookie}
   if(token)headers.Authorization='Bearer '+token
   if(datos)Object.assign(headers,{'Content-Type':'application/json',Origin:origenPeticion})
   const req=request({host:'127.0.0.1',port:s.address().port,path:ruta,method:datos?'POST':'GET',headers},res=>{
    const partes=[]
    res.on('data',p=>partes.push(p))
    res.on('end',()=>{
     const texto=Buffer.concat(partes).toString()
     resolve({status:res.statusCode,headers:res.headers,body:res.headers['content-type'].startsWith('application/json')?JSON.parse(texto):texto})
    })
   })
   req.on('error',reject)
   req.end(datos?JSON.stringify(datos):undefined)
  })
 }
 return {origen,claves,enviar,servidor:s,cerrar:()=>new Promise(ok=>s.close(ok))}
}
