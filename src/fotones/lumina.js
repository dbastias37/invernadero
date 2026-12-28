import {programa,lectura,etapas,hhmm,pad,duracion} from './programas.js'
import {consumo} from './motor.js'
import {tinta,verde,gris,papel,suave,borde} from '../prologo/ventana.js'

export function crearLumina({ctx,caja,ui,abrir,refrescar}){
 let indice=0
 const {txt,icono,boton,cabecera,tarjeta}=ui
 const secundario={fondo:suave,letra:verde}
 function panel(e){
  const equipos=Object.entries(ctx.datos.fotones?.lamparas||{}).filter(([,l])=>l.equipo==='panel')
  cabecera('luz','Lúmina','Programador de cultivo')
  if(!equipos.length){
   tarjeta(34,113,1192,498,15)
   caja(581,171,98,98,suave,49)
   icono('luz',630,219,58,verde,1.45)
   txt('Sin paneles adaptativos',630,314,39,tinta,700,1000,'center',true)
   txt('Encarga el LED de nivel 3 en Casa&Jardín.',630,373,24,gris,400,950,'center')
   txt('Una vez instalado aparecerá aquí, junto a sus cultivos.',630,409,24,gris,400,950,'center')
   boton('tiendaLuz','Ver iluminación',472,466,316,58,()=>abrir('Iluminación'),{icono:'sol'})
   return
  }
  indice%=equipos.length
  const [id,l]=equipos[indice],q=programa(l,e.vivero.plantas),info=lectura(q,ctx.clock.hour)
  const cambiar=i=>()=>{indice=(indice+i+equipos.length)%equipos.length;refrescar()}
  if(equipos.length>1){
   boton('anteriorLuz','',866,17,54,48,cambiar(-1),{...secundario,icono:'anterior'})
   boton('siguienteLuz','',1169,17,54,48,cambiar(1),{...secundario,icono:'siguiente'})
  }
  txt('Panel '+id,1044,42,23,verde,700,223,'center')
  tarjeta(32,104,819,488)
  txt('Etapa',58,137,20,gris,700)
  txt('Inicio',443,137,20,gris,700,165,'center')
  txt('Luz diaria',701,137,20,gris,700,165,'center')
  caja(54,166,774,1,borde)
  etapas.forEach((nombre,i)=>{
   const y=173+i*69,activa=q.etapa===i
   const {inicio,horas}=l.plan?.[i]||{inicio:l.inicio,horas:duracion(l)}
   function aplicar(di,dh){
    return ()=>{
     l.plan??={}
     l.plan[i]={inicio:(inicio+di+24)%24,horas:Math.max(1,Math.min(24,horas+dh))}
     ctx.guardar();ctx.sonido('elegir');refrescar()
    }
   }
   if(activa){
    caja(43,y,796,64,suave,9)
    caja(43,y+10,4,44,verde,2)
   }
   txt(nombre,60,y+32,23,activa?verde:tinta,activa?700:400,247)
   for(const [n,x,v] of [[0,321,pad(inicio)+':00'],[1,579,horas+' h']]){
    txt(v,x+122,y+32,23,tinta,700,111,'center')
    for(const a of [-1,1])boton('programa'+i+n+a,a<0?'−':'+',x+(a>0?188:0),y+8,56,48,
     aplicar(n?0:a,n?a:0),{fondo:papel,letra:verde,n:26})
   }
  })
  const menta='#cff3c3',oscuro='#103e32'
  caja(873,104,355,488,oscuro,14)
  icono('sol',917,147,30,menta)
  txt(info.estado,945,147,24,menta,700,250)
  txt(l.nivel==='apagada'?'OFF':hhmm(info.restante),903,209,53,papel,700)
  txt('Tiempo restante',904,256,20,'#b9ddcc')
  caja(903,286,294,1,'#497264')
  q.cultivos.forEach((p,i)=>{
   txt(p?.nombre||'Sin cultivo',904,319+i*68,21,papel,700,293)
   if(p)txt(etapas[p.fase]+' · '+p.ideal+' h',904,346+i*68,19,menta)
  })
  txt(q.mezcla?'Ciclos incompatibles':consumo(q).toFixed(2)+' kWh / día',904,469,21,q.mezcla?'#ffbc83':menta,700,293)
  boton('activoLuz',l.nivel==='apagada'?'Activar':'Apagar',903,507,295,56,()=>{
   if(l.nivel==='apagada')l.nivel=l.ultimoNivel||'normal'
   else{l.ultimoNivel=l.nivel;l.nivel='apagada'}
   ctx.guardar();refrescar()
  },{icono:'apagar',fondo:menta,letra:oscuro})
  icono('listo',50,621,22,verde)
  txt('Guardado automático   ·   La primera planta determina la etapa y el color del panel.',74,623,19,gris)
 }
 return e=>ui.pintar(()=>panel(e))
}
