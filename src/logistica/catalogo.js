import casos from '../../prompts/casos.json' with {type:'json'}
import nivel from '../../Invernadero_Nivel.json' with {type:'json'}
import {congelar, exigir, positivo, registro} from './base.js'

// El vector de prueba es fuente de precios y tamaño de lote, nunca de fases ni recetas.
const datos = {}, lineas = {
  lactuca_sativa_hoja: ['Lechuga de hoja','hortalizas',1490,100],
  tagetes_patula: ['Tagete francés','flores',5990],
  solanum_tuberosum_tps: ['Papa TPS','tuberculos',4490,1000],
  solanum_lycopersicum_cherry: ['Tomate cherry','frutos',2490,250],
  echeveria_elegans: ['Echeveria','suculentas',10990],
  lavandula_angustifolia: ['Lavanda','arbustos',9990]
}
const ventas = {}
function agregar(sku,nombre,precioCLP,medidasMm,masaG,extra={}) {
  const [familia,acabado='natural'] = sku.split('.')
  const {color='natural',unidad='u',cantidad=1,canal='bodega',...opciones} = extra
  datos[sku] = {sku,skuVisual:sku,nombre,familia,precioCLP,unidad,cantidad,
    precioProvisional:['decoracion','cartel','mejora','tuberculo','libro'].includes(familia)||
      ['plato.redondo','obra.collar','herramienta.tutor','herramienta.lupa','regadera.fina.1000ml',
       'macetero.basalto.3000ml','macetero.basalto.6000ml','macetero.pliegue.1500ml',
       'macetero.surco.3000ml','macetero.surco.8000ml','funda.trenza.250mm','funda.trenza.330mm'].includes(sku),
    medidasMm,masaG,medidasProvisionales:true,volumenUtilMl:unidad==='mL'?cantidad:0,
    variante:{acabado,color,estadoEnvase:'cerrado'},embalaje:'caja',canal,
    entregaSeg:canal==='obra'?540:120,requisitos:[],...opciones}
}
for (const {id,semillasPorSobre,precioVivoCLP,temporadaCLP,seleccionCLP} of casos.especies) {
  const [nombre,subgrupo,alternativaCLP,pesoG] = lineas[id]
  ventas[id]={nombre,subgrupo,grupo:pesoG?'comestibles':'ornamentales',precioVivoCLP,alternativaCLP,pesoG:pesoG||0}
  for (const [linea,precio] of Object.entries({temporada:temporadaCLP,seleccion:seleccionCLP})) {
    agregar('semilla.'+id+'.'+linea,nombre+' · '+linea,precio,[82,5,125],5,{
      especie:id,linea,cantidad:semillasPorSobre,embalaje:'sobre',entregaSeg:180,
      requisitos:['medio preparado'],color:linea==='temporada'?'crema':'verde'
    })
  }
}
export const especies = congelar(ventas)
agregar('tuberculo.papa','Papa con yemas',2990,[200,150,85],480,{cantidad:4,requisitos:['cosecha','cajón profundo'],especie:'solanum_tuberosum_tps'})
agregar('bandeja.3x4','Almaciguero desmontable',2490,[360,270,95],330,{columnas:3,filas:4,volumenUtilMl:600,color:'negro'})
agregar('pellet.42mm','Discos de siembra',3000,[42,42,8],100,{cantidad:12,embalaje:'tira',requisitos:['hidratar']})
for (const [tipo,ml,precio,masa] of [['almacigo',10000,9990,3100],['base',40000,9990,16200],['mineral',40000,16990,21400]]) {
  agregar('sustrato.'+tipo+'.'+ml+'ml','Mezcla '+tipo,precio,ml===10000?[360,180,340]:[520,300,390],masa,
    {cantidad:ml,unidad:'mL',embalaje:'saco',manos:2})
}
for (const tipo of ['crecimiento','floracion','potasio','hierro']) {
  agregar('abono.'+tipo,'Abono de '+tipo,6290,[140,75,215],1000,{cantidad:1000,unidad:'g',embalaje:'bolsa',requisitos:['diagnóstico']})
}
for (const tipo of ['pulgon','acaros','oidio']) {
  agregar('sanidad.'+tipo,'Tratamiento · '+tipo,6990,[80,80,190],540,
    {unidad:'mL',cantidad:500,embalaje:'frasco',requisitos:[tipo+' confirmado']})
}
const recipientes = {
  greda:['terracota',[350,350,110,98,45],[1000,1000,171,153,90],[3000,1990,210,190,145]],
  basalto:['negro',[1000,3490,170,155,240],[3000,5490,230,203,380],[6000,7490,280,246,550]],
  pliegue:['blanco',[700,4990,190,105,510],[1500,6990,279,155,920]],
  surco:['avena',[1000,6990,179,162,650],[3000,8990,249,235,1220],[8000,13990,310,290,2350]],
  cacao:['café',[1000,1290,190,158,125]],
  patio:['grafito',[20000,5990,401,419,960],[35000,8990,465,480,1420]]
}
for (const [tipo,[color,...tallas]] of Object.entries(recipientes)) {
  for (const [ml,precio,d,h,masa] of tallas) {
    agregar('macetero.'+tipo+'.'+ml+'ml',tipo+' · '+ml+' mL',precio,[d,d,h],masa,
      {color,volumenUtilMl:ml,diametroInteriorMm:d-18,drenaje:true,manos:ml>=6000?2:1,conPlato:tipo==='basalto'})
  }
}
agregar('juego.cacao.9','Cacao · nueve unidades',9990,[410,410,300],1125,{cantidad:9,contenido:'macetero.cacao.1000ml'})
for (const [d,p] of [[180,3990],[250,4990],[330,5990]]) {
  agregar('funda.trenza.'+d+'mm','Trenza con asas',p,[d+18,d+18,d-20],180,{diametroInteriorMm:d,color:'yute',requisitos:['macetero drenante']})
}
agregar('plato.redondo','Plato de drenaje',990,[306,306,28],150,{diametroInteriorMm:290})
for (const [sku,nombre,precio,medidas,masa,volumen=0] of [
  ['herramienta.martillo','Martillo',8990,[390,220,66],690],
  ['herramienta.pala','Pala corta',5990,[440,128,63],280],
  ['herramienta.lupa','Lupa',3490,[175,75,22],120],
  ['herramienta.tutor','Tutor para tomate',1290,[15,15,700],80],
  ['regadera.roseta.4000ml','Regadera con roseta',12990,[589,235,355],540,4000],
  ['regadera.fina.1000ml','Regadera de interior',7990,[300,125,210],210,1000],
  ['cubeta.balde','Balde',3490,[315,315,270],460,10000],
  ['aspersor.agua','Aspersor',4490,[175,121,246],130,500]
]) agregar(sku,nombre,precio,medidas,masa,{volumenUtilMl:volumen,reutilizable:true,entregaSeg:60})
for(const [tipo,precio,w] of [['regleta',79990,145],['panel',149990,180],['hps',39990,100],['pinza',18990,24]]) {
  agregar('foco.'+tipo,'Iluminación · '+tipo,precio,[740,320,145],tipo==='hps'?3200:tipo==='pinza'?460:1650,
    {potenciaW:w,celdasPorSalida:tipo==='pinza'?1:2,requisitos:tipo==='pinza'?[]:['anclaje']})
}
agregar('mueble.meson','Mesón plegable',169000,[600,1200,850],18000,{canal:'instalacion',entregaSeg:0,color:'negro',embalaje:'plegado'})
agregar('mueble.repisa','Repisa de tres baldas',44990,[2000,600,1235],23500,{embalaje:'plano'})
for (const [sku,nombre,precio,medidas,masa,cantidad=1] of [
  ['obra.tablon','Tablón de 40 cm',550,[400,26,150],730],
  ['obra.union','Unión con poste',700,[55,55,300],230],
  ['obra.clavos','Caja de clavos',1800,[100,55,45],230,50],
  ['obra.drenaje','Base, malla y drenaje',900,[400,400,20],250],
  ['obra.insertos','Tabiques e insertos',6490,[400,240,250],650],
  ['obra.collar','Collar de aporca',3490,[400,400,150],850],
  ['restauracion.limpieza','Escoba, pala, paño y plumilla',23990,[230,160,1100],2110],
  ['restauracion.pintura','Pintura de las paredes principales',35990,[285,285,310],14800],
  ['restauracion.rodillo','Rodillo, bandeja y útiles',19990,[390,280,120],900],
  ['decoracion.cuadro','Cuadro botánico',8990,[420,30,520],750],
  ['decoracion.estatuilla','Petirrojo de arcilla',5490,[110,135,170],420],
  ['decoracion.lamina','Lámina de raíces',3490,[300,5,425],38],
  ['cartel.horario','Cartel reversible',5990,[320,25,190],250],
  ['cartel.patrocinio','Miga de Monte',0,[400,5,600],85],
  ['mejora.balanza','Balanza de mostrador',29990,[310,270,145],1970],
  ['mejora.lavable','Módulo de alimentos',69990,[490,410,165],3150],
  ['mejora.riego','Riego delegado',89990,[345,250,220],2500],
  ['mejora.sombra','Sombra retráctil',79990,[2400,120,145],3920],
  ['libro.guia','La primera hoja',3990,[105,15,148],160],
  ['libro.especies','Lo que creció aquí',9990,[210,36,280],810]
]) agregar(sku,nombre,precio,medidas,masa,{cantidad,
  requisitos:['mejora.lavable','mejora.balanza','cartel.patrocinio'].includes(sku)?['primera_venta']:[]})
for (const [tipo,precio] of [['restaurado',149000],['alta',329000]]) {
  agregar('techo.'+tipo,'Vidrio · '+tipo,precio,[2400,9600,30],null,{canal:'obra',embalaje:'instalado',requisitos:['módulo existente']})
}
const hitos = [['comestibles','ornamentales','cajon'],['cosecha','floracion'],['encargo_multiple','aislamiento'],['seis_subgrupos','riego']]
nivel.invernadero.preciosAmpliacionCLP.forEach((p,i)=>agregar('ampliacion.'+(i+1),'Ampliación '+(i+1),p,[2400,9600,4800],null,
  {canal:'obra',entregaSeg:360+i*120,embalaje:'instalado',requisitos:hitos[i]}))
agregar('kit.cajon','Cajón a medida · desde 2 × 2',87250,[800,800,300],null,
  {volumenUtilMl:160000,canal:'obra',embalaje:'por piezas',requisitos:['plano'],precioVariable:true})
agregar('paquete.cata','Regalo de Cata',0,[490,585,430],3100,
  {canal:'local',entregaSeg:0,requisitos:['mesón','llamada'],manos:2})
export const catalogo = congelar(datos)
export const ficha = sku => registro(catalogo,sku,'INCOMPATIBLE')
export const regalo = congelar([...Object.keys(ventas).map(id=>'semilla.'+id+'.temporada'),
  'regadera.roseta.4000ml','herramienta.pala','libro.guia','libro.especies'])
export function cotizar(renglones) {
  exigir(Array.isArray(renglones) && renglones.length && renglones.length<=100)
  let totalCLP=0, unidades=0
  const detalle = renglones.map(({sku,cantidad})=>{
    const {precioCLP,canal,entregaSeg} = ficha(sku)
    exigir(positivo(cantidad) && (unidades+=cantidad)<=1000 && canal!=='local' && sku!=='kit.cajon')
    totalCLP+=precioCLP*cantidad
    return {sku,cantidad,precioCLP,subtotalCLP:precioCLP*cantidad,canal,entregaSeg}
  })
  return {renglones:detalle,totalCLP}
}

// Escenario comparativo del capítulo 16. Nunca se agrega un gasto ficticio al diario.
export function compararProduccion(especie) {
  const v=registro(especies,especie),sobre=ficha('semilla.'+especie+'.temporada')
  const mineral=({echeveria_elegans:0.6,lavandula_angustifolia:0.4})[especie]||0
  const porMl=sku=>ficha(sku).precioCLP/ficha(sku).cantidad
  const intento=sobre.precioCLP/sobre.cantidad+50*porMl('sustrato.almacigo.10000ml')
  const mezcla=950*((1-mineral)*porMl('sustrato.base.40000ml')+mineral*porMl('sustrato.mineral.40000ml'))
  const costoEsperadoCLP=Math.round(intento/0.88+mezcla+ficha('macetero.greda.1000ml').precioCLP+150)
  return {especie,costoEsperadoCLP,precioCLP:v.precioVivoCLP,margenEsperadoCLP:v.precioVivoCLP-costoEsperadoCLP}
}
