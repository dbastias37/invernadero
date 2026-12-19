import {clips as anteriores,secuencia} from '../gestos.js'
export {secuencia}
import {tiempos} from './tiempos.js'
// Familias y tomas de la hoja de exposición, con duración en milisegundos.
export const clips=[]
function acto(id,nombre,familia,toma,efectos,guia,duracion){
 const pasos=tiempos[familia][toma]||[]
 const ms=duracion||pasos.at(-1)
 clips.push({...anteriores.find(c=>c.id===id),id,nombre,familia,toma,ms,pasos,efectos,guia,segundos:ms/1000,contacto:(efectos[0]?.[0]??ms)/ms})
}
acto('maceta','Maceta a dos manos',0,0,[[370,'Sujetar los costados']],'El plato queda en la mesa. Los dedos cierran antes de levantar.')
acto('borde','Tomar por el borde',0,2,[[310,'Cerrar el pulgar']],'El pulgar entra por el labio de la maceta pequeña.')
acto('plato','Levantar con el plato',0,4,[[410,'Apoyo inferior']],'La mano izquierda permite inclinar el conjunto para deslizar la derecha por debajo.',1130)
acto('aislar','Cambiar de lugar',0,0,[[370,'Levantar'],[1390,'Apoyar en destino']],'Sujetar el recipiente y desplazarlo sin girar la planta.',1770)
acto('entregar','Entregar una planta',0,1,[[370,'Afirmar'],[1260,'Presentar']],'Extender el conjunto hacia la otra persona. La presentación no genera un cobro.',1540)
acto('cargar','Sostener una caja',1,0,[[420,'Sujetar las esquinas']],'La carga queda entre las dos manos. Los pulgares descansan sobre el canto.',1100)
acto('cinta','Cortar la cinta',2,0,[[1320,'cinta']],'La izquierda estabiliza la caja. La derecha recorre la junta y deja el cortador.')
acto('caja','Abrir las solapas',2,1,[[530,'exterior_1'],[940,'exterior_2'],[1350,'interior_1'],[1720,'interior_2'],[2160,'papel']],'La cinta ya está cortada. El papel se aparta después de las cuatro solapas.',2390)
acto('alcanzar','Alcanzar el interior',2,2,[[480,'Alcanzar el sobre']],'La izquierda apoya sobre el frente y la derecha busca el contenido.')
acto('abrir','Abrir el notebook',3,0,[[760,'Foco del notebook']],'Estabilizar la base, levantar la tapa y bajar las manos al teclado.')
acto('cerrar','Cerrar el notebook',3,1,[[930,'Foco del mundo']],'La pantalla gira sobre su bisagra y frena antes de apoyarse.')
acto('pc2','Traslado con dos manos',3,2,[[190,'Tomar'],[1070,'Depositar']],'Recibir los cantos con las dos palmas.')
acto('pc1','Traslado con una mano',3,3,[[205,'Sujetar'],[1450,'Apoyar']],'La palma recoge el borde cerrado y gira el equipo hasta dejarlo vertical.')
acto('bolsas','Envases de abono',4,0,[],'Inspección de dos materiales. La bolsa flexible conserva el fuelle y el paquete rígido se pliega.',2400)
acto('hilo','Tirar del hilo',5,0,[[890,'Liberar costura']],'Una mano afirma el saco mientras la otra tira del hilo.')
acto('saco','Abrir el saco',5,1,[[870,'Desplegar la boca']],'Separar las capas, desplegar los costados y retirar los dedos.')
acto('sacar','Sacar una palada',5,2,[[830,'Cargar la pala']],'Sobrepasar el borde del saco antes de retirar la pala.')
acto('vaciar','Volcar y volver',5,4,[[405,'Vaciar la pala']],'La pala vacía regresa horizontal hacia el saco.')
acto('recoger','Recoger sustrato',6,0,[[710,'Retirar una porción']],'Entrar de punta y salir con la pala nivelada.')
acto('distribuir','Mover y dejar tierra',6,1,[[180,'Cargar'],[785,'Depositar']],'Desplazar la carga sin perderla y volcar solo al llegar al destino.')
acto('caida','Descarga parcial',6,2,[[330,'Primera porción'],[710,'Segunda porción']],'Cancela entre ambas marcas para conservar el resto sobre la pala.')
acto('alisar','Alisar en línea',7,0,[[455,'Primera pasada']],'La izquierda estabiliza el borde. La palma derecha se desliza a ras del sustrato.')
acto('arco','Alisar en arco',7,1,[[505,'Pasar por el centro']],'Seguir la curva interior con los dedos juntos.')
acto('sobre','Rasgar el sobre',8,1,[[925,'Separar la tira']],'Sujetar la esquina izquierda y tensar la costura hacia la derecha.')
acto('verter','Verter en la palma',8,2,[[790,'Recibir semillas']],'Inclinar la abertura sobre la mano ahuecada. El lote todavía no se consume.')
acto('pellizcar','Pinzar y sembrar',8,3,[[815,'Sembrar']],'La pinza se forma sobre la palma. Solo se suelta el grano al validar la celda.')
acto('tomarAgua','Levantar la regadera',9,0,[[410,'Cerrar sobre el asa']],'Trasladar el peso sin inclinar todavía la roseta.')
acto('regar','Inclinar y regar',9,1,[[410,'Abrir caudal'],[970,'Cerrar caudal']],'El agua sale desde la roseta. El caudal se detiene al recuperar la vertical.')
acto('botella','Tomar el aspersor',10,0,[[320,'Afirmar el cuello']],'El índice se prepara después del agarre.')
acto('pulverizar','Pulsar el gatillo',10,1,[[240,'Pulso de agua']],'Seguir la palanca con el índice. El resto del agarre permanece firme.')
acto('dejar','Dejar el aspersor',10,2,[[380,'Apoyar la base']],'Soltar el cuello cuando la mesa recibe el peso.')
acto('tratar','Aplicar tratamiento',10,1,[[240,'Pulso dirigido']],'Una sola pulsación sobre el follaje. No se aplican efectos sanitarios reales.')
acto('abrazar','Sostener el cepellón',11,0,[[180,'Afirmar el cepellón']],'Acompañar el pan de raíces desde los lados y por debajo.',810)
acto('enmacetar','Maceta amplia',11,0,[[180,'Sostener'],[890,'Asentar']],'Centrar y acompañar el descenso por los lados. Mantener libre el tallo.')
acto('ajuste','Maceta ajustada',11,2,[[160,'Sostener'],[910,'Asentar']],'Retirar las yemas por encima del borde y dejar entrar el cepellón.')
acto('girar','Examinar una hoja',12,0,[],'Dar vuelta al limbo y devolverlo a su sitio. La inspección es reversible.',1550)
acto('hoja','Quitar una hoja seca',12,0,[[550,'Separar hoja']],'Sostener la rama y retirar solo la hoja seleccionada.')
acto('lateral','Pinza lateral',12,1,[[600,'Separar hoja']],'La pinza se acerca por el costado sin arrastrar la rama.')
acto('tijera','Podar con tijera',13,0,[[160,'Cruce de las hojas']],'El corte sobre una ramita es una interpretación del gesto fotografiado en el aire.')
acto('palanca','Aflojar raíces',6,0,[[146,'Hacer palanca']],'La planta empieza enterrada. La mano izquierda acompaña el cepellón mientras sube la pala.',754)
clips.at(-1).pasos=[0,146,292,510,754]
acto('cosechar','Cosechar una papa',12,1,[[420,'Recoger tubérculo']],'Recoger desde abajo sin arrastrar el follaje.',1260)

// Solo para ensayo. Los recibos se conservan al repetir la misma intención.
export class Secuencia{
 constructor(clip,opId,libro=new Map()){
   this.clip=clip;this.opId=opId;this.libro=libro;this.t=0;this.indice=0;this.pendiente=null;this.fin=false;this.cancelada=false
 }
 get clave(){return this.opId+'-'+this.indice}
 get ultimo(){return this.clip.efectos[this.indice-1]?.[0]||0}
 get reposo(){
   if(!this.indice)return 0
   // Conservar la porción aceptada y apartar la planta del destino rechazado.
   if(this.indice===1)return ({enmacetar:420,ajuste:420,distribuir:420,caida:500,regar:this.clip.ms,aislar:840,entregar:840})[this.clip.id]??this.ultimo
   return this.ultimo
 }
 cancelar(){if(this.fin)return;this.cancelada=true;if(!this.pendiente)this.t=this.reposo}
 reanudar(){
   if(this.pendiente||!this.cancelada)return
   this.cancelada=false;this.rechazo=false
   if(this.clip.id==='regar'&&this.indice===1)this.t=this.ultimo
 }
 avanzar(dt,confirmar){
   if(this.pendiente||this.fin||this.cancelada)return
   const to=Math.min(this.clip.ms,this.t+Math.max(0,dt))
   for(;;){
     let e=this.clip.efectos[this.indice]
     if(!e||to<e[0]-1e-7)break
     this.t=e[0]
     const opId=this.clave
     let r
     try{r=this.libro.get(opId)??confirmar({opId,tipo:e[1],ms:e[0]})}
     catch{r={ok:false}}
     if(r?.then){
       this.pendiente=Promise.resolve(r).then(x=>this.recibir(opId,x),()=>this.recibir(opId,{ok:false}))
       return
     }
     if(!this.recibir(opId,r))return
   }
   this.t=to;this.fin=to>=this.clip.ms-1e-7
 }
 recibir(id,r){
   this.pendiente=null
   if(!r?.ok){this.rechazo=true;this.cancelar();return false}
   this.libro.set(id,r);this.indice++
   if(this.cancelada)this.t=this.reposo
   return !this.cancelada
 }
}
