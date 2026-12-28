// Cada colección tiene su propio surtido. Un precio de lista siempre está en CLP.
// La campaña y el calendario son las únicas entradas del sorteo.
const flores = [
 ['Verano en flor','O001 O002 O003 O004 O005 O009',10,2],
 ['Aromas de patio','O021 O033 O034 O036 F055 F056 F057',8,1],
 ['Sol de balcón','F030 F031 F032 F033 F034 F035 F038',12,3],
 ['Hojas de ensalada','F001 F002 F006 F011 F012 F101 F102',20,'par'],
 ['En tonos violeta','O021 O016 O035 O046 O051 O093 O101',15,'par'],
 ['Huerta bajo tierra','F019 F020 F021 F022 F023 F024 F025',10,2],
 ['Rosetas y cascadas','X020 X050 X051 X052 X053 O095 X001',8,1],
 ['Ramos de verano','O001 O002 O004 O005 O008 O011 O053 O058',12,3],
 ['Verdes de ventana','O082 O076 O077 O078 O079 O083 O087 O096 X001',18,'par'],
 ['Rosetas de colección','X001 X002 X003 X004 X005 X006 X008 X009',10,2],
 ['Sabor a huerta','F001 F014 F030 F038 F042 F045',7,1],
 ['Hora del té','O021 F059 F060 F027 F073 F074',20,'par'],
 ['Amarillos y naranjas','O001 O002 O003 O014 O018 O029 O045 O059',9,2],
 ['Cosecha de otoño','F019 F024 F046 F047 F078 F081 F091 F093',12,3],
 ['Contrastes de follaje','O082 O084 O085 O087 O092 O094 O095 X045 O021',7,1],
 ['Rincón de desierto','X001 X061 X062 X063 X064 X065 X072 X077 X088',20,'par'],
 ['Hierbas y hojas','F001 F006 F007 F008 F010 F038 F055 F059',10,2],
 ['Jardín de abejas','O021 O002 O003 O024 O025 F056 F057',8,1],
 ['De la mata al plato','F030 F034 F036 F042 F045 F049 F050 F061',16,'par'],
 ['Jardín de piedras','X001 X007 X045 X046 X047 X055 X056 X057 X058',12,3],
 ['Flores de borde','O001 O003 O006 O007 O012 O015 O028 O030',18,'par'],
 ['Tomates y trepadoras','O082 O017 O027 O035 O060 O083 O101 F095 F030',8,1],
 ['La hora del aperitivo','F030 F031 F033 F038 F061 F073 F094 F096',10,2],
 ['Hojas carnosas','X020 X021 X022 X023 X024 X025 X026 X028 X029 X001',12,3],
 ['A pleno sol','O001 O002 O009 O013 O014 O029 X030 X031',7,1],
 ['Colores de feria','F001 F003 F013 F014 F030 F032 F041 F061',12,3],
 ['Aromas del Mediterráneo','O021 F038 F055 F056 F057 F058 F073 F094',9,2],
 ['Un rincón fresco','O082 O080 O083 O090 O091 O096 O097 X049 F001',8,1],
 ['Días de terraza','F030 O022 O023 O026 O032 O039 O038 F073',20,'par'],
 ['Raíces y bulbos','F019 F013 F014 F017 F018 F026 O044 O045 O046',8,1],
 ['Formas de desierto','X001 X038 X039 X041 X043 X048 X073 X079 X081',10,2],
 ['Flores y tallos colgantes','X020 O023 O082 O095 X016 X052 X091 O001',18,'par']
]
const jardineras = [
 ['Maderas del bosque','0 1 2 3 4',9,1],['Grises de terraza','5 6 7 8 10',8,2],
 ['Gredas del valle','13 14 15',10,1],['Cestería y fibras','9 10 11 12',18,'par'],
 ['Un patio de color','4 16 17 18',8,1],['Vetas al natural','0 2 3 19',20,'par'],
 ['Tonos de arena','1 7 11 12 15',10,2],['Terraza industrial','5 6 9 19',7,1],
 ['Azul y terracota','13 14 17 18',16,'par'],['Piedra y mármol','5 7 8',9,1],
 ['Líneas modernas','6 9 10 16 19',9,2],['Un balcón de madera','0 1 3 4',8,1],
 ['Marfil y niebla','2 8 10 15',18,'par'],['Texturas tejidas','11 12',7,1],
 ['Colores de la costa','4 7 15 18',10,2],['Tonos de arcilla','13 14 17 19',8,1]
]
const paneles = [
 ['Rombos de madera','0 1 2 3 4',8,1],['Arcos del jardín','0 5 9 19',10,2],
 ['Persianas de terraza','8 9 10',8,1],['En cuadrícula','11 12 13 14 15',16,'par'],
 ['Abanicos del patio','16 17 18',9,1],['Líneas del sur','4 6 10 15 19',9,2],
 ['Celosías claras','0 3 7 12 16',7,1],['Vides y parrones','5 6 13 17 18',18,'par']
]
const aereas = [
 ['Por encima del jardín','0 1 2 3 4 5 6 7 8 9',7,1],
 ['Paredes con vida','30 31 32 33 34 35 36 37 38 39 40 41 42 43 44',9,2],
 ['Tríos suspendidos','20 21 22 23 24 25 26 27 28 29 40 41 42 43 44',8,1],
 ['Cerámica al aire','0 5 10 15 20 25 30 35 40',16,'par'],
 ['Lino y yute','1 3 6 8 11 13 16 18 21 23 26 28 31 33 36 38 41 43',7,1],
 ['En verde salvia','2 7 12 17 22 27 32 37 42',9,2],
 ['Nidos y colmenas','0 1 2 3 4 35 36 37 38 39',8,1],
 ['Cascadas de techo','15 16 17 18 19 20 21 22 23 24',18,'par']
]
function coleccion(tipo,datos){
 return datos.map(([titulo,lista,pct,min],i)=>{
  const claves=lista.split(' ')
  const etiqueta=min==='par'?pct+'% en la 2ª unidad':pct+'% de descuento'+(min>1?' desde '+min+' unidades':'')
  const alcance={flor:'Plantas y semillas',jardín:'Jardineras con o sin panel',panel:'Paneles por separado',aérea:'Macetas aéreas y colgantes'}[tipo]
  return {codigo:tipo+'-'+i,titulo,claves,tipo,pct:+pct,min,etiqueta,alcance}
 })
}
export const diarias=[...coleccion('flor',flores),...coleccion('jardín',jardineras)]
export const semanales=[...coleccion('panel',paneles),...coleccion('aérea',aereas)]

// Una baraja por ciclo. Reabrir el notebook o cargar otra vez la partida
// conserva la misma vidriera. Separar el inicio de cada ciclo evita repeticiones.
function sacar(lista,semilla,turno){
 const lote=Math.floor(turno/lista.length)
 let s=2166136261
 for(const c of semilla+'/'+lote)s=Math.imul(s^c.charCodeAt(0),16777619)
 const orden=lista.slice()
 for(let n=orden.length-1;n>0;n--){
  s=(Math.imul(s,1664525)+1013904223)>>>0
  const j=Math.floor((s/4294967296)*(n+1))
  ;[orden[n],orden[j]]=[orden[j],orden[n]]
 }
 // Cada ciclo comienza y termina en departamentos diferentes.
 const primero=lista[0].tipo
 const colocar=(i,pred)=>{
  const j=orden.findIndex(pred)
  ;[orden[j],orden[i]]=[orden[i],orden[j]]
 }
 colocar(0,x=>x.tipo===primero&&(primero==='panel'||x.claves[0].startsWith('O')))
 colocar(orden.length-1,x=>x.tipo!==primero)
 return orden[turno%orden.length]
}
export function agenda({id,dia}){
 const n=Math.max(1,Math.floor(dia||1)),sem=Math.floor((n-1)/7)
 return [
  {...sacar(diarias,id+'/día',n-1),desde:n,hasta:n,periodo:'Oferta del día'},
  {...sacar(semanales,id+'/semana',sem),desde:sem*7+1,hasta:sem*7+7,periodo:'Esta semana'}
 ]
}
export function incluye(p,q){
 const [familia,m,panel]=q.id.split('.')
 if(p.tipo==='flor')return p.claves.includes(q.clave||familia.split('-')[0])
 if(p.tipo==='aérea')return familia==='aerea'&&p.claves.includes(m)
 if(familia!=='jardin')return false
 return p.tipo==='panel'?m==='x'&&p.claves.includes(panel):p.claves.includes(m)
}
export const condiciones=p=>p.alcance+' · '+p.etiqueta+(p.min==='par'?' de menor precio por cada par':'')+' · '+(p.desde===p.hasta?'Solo hoy, día '+p.hasta:'Días '+p.desde+' a '+p.hasta)
export const sello=p=>p.min==='par'?'2ª −'+p.pct+'%':(p.min>1?p.min+'+ ':'')+'−'+p.pct+'%'
// Unidades individuales. El mismo cálculo determina el total y cada reintegro.
export function cotizar(unidades,ofertas){
 const pagos=unidades.map(q=>q.precio),aplicadas=[]
 for(const p of ofertas){
  const indices=unidades.map((_,i)=>i).filter(i=>incluye(p,unidades[i]))
  if(indices.length<(p.min==='par'?2:p.min))continue
  let ahorro=0
  // Formamos parejas de mayor a menor. La última unidad impar queda a precio de lista.
  if(p.min==='par')indices.sort((a,b)=>pagos[b]-pagos[a])
  indices.forEach((i,k)=>{
   if(p.min==='par'&&k%2===0)return
   const monto=Math.round(unidades[i].precio*p.pct/100)
   pagos[i]-=monto
   ahorro+=monto
  })
  if(ahorro)aplicadas.push({codigo:p.codigo,titulo:p.titulo,ahorro})
 }
 const subtotal=unidades.reduce((s,q)=>s+q.precio,0)
 const total=pagos.reduce((s,v)=>s+v,0)
 return {pagos,subtotal,total,ahorro:subtotal-total,aplicadas}
}


// Ubicación de cada producto en las fotografías, en porcentaje del banner.
export function escena(p){
 const familia=p?.tipo==='jardín'?'jardín':p?.claves[0]?.[0]
 if(familia==='F')return {fila:0,puntos:[['F030',55,48],['greda',66,81],['F001',78,45]]}
 if(familia==='X')return {fila:1,puntos:[['X001',56,37],['greda',58,78],['X020',78,53]]}
 if(familia==='jardín')return {fila:2,puntos:[['j0',48,56],['O001',70,55],['p0',87,39]]}
 return {fila:-1,puntos:[['O005',52,34],['greda',56,76],['O001',70,47]]}
}
