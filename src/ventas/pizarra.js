import {rotular} from '../idioma/impresion.js'
import {rotuloFecha} from '../agenda/fechas.js'
import {lienzoImpreso,texturaImpresa} from '../impresion.js'
import {fuenteRotulo} from '../rotulos.js'
import {T,group,box,green,ivory} from '../art.js'
import {balance,clp,requisitos} from '../barrio/jornada.js'
import {vecino} from '../barrio/retratos.js'
import {fichaMercado,tendencias} from './fichas.js'

// Una libreta abierta al lado del rollo de boletas. Mantiene la escala
// del mostrador y viaja con él al moverlo.
export function pizarra(ctx){
 const padre=ctx.objects.get('mostrador')
 const raiz=group(padre.node,.035,padre.h+.002,1.004)
 raiz.rotation.y=Math.PI/2
 raiz.name='Precios y encargos del barrio'
 box(raiz,green,0,0,0,.561,.004,.43,.002)
 box(raiz,ivory,0,.004,0,.544,.006,.418,.002)
 const folio=lienzoImpreso(1024,768,2048)
 const c=folio.getContext('2d'),map=texturaImpresa(folio)
 const papel=new T.Mesh(new T.PlaneGeometry(.54,.405),new T.MeshBasicMaterial({map}))
 papel.position.y=.0075
 papel.rotation.x=-Math.PI/2
 raiz.add(papel)
 for(let i=0;i<8;i++)box(raiz,0xbd854e,-.266,.008,-.176+i*.05,.04,.008,.005)
 let pagina=0,anterior='',progreso=0,lista=[],hecho=false,ultima=null,hoja=-1
 const fondos=['#225448','#9b553c','#526139']
 const cabeceras=['Lo que buscan hoy','Retiros pendientes','Más vendidas']
 function tinta(texto,x,y,tam,ancho,color='#214739',derecha=false){
  c.fillStyle=color;c.textAlign=derecha?'right':'left'
  c.font=fuenteRotulo(tam)
  c.fillText(rotular(texto),x,y,ancho)
 }
 function pintar(e){
  if(ultima===e&&hoja===pagina)return
  ultima=e;hoja=pagina
  const s=e.mercado
  const firma=[pagina,e.dia,s.dia,s.numero,s.xp,s.encargos.length,s.foco.join(),s.fin?.tipo,pagina===1?s.encargos.map(q=>q.npc+'-'+q.diaCita).join():''].join('/')
  if(firma===anterior)return
  anterior=firma
  const retiros=[...((s.actual?.retiro||s.actual?.tipoCita)&&!s.fin?[s.actual]:[]),...s.retiros,...s.encargos]
  const semana=balance(s)
  lista=[
   tendencias(e).map(f=>[f.nombre,clp(f.precio)]),
   retiros.slice(0,5).map(q=>[(q.diaCita?rotuloFecha(Math.max(e.dia,q.diaCita),true)+' · ':'')+vecino(q.npc).nombre+' · '+requisitos(q)+(q.anticipo?' · Abono '+clp(q.anticipo):''),'× '+q.n]),
   semana.ventas.slice(0,5).map(([id,n])=>[fichaMercado(id).nombre,'× '+n])
  ][pagina]
  c.fillStyle='#fff2d1';c.fillRect(0,0,1024,768)
  c.fillStyle=fondos[pagina];c.fillRect(0,0,1024,149)
  tinta(cabeceras[pagina],53,99,75,736,'#fff7df')
  tinta('Día '+e.dia,975,96,42,170,'#ffd590',true)
  if(!lista.length)tinta(pagina===1?'Sin encargos por ahora.':'Todavía no hay ventas.',56,275,52,913)
  for(let i=0;i<lista.length;i++){
   const y=237+98*i
   tinta(lista[i][0],57,y,56,pagina===1?804:678)
   tinta(lista[i][1],975,y,55,217,'#96492f',true)
   c.fillStyle='#ceb997';c.fillRect(53,y+17,925,2)
  }
  tinta(['Referencia por maceta',retiros.length>5?'Ver las '+retiros.length+' citas en la agenda':'Por orden de retiro','Últimos siete días de atención'][pagina],55,730,40,759,'#776446')
  tinta((pagina+1)+' / 3',974,730,40,162,'#776446',true)
  map.needsUpdate=true
 }
 raiz.visible=false
 function foco(){
  if(!raiz.visible||ctx.util||ctx.ctrl.moving||ctx.hit()?.hit?.object!==papel)return null
  return {id:'libreta-mercado',prioridad:65,fijar:true,movimiento:'lateral',progreso,
   texto:cabeceras[pagina]+' · Clic y arrastre lateral para pasar la hoja',
   gesto:g=>{
    if(hecho)return
    progreso=Math.min(1,progreso+Math.abs(g.dx)/74)
    papel.position.x=progreso*.07
    papel.position.y=.0075+progreso*.05
    papel.rotation.y=progreso*.16
    if(progreso>=1){
     hecho=true;pagina=(pagina+1)%3;ctx.sonido('hoja')
     pintar(ctx.juego.leer())
    }
   },
   soltar(){progreso=0;hecho=false;papel.rotation.y=papel.position.x=0;papel.position.y=.0075}}
 }
 return {foco,paso(e){raiz.visible=true;pintar(e)},
  salir(){anterior='';ultima=null;raiz.visible=false;pagina=0}}
}
