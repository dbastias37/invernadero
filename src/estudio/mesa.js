import {traducir} from '../idioma/texto.js'
import {tipoMuestra} from './carozo.js'
import {cargar} from './marbetes.js'
import {crearRaiz} from './herbario.js'
import {cultivos,perfil} from './cultivos.js'
import {visor as vistaBase} from './visor.js'
import {artePlano} from './papelRaiz.js'
import {PI,v} from './malla.js'
export async function iniciarHuerta(){
 const $=s=>document.getElementById(s),click=(s,fn)=>$(s).onclick=fn,text=(s,x)=>$(s).textContent=x
 const canvas=$('cultivoR'),vista=vistaBase(canvas)
 // El atlas de sombras completo se restaura al detener la reproducción.
 const luzPrincipal=vista.scene.children.find(x=>x.isDirectionalLight&&x.castShadow)
 function sombra(medida){
  if(!luzPrincipal||luzPrincipal.shadow.mapSize.x===medida)return
  luzPrincipal.shadow.mapSize.setScalar(medida)
  luzPrincipal.shadow.map?.dispose()
  luzPrincipal.shadow.map=null
  vista.render.shadowMap.needsUpdate=true;dirty=true
 }
 // La cámara en órbita no altera la luz ni la geometría.
 vista.render.shadowMap.autoUpdate=false
 let f={modo:'ciclo',apertura:0,pose:7,corte:true,serie:0,variante:0,semillaVisual:7481,estres:0,lod:0},idx=__PRUEBAS__?0:cultivos.findIndex(e=>e.clave==='O101'),obj,play=false,giro=false,vel=1,dirty=true,back=false,first=false,macro=false,guardado
 const antiguas=['Semilla','Radícula','Brote','Roseta','Hojas','Engorde','Reserva','Madurez','Floración']
 function nombres(e){
  if(['O096','O097'].includes(e.clave))return [e.inicio,'Raíz','Brote','Juvenil','Desarrollo','Báculo','Fronda','Madurez','Soros']
  if(e.clave==='O101')return ['Esqueje','Raíz','Brote','Zarcillos','Desarrollo','Botón','Flor','Madurez','Fruto']
  if(e.familia!==undefined)return [e.inicio,'Raíz','Brote','Juvenil','Desarrollo',e.roca||e.familia===0?'Botón':'Expansión',e.familia===4?'Producción':e.familia===8?'Despliegue':'Flor','Madurez','Final']
  if(e.j===undefined)return antiguas
  const a=e.j,fr=a>=12
  return ['Semilla','Radícula','Brote',a<8?'Roseta':a<12?'Hojas':'Tallo',a>=12?'Botón':'Follaje',fr?'Flor':a===10?'Bulbo':a===1||a===3?'Cierre':'Expansión',fr?a>=16?'Vaina':'Fruto':'Desarrollo','Cosecha',fr?'Maduración':'Floración']
 }
 const pos=()=>f.modo==='sobre'?[back?PI+.31:.42,.126]:f.modo==='extraccion'&&first?[.52,.91]:[.26,cultivos[idx].familia===12?.28:cultivos[idx].familia===14&&cultivos[idx].roca?.65:cultivos[idx].familia===1?.66:cultivos[idx].roca?.41:cultivos[idx].familia===0?.42:cultivos[idx].j<9?.37:.19]
 const ruta=()=>f.modo==='extraccion'?[7,8]:f.modo==='ciclo'?[0,7]:f.modo==='semillero'?[0,8]:[7,7]
 const parar=()=>{if(play)sombra(1536);play=false;text('playR','Reproducir')}
 const msg=s=>text('msgR',s)
 const escala=()=>{
  const x=vista.escala*76,u=10**Math.floor(Math.log10(x)),d=([5,2,1].find(j=>u*j<=x)||1)*u
  $('esc').style.width=d/vista.escala+'px'
  text('unidadR',d<.01?+(d*1000).toFixed(3)+' mm':+(d*100).toFixed(2)+' cm')
 }
 function draw(){vista.dibujar();escala();dirty=false}
 function mostrar(reencuadrar=true,soloPose=false){
  const e=cultivos[idx],etapas=nombres(e),nuevo=e.j!==undefined,modo=f.modo,ex=modo==='extraccion',sobre=modo==='sobre',prod=modo==='producto'
  const az=vista.orbit.getAzimuthalAngle(),el=PI/2-vista.orbit.getPolarAngle()
  if(soloPose&&ex&&obj?.avanzar)obj.avanzar(f.pose)
  else {obj?.destruir();obj=crearRaiz(e,f)}
  vista.montar(obj.raiz,...(soloPose?[az,el]:pos()),reencuadrar,ex?1.23:1.18)
  if(ex&&e.familia!==undefined){
   if(!soloPose){obj.avanzar(7);const ini=obj.medir();obj.avanzar(8);const fin=obj.medir();obj.avanzar(f.pose)
    const lo=ini.centro.map((x,k)=>Math.min(x-ini.medidas[k]/2,fin.centro[k]-fin.medidas[k]/2)),hi=ini.centro.map((x,k)=>Math.max(x+ini.medidas[k]/2,fin.centro[k]+fin.medidas[k]/2))
    obj.foco=lo.map((x,k)=>(x+hi[k])/2);obj.radio=1.48*Math.max(...lo.map((x,k)=>hi[k]-x))
   }
   if(obj.foco) vista.enfocar(obj.foco,obj.radio*Math.max(1,canvas.clientHeight/canvas.clientWidth))
  }else if(ex&&nuevo){
   const center=v(.103,e.j>=12?.218:.136,.027)
   vista.cam.position.add(center.clone().sub(vista.orbit.target))
   vista.orbit.target.copy(center)
   const alcance=e.j===17?1.24:e.j>=12?1.12:e.j>=7?1.06:.94
   vista.cam.zoom=(vista.cam.top-vista.cam.bottom)/(alcance*Math.max(1,canvas.clientHeight/canvas.clientWidth))
   vista.cam.updateProjectionMatrix()
  }else if(ex){
   const {l,alto}=perfil(e,f.variante)
   const center=v(.055,l*.18+[.074,.057,.114,.096,.105,.089][idx],0)
   vista.cam.position.add(center.clone().sub(vista.orbit.target))
   vista.orbit.target.copy(center)
   let alcance=[.82,.61,1.02,1.01,.76,.70][idx]+(idx===1&&f.variante?.39:0)
   vista.cam.zoom=(vista.cam.top-vista.cam.bottom)/(alcance*Math.max(1,canvas.clientHeight/canvas.clientWidth))
   vista.cam.updateProjectionMatrix()
  }
  if(macro&&obj.raiz.userData.organos.reserva&&!ex) {
   const a=obj.raiz.userData.organos.reserva
   vista.enfocar(a.foco,Math.max(a.longitud*1.6,perfil(e,f.variante).r*3.8))
  }
  vista.render.shadowMap.needsUpdate=true
  let n=f.pose>7?8:Math.round(f.pose),label=ex?f.pose<7.3?'Sujetando':f.pose<7.8?'Extrayendo':'Raíz extraída':sobre?back?'Dorso':'Frente':prod?'Raíz limpia':f.pose>7.92?'Formación de frutos':etapas[n]
  if(nuevo&&ex)label=f.pose<7.27?'Acercamiento':f.pose<7.41?'Contacto':f.pose<7.84?'Separación':'Cosecha'
  if(nuevo&&prod)label='Producto cosechado'
  if(nuevo&&f.pose>7.92&&modo==='semillero')label=e.j>=16?'Vainas maduras':e.j>=12?'Frutos maduros':'Fin de floración'
  if(e.familia!==undefined&&modo==='semillero'&&f.pose>7.92)label='Final del ciclo'
  if(sobre&&f.apertura>0&&e.sembrar!==false)label=back?'Dorso · abierto':'Sobre abierto'
  if(modo==='muestra')label=tipoMuestra(e)
  text('faseR',label)
  $('desliza').value=f.pose
  for(let b of $('puntos').children)b.classList.toggle('act',Math.abs(+b.dataset.t-f.pose)<(ex?.11:.499))
  let desc=ex?'La mano sujeta la corona y levanta la planta por el eje de la raíz. El suelo se muestra en corte.':sobre?'Papel mate de 80 × 110 mm con fuelles, pliegue posterior y sellos dentados. Arrastra para girar o prueba el perfil. Cantidad de muestra.':prod?'La reserva queda separada del follaje. Se conserva la forma de la raíz y su identidad.':f.pose<2.4?e.semilla:f.pose>7.01?e.flor:e.adulta
  if(nuevo&&!sobre){
   const corta=e.j===1||e.j===3?'La cabeza se separa de las hojas externas.':e.j>=9&&e.j<=11?'La mano levanta el fuste o bulbo por la base de las hojas.':e.j>=12?'El pedúnculo se separa en la unión. Los demás órganos permanecen en la planta.':'Se retira una porción y se conserva el resto de la planta.'
   if(ex)desc=corta
   else if(prod)desc='Pieza en estudio · '+e.producto+'. '+corta
   else if(f.pose>=4.4&&f.pose<5.54&&e.j>=12)desc=e.flor
  }
  if(e.familia!==undefined){
   if(sobre&&e.sembrar===false)desc='Etiqueta de vivero con cordel. Inicio del cultivo · '+e.inicio.toLowerCase()+'. '+e.semilla
   if(ex||prod)desc=(ex?'Separación de la pieza':'Vista de detalle')+' · '+e.producto+'. '+e.rasgo+'.'
   if(!sobre&&!ex&&!prod)desc=f.pose<2.35?e.semilla:f.pose>=5.3&&f.pose<6.84?e.flor:e.adulta
  }
  if(modo==='muestra')desc=(e.clave>='F082'&&e.clave<='F088'?'El exterior duro protege la semilla. ':'')+'Muestra ampliada. El cultivo se inicia por separado a partir de la unidad indicada en la ficha. El tamaño y el relieve son aproximados.'
  if($('infoR').dataset.actual!==label+desc){
   $('infoR').dataset.actual=label+desc
   $('infoR').innerHTML='<h3>'+label+'</h3><p>'+desc+'</p>'
  }
  const medidas=obj.medir()
  $('metricR').innerHTML='<p>'+obj.id+'<br>'+medidas.triangulos.toLocaleString('es-CL')+' triángulos · '+medidas.llamadas+' mallas</p>'
  dirty=true
 }
 let solicitud=0
 function panel(){
  const id=++solicitud
  if(f.modo==='sobre'&&idx>=26)return cargar(cultivos[idx],f.variante).then(()=>{if(id===solicitud)pintar()})
  pintar()
 }
 function pintar(){
  let e=cultivos[idx],nuevo=e.j!==undefined,etapas=nombres(e),ex=f.modo==='extraccion',sobre=f.modo==='sobre',prod=f.modo==='producto'
  const [a,b]=ruta()
  document.querySelector('[data-mode=extraccion]').textContent=nuevo?'Cosechar a mano':'Extraer a mano'
  document.querySelector('[data-mode=producto]').textContent=nuevo?'Ver producto':'Cosecha limpia'
  document.querySelector('[data-mode=semillero]').textContent=e.j>=12?'Flor y fruto':'Flor y semilla'
  text('cancelarR',nuevo?'Reiniciar gesto':'Cancelar extracción')
  document.body.dataset.clave=e.clave;document.body.dataset.variante=String(f.variante)
  text('nombreR',e.nombre);text('latinR',e.latin);text('claveR',e.clave+'    /    '+(f.variante?e.variante:e.normal))
  for(let [i,k] of [...$('menuR').children].entries())k.classList.toggle('act',idx===i)
  for(let k of $('modos').children)k.classList.toggle('act',k.dataset.mode===f.modo)
  $('varR').innerHTML=[e.normal,e.variante].map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')
  $('varR').value=f.variante;$('sedR').value=f.estres*100;$('lodR').value=f.lod
  $('careR').innerHTML='<p>'+e.suelo+'</p><b>Vigilar</b><p>'+e.riesgo+'</p>'
  let {l,r}=perfil(e,f.variante)
  $('fuentesR').innerHTML='<p>Medidas de modelado aproximadas. Unidad de siembra de '+e.h+' mm'+(nuevo?'': ' y reserva de '+Math.round(l*1000)+' × '+Math.round(r*2000)+' mm')+'. Etapas ilustrativas, sin calendario local.</p>'+e.fuentes.map((s,i)=>'<a href="'+s+'" target="_blank" rel="noopener">'+(i?'Guía de cultivo':'Ficha botánica')+' </a>').join('')
  $('series').hidden=!sobre;$('handsR').hidden=!ex;$('cancelarR').hidden=!ex;$('stressR').hidden=ex||sobre||prod
  $('aislarR').hidden=sobre||prod;$('macroR').hidden=sobre||ex||prod
  $('macroR').disabled=f.pose<.15&&play; text('macroR',macro?'Vista completa':'Ver raíz')
  text('aislarR',f.corte?'Sin suelo':'Con suelo')
  text('lineaR',f.serie?'Ver Temporada':'Ver Selección');text('atrasR',back?'Frente':'Dorso')
  text('packR',sobre?'Volver al cultivo':e.sembrar===false?'Ver etiqueta 3D':'Ver sobre 3D')
  $('selloR').hidden=!sobre||e.sembrar===false
  $('abrirR').value=(f.apertura||0)*100
  if(e.familia!==undefined){
   document.querySelector('[data-mode=semillero]').textContent='Ciclo completo'
   document.querySelector('[data-mode=extraccion]').textContent='Separar a mano'
   $('careR').innerHTML='<b>'+e.tipo+'</b><p>'+e.suelo+'</p><b>Raíz '+e.raiz+'</b><p>'+e.rasgo+'</p><b>Vigilar</b><p>'+e.riesgo+'</p>'
   $('fuentesR').innerHTML='<p>'+e.inicio+' · '+e.mm.join(' × ')+' mm estimados. Etapas ilustrativas sin calendario regional.</p>'+e.fuentes.map((s,i)=>'<a target="_blank" rel="noopener" href="'+s+'">'+(i+1)+' · '+new URL(s).hostname+'</a>').join('')
  }
  if(e.clave==='X096')$('aislarR').hidden=$('macroR').hidden=true
  $('semillaR').hidden=e.familia!==5&&!e.muestra
  if(e.familia===5||e.muestra){
   text('semillaR',f.modo==='muestra'?'Volver a la planta':'Examinar · '+tipoMuestra(e).toLowerCase())
   if(f.modo==='muestra')$('aislarR').hidden=$('macroR').hidden=$('stressR').hidden=true
  }
  $('firstR').classList.toggle('act',first);$('thirdR').classList.toggle('act',!first)
  $('desliza').min=a;$('desliza').max=b
  for(let s of ['desliza','playR','velR','resetR'])$(s).hidden=a===b
  $('puntos').innerHTML=''
  let points=ex?[[7,'Acercar'],[7.35,'Contacto'],[7.58,'Levantar'],[8,'Salida']]:a===b?[]:etapas.slice(0,b+1).map((s,i)=>[i,s])
  for(let [t,s] of points){let k=document.createElement('button');k.textContent=s;k.dataset.t=t;k.onclick=()=>{parar();f.pose=t;mostrar(true,true)};$('puntos').append(k)}
  mostrar()
 }
 function modo(m){
  parar();macro=false;back=false;f.apertura=0;f.modo=m;f.pose=m==='semillero'?(idx>=26?6:cultivos[idx].j>=12?5.29:7.74):7
  if(m==='extraccion')f.corte=true
  msg(m==='semillero'&&idx>=26?'Tiempo comprimido. Desliza para explorar las etapas.':m==='semillero'&&cultivos[idx].j>=12?'Sigue el cuaje y la maduración con el deslizador.':m==='semillero'?'Ejemplar sin cosechar. Se omite la espera estacional previa a la floración.':m==='extraccion'?'Gesto de prueba sin cambios de inventario.':'')
  panel()
 }
 const miniaturas=new Map()
 const orden=[...cultivos.keys()].sort((a,b)=>Number(cultivos[a].clave!=='O101')-Number(cultivos[b].clave!=='O101')||Number(a<226)-Number(b<226)||Number(a<126)-Number(b<126)||Number(a<26)-Number(b<26)||Number(a<6)-Number(b<6))
 const lazy=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   const img=entry.target;lazy.unobserve(img);img.producir()
  }
 },{rootMargin:'160px'})
 function imprimir(img,e,variante,serie){
  img.producir=async()=>{
   const key=[e.i,variante,serie].join('/')
   if(!miniaturas.has(key)){
    await cargar(e,variante)
    if(!img.isConnected)return
    let thumb=document.createElement('canvas');thumb.width=256;thumb.height=352
    thumb.getContext('2d').drawImage(artePlano(e,variante,serie,false,512),0,0,256,352)
    miniaturas.set(key,thumb.toDataURL('image/webp',.92))
   }
   img.src=miniaturas.get(key)
  }
  lazy.observe(img)
 }
 for(let [j,e] of cultivos.entries()){
  let b=document.createElement('button')
  b.style.order=orden.indexOf(j)
  b.innerHTML='<img alt=""><span><b>'+e.nombre+'</b><small>'+e.clave+' · '+e.normal+'</small></span>'
  b.onclick=()=>{parar();idx=j;if(f.modo==='muestra'&&e.familia!==5&&!e.muestra)f.modo='ciclo';f.variante=0;f.apertura=0;macro=false;back=false;if(f.modo==='semillero')f.pose=idx>=26?6:e.j>=12?5.29:7.74;msg('');panel()}
  $('menuR').append(b);imprimir(b.firstChild,e,0,0)
 }
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const lista=[...new Set(orden.map(i=>cultivos[i].grupo))]
 $('grupoR').innerHTML=['Todo el catálogo',...lista].map(s=>'<option>'+s+'</option>').join('')
 function filtra(){
  let total=0,primero=-1
  cultivos.forEach((e,i)=>{
   const ok=(!$('grupoR').selectedIndex||e.grupo===$('grupoR').value)&&normalize([e.clave,e.latin,e.nombre,e.normal,e.variante,traducir(e.nombre),traducir(e.normal),traducir(e.variante),e.clave==="O101"?"flor de la pasión pasionaria passiflora":""].join(' ')).includes(normalize($('filtroR').value.trim()))
   $('menuR').children[i].hidden=!ok
   if(ok){total++;if(primero<0||orden.indexOf(i)<orden.indexOf(primero))primero=i}
  })
  text('cantidad',total?(total===cultivos.length?total+' fichas + 7 iniciales':total+' de '+cultivos.length+' fichas'):'Sin coincidencias')
  return primero
 }
 $('grupoR').onchange=()=>{$('filtroR').value='';const i=filtra();if(i>=0)$('menuR').children[i].click();$('menuR').scrollTop=0}
 $('filtroR').oninput=()=>{filtra();$('menuR').scrollTop=$('menuR').scrollLeft=0}
 $('filtroR').onkeydown=ev=>{if(ev.key==='Enter'){let i=filtra();if(i>=0)$('menuR').children[i].click()}}
 function centrar(){
  $('grupoR').selectedIndex=0;$('filtroR').value='';filtra()
  const list=$('menuR'),k=list.children[idx]
  list.scrollTop=k.offsetTop-list.offsetTop-list.clientHeight*.34
  list.scrollLeft=k.offsetLeft-list.offsetLeft
 }
 $('sGrupo').innerHTML='<option>Todas las fichas</option><option>Sobres de semillas</option><option>Etiquetas de vivero</option>'+lista.map(x=>'<option>'+x+'</option>').join('')
 function vitrina(){
  const serie=$('sSerie').selectedIndex,variante=$('sVar').selectedIndex,grupo=$('sGrupo').selectedIndex
  const papeles=$('papelesR')
  papeles.querySelectorAll('img').forEach(x=>lazy.unobserve(x));papeles.replaceChildren()
  for(let i of orden){
   const e=cultivos[i]
   if(grupo===1&&e.sembrar===false||grupo===2&&e.sembrar!==false||grupo>2&&e.grupo!==lista[grupo-3])continue
   const bot=document.createElement('button')
   bot.innerHTML='<img alt="'+e.nombre+'"><small>'+e.clave+' · '+(variante?e.variante:e.normal)+'</small>'
   bot.onclick=()=>{$('bandejaR').close();idx=i;f.variante=variante;f.serie=serie;centrar();modo('sobre')}
   papeles.append(bot);imprimir(bot.firstChild,e,variante,serie)
  }
  $('bandejaR').scrollTop=0
 }
 click('abrirSobres',()=>{parar();$('sSerie').selectedIndex=f.serie;$('sVar').selectedIndex=f.variante;$('sGrupo').selectedIndex=0;vitrina();$('bandejaR').showModal()})
 click('salirR',()=>$('bandejaR').close())
 $('sGrupo').onchange=$('sSerie').onchange=$('sVar').onchange=vitrina
 $('abrirR').oninput=()=>{f.apertura=+$('abrirR').value/100;const id=++solicitud;cargar(cultivos[idx],f.variante).then(()=>{if(solicitud===id)mostrar(true,true)})}
 requestAnimationFrame(centrar)
 for(let b of $('modos').children)b.onclick=()=>modo(b.dataset.mode)
 $('varR').onchange=()=>{f.variante=+$('varR').value;panel()}
 $('lodR').onchange=()=>{f.lod=+$('lodR').value;panel()}
 $('sedR').oninput=()=>{f.estres=+$('sedR').value/100;mostrar()}
 $('desliza').oninput=()=>{parar();f.pose=+$('desliza').value;mostrar(true,true)}
 click('previos',()=>{location.hash='original';location.reload()})
 click('semillaR',()=>modo(f.modo==='muestra'?'ciclo':'muestra'))
 click('packR',()=>modo(f.modo==='sobre'?'ciclo':'sobre'))
 click('lineaR',()=>{f.serie=1-f.serie;panel()})
 click('atrasR',()=>{back=!back;panel()})
 click('cancelarR',()=>{parar();f.pose=7;mostrar();msg('Se reinició la extracción de prueba. La partida no cambia.')})
 click('firstR',()=>{first=true;panel()});click('thirdR',()=>{first=false;panel()})
 click('aislarR',()=>{f.corte=!f.corte;panel()})
 click('macroR',()=>{macro=!macro;if(f.pose<3)f.pose=7;panel()})
 click('rotarR',()=>{giro=!giro;$('rotarR').classList.toggle('act',giro)})
 for(let [id,a,h] of [['front',0,0],['lado',PI/2,.08],['arriba',.02,1.565]])click(id,()=>{vista.direccion(a,h);dirty=true})
 for(let k of ['zoomIn','zoomOut'])click(k,()=>{vista.cam.zoom=Math.max(.23,Math.min(80,vista.cam.zoom*(k==='zoomIn'?1.35:.74)));vista.cam.updateProjectionMatrix();dirty=true})
 click('saveR',()=>{guardado=structuredClone({idx,f,first,back});try{localStorage.setItem('segundaHoja.raices.v1',JSON.stringify(guardado));msg('Muestra guardada en este navegador.')}catch{msg('Muestra fijada durante esta sesión.')}})
 click('loadR',()=>{let dato=guardado;try{dato??=JSON.parse(localStorage.getItem('segundaHoja.raices.v1'))}catch{}
 if(!dato)return msg('Primero fija una muestra.');parar();macro=false;({idx,f,first,back}=structuredClone(dato));centrar();panel();msg('Muestra recuperada.')})
 click('velR',()=>{vel=vel===1?.25:vel===.25?2:1;text('velR',String(vel).replace('.',',')+'×')})
 click('resetR',()=>{parar();f.pose=ruta()[0];mostrar(true,true)})
 click('playR',()=>{if(play)return parar();let [a,b]=ruta();if(f.pose>=b-.01)f.pose=a;play=true;sombra(768);text('playR','Pausar')})
 click('fotoR',()=>{draw();const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download=obj.id+'-'+f.pose.toFixed(2)+'.png';a.click()})
 function resize(){vista.ajustar(canvas.clientWidth,canvas.clientHeight);dirty=true}
 new ResizeObserver(resize).observe(canvas)
 vista.orbit.addEventListener('change',()=>dirty=true)
 let last=0
 function tick(time){
  let dt=Math.min(.13,(time-last)*.001);last=time
  if(play){
   let end=ruta()[1]
   f.pose=Math.min(end,f.pose+dt*vel*(f.modo==='extraccion'?.29:.48));mostrar(true,true)
   if(f.pose>=end)parar()
  }
  if(giro){vista.cam.position.sub(vista.orbit.target).applyAxisAngle(v(0,1,0),dt*.6).add(vista.orbit.target);dirty=true}
  if(dirty)draw()
  requestAnimationFrame(tick)
 }
 resize();await panel();requestAnimationFrame(tick)
 if(__PRUEBAS__)window.huertaQA={artePlano,cargar,cultivos,crearRaiz,vista,mostrar,draw,set(i,c){idx=i;Object.assign(f,c);pintar();draw()},get modelo(){return obj}}
}
