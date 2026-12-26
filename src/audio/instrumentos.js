// Banco de muestras sintéticas mono. Se comparte una muestra entre notas cercanas.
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

// Barrido continuo de escobilla para los tres nocturnos. Se sintetiza
// aparte para dejar intactos los golpes y el piano de la primera edición.
function barrido(ctx,n){
 const b=ctx.createBuffer(1,Math.floor(.96*fs),fs),d=b.getChannelData(0)
 let bajo=0,alto=0,semilla=8293+41*n
 for(let i=0;i<d.length;i++){
  const t=i/d.length
  semilla=(Math.imul(1664525,semilla)+1013904223)>>>0
  const ruido=semilla/2147483648-1
  bajo+=.102*(ruido-bajo)
  alto+=(.48+.14*Math.sin(t*tau+n))*(ruido-alto)
  d[i]=(alto-bajo)*Math.sin(t*Math.PI)**1.4*(.195+.055*Math.cos(2*t*tau+n))
 }
 return b
}

export function crearBanco(ctx){
 const cache=new Map()
 return (destino,p,t,nota,largo,fuerza)=>{
  const voz=p.voz,perc=voz==='kit',base=perc?nota:4*Math.round(nota/4)
  const id=p.barrido?'roce'+fuerza%3:voz+base
  if(!cache.has(id))cache.set(id,p.barrido?barrido(ctx,fuerza%3):fabricar(ctx,voz,base))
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
