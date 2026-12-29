// Banco de muestras sintéticas mono. Se comparte una muestra entre notas cercanas.
// El navegador sólo mezcla las voces activas y no calcula parciales por fotograma.
const fs=24000, tau=2*Math.PI
// Ataque, caída, cola tras soltar la tecla, amplitud y parciales [frecuencia, peso, caída relativa].
const perfiles={
 luz:[.052,2.7,.096,.116,[[1,.83],[1.0019,.17],[2.003,.26,2.3],[3.004,.095,3],[4.014,.035,4]]],
 aire:[.075,4.8,.096,.106,[[1,.92],[.998,.12],[2,.21,1.8],[3,.07],[4,.032,2]]],
 seda:[.058,3.15,.096,.112,[[1,.6],[.997,.32],[1.004,.2],[2,.28],[3,.19,1.8],[4,.08,3.5],[5,.035,4]]],
 nube:[.084,4.1,.096,.12,[[1,.71],[.998,.27],[2.001,.14],[3,.15,1.4],[4,.044,2]]],
 cuerdas:[.26,7,.52,.107,[[1,.49],[1.005,.27],[.996,.27],[2.002,.24],[1.994,.18],[3.009,.13],[2.986,.12],[4.011,.09],[5,.052],[5.98,.04]]],
 redondo:[.13,4.6,.24,.116,[[1,1],[2,.34,1.45],[3.004,.13,2],[4,.06,2.6]]]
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
// El compás más largo dura 4,62 s. La muestra incluye la cola aun
// al transponer dos semitonos hacia arriba para reutilizar el búfer.
function fabricar(ctx,voz,base){
 const [ataque,caida,,,parciales]=perfiles[voz]
 const audio=ctx.createBuffer(1,fs*6,fs),d=audio.getChannelData(0)
 const f=440*2**((base-69)/12)
 for(const [r,v,k=1] of parciales)parcial(d,f*r,v,caida/k,r*.39)
 // Entrada redondeada. El movimiento se produce por la separación de
 // los parciales, sin ruidos de ataque ni modulación a tempo.
 for(let i=0;i<ataque*fs;i++){
  const x=i/(ataque*fs)
  d[i]*=x*x*(3-2*x)
 }
 return audio
}

export function crearBanco(ctx){
 const cache=new Map()
 return (destino,p,t,nota,largo,fuerza)=>{
  const voz=p.voz,base=4*Math.round(nota/4),id=voz+base
  if(!cache.has(id))cache.set(id,fabricar(ctx,voz,base))
  const s=ctx.createBufferSource(),g=ctx.createGain()
  s.buffer=cache.get(id)
  const desv=(fuerza%7-3)*.64
  s.playbackRate.value=2**((nota-base+desv/100)/12)
  const [,,cola,vol]=perfiles[voz]
  const nivel=vol*p.vol/96*(fuerza/80)**1.38
  const corte=t+largo,fin=corte+cola
  g.gain.setValueAtTime(nivel,t)
  g.gain.setValueAtTime(nivel,corte)
  g.gain.linearRampToValueAtTime(nivel*.22,corte+cola*.56)
  g.gain.exponentialRampToValueAtTime(.00001,fin)
  s.connect(g).connect(destino)
  s.start(t);s.stop(fin+.001)
 }
}
