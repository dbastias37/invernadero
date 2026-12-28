import {ball,tube,group,box,cyl,sign,writing,wood,ring,batch,green,iron,copper,ivory,pine,pi} from '../art.js'

export function compostera(padre){
 const g=group(padre),cedro=wood(0xb48152),nogal=wood(0x825033)
 const cesta=group(g)
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   box(cesta,green,s*.25,.466,t*.25,.067,.899,.067,.01)
   box(cesta,copper,s*.25,.06,t*.25,.078,.12,.078,.012)
  }
  for(let n=0;n<7;n++){
   if(s===-1||n>=2)box(cesta,n%2?cedro:nogal,0,.186+.103*n,s*.24,.49,.089,.042,.004)
   box(cesta,cedro,s*.24,.186+.103*n,0,.041,.089,.49,.005)
  }
 }
 box(cesta,green,0,.48,.282,.4,.128,.029,.011)
 sign(cesta,0,.485,.299,.376,.084,0,writing('COMPOST'))
 box(cesta,iron,0,.17,.163,.466,.214,.166)
 const puerta=group(g,0,.18,.222)
 box(puerta,pine,0,0,.042,.431,.181,.031,.018)
 box(puerta,copper,0,.015,.085,.184,.038,.063,.009)
 const tapa=group(g,0,.87,-.287)
 box(tapa,pine,0,.025,.276,.598,.056,.592,.019)
 for(let n=-2;n<=2;n++)box(tapa,cedro,0,.054,.282+n*.1,.548,.024,.087,.005)
 box(tapa,copper,0,.09,.483,.237,.042,.047,.007)
 for(const s of [-1,1]){
  for(let i=0;i<7;i++)cyl(cesta,copper,s*.25,.186+.103*i,.285,.009,.009,undefined,6).rotation.x=pi/2
  cyl(cesta,iron,s*.17,.878,-.277,.022,.119).rotation.z=pi/2
  box(cesta,cedro,s*.249,.846,0,.074,.043,.563,.006)
  box(puerta,copper,s*.175,0,.061,.024,.161,.012,.004)
 }
 tube(tapa,iron,[[-.092,.062,.46],[-.079,.137,.46],[.079,.137,.46],[.092,.062,.46]],.012)
 box(cesta,0x45291e,0,.645,0,.438,.171,.438)
 for(let i=0;i<112;i++){
  const x=.382*(i*.618%1-.5),z=.382*(i*.4132%1-.5)
  const h=.737+.053*Math.max(0,1-4*Math.hypot(x,z))+.016*Math.sin(23*i)
  const hoja=i%5===0
  const resto=hoja?ball(cesta,i%3?0x90994a:0xd99a44,x,h+.012,z,.039,.005,.016,7)
   :box(cesta,[0x784025,0x5a3724,0xa67644,0x422a21][i%4],x,h,z,.044,.014,.023)
  resto.rotation.set(.35*Math.cos(i),i*17,.43*Math.sin(i))
 }
 const giro=group(g,0,.707,.321)
 cyl(giro,iron,0,0,0,.034,.147).rotation.x=pi/2
 box(giro,copper,.068,0,.056,.178,.048,.034,.009)
 cyl(giro,cedro,.133,0,.105,.032,.118).rotation.x=pi/2
 batch(cesta)
 return {g,tapa,giro,puerta}
}
export function crearCompost(ctx,padre){
 const p=compostera(padre)
 ctx.compostera=p.g
 p.g.position.set(19.76,0,6.6);p.g.rotation.y=-pi/2
 const base=group(padre,19.76,0,6.6);base.rotation.y=-pi/2
 box(base,0x857561,0,.029,0,.649,.049,.68,.013)
 for(const t of [-1,1])box(base,green,.246*t,.064,0,.057,.05,.608,.009)
 let avance=0,termino=false
 function dibujar(){
  const {compost:c}=ctx.juego.leer().vivero
  p.g.visible=!!ctx.datos.compras.compostera
  const paso=c?.paso||0
  p.tapa.rotation.x=paso===0?-1.16*(1-avance):0
  p.giro.rotation.z=paso===1?-avance*2*pi:0
  p.puerta.position.z=.222+(paso===2?.196*avance:0)
 }
 function soltar(){avance=0;termino=false;dibujar()}
 function foco(){
  if(ctx.ctrl.player.x<16.9||ctx.ctrl.moving||ctx.enModal)return
  if(!p.g.visible){
   if(ctx.ray.intersectObject(base,true).length&&!ctx.util)return {id:'sitio-compost',prioridad:57,texto:'Base para compostera · Pídela en el notebook.'}
   return
  }
  if(!ctx.ray.intersectObject(p.g,true).some(h=>h.distance<2.8))return
  const e=ctx.juego.leer(),s=e.vivero,c=s.compost||{paso:0},n=c.paso
  const hojas=ctx.util==='bolsa0'
  const aviso=texto=>({id:'compost',prioridad:98,texto})
  if(hojas&&n!==0)return aviso('Lote en proceso. Usa el basurero para esta bolsa de hojas.')
  if(ctx.util&&!hojas)return aviso(ctx.util==='bolsa3'?'La greda va al basurero.':'Deja lo que llevas para usar la compostera.')
  if(e.id==='ensayo-compost'&&c.tutorialCompleto)return aviso('Tutorial completado · 3 L de compost en el saco de sustrato.')
  if(n===0&&!hojas&&!s.restosOrganicos)return aviso('Compostera vacía · Reúne hojas del salón o restos al cosechar.')
  const queda=Math.ceil(c.lista-e.tiempo)
  if(n===2&&queda>0)return aviso('Compost en reposo · '+Math.floor(queda/60)+' min '+String(queda%60).padStart(2,'0')+' s')
  return {id:'compost-'+n,prioridad:100,fijar:true,movimiento:n===1?'lateral':'abajo',progreso:avance,
   texto:['Arrastra hacia abajo · '+(hojas?'Vaciar la bolsa de hojas':'Cargar restos vegetales · '+s.restosOrganicos+(s.restosOrganicos===1?' tanda':' tandas')),
    'Arrastra de lado · Girar la manivela para airear la mezcla','Arrastra hacia abajo · Recoger 3 L de compost'][n],
   gesto({dx,dy}){
    if(termino)return
    avance=Math.max(0,Math.min(1,avance+(n===1?Math.abs(dx):dy)/(n===1?172:82)))
    dibujar()
    if(avance<1)return
    termino=true
    ctx.guardar()
    const r=ctx.juego.accion('compostar',{paso:n,hojas})
    if(r.ok){
     const m=ctx.juego.leer().mundo
     if(hojas){ctx.datos.obras.avance.bolsa0=1;ctx.equipar(null);ctx.llegada?.revisar()}
     if(n===2){Object.assign(ctx.datos.compras,m.compras);ctx.recibirEquipo()}
     ctx.guardar();ctx.sonido('hoja')
    }
    ctx.avisar(r.mensaje)
   },soltar}
 }
 return {foco,dibujar}
}
