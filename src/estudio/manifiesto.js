import {agarre as agarreRegadera} from '../agua/cotas-regadera.js'
import {fichas,etapas} from './fichas.js'
export const manifiesto=[]
const paleta={greda:0xc66038,basalto:0x383934,trenza:0xc8995f,pliegue:0xf4efe3,surco:0xe5cba1,cacao:0x7b4936,patio:0x52654b}
const nombres={greda:'Greda chica',basalto:'Basalto',trenza:'Trenza',pliegue:'Pliegue',surco:'Surco',cacao:'Cacao',patio:'Patio'}
function alta(sku,nombre,familia,cap,medidas,material,extra={}){
 const [x,h,z]=medidas,agarre=extra.agarre??(x>.16?'ambas':'pinza')
 const fila={sku,nombre,familia,capitulo:cap,medidas,material,agarre,
  variante:{acabado:material,color:extra.color??null,estadoEnvase:'intacto'},
  autoria:extra.t1?'T1 · Invernadero':'02B · Invernadero',
  referencias:['Diseño §'+cap,...(extra.t1?['src/objects.js#'+extra.t1]:[])],
  estados:['intacto','en uso'],animaciones:['entregar'],
  anclajes:{apoyo:[0,0,0],derecha:extra.contacto??[x*.5,h*.55,z*.25],izquierda:[-x*.5,h*.55,z*.25],encaje:[0,h,0]},
  presupuestoTriangulos:extra.presupuesto??40000,lod:['macro','mesa','estante'],
  revision:'abierta',pendiente:'Validar medidas y contacto en campaña',...extra}
 manifiesto.push(fila)
}
for(let e of fichas){
 let base={especie:e.id,referencias:['Diseño §07 y §23',e.fuente,e.referencia],color:e.color}
 alta('planta.'+e.id,e.nombre,'Botánica','07',[e.porte,e.porte,e.porte],'tejido vivo',{...base,estados:etapas,presupuesto:260000,presupuestoTriangulos:260000,animaciones:['abrazar','enmacetar','girar','cosechar','aislar','tratar','entregar'],pendiente:'Aprobar silueta, fenología y síntomas con dirección de arte'})
 alta('grano.'+e.id,e.nombre+' · grano','Semillas','07',e.mm.map(x=>x/1000),'tegumento',{...base,animaciones:['pellizcar'],estados:['seca','fisura']})
 for(let linea of ['temporada','seleccion'])alta('semilla.'+e.id+'.'+linea,e.nombre+' · '+(linea==='temporada'?'Temporada':'Selección'),'Sobres','07',[.08,.11,.012],'papel impreso',{...base,linea,animaciones:['sobre','pellizcar'],estados:['cerrado','abierto','usado']})
}
// Se despeja el radio interno del tronco de cono, dejando holgura al borde.
export function perfil(tipo,ml){
 let k={greda:.71,basalto:.94,trenza:.9,pliegue:.76,surco:.79,cacao:.74,patio:.75}[tipo]
 let hRel={greda:1.94,basalto:1.8,trenza:1.68,pliegue:1.04,surco:1.88,cacao:1.69,patio:2.49}[tipo]
 let n=tipo==='pliegue'?10:48,area=n*Math.sin(Math.PI*2/n)/2
 let interior=Math.cbrt(ml*1e-6*3/(area*hRel*(1+k+k*k))),prof=interior*hRel
 let pared=interior*(tipo==='greda'?.04:.078),r=interior+pared,h=prof+pared+.009
 if(tipo==='trenza'){
  interior=({1000:.09,3000:.125,6000:.165})[ml]
  pared=.006;r=interior+pared;h=interior*2-.02;prof=h-pared
 }
 return {k,interior,prof,pared,r,h,n}
}
for(let [tipo,tamanos] of Object.entries({greda:[350,1000,3000],basalto:[1000,3000,6000],trenza:[1000,3000,6000],pliegue:[700,1500],surco:[1000,3000,8000],cacao:[1000],patio:[20000,35000]})){
 for(let ml of tamanos){
  const {r,h,interior,pared,prof}=perfil(tipo,ml)
  const acabado={greda:'plástico terracota',basalto:'grafito mate',trenza:'yute',pliegue:'loza facetada',surco:'cerámica avena',cacao:'café satinado',patio:'polietileno'}[tipo]
  alta('macetero.'+tipo+'.'+ml+'ml',nombres[tipo]+' · '+(tipo==='trenza'?('Ø '+Math.round(interior*200)+' cm'):ml/1000+' L'),'Maceteros','09',[2*r,h,2*r],acabado,{tipo,ml,color:paleta[tipo],agarre:'ambas',diametroInterior:interior*2,profundidad:prof,animaciones:['enmacetar','entregar'],estados:['vacío','presentado',...(tipo==='basalto'?['plato separado']:[])],apilado:tipo==='greda'?h*.34:h,pendiente:['trenza','cacao'].includes(tipo)?'Volumen de referencia propuesto. Verificar encaje':'Verificar encaje físico con inventario'})
  if(tipo==='basalto')alta('plato.basalto.'+ml+'ml','Plato Basalto · '+ml/1000+' L','Maceteros','09',[2.2*r,.019,2.2*r],acabado,{tipo:'plato',ml,color:paleta.basalto})
 }
}
alta('macetero.cacao.9u','Cacao · juego de nueve','Maceteros','09',[.49,.14,.49],'café satinado',{tipo:'juego',ml:1000,color:paleta.cacao,presupuesto:65000})
function lista(familia,cap,datos,opciones={}){
 for(let [sku,nombre,x,h,z,material,opts] of datos)alta(sku,nombre,familia,cap,[x,h,z],material,{...opciones,...opts})
}
lista('Regalo','02',[
 ['cata.caja','El regalo de Cata',.64,.38,.4,'cartón kraft',{animaciones:['cinta','caja'],estados:['sellada','cortada','abierta']}],
 ['cata.solapa.exterior','Solapa exterior',.64,.005,.2,'cartón'],['cata.solapa.interior','Solapa interior',.32,.005,.4,'cartón'],
 ['cata.cinta','Cinta de papel',.64,.001,.06,'papel engomado'],['cata.cortador','Cortador de seguridad',.12,.031,.018,'acero y ABS'],
 ['cata.papel','Papel de relleno',.17,.12,.14,'papel seda'],['cata.nota','Nota de Cata',.13,.089,.002,'papel'],
 ['telefono','Teléfono',.075,.151,.009,'vidrio'],['libro.guia','La primera hoja',.119,.171,.014,'papel y tela'],
 ['libro.especies','Lo que creció aquí',.186,.244,.041,'papel y tela'],['foto.patio','El primer patio',.146,.11,.004,'papel fotográfico'],
 ['paquete.bodega','Despacho local',.46,.28,.34,'cartón kraft']
])
lista('Semillero','06',[
 ['bandeja.12','Almaciguero 3 × 4',.36,.095,.27,'plástico mate'],['bandeja.inserto','Alvéolo extraíble',.088,.09,.088,'plástico mate'],
 ['bandeja.apoyo','Bandeja de traslado',.42,.065,.28,'plástico mate'],['pellet.42mm','Disco de 42 mm',.042,.008,.042,'fibra',{estados:['seco','hidratado']}],
 ['pellet.12u','Asanac · 12 discos',.141,.048,.186,'cartón kraft y turba',{presupuesto:50000,estados:['sellada','abierta'],animaciones:['cinta','caja']}],['cepellon.50ml','Cepellón',.047,.045,.047,'humus y raíces',{animaciones:['palanca','abrazar','enmacetar']}],
 ['etiqueta.planta','Marcador',.048,.113,.003,'madera'],['tutor.tomate','Tutor y amarra',.013,.54,.013,'bambú'],['tuberculo.siembra','Papa de siembra',.078,.052,.06,'piel con ojos']
])
for(let [tipo,nombre,l] of [['almacigo','Almácigo',10],['base','Huerto',40],['mineral','Mineral',40],['muestra','Miga de Monte',10]]){
 alta('sustrato.'+tipo+'.'+l*1000+'ml',nombre+(tipo==='almacigo'?' · Uso ilimitado':' · '+l+' L'),'Sustratos',l===40?'08':'16',l===40?[.46,.67,.21]:[.31,.44,.14],'saco laminado',{tipo,ml:l*1000,estados:['sellado','abierto','medio','vacío'],animaciones:['saco','distribuir','alisar']})
 alta('medio.'+tipo,nombre+' · suelto','Sustratos','06',[.13,.047,.13],'mezcla',{tipo})
}
for(let tipo of ['crecimiento','floracion','potasio','equilibrado','insecticida','acaricida','fungicida','herbicida']){
 const fertilizante=['crecimiento','floracion','potasio','equilibrado'].includes(tipo)
 alta((fertilizante?'abono.':'sanidad.')+tipo+(fertilizante?'.1000g':'.500ml'),tipo[0].toUpperCase()+tipo.slice(1),'Cuidados','13',fertilizante?[.14,.224,.093]:[.09,.195,.072],fertilizante?'papel metalizado':'envase opaco',{tipo,animaciones:fertilizante?['saco']:['tratar'],estados:['precinto','abierto','usado']})
}
lista('Herramientas','16',[
 ['regadera.4000ml','Regadera · 4 L',.52,.355,.23,'metal esmaltado',{t1:'regadera',contacto:agarreRegadera,agarre:'asa',animaciones:['regar']}],
 ['regadera.roseta','Roseta separable',.086,.061,.086,'acero'],['balde.10000ml','Balde · 10 L',.315,.424,.315,'plástico',{t1:'balde',contacto:[0,.424,0]}],
 ['cubeta.mezcla','Cubeta para mezcla',.39,.16,.31,'plástico'],['aspersor.agua.1000ml','Agua · 1 L',.15,.246,.121,'ABS',{t1:'spray',contacto:[0,.179,0],animaciones:['pulverizar']}],
 ['aspersor.limpieza','Limpieza de vidrio',.14,.26,.102,'ABS azul'],['aspersor.tratamiento','Tratamiento',.159,.245,.129,'ABS ámbar',{animaciones:['tratar']}],
 ['herramienta.pala','Pala corta',.421,.063,.128,'acero y madera',{t1:'pala',contacto:[-.106,.032,0],animaciones:['palanca','distribuir']}],
 ['herramienta.martillo','Martillo',.39,.066,.22,'acero y madera',{t1:'martillo',contacto:[-.101,.026,0]}],
 ['herramienta.huincha','Huincha',.098,.092,.046,'ABS y cinta'],['herramienta.tijera','Tijera de cosecha',.067,.21,.03,'acero y goma']
],{agarre:'mango'})
lista('Luz','12',[
 ['luz.regleta','Panel digital · 145 W',.72,.22,.24,'acero y LED'],['luz.br30','Ampolleta · 36 W',.106,.146,.106,'cerámica y LED'],
 ['luz.panel','LED adaptativo · 180 W',.7,.097,.29,'aluminio y LED'],['luz.hps','Reflector MH/HPS · 100 W',.74,.19,.34,'reflector y tubo'],
 ['luz.pinza','Luz de pinza · 24 W',.38,.44,.22,'acero y LED'],['luz.reflector','Reflector de par',.58,.18,.27,'aluminio'],['luz.anclaje','Cable y anclaje',.071,.67,.071,'acero']
],{estados:['apagada','baja','normal','alta']})
lista('Obra','08',[
 ['obra.tablon','Tablón',.4,.146,.034,'pino'],['obra.union','Unión',.14,.06,.044,'acero'],['obra.poste','Poste',.052,.32,.052,'pino'],
 ['obra.esquina','Escuadra',.096,.14,.096,'acero'],['obra.clavo','Clavo',.012,.076,.012,'acero'],['obra.clavos.50u','Clavos × 50',.126,.086,.091,'cartón'],
 ['obra.base','Base',.4,.028,.4,'pino'],['obra.malla','Malla',.4,.009,.4,'polímero'],['obra.drenaje','Drenaje',.4,.021,.4,'polímero'],
 ['obra.piso','Piso preparado',.4,.037,.4,'árido'],['obra.tabique','Tabique',.016,.292,.8,'polímero'],['obra.inserto','Inserto seco',.38,.25,.38,'polímero'],
 ['obra.collar','Collar de aporca',.4,.15,.4,'pino'],['kit.separadores','Tabiques e insertos',.81,.292,.8,'polímero'],
 ['obra.plano','Plano de obra',.42,.297,.003,'papel']
])
for(let w=2;w<=4;w++)for(let d=w;d<=8;d++)alta('kit.cajon.'+w+'x'+d,'Cajón '+w+' × '+d,'Obra','08',[d*.4,.31,w*.4],'pino y acero',{w,d,estados:['piso','marco','armado','lleno']})
lista('Muebles','05',[
 ['mueble.meson','Mesón de trabajo',.6,.85,1.2,'acero negro',{t1:'meson'}],['mueble.repisa','Repisa',2,1.235,.6,'pino y acero',{t1:'repisa-fondo'}],
 ['mueble.vitrina','Vitrina',.54,.67,2.05,'madera',{t1:'vitrina-1'}],['mueble.mostrador','Mostrador',.78,1.04,2.78,'madera',{t1:'mostrador'}],
 ['mueble.exhibidor','Exhibidor',2.12,.79,1.06,'madera',{t1:'isla-1'}],['mueble.escritorio','Escritorio',.8,.76,1.8,'madera',{t1:'escritorio'}],
 ['mueble.pileta','Pileta y llave',1,1.35,.7,'porcelana',{t1:'agua'}],['mueble.caja','Caja registradora',.39,.39,.41,'acero',{t1:'caja'}],
 ['notebook','Notebook',.26,.033,.37,'aluminio',{t1:'pc'}],['mueble.aislamiento','Mesa de aislamiento',1.2,.86,.8,'acero'],
 ['mueble.lavable','Módulo lavable',1.1,.87,.65,'inoxidable'],['balanza','Balanza',.34,.16,.28,'acero y vidrio']
])
lista('Cosecha','16',[
 ['cosecha.lechuga','Manojo de hojas',.29,.13,.22,'hojas y cinta'],['cosecha.tomate','Bandeja cherry',.179,.07,.129,'cartón y fruto'],
 ['cosecha.papa','Lote de papas',.27,.12,.19,'madera y piel'],['propagacion.hijuelo','Hijuelo separado',.058,.043,.058,'pruina']
],{animaciones:['cosechar','entregar']})
lista('Restauración','14',[
 ['rescate.macetero','Macetero descascarado',.17,.15,.17,'greda'],['rescate.planta','Planta del rincón',.16,.14,.16,'tejido vivo'],
 ['limpieza.escoba','Escoba',.37,1.32,.076,'madera y cerda'],['limpieza.recogedor','Recogedor',.27,.19,.23,'ABS'],['limpieza.pano','Paño',.24,.024,.14,'microfibra'],
 ['limpieza.plumilla','Plumilla',.34,.27,.038,'goma y acero'],['limpieza.liquido','Limpiavidrios',.11,.27,.08,'PET'],
 ['limpieza.monton','Hojas y tierra',.34,.06,.26,'hojarasca'],['limpieza.residuos','Cesto',.29,.42,.29,'plástico'],
 ['pintura.rodillo','Rodillo',.289,.37,.065,'lana y acero'],['pintura.bandeja','Bandeja de pintura',.29,.047,.36,'plástico'],
 ['pintura.brocha','Brocha',.08,.23,.025,'madera y cerda'],['kit.limpieza','Kit de limpieza',.58,1.32,.41,'mixto'],
 ['kit.pintura','Paquete de pintura',.5,.26,.29,'mixto'],['kit.rodillo','Rodillo y útiles',.54,.37,.4,'mixto'],
 ['decoracion.cuadro','Cuadro recuperado',.54,.38,.046,'madera y papel'],['decoracion.estatuilla','Tórtola',.19,.16,.096,'cerámica'],
 ['decoracion.lamina','Lámina botánica',.35,.5,.003,'papel'],['patrocinio.raices','Miga de Monte · Raíces',.42,.594,.004,'papel hueso'],
 ['patrocinio.drenaje','Miga de Monte · Drenaje',.42,.594,.004,'papel hueso'],['patrocinio.furgon','Furgón Miga de Monte',3.8,2.05,1.75,'metal']
])
for(let [tipo,color] of Object.entries({cal:0xf4efe3,botella:0x20483e,greda:0xbe6847}))for(let acabado of ['mate','satinado'])
 alta('pintura.'+tipo+'.'+acabado,'Pintura '+tipo+' · '+acabado,'Restauración','14',[.23,.24,.23],acabado,{color})
for(let tipo of ['rayas','bicolor','botanica'])alta('plantilla.'+tipo,'Plantilla · '+tipo,'Restauración','14',[.37,.56,.003],'papel')
for(let tipo of ['venta','recuperacion','reservada','exhibicion'])alta('cartel.'+tipo,'Cartel · '+tipo,'Restauración','09',[.22,.093,.008],'papel y madera')
for(let i=1;i<=4;i++)alta('obra.ampliacion.'+i,'Ampliación '+i,'Expansión','17',[2.4*i,4.2,9.6],'estructura y vidrio',{pendiente:'Maqueta a escala. Falta revisión con generador de obra'})
for(let tipo of ['recuperado','restaurado','alta','sombra'])alta('techo.'+tipo,'Techo · '+tipo,'Expansión','17',[2.4,.12,4.8],'vidrio y acero')
for(let tipo of ['oca','acelga','albahaca','frutilla','aji','romero','citrico','capuchina','girasol','haworthia','sedum'])
 alta('futura.'+tipo,tipo,'Próxima colección','17',[null,null,null],'por investigar',{revision:'sin modelo',pendiente:'Segunda tanda propuesta en §17. Falta ficha botánica y aprobación'})
lista('Herramientas','05',[
 ['regadera.fina.1000ml','Regadera fina · 1 L',.3,.21,.125,'metal esmaltado',{animaciones:['regar']}],
 ['herramienta.lupa','Lupa de inspección',.175,.022,.075,'vidrio y latón'],
 ['mejora.riego','Riego delegado',.345,.22,.25,'polímero y cobre']
])
alta('abono.hierro','Abono de hierro','Cuidados','13',[.14,.215,.075],'papel metalizado',{tipo:'hierro',animaciones:['saco']})
alta('cartel.horario','Horario','Restauración','14',[.32,.19,.025],'madera pintada')
alta('tuberculo.papa','Papas con yemas · 4','Semillero','07',[.2,.085,.15],'piel con ojos')
alta('aspersor.agua','Aspersor · 500 mL','Herramientas','16',[.175,.246,.121],'ABS',{t1:'spray',contacto:[0,.179,0],animaciones:['pulverizar']})
// Cruce de códigos comerciales y componentes visuales. Sin dependencias de A.
export const equivalencias={
 'bandeja.3x4':'bandeja.12','juego.cacao.9':'macetero.cacao.9u',
 'funda.trenza.180mm':'macetero.trenza.1000ml','funda.trenza.250mm':'macetero.trenza.3000ml','funda.trenza.330mm':'macetero.trenza.6000ml',
 'plato.redondo':'plato.basalto.6000ml','herramienta.tutor':'tutor.tomate','regadera.roseta.4000ml':'regadera.4000ml',
 'cubeta.balde':'balde.10000ml','obra.clavos':'obra.clavos.50u','obra.insertos':'kit.separadores',
 'sanidad.pulgon':'sanidad.insecticida.500ml','sanidad.acaros':'sanidad.acaricida.500ml','sanidad.oidio':'sanidad.fungicida.500ml',
 'cartel.patrocinio':'patrocinio.raices','mejora.balanza':'balanza','mejora.lavable':'mueble.lavable','mejora.sombra':'techo.sombra',
 'kit.cajon':'kit.cajon.2x2','paquete.cata':'cata.caja'
}
for(let i=1;i<=4;i++)equivalencias['ampliacion.'+i]='obra.ampliacion.'+i
for(let k of ['regleta','panel','hps','pinza'])equivalencias['foco.'+k]='luz.'+k
for(let k of ['limpieza','pintura','rodillo'])equivalencias['restauracion.'+k]='kit.'+k
for(let k of ['crecimiento','floracion','potasio'])equivalencias['abono.'+k]='abono.'+k+'.1000g'
export const porSku=new Map(manifiesto.map(x=>[x.sku,x]))

for(let o of manifiesto)o.skuVisual=o.sku
for(let [a,k] of Object.entries(equivalencias)){
 const o=porSku.get(k)
 o.skuComercial=a;porSku.set(a,o)
}
