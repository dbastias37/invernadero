import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {randomBytes} from 'node:crypto'
import {correo} from './correo.js'

const error=(estado,mensaje)=>Object.assign(Error(mensaje),{estado})
export async function iniciar({puerto=8787,archivo='jardineros.sqlite',juego=new URL('../dist/index.html',import.meta.url),google=''}={}){
 const {DatabaseSync}=await import('node:sqlite')
 const html=readFileSync(juego),db=new DatabaseSync(archivo),operar=correo(db)
 const cliente=google&&new (await import('google-auth-library')).OAuth2Client(google)
 const nonces=new Map()
 let ventana=0,cuenta=0
 const servidor=createServer(async(req,res)=>{
  const local='http://127.0.0.1:'+servidor.address().port
  const origen=req.headers.origin
  const json=(estado,d)=>{
   res.writeHead(estado,{'content-type':'application/json; charset=utf-8'})
   res.end(JSON.stringify(d))
  }
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Content-Type-Options','nosniff')
  try{
   // Solo bucle local. La copia descargada se identifica ante el navegador
   // con origen null. No hay cookies ni sesiones implícitas entre orígenes.
   if(req.headers.host!==new URL(local).host||origen&&origen!==local&&origen!=='null')throw error(403,'Origen no admitido.')
   if(req.method==='GET'&&req.url.split('?')[0]==='/'){
    res.writeHead(200,{'content-type':'text/html; charset=utf-8','X-Frame-Options':'DENY'})
    return res.end(html)
   }
   if(req.url!=='/correo')throw error(404,'Ruta desconocida.')
   if(origen)res.setHeader('Access-Control-Allow-Origin',origen)
   if(req.method==='OPTIONS'){
    res.writeHead(204,{'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Authorization, Content-Type'})
    return res.end()
   }
   if(req.method!=='POST'||req.headers['content-type']!=='application/json')throw error(415,'Se requiere JSON.')
   const ahora=Date.now()
   if(ahora-ventana>60000){ventana=ahora;cuenta=0}
   if(++cuenta>300)throw error(429,'Espera un minuto antes de volver a intentarlo.')
   let total=0,bytes=[]
   for await(const parte of req){
    if((total+=parte.length)>65536)throw error(413,'El envío es demasiado grande.')
    bytes.push(parte)
   }
   let d
   try{d=JSON.parse(Buffer.concat(bytes).toString())}catch{}
   if(typeof d?.accion!=='string')throw error(400,'Petición incompleta.')
   if(d.accion==='conexion')return json(200,{servicio:'invernadero.v1',google:origen===local?google:''})
   let sub
   if(d.accion==='desafio'||d.accion==='google'){
    if(!cliente||origen!==local)throw error(403,'Google no está configurado para este origen.')
    for(const [k,v] of nonces)if(v<=ahora)nonces.delete(k)
    if(d.accion==='desafio'){
     const nonce=randomBytes(24).toString('base64url')
     nonces.set(nonce,ahora+300000)
     return json(200,{nonce})
    }
    if(!nonces.delete(d.nonce))throw error(401,'El acceso caducó. Vuelve a intentarlo.')
    try{
     const ticket=await cliente.verifyIdToken({idToken:d.credencial,audience:google})
     const info=ticket.getPayload()
     if(info.nonce===d.nonce)sub=info.sub
    }catch{throw error(401,'No fue posible verificar la cuenta de Google.')}
   }
   const token=/^Bearer ([\w-]{43})$/.exec(req.headers.authorization||'')?.[1]||''
   json(200,operar(d,token,sub))
  }catch(err){
   if(err.estado)json(err.estado,{error:err.message})
   else json(500,{error:'No se pudo completar la operación. Reintenta desde Amigos.'})
  }
 })
 servidor.once('close',()=>db.close())
 await new Promise((ok,fallo)=>servidor.once('error',fallo).listen(puerto,'127.0.0.1',ok))
 return servidor
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const portatil=process.argv.includes('--abrir')
 const servidor=await iniciar({google:portatil?'':process.env.GOOGLE_CLIENT_ID})
 const url='http://127.0.0.1:'+servidor.address().port+'/#amigos'
 console.log('Invernadero · Abre '+url+' en dos perfiles del navegador. Ctrl+C para cerrar.')
 if(portatil&&process.platform==='win32'){
  const {execFile}=await import('node:child_process')
  execFile('cmd.exe',['/d','/c','start','',url],err=>{if(err)console.log('Abre el enlace en tu navegador.')})
 }
}
