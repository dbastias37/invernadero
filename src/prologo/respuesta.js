import {verde,gris,tinta,papel,suave,borde} from './ventana.js'

// Es el mismo borrador en la primera mañana y en la pestaña del correo.
export function respuestaAutomatica({ui,caja,ctx},cierre,variar,guardar,volver){
 const {txt,icono,boton,tarjeta}=ui
 ui.pintar(()=>{
  ui.cabecera('correo','Correo','Respuesta automática')
  if(volver)boton('bandeja','Volver a la bandeja',960,17,265,48,volver,{icono:'atras',fondo:suave,letra:verde})
  else txt('Lunes   ·   08:00',1218,42,21,gris,700,320,'right')
  tarjeta(47,109,1166,412,15)
  txt('Fuera de oficina',89,171,47,verde,700,798,'left',true)
  caja(987,148,181,44,suave,22)
  icono('listo',1019,170,22,verde,2.4)
  txt('Activada',1044,171,20,verde,700)
  caja(89,222,1077,1,borde)
  txt('Estaré fuera de la oficina a partir del lunes.',90,274,27,tinta)
  txt('Para temas urgentes, por favor contactar a la persona',90,326,27,tinta)
  txt('que contratemos para reemplazarme.',90,366,27,tinta)
  caja(89,416,1077,72,'#f3f7f1',9)
  caja(89,416,4,72,'#72a483',2)
  txt(cierre,112,452,25,verde,700,725)
  boton('editar',(ctx.tactil?'':'R   ')+'Cambiar cierre',859,427,290,50,variar,{fondo:papel,letra:verde,icono:'editar'})
  icono('planta',65,595,32,verde)
  txt('El invernadero es tu nueva oficina.',96,596,23,gris,400,640)
  boton('cerrar',(ctx.tactil?'':'Enter    ')+'Guardar y cerrar',821,560,391,70,guardar,{icono:'listo',n:22})
 })
}
