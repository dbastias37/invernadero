import {programa,lectura,etapas,hhmm,pad,duracion} from './programas.js'
import {consumo} from './motor.js'

export function crearLumina({ctx,texto,caja,boton,refrescar}){
 let indice=0
 const oscuro='#132e2b',claro='#eaf0e4',tinta='#15443d',menta='#c9f49f'
 return function dibujar(e){
  const equipos=Object.entries(ctx.datos.fotones?.lamparas||{}).filter(([,l])=>l.equipo==='panel')
  caja(0,0,1260,750,claro)
  caja(0,0,1260,115,oscuro)
  texto('Lúmina',45,55,46,menta,'bold serif')
  texto('Programador de cultivo',292,56,26,'white')
  if(!equipos.length){
   texto('Sin paneles adaptativos',60,242,42,tinta,'bold serif')
   texto('Encarga el LED de nivel 3 en Tienda → Iluminación.',60,322,27)
   texto('Una vez instalado aparecerá aquí, junto a sus cultivos.',60,370,27)
   return
  }
  indice%=equipos.length
  const [id,l]=equipos[indice],q=programa(l,e.vivero.plantas),info=lectura(q,ctx.clock.hour)
  const cambiar=i=>()=>{indice=(indice+i+equipos.length)%equipos.length;refrescar()}
  boton('anteriorLuz','‹',826,25,65,65,cambiar(-1))
  texto('Panel '+id,1024,58,26,'white','bold',235,'center')
  boton('siguienteLuz','›',1150,25,65,65,cambiar(1))
  texto('Etapa',60,164,22,tinta,'bold')
  texto('Inicio',408,164,22,tinta,'bold')
  texto('Luz diaria',670,164,22,tinta,'bold')
  etapas.forEach((nombre,i)=>{
   const y=201+i*79
   const {inicio,horas}=l.plan?.[i]||{inicio:l.inicio,horas:duracion(l)}
   function aplicar(di,dh){
    return ()=>{
     l.plan??={}
     l.plan[i]={inicio:(inicio+di+24)%24,horas:Math.max(1,Math.min(24,horas+dh))}
     ctx.guardar();ctx.sonido('elegir');refrescar()
    }
   }
   caja(39,y,798,70,q.etapa===i?menta:'#ffffff',9)
   texto(nombre,60,y+36,27,tinta,'bold',253)
   for(const [n,x,v] of [[0,321,pad(inicio)+':00'],[1,579,horas+' h']]){
    texto(v,x+122,y+35,26,tinta,'bold',103,'center')
    for(const a of [-1,1])boton('programa'+i+n+a,a<0?'−':'+',x+(a>0?188:0),y+8,56,54,aplicar(n?0:a,n?a:0))
   }
  })
  caja(865,137,350,530,oscuro,15)
  texto(info.estado,895,187,30,menta,'bold')
  texto(l.nivel==='apagada'?'OFF':hhmm(info.restante),895,255,56,'white','bold')
  texto('Tiempo restante',895,312,22,'#acd2c9')
  q.cultivos.forEach((p,i)=>{
   texto(p?.nombre||'Sin cultivo',895,377+i*77,24,'white','bold',287)
   if(p)texto(etapas[p.fase]+' · '+p.ideal+' h',895,407+i*77,21,menta)
  })
  texto(q.mezcla?'Ciclos incompatibles':consumo(q).toFixed(2)+' kWh / día',895,548,23,q.mezcla?'#ffbc83':menta,'bold',285)
  boton('activoLuz',l.nivel==='apagada'?'Activar':'Apagar',895,584,289,57,()=>{
   if(l.nivel==='apagada')l.nivel=l.ultimoNivel||'normal'
   else{l.ultimoNivel=l.nivel;l.nivel='apagada'}
   ctx.guardar();refrescar()
  },menta,oscuro)
  texto('Guardado automático   ·   La primera planta determina la etapa y el color del panel.',43,708,23,tinta)
 }
}
