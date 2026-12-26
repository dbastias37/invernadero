// Los índices son parte de los pedidos y las partidas. Añadir al final.
export const macetas=[
 ['Pellín','Roble',0xbf7943,'tablas',.31,4,7490],
 ['Quillay','Pino miel',0xe0a15a,'patas',.43,2,8490],
 ['Lenga','Madera clara',0xe4bd86,'esquina',.34,4,8290],
 ['Alerce','Madera tostada',0x83492e,'duelas',.36,14,8990],
 ['Puerto','Madera pintada',0x4b7872,'patas',.48,3,8790],
 ['Cantera','Cemento',0xaaa69d,'liso',.32,0,7690],
 ['Basalto','Hormigón negro',0x484748,'canal',.38,3,8690],
 ['Duna','Cemento arena',0xd7b995,'estrias',.34,27,8490],
 ['Mármol','Terrazo',0xe2d5bc,'pie',.29,0,9990],
 ['Obsidiana','Fibra de vidrio',0x272829,'pie',.37,0,9290],
 ['Niebla','Fibra de vidrio',0xdddeda,'canal',.28,1,8490],
 ['Junco','Fibra tejida',0x514840,'cesto',.29,10,7190],
 ['Totora','Ratán sintético',0xc3975e,'cesto',.34,8,7890],
 ['Pomaire','Greda',0xbf5737,'labio',.30,2,6190],
 ['Surcos','Greda roja',0x9f4733,'estrias',.32,16,6890],
 ['Salitre','Greda engobada',0xd68c62,'canal',.26,4,6690],
 ['Limón','Resina',0x99bb35,'labio',.235,9,4590],
 ['Teja','Resina',0xd96343,'labio',.255,12,4690],
 ['Caleta','Cerámica azul',0x28657a,'estrias',.33,21,9590],
 ['Canelo','Acero corten',0x9a4a32,'esquina',.405,2,10590]
].map(([nombre,material,color,forma,h,n,precio],i)=>({i,nombre,material,color,forma,h,n,precio}))

// Trama, número de vanos, espesor del listón y remate superior.
export const paneles=[
 ['Laurel',0xe5bf87,'rombo',5,7,.024,'arco',6490],
 ['Arrayán',0xa36940,'rombo',6,9,.022,'recto',5790],
 ['Nogal',0x76432b,'rombo',7,8,.024,'recto',6190],
 ['Acordeón',0xa65b32,'rombo',6,4,.018,'libre',4890],
 ['Sombra',0x72462e,'rombo',8,11,.026,'recto',7690],
 ['Parrón',0xc0834a,'rombo',4,6,.032,'arco',6790],
 ['Cumbre',0x45645d,'rombo',5,9,.023,'pico',6990],
 ['Río',0xe6d3b8,'rombo',4,8,.022,'onda',7390],
 ['Terraza',0xd1a571,'persiana',2,14,.052,'recto',8990],
 ['Aromo',0xbb7340,'persiana',3,11,.074,'recto',7890],
 ['Sauce',0x865032,'persiana',2,9,.08,'arco',8290],
 ['Litoral',0x6d8584,'cuadro',4,7,.025,'recto',5990],
 ['Álamo',0xe6c490,'cuadro',6,5,.032,'arco',6590],
 ['Cobre',0xb96d46,'cuadro',7,10,.012,'pico',7490],
 ['Forja',0x313934,'cuadro',5,8,.012,'arco',8390],
 ['Claustro',0xefe0bb,'cuadro',3,6,.03,'onda',7990],
 ['Huerta',0x996136,'abanico',5,7,.023,'arco',6590],
 ['Sol',0xc89960,'abanico',7,5,.017,'pico',6890],
 ['Viña',0x6f4032,'abanico',4,8,.027,'recto',5890],
 ['Pérgola',0x394f46,'rombo',6,6,.019,'onda',7790]
].map(([nombre,color,trama,n,m,grosor,remate,precio],i)=>({i,nombre,color,trama,n,m,grosor,remate,precio,
 alto:1.22+(i%4)*.105}))

export function producto(maceta,panel){
 const m=macetas[maceta],p=paneles[panel]
 if(!m&&!p)return
 const nombre=m&&p?m.nombre+' + '+p.nombre:m?'Jardinera '+m.nombre:'Panel '+p.nombre
 return {id:'jardin.'+(maceta??'x')+'.'+(panel??'x'),maceta,panel,nombre,
  categoria:'Jardineras',extra:true,maximo:8,precio:(m?.precio||0)+(p?.precio||0),
  detalle:[m?.material,m&&'Hasta 3 plantas',p&&'Celosía de '+p.trama,p&&'2 ganchos para macetas aéreas'].filter(Boolean).join(' · '),
  donde:'Rueda · Jardineras · Interior o vereda'}
}
export function decodificar(id){
 const match=/^jardin\.(x|1?\d)\.(x|1?\d)$/.exec(id)
 if(!match)return
 const q=producto(...match.slice(1).map(n=>n==='x'?null:+n))
 if(q?.id===id)return q
}
export function recibir(s,q){
 const serie=()=>s.serieJardin=(s.serieJardin||0)+1
 const base=q.maceta==null?null:serie(),soporte=q.panel==null?null:serie()
 const f={id:base??soporte,maceta:q.maceta??null,panel:q.panel??null,soporte,vasos:[null,null]}
 ;(s.jardineras??=[]).push(f)
 return f
}
export const lugar=(f,j)=>'jardin-'+(j<3?f.id:f.soporte)+'-'+j
export const jardin=k=>/^jardin-\d+-[0-4]$/.test(k)
export const raizComun=k=>jardin(k)&&+k.at(-1)<3
export const plazas=f=>[0,1,2,3,4].filter(j=>j<3?f.maceta!=null:f.vasos[j-3]!=null).map(j=>lugar(f,j))
export function unidad(s,k){
 if(!jardin(k))return
 const j=+k.at(-1)
 return s.jardineras?.find(f=>(j<3?f.maceta!=null:f.panel!=null)&&lugar(f,j)===k)
}
export function factorRaiz(s,k){
 if(!raizComun(k))return 1
 const prefijo=k.slice(0,-1)
 const vecinas=[0,1,2].filter(j=>prefijo+j!==k&&s.plantas[prefijo+j]).length
 // La porción accesible de cada raíz es inversa a la ocupación. Una
 // elasticidad menor que uno amortigua la penalización de compartir suelo.
 return Math.pow(1+vecinas,-.25)
}
