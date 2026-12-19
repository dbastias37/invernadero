import {limitar,suma} from './especies.js'
export const DIA=2880
export const hora=t=>(8+t/120)%24
export const haySol=h=>h>=6&&h<21
export function pares(ancho,alto){
  const lista=[]
  if(alto%2===0){
    for(let x=0;x<ancho;x++)for(let y=0;y<alto;y+=2)lista.push([[x,y],[x,y+1]])
  }else{
    for(let y=0;y<alto;y++)for(let x=0;x+1<ancho;x+=2)lista.push([[x,y],[x+1,y]])
    if(ancho%2)for(let y=0;y<alto;y+=2)
      lista.push(y+1<alto?[[ancho-1,y],[ancho-1,y+1]]:[[ancho-1,y]])
  }
  return lista
}
export const equipos={panel:[60,150],regleta:[72,131.2],hps:[400,376]}
export const niveles={apagada:0,baja:.35,normal:.65,alta:1}
function horario(l){
  let duracion=(l.fin-l.inicio+24)%24||24
  if(l.equipo!=='panel')duracion*=niveles[l.nivel]
  return [l.inicio,(l.inicio+duracion)%24,duracion]
}
export function corte(t,luces){
  const h=hora(t),horas=[6,21,...Object.values(luces).flatMap(l=>horario(l).slice(0,2))]
  return 120*Math.min(...horas.map(a=>{const d=(a-h+24)%24;return d<1e-8?24:d}))
}
export function iluminar(luces,h,dt){
  const porCelda={}
  let kWh=0
  for(const l of Object.values(luces)){
    const [inicio,,duracion]=horario(l)
    if(!niveles[l.nivel]||(h-inicio+24)%24>=duracion)continue
    const [w,ppf]=equipos[l.equipo], factor=l.equipo==='panel'?niveles[l.nivel]:1
    kWh+=w*factor/1000*dt/120
    // Una salida incompleta conserva apagada su otra mitad.
    const pesos=l.celdas.map((_,i)=>limitar(l.pesos?.[i]??1))
    const total=Math.max(2*Math.ceil(l.celdas.length/2),suma(pesos))
    l.celdas.forEach((id,i)=>{
      const flujo=ppf*factor*limitar(l.captacion??.64)*pesos[i]/total
      porCelda[id]=(porCelda[id]||0)+flujo/.16
    })
  }
  return {porCelda,kWh}
}
export function solarDli(m){
  const sombra=m.muestras?.length?suma(m.muestras.map(v=>limitar(v)))/m.muestras.length:1
  return m.sol*limitar(m.transmision??1)*sombra*limitar(1-(m.oclusion??0))
}
// Ventana exacta de 24 horas de cielo. Guardar intervalos contiguos de PPFD
// constante permite conservar el historial al cambiar de mesa sin guardar frames.
function agregar(p,seg,ppfd){
  if(seg<=0)return
  const ultimo=p.histLuz.at(-1)
  if(ultimo?.ppfd===ppfd)ultimo.seg+=seg
  else p.histLuz.push({seg,ppfd})
  p.dli+=seg*30*ppfd/1e6
  if(!ppfd)p.oscuridadH+=seg/120
}
export function luz(p,m,t,dt,artificial){
  const dia=solarDli(m)*1e6/54000
  if(!p.histLuz){
    p.histLuz=[];p.dli=p.oscuridadH=0
    let n=DIA
    while(n>1e-8){
      const s=Math.min(corte(t+DIA-n,{}),n)
      agregar(p,s,haySol(hora(t+DIA-n+s/2))?dia:0)
      n-=s
    }
  }
  p.ppfd=(haySol(hora(t+dt/2))?dia:0)+artificial
  agregar(p,dt,p.ppfd)
  while(dt>1e-9){
    const tramo=p.histLuz[0],s=Math.min(dt,tramo.seg)
    p.dli-=s*30*tramo.ppfd/1e6
    if(!tramo.ppfd)p.oscuridadH-=s/120
    tramo.seg-=s;dt-=s
    if(tramo.seg<1e-9)p.histLuz.shift()
  }
  p.dli=Math.max(0,p.dli)
}
