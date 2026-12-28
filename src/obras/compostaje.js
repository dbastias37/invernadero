// Una base por local. El identificador original sigue siendo el modelo de madera.
export const composteras=[
 {id:'compostera',nivel:1,nombre:'Compostera de madera',precio:42990,segundos:180},
 {id:'compostera.plastico',nivel:2,nombre:'Compostera de plástico',precio:79990,segundos:90},
 {id:'compostera.electronica',nivel:3,nombre:'Compostera electrónica',precio:169990,segundos:45,automatica:true}
]
export const equipoCompost=id=>composteras.find(p=>p.id===id)
export const instalada=compras=>composteras.find(p=>compras?.[p.id])
export const tandaML=3000
export const duracion=p=>p.segundos%60?p.segundos+' s':p.segundos/60+' min'

export function equiposCompost(e){
 const actual=instalada(e.mundo?.compras)
 const viaje=e.envios?.some(q=>!q.recibido&&q.items.some(p=>equipoCompost(p.id)))
 return composteras.map(p=>{
  const razon=viaje?'Hay una compostera en camino.':actual?.nivel>p.nivel?'Ya tienes un modelo superior.':''
  const uso=p.automatica?'Ciclo automático. Más nutrientes por litro.':'Airea los restos con la manivela.'
  return {...p,categoria:'Equipos',unico:true,bloqueada:!!razon,razon,
   detalle:'Nivel '+p.nivel+' • 3 L en '+duracion(p)+' · '+uso,
   donde:actual?'Reemplaza la compostera del fondo':'Al fondo, junto al basurero'}
 })
}

// El reloj y la calidad se fijan al iniciar la tanda, aunque llegue otra máquina.
export function iniciarCiclo(c,p,ahora,practica){
 c.paso=2
 c.duracion=practica?8:p.segundos
 c.lista=ahora+c.duracion
 c.enriquecido=!!p.automatica
}
export function maduracion(c,tiempo,practica=false){
 if(c?.paso!==2)return 0
 // Las partidas anteriores sólo guardaban la hora de recogida.
 return Math.min(1,Math.max(0,1-(c.lista-tiempo)/(c.duracion||(practica?8:180))))
}
export function instalarCompostera(e,p){
 const compras=e.campana.mundo.compras,c=e.vivero.compost
 const anterior=instalada(compras)
 if(anterior)compras[anterior.id]=0
 compras[p.id]=1
 if(p.automatica&&c?.paso===1)iniciarCiclo(c,p,e.reloj.cultivoSeg,false)
}

// El saco puede ser ilimitado. Cada ml de compost aporta nutrientes una sola vez.
// La reserva enriquecida sale primero y luego la normal, incluso en vertidos parciales.
export function abonar(c,ml){
 if(!c||ml<=0)return 0
 const rico=Math.min(ml,c.ricoML||0),normal=Math.min(ml-rico,c.normalML||0)
 if(rico)c.ricoML-=rico
 if(normal)c.normalML-=normal
 return (14*rico+6*normal)/ml
}
