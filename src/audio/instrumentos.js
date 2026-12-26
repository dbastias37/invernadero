import {muestras} from './muestras.js'
// Respaldo para navegadores sin decodificación de Ogg Opus.
// El navegador sólo mezcla las voces activas y no calcula parciales por fotograma.
const fs=24000, tau=2*Math.PI
// Ataque, caída, cola tras soltar la tecla, amplitud y parciales [frecuencia, peso, caída relativa].
const perfiles={
 tine:[.013,1.25,.46,.142,[[1,.81],[1.0019,.21],[2.003,.26,1.9],[3.004,.12,3.5],[4.014,.055,4],[7.011,.084,8],[10.2,.024,17]]],
 vibra:[.006,1.42,.48,.125,[[1,.89],[.998,.14],[4.012,.135,2.8],[10.03,.06,6],[13.43,.018,18]]],
 piano:[.008,1.04,.39,.144,[[1,.67],[1.0027,.24],[2.0008,.43,1.42],[1.999,.13,1.89],[3.003,.23,1.84],[4.008,.13,2.23],[5.014,.06,3.35],[6.031,.053,3],[7.042,.04,5],[9.076,.02,6.3]]],
 nylon:[.006,.67,.22,.163,[[1,.81],[.998,.16],[2.001,.51,1.55],[3.003,.26,2],[4.01,.068,2.7],[5.008,.12,4],[6.017,.071,4],[8.08,.024,7]]],
 limpia:[.012,1.06,.31,.146,[[1,.68],[1.003,.33],[1.998,.32,1.17],[3,.26,1.81],[4.001,.13,2.07],[5,.04,2],[7.008,.07,4],[9.002,.025,4.1]]],
 mute:[.002,.105,.064,.17,[[1,.8],[2,.69,1.15],[3,.54,1.47],[5,.24,1.29],[7,.18,1.45],[9,.15,1.58],[11,.08,2.2]]],
 redondo:[.008,.95,.116,.163,[[1,1],[2,.42,1.53],[3.004,.25,2.5],[4,.114,3.2],[5.012,.13,4.3],[7,.074,7],[8.025,.045,7.1]]],
 madera:[.011,.68,.15,.177,[[1,.95],[2.002,.61,1.44],[2.998,.36,2.4],[4.006,.2,3],[5.018,.12,4.3],[6.016,.07,5.1],[8.069,.069,7]]],
 flauta:[.047,5.1,.152,.092,[[1,1],[2,.26,1.8],[3,.075,.96],[4,.043,1.11],[5,.026,2]]],
 seda:[.025,3.15,.32,.109,[[1,.6],[.997,.32],[1.004,.2],[2,.28],[3,.19,1.8],[4,.08,3.5],[5,.035,4]]],
 cuerdas:[.26,7,.54,.107,[[1,.49],[1.005,.27],[.996,.27],[2.002,.24],[1.994,.18],[3.009,.13],[2.986,.12],[4.011,.09],[5,.052],[5.98,.04]]]
}
function parcial(datos,hz,vol,tiempo,fase=0){
 if(hz>fs*.445)return
 const w=tau*hz/fs,r=Math.exp(-1/(fs*tiempo))
 const a=2*r*Math.cos(w),b=r*r
 let x=vol*Math.sin(fase),y=vol*Math.sin(fase-w)/r
 const fin=Math.min(datos.length,Math.ceil(tiempo*6.5*fs))
 for(let i=0;i<fin;i++){
  datos[i]+=x
  const z=a*x-b*y
  y=x;x=z
 }
}
function soplo(datos,vol,caida,color,semilla,ataque=.003){
 let previa=0,filtrado=0,env=vol
 const delta=Math.exp(-1/(fs*caida))
 for(let i=0;i<Math.min(datos.length,caida*fs*7);i++){
  semilla=Math.imul(semilla,1664525)+1013904223>>>0
  const ruido=semilla/2147483648-1
  filtrado+=color*(ruido-previa-filtrado)
  datos[i]+=filtrado*env*Math.min(1,i/(ataque*fs))
  previa+=(ruido-previa)*color*.52
  env*=delta
 }
}
function parche(d,n){
 switch(n){
  case 36:{
   let fase=0,env=1,bajada=1
   for(let i=0;i<d.length;i++){
    fase+=tau/fs*(55+115*bajada)
    d[i]=env*(Math.sin(fase)+.2*Math.sin(fase*2))
    bajada*=.9965;env*=.99954
   }
   soplo(d,.31,.008,.55,n)
   break
  }
  case 37:
   parcial(d,487,.57,.028);parcial(d,1722,.34,.018);parcial(d,831,.33,.012)
   soplo(d,.74,.028,.77,n,.0006);break
  case 38: case 40:
   parcial(d,187,n===38?.45:.17,.069);parcial(d,311,.14,.05)
   soplo(d,.94,n===38?.076:.116,n===38?.78:.52,n,n===38?.002:.021);break
  case 63: case 64:
   parcial(d,n===63?244:185,.84,.094);parcial(d,n===63?364:303,.35,.047)
   soplo(d,.43,.012,.5,n);break
  default:{
   const cola=n===51?.27:n===46?.146:n===70?.059:.049
   soplo(d,.94,cola,.98,n,n===70?.024:.002)
   if(n!==70)for(const f of [3547,5342,6695,7864,8311,10177])parcial(d,f,.038,cola*1.21)
  }
 }
}
const golpes={36:.181,37:.068,38:.104,40:.101,42:.063,46:.059,51:.053,63:.08,64:.08,70:.071}
function fabricar(ctx,voz,base){
 const perc=voz==='kit',perfil=perfiles[voz]
 const [a,dec]=perfil||[.001,0]
 const dur=perc?(base===51?1.6:.85):Math.min(4.6,dec*6.4)
 const audio=ctx.createBuffer(1,Math.ceil(fs*dur),fs),d=audio.getChannelData(0)
 if(perc)parche(d,base)
 else{
  const f=440*2**((base-69)/12)
  for(const [r,v,k=1] of perfil[4])parcial(d,f*r,v,dec/k,r*.39)
  if(voz==='flauta')soplo(d,.12,1.7,.49,base,.043)
  else if(voz!=='cuerdas'&&voz!=='seda')soplo(d,voz==='mute'?.54:.21,.022,.32,base)
  if(voz==='vibra'||voz==='tine'||voz==='seda'||voz==='flauta'){
   const vibrato=voz==='seda'||voz==='flauta'
   const vel=tau*(vibrato?5.05:voz==='tine'?2.9:4.25)/fs
   for(let i=d.length-1;i>0;i--){
    const seno=Math.sin(i*vel),entrada=Math.min(1,i/(fs*.36))
    if(vibrato){
     const pos=i-(1+seno)*entrada*(voz==='seda'?2.4:3.45),j=Math.floor(pos)
     d[i]=(d[j]+(d[Math.min(j+1,d.length-1)]-d[j])*(pos-j))*(1+.04*entrada*seno)
    }else d[i]*=1+.092*seno
   }
  }
 }
 for(let i=0;i<d.length;i++)d[i]*=Math.min(1,i/(a*fs),(d.length-i)/(.056*fs))
 return audio
}

function respaldo(ctx){
 const cache=new Map()
 return (destino,p,t,nota,largo,fuerza)=>{
  const voz=({acero:'nylon',clarinete:'flauta'})[p.voz]||p.voz,perc=voz==='kit',base=perc?nota:4*Math.round(nota/4)
  const id=voz+base
  if(!cache.has(id))cache.set(id,fabricar(ctx,voz,base))
  const s=ctx.createBufferSource(),g=ctx.createGain()
  s.buffer=cache.get(id)
  const desv=perc?(fuerza%9-4)*7:(fuerza%7-3)*.64
  const rate=2**((nota-base+desv/100)/12)
  s.playbackRate.value=rate
  const dur=s.buffer.duration/rate
  const nivel=(perc?golpes[nota]:perfiles[voz][3])*p.vol/96*(fuerza/80)**1.38
  const corte=perc?dur:Math.min(largo,dur)
  const fin=perc?dur:Math.min(dur,corte+perfiles[voz][2])
  g.gain.setValueAtTime(nivel,t)
  if(corte<fin){
   g.gain.setValueAtTime(nivel,t+corte)
   g.gain.exponentialRampToValueAtTime(.00001,t+fin)
  }
  s.connect(g).connect(destino)
  s.start(t);s.stop(t+fin+.001)
 }
}

// Volumen, prolongación al soltar, tiempo de extinción y corte de agudos.
// Cada capa conserva el ataque de una toma diferente.
const matiz={
 piano:[.435,.11,.53,5600],tine:[.415,.115,.51,3550],
 nylon:[.415,.049,.24,4550],acero:[.42,.034,.24,6500],
 limpia:[.41,.058,.33,3700],mute:[.34,0,.092,2400],
 madera:[.56,.033,.19,3900],redondo:[.54,.024,.16,2700],
 flauta:[.30,.015,.17,6100],seda:[.295,.014,.21,4400],
 clarinete:[.31,.023,.205,5200],cuerdas:[.245,.070,.53,3900],
 vibra:[.375,.083,.46,6400]
}
const parches={36:.415,37:.192,38:.267,40:.239,42:.124,46:.113,51:.109,63:.216,64:.205,70:.139}
const grupo=voz=>voz==='mute'?'limpia':voz
function decodificar(ctx,voz){
 const base=muestras[voz]
 const b=atob(base.sonido),bytes=new Uint8Array(b.length)
 for(let i=0;i<b.length;i++)bytes[i]=b.charCodeAt(i)
 return new Promise((ok,fallo)=>ctx.decodeAudioData(bytes.buffer,ok,fallo)).catch(()=>null)
}
function elegir(nombre,nota,fuerza,duracion,turno){
 const lista=muestras[grupo(nombre)].notas
 const capa=nombre==='flauta'?Number(duracion>.56):Number(fuerza>69)
 let mejor=Infinity,opciones=[]
 for(const fila of lista){
  if(nombre==='kit'&&fila[0]!==nota)continue
  const d=Math.abs(fila[0]-nota)+(fila[1]===capa?0:.4)
  if(d<mejor){mejor=d;opciones.length=0}
  if(d===mejor)opciones.push(fila)
 }
 return opciones[turno%opciones.length]
}
export function crearBanco(ctx){
 const sintetizar=respaldo(ctx),cache=new Map(),turnos=new Map()
 // Las muestras son mono a 24 kHz. Decodificar sólo las familias de esta
 // canción, fuera del bucle de dibujo y sin peticiones de red.
 const offline=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext
 let lector
 try{lector=offline?new offline(1,1,24000):ctx}catch{lector=ctx}
 function preparar(pistas){
  const usadas=new Set(pistas.map(p=>grupo(p.voz)))
  for(const clave of cache.keys())if(!usadas.has(clave))cache.delete(clave)
  turnos.clear()
  return Promise.all([...usadas].map(k=>{
   if(!cache.has(k)){
    const toma={buffer:null}
    toma.listo=decodificar(lector,k).then(b=>toma.buffer=b)
    cache.set(k,toma)
   }
   return cache.get(k).listo
  }))
 }
 function tocar(destino,p,t,nota,largo,fuerza){
  const voz=p.voz,perc=voz==='kit',toma=cache.get(grupo(voz))
  const turno=turnos.get(voz+nota)||0
  turnos.set(voz+nota,turno+1)
  function disparar(buffer){
   if(ctx.state==='closed')return
   const fila=elegir(voz,nota,fuerza,largo,turno)
   if(!buffer||!fila){sintetizar(destino,p,Math.max(ctx.currentTime+.003,t),nota,largo,fuerza);return}
   const [base,,afina,inicio,duracion,escala]=fila
   const fuente=ctx.createBufferSource(),ganancia=ctx.createGain()
   fuente.buffer=buffer
   const acento=Math.sin(nota*8.17+turno*2.74+fuerza)
   const mov=perc?.19:voz==='piano'?.011:.028
   const rate=2**((nota-base-afina+mov*acento)/12)
   const [vol,sostener,cola,brillo]=perc?[parches[nota],0,.055,0]:matiz[voz]
   const entrada=Math.max(t,ctx.currentTime+.001)
   const tarde=entrada-t
   if(tarde>=largo+.12)return
   const limite=(duracion-.009)/rate
   const suelta=perc?limite:Math.min(limite,Math.max(.035,largo-tarde)+sostener)
   const fin=perc?limite:Math.min(limite,suelta+cola)
   const nivel=vol*p.vol/96*(p.canal===3?.84:1)*(fuerza/80)**1.29*escala*(1+.042*acento)
   fuente.playbackRate.value=rate
   const viento=['seda','clarinete','flauta'].includes(voz)
   if(viento||voz==='limpia'||voz==='redondo'){
    fuente.detune.setValueAtTime((viento?-10:-4)+acento*3,entrada)
    fuente.detune.linearRampToValueAtTime(0,entrada+.08)
   }
   const env=ganancia.gain
   env.setValueAtTime(.00001,entrada)
   env.linearRampToValueAtTime(nivel,entrada+(perc?.0007:.0024))
   let sostenido=nivel
   if(viento&&suelta>.21){
    sostenido=nivel*.73
    env.linearRampToValueAtTime(nivel*1.07,entrada+suelta*.36)
    env.linearRampToValueAtTime(sostenido,entrada+suelta)
   }
   if(voz==='mute'){
    sostenido=nivel*.065
    env.exponentialRampToValueAtTime(sostenido,entrada+Math.min(.145,suelta))
   }
   if(fin>suelta){
    env.setValueAtTime(sostenido,entrada+suelta)
    env.exponentialRampToValueAtTime(sostenido*.14,entrada+suelta+(fin-suelta)*.55)
    env.exponentialRampToValueAtTime(.00001,entrada+fin)
   }
   if(perc)fuente.connect(ganancia)
   else{
    const filtro=ctx.createBiquadFilter()
    filtro.type='lowpass';filtro.Q.value=-2.5
    filtro.frequency.value=brillo*(.46+.65*fuerza/90+.04*acento)
    fuente.connect(filtro).connect(ganancia)
   }
   ganancia.connect(destino)
   fuente.start(entrada,inicio)
   fuente.stop(entrada+fin)
  }
  if(toma.buffer)disparar(toma.buffer)
  else toma.listo.then(disparar)
 }
 tocar.preparar=preparar
 return tocar
}
