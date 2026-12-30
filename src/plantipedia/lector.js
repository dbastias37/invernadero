import {malezas} from '../cuidados/malezas.js'
import {incluyeEspecie} from '../demo/catalogo.js'
import {rasgos} from '../barrio/catalogo.js'
import {colgantes} from '../aereas/catalogo.js'
import {parientes} from './indice.js'
import {creditos} from './laminas.js'
import {tinta,papel,musgo,hoja,borde,teja,suave} from './dibujo.js'

export const apartados=['Ficha','Cuidados','Cultivo','Familia','Fuentes','Malezas']
const abrir=url=>{if(/^https?:\/\//i.test(url))window.open(url,'_blank','noopener,noreferrer')}
const origen=url=>new URL(url).hostname.replace(/^www\./,'')
export function lector(panel,p,estado,acciones){
 const {b,caja,zona,sobre}=panel,{texto,accion,foto,parrafo,simbolo}=p
 const {ir,tab,filtrarTaxon,ampliar,mover}=acciones
 const x=383,w=817,inicio=278,fin=689
 const trazo=y=>caja(x,y,w,1,borde)
 function ciclo(c,y,ancho){
  const dia=c.luz/24*ancho
  simbolo('sol',x+14,y+12,27,'#ae5a14')
  texto(c.luz+' h de luz',x+36,y+13,22,tinta,560)
  simbolo('luna',x+ancho-196,y+12,25,'#455979')
  texto(c.oscuridad+' h de oscuridad',x+ancho,y+13,22,tinta,560,174,'right')
  caja(x,y+37,ancho,13,'#455979',2)
  caja(x,y+37,dia,13,'#edb04f',2)
  for(let i=1;i<24;i++)caja(x+i*ancho/24-1,y+37,2,13,papel)
 }
 function articulo(indice,r){
  const {f,venta,taxon:t,ciclo:c,guia:g}=r,k=f.clave
  const tam=estado.grande?26:20
  function elemento(id,arriba,alto,dibujar){
   if(arriba+alto<inicio||arriba>fin)return
   dibujar()
  }
  function enlace(id,etiqueta,y,fn){
   elemento(id,y,52,()=>{
    const activo=sobre()===id
    if(y+12<inicio||y+40>fin)return
    if(activo)caja(x,y,w,51,suave,4)
    texto(etiqueta,x+10,y+26,22,hoja,560,w-64)
    simbolo('enlace',x+w-21,y+25,22,hoja)
    zona(id,x,Math.max(y,inicio),w,Math.min(y+52,fin)-Math.max(y,inicio),fn)
   })
   trazo(y+51)
   return y+52
  }
  function bloque(titulo,s,y,left=x,ancho=w){
   texto(titulo,left,y+15,tam+3,tinta,630,ancho)
   return parrafo(s,left,y+37,ancho,tam)+19
  }
  const seccion=estado.tab
  let y=inicio+17-estado.scroll
  if(seccion===5){
   y=bloque('Malezas del invernadero','Una maleza compite con el cultivo y frena su crecimiento. Con la mano libre, apunta a la planta y arrastra hacia arriba. La horquilla también airea la tierra. Si hay cuarentena, completa el tratamiento primero.',y)
   for(const {nombre,latin,senas} of malezas){
    trazo(y)
    y=bloque(nombre+' · '+latin,senas,y+14)
   }
   y=enlace('guiaMalezas','Guía de identificación · Universidad de California',y,()=>abrir('https://ipm.ucanr.edu/weeds-identification-gallery/'))
  }else if(seccion===0){
   const alto=267,ancho=369
   elemento('foto',y,alto,()=>{
    foto(k,x,y,ancho,alto,4)
    caja(x+ancho-52,y+alto-58,40,46,sobre()==='foto'?hoja:'#112d25dd',4)
    simbolo('mas',x+ancho-32,y+alto-35,24,papel)
    zona('foto',x,Math.max(y,inicio),ancho,Math.min(y+alto,fin)-Math.max(y,inicio),ampliar)
   })
   const der=x+ancho+26
   let h=bloque('Cómo reconocerla',g.propiedades,y,der,w-ancho-26)
   h=bloque('Usos',g.uso,h,der,w-ancho-26)
   texto('Fotografía de referencia',x,y+alto+22,17,musgo,400,245)
   texto('Ampliar',x+ancho,y+alto+22,17,hoja,550,110,'right')
   if(y+alto+36<=fin&&y+alto+8>=inicio)zona('pieFoto',x,Math.max(inicio,y+alto),ancho,Math.min(fin,y+alto+43)-Math.max(inicio,y+alto),ampliar)
   y=Math.max(y+alto+49,h-6)
   trazo(y)
   const datos=[['sol',c.exposicion],['luna',c.luz+' h luz  /  '+c.oscuridad+' h noche'],['gota',rasgos[venta.riego].nombre]]
   for(const [i,[icono,valor]] of datos.entries()){
    const l=x+[0,246,559][i]
    simbolo(icono,l+18,y+32,26,[teja,'#445b7b','#256581'][i])
    texto(valor,l+45,y+33,20,tinta,540,i===1?253:199)
   }
   y+=65
   trazo(y)
   y=bloque('Para recomendar en el mesón',g.etiquetas.join('  ·  ')+'. '+venta.consejo,y+17)
   if(colgantes.includes(k))y=parrafo('Puedes instalarla en una maceta colgante del juego.',x,y,w,tam)+15
   if(f.flor)y=bloque('Floración',f.flor,y)
   y=bloque('Variedades del vivero',f.formas.join('  ·  '),y)
  }else if(seccion===1){
   texto('Ciclo de la planta adulta en el juego',x,y+16,25,tinta,630,w)
   ciclo(c,y+51,w)
   y=parrafo(c.explicacion,x,y+120,w,tam)+19
   y=bloque('Ubicación y temperatura',c.ambiente,y)
   y=bloque('Riego y humedad',c.riego,y)
   y=bloque('Sustrato',c.suelo,y)
   y=bloque('Nutrición',c.nutricion,y)
   y=bloque('Qué observar',c.riesgo,y)
   y=parrafo('Los riesgos botánicos son orientativos. Confirma los problemas activos de tu planta con la sonda del juego.',x,y,w,tam,musgo)
  }else if(seccion===2){
   y=bloque('En la partida · '+f.inicio,g.plantar,y)
   y=bloque('Primeros signos',f.semilla,y)
   trazo(y)
   texto('REFERENCIA BOTÁNICA',x,y+36,18,teja,560)
   y=bloque('Multiplicación · '+g.metodo,g.multiplicar,y+60)
   if(f.ciclo)y=bloque('Etapas',f.ciclo,y)
  }else if(seccion===3){
   y=parrafo('Elige un grupo para ver sus plantas en el índice. De arriba abajo, cada grupo reúne parientes más cercanos.',x,y,w,tam)+13
   for(const [campo,nombre] of [['orden','Orden'],['familia','Familia'],['genero','Género'],['especie','Especie']]){
    const valor=t[campo],n=indice.filter(a=>a.taxon[campo]===valor).length
    const id='taxon-'+campo
    elemento(id,y,55,()=>{
     if(y+9<inicio||y+45>fin)return
     if(sobre()===id)caja(x,y,w,54,suave,4)
     texto(nombre,x+8,y+27,22,musgo)
     texto(valor,x+161,y+27,22,hoja,540,463)
     texto(n+(n===1?' ficha':' fichas')+'   →',x+w-9,y+27,21,hoja,560,154,'right')
     zona(id,x,Math.max(inicio,y),w,Math.min(y+55,fin)-Math.max(inicio,y),()=>filtrarTaxon({campo,valor}))
    })
    y+=55;trazo(y)
   }
   const otras=parientes(indice,r).slice(0,6)
   if(!otras.length)return parrafo('Es la única ficha de este orden en el vivero.',x,y+22,w,tam)
   texto('También en '+t.orden,x,y+38,25,tinta,630,w)
   y+=63
   for(const a of otras){
    const relacion=['especie','genero','familia','orden'].find(key=>a.taxon[key]===t[key])
    const cercania={especie:'Misma especie',genero:'Mismo género',familia:'Misma familia',orden:'Mismo orden'}[relacion]
    y=enlace('pariente'+a.f.clave,a.f.nombre+'    ·    '+cercania,y,()=>ir(a))
   }
  }else{
   const foto=creditos[k]
   y=bloque('Fotografía',foto.titulo+' · '+foto.autor+'. Foto de referencia de la especie. La variedad puede cambiar. Copia redimensionada con recorte en la vista previa.',y)
   y=enlace('fuenteFoto',foto.sitio+'   ·   Original',y,()=>abrir(foto.url))
   if(foto.licenciaUrl)y=enlace('licencia',foto.licencia,y,()=>abrir(foto.licenciaUrl))
   else y=parrafo(foto.licencia,x,y+10,w,tam)+4
   y=bloque('Lecturas de botánica','Los enlaces abren la fuente en otra pestaña y requieren conexión. Los rangos de la sonda y del fotómetro corresponden al simulador.',y+20)
   for(const [i,url] of [...new Set([...(f.fuentes||[]),f.fuente,f.referencia].filter(Boolean))].entries()){
    y=enlace('fuente'+i,(i+1)+'   '+origen(url)+'   ·   '+f.nombre,y,()=>abrir(url))
   }
   y=enlace('kew','Kew   ·   Plants of the World Online',y,()=>abrir('https://powo.science.kew.org/results?q='+encodeURIComponent(t.especie)))
   y=enlace('apg',t.orden==='Polypodiales'?'PPG I   ·   Clasificación de helechos':'APG IV   ·   Clasificación de angiospermas',y,()=>abrir('https://doi.org/'+(t.orden==='Polypodiales'?'10.1111/jse.12229':'10.1111/boj.12385')))
  }
  return y
 }
 function dibujar(indice,r){
  const {f,taxon,venta}=r
  texto(f.nombre,x,141,40,tinta,660,650)
  texto(f.latin,x,189,22,musgo,420,493,'left',true)
  const familia='Familia  ·  '+taxon.familia+'  →'
  if(!estado.pedido)accion('familia',familia,891,166,334,45,()=>filtrarTaxon({campo:'familia',valor:taxon.familia}),{color:hoja,t:19,peso:500})
  texto(f.clave+'   /   '+(incluyeEspecie(f.clave)?'Álbum · '+r.nivel:'Juego completo'),1202,141,18,musgo,500,230,'right')
  const largos=[88,138,114,122,118,128]
  let l=x
  for(const [i,n] of apartados.entries()){
   const w=largos[i],elegida=i===estado.tab
   accion('tab'+i,n,l,217,w,55,()=>tab(i),{t:21,peso:elegida?650:500,color:elegida?hoja:musgo})
   if(elegida)caja(l,271,w,5,hoja)
   l+=w+4
  }
  accion('tamano',estado.grande?'A−':'A+',1145,222,75,44,()=>{estado.grande=!estado.grande;tab(estado.tab)},{fondo:suave,t:20})
  caja(351,276,909,2,borde)
  b.save();b.beginPath();b.rect(351,inicio,909,fin-inicio);b.clip()
  const altura=p.lectura(inicio,fin,()=>articulo(indice,r))+estado.scroll+14-inicio
  b.restore()
  const alto=fin-inicio
  estado.max=Math.max(0,altura-alto)
  if(estado.max){
   caja(1233,inicio+12,7,alto-24,'#e4eae1',5)
   const thumb=Math.max(35,(alto-24)*alto/altura)
   caja(1233,inicio+12+(alto-24-thumb)*estado.scroll/estado.max,7,thumb,'#799784',5)
   zona('barra-arriba',1210,inicio,50,alto/2,()=>mover(-1))
   zona('barra-abajo',1210,inicio+alto/2,50,alto/2,()=>mover(1))
  }
  caja(351,fin,909,61,'#f5f8f7');caja(351,fin,909,1,borde)
  const siguiente=estado.tab+1
  if(siguiente<apartados.length)accion('siguienteTema',apartados[siguiente]+'   →',x-8,fin+6,180,49,()=>tab(siguiente),{color:hoja})
  else accion('primera','←   Ficha',x-8,fin+6,145,49,()=>tab(0),{color:hoja})
  if(estado.max){
   texto(estado.scroll<estado.max?'Rueda o flechas para leer más':'Fin de la sección',1090,720,17,musgo,'',410,'right')
   for(const [i,dir] of [-1,1].entries()){
    const activo=dir<0?estado.scroll>0:estado.scroll<estado.max
    accion('leer'+dir,'',1109+i*62,697,54,45,activo?()=>mover(dir):null,{icono:i?'bajar':'subir',color:activo?tinta:'#97a99d',fondo:activo?'#e0ede7':null})
   }
  }else texto(venta.grupo,1214,720,21,musgo,'',450,'right')
 }
 return dibujar
}
