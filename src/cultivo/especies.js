import casos from '../../prompts/casos.json' with {type:'json'}

// El único texto hortícola es «naturaleza». Todas las cifras son del simulador.
const datos = {
  lactuca_sativa_hoja: {
    nombre:'Lechuga de hoja', latin:'Lactuca sativa', fuentes:['B6','L1'],
    naturaleza:'Prefiere el fresco. Puedes cortar hojas exteriores y dejar el centro para que vuelva a crecer.',
    gesto:'Afirmar apenas', mm:[0,2], germen:[60,82], agua:[55,80], luz:[12,17],
    temp:[14,22], ph:[6,7], alimento:[34,18,24,16], aire:54, aviso:60,
    cuidado:'Si las hojas pierden firmeza, toca la tierra antes de regar.', vivo:'Roseta para trasplante',
    hitos:[['hojas de corte',9]], producto:'manojo', ciclo:240, mineral:0
  },
  tagetes_patula: {
    nombre:'Tagete francés', latin:'Tagetes patula', fuentes:['B9'],
    naturaleza:'Con sol abundante da más flores. Sus cabezuelas se abren por encima del follaje dividido.',
    gesto:'Cubrir con mezcla fina', mm:[2,5], germen:[55,75], agua:[40,70], luz:[14,20],
    temp:[17,26], ph:[5.8,7], alimento:[22,22,30,18], aire:58, aviso:80,
    cuidado:'Si hay mucha hoja y pocos botones, revisa el nitrógeno.', vivo:'Plantín o botón',
    hitos:[['botón',12],['flor abierta',15]], producto:'flor', ciclo:180, mineral:0
  },
  solanum_tuberosum_tps: {
    nombre:'Papa TPS', latin:'Solanum tuberosum', fuentes:['B4','B5'],
    naturaleza:'Esta es semilla botánica verdadera. Los tubérculos se forman bajo tierra en estolones. La aporca evita exponerlos al sol.',
    gesto:'Enterrar la semilla TPS', mm:[3,6], germen:[57,78], agua:[45,75], luz:[16,24],
    temp:[16,23], ph:[5.2,6.6], alimento:[25,21,32,20], aire:55, aviso:83,
    cuidado:'Para producir, deja espacio bajo el tallo y agrega un collar de aporca.', vivo:'Plantín de semilla',
    hitos:[['tuberización',14],['engorde',19],['tubérculos',24]], producto:'papas', ciclo:0, mineral:0
  },
  solanum_lycopersicum_cherry: {
    nombre:'Tomate cherry', latin:'Solanum lycopersicum', fuentes:['B7','L1'],
    naturaleza:'Necesita sol y humedad regular. El soporte depende de la variedad y del peso de los racimos.',
    gesto:'Tapar el surco', mm:[4,7], germen:[60,80], agua:[50,75], luz:[20,30],
    temp:[19,27], ph:[5.8,7], alimento:[28,22,34,21], aire:57, aviso:78,
    cuidado:'Cuando asome el racimo revisa el agua, el tutor y después el potasio.', vivo:'Plantín para replantar',
    hitos:[['flor',16],['fruto verde',20],['fruto maduro',24]], producto:'racimo', ciclo:480, mineral:0
  },
  echeveria_elegans: {
    nombre:'Echeveria', latin:'Echeveria elegans', fuentes:['B10','B11'],
    naturaleza:'La semilla necesita una superficie ligeramente húmeda. La roseta de hojas carnosas agradece claridad y drenaje.',
    gesto:'Presionar en superficie', mm:[0,0], germen:[56,73], agua:[15,35], luz:[12,20],
    temp:[18,27], ph:[5.8,7.2], alimento:[12,15,17,10], aire:72, aviso:195,
    cuidado:'Deja secar entre riegos una vez formada la roseta. Vigila si se estira.', vivo:'Roseta compacta',
    hitos:[['roseta',23],['hijuelo',30]], producto:'hijuelo', ciclo:420, mineral:.6
  },
  lavandula_angustifolia: {
    nombre:'Lavanda', latin:'Lavandula angustifolia', fuentes:['B8'],
    naturaleza:'Subarbusto de sol. El exceso de agua en las raíces es especialmente problemático cuando hay poco drenaje.',
    gesto:'Espolvorear una capa leve', mm:[0,3], germen:[52,72], agua:[20,45], luz:[18,25],
    temp:[17,26], ph:[6.4,7.8], alimento:[14,16,20,12], aire:68, aviso:153,
    cuidado:'Comprueba que la base se seque y el plato quede vacío.', vivo:'Mata en maceta drenante',
    hitos:[['ramificación',25],['espiga',30]], producto:'espiga', ciclo:300, mineral:.4
  }
}
export const fuentes={
  "B4": "https://potatobreeding.cals.wisc.edu/wp-content/uploads/sites/1430/2025/04/Potato-Breeding-Report-2024.pdf#page=4",
  "B5": "https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-potatoes",
  "B6": "https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-lettuce-endive-and-radicchio",
  "B7": "https://es.extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-tomatoes",
  "B8": "https://www.rhs.org.uk/plants/lavender/growing-guide/",
  "B9": "https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/marigolds",
  "B10": "https://www.rhs.org.uk/plants/6226/echeveria-elegans/details",
  "B11": "https://terropia.com/docs/flowers/echeveria",
  "L1": "https://www.pubs.ext.vt.edu/content/dam/pubs_ext_vt_edu/spes/spes-720/SPES-720.pdf#page=3",
  "S1": "https://extension.umn.edu/garden-and-home/yard-and-garden/yard-and-garden-insects/insects-on-indoor-plants",
  "S2": "https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-minnesota/yard-and-garden-problems/powdery-mildew-flower-garden"
}
export const limitar=(n,a=0,b=1)=>Math.max(a,Math.min(n,b))
export const suma=xs=>xs.reduce((a,b)=>a+b,0)
export const centro=([a,b])=>(a+b)/2
export function banda(x,[a,b,c,d]){
  return x>=b && x<=c ? 1 : limitar(x<b?(x-a)/(b-a):(d-x)/(d-c))
}
export const etapas=['radícula','emergencia','cepellón','establecimiento','arraigo']
function ficha({id,fasesSeg}){
  const f=datos[id]
  const alCajon=suma(fasesSeg.slice(0,3)), elegir=suma(fasesSeg.slice(0,4))
  let anterior=elegir
  const ruta=f.hitos.map(([nombre,min])=>{
    const seg=min*60-anterior
    anterior=min*60
    return {nombre,seg}
  })
  const fases=[...etapas,...ruta.map(r=>r.nombre)].map((nombre,i)=>{
    const [a,b]=i<3?f.germen:f.agua, [l,h]=f.luz, [t,u]=f.temp, [p,q]=f.ph
    const [N,P,K,micro]=f.alimento.map((n,j)=>Math.round(n*(i<2?.42:i===2?.68:
      i>=5&&j===2&&['papas','racimo'].includes(f.producto)?1.35:1)))
    const nutrientes=n=>[0,n,82,106]
    return {nombre,seg:i<5?fasesSeg[i]:ruta[i-5].seg,
      medio:i<3?'Almácigo fino o disco':f.mineral?'Mezcla mineral drenante':'Base de huerto',
      profundidadMm:i===0?f.mm:null,humedad:[Math.max(0,a-35),a,b,105],
      luz:i===0?null:[0,i<3?l*.6:l,i<3?h+2:h,h+14],
      pico:i<3?510:750,oscuridadH:i<3?5:6,
      temp:[t-11,t,u,u+12],aire:[0,f.aire,100,101],ph:[p-1.5,p,q,q+1.5],
      N:nutrientes(N),P:nutrientes(P),K:nutrientes(K),micro:nutrientes(micro),
      pausa:i===2?'lista_para_cajon':i===3?'lista_para_enmacetar':i===4?'apta_venta':
        i===4+ruta.length?'lista_cosecha':null}
  })
  return [id,{...f,id,alCajon,elegir,venta:suma(fasesSeg),fases,
    esperas:{sembrar:0,extraer:alCajon,decidir:elegir,vender:suma(fasesSeg),cosechar:anterior}}]
}
export const especies=Object.fromEntries(casos.especies.map(ficha))
export function azar(clave){
  let a=173
  for(const c of String(clave)) a=Math.imul(a^c.charCodeAt(),16777619)
  a=Math.imul(a^(a>>>16),0x45d9f3b)
  return ((a^(a>>>16))>>>0)/4294967296
}
export function sortear(lote,clave,guiada){
  const sel=lote.linea==='seleccion', tasa=lote.viabilidad??(sel?.97:.88)
  const viable=guiada||azar(clave+'/nacer')<tasa
  return {viable,guiada,vigor:guiada?1:lote.vigor??((sel?1:.88)+azar(clave+'/vigor')*(sel?.12:.2)),
    rasgo:viable&&!guiada&&azar(clave+'/porte')<(sel?.02:.08)?'irregular':'normal',
    variacion:(azar(clave+'/forma')-.5)*(sel?.38:1),semillaVisual:Math.floor(azar(clave+'/vista')*4294967296)}
}
