// El SKU conserva la receta completa en la cesta, el reparto y el guardado.
const telas=['Cerámica','Yute','Lino','Algodón','Plástico']
const tintes=['Marfil','Canela','Salvia','Crudo','Lago']
const formas=['Nido','Cáliz','Órbita','Canal','Cascada','Constelación','Bolsillo','Colmena','Jardín']
const nombres=[
 'Alba Vicuña Laurel Copo Bruma','Luna Trigal Ladera Duna Laguna','Perla Avena Peumo Nube Glaciar',
 'Loto Espiga Sauce Velo Caleta','Rocío Mimbre Ciprés Seda Cauce','Trébol Raíces Helecho Copihue Río',
 'Gota Avellana Menta Vainilla Estero','Panal Miel Polen Néctar Abejorro','Patio Arcilla Bosque Encaje Fiordo'
]
export const macetas=formas.flatMap((forma,j)=>telas.map((material,t)=>{
 const i=j*5+t,pared=j>=6,n=[4,5,8].includes(j)?3:1
 const r=[.111,.099,.117,.101,.086,.087,.102,.108,.084][j]
 return {i,j,t,forma,material,n,pared,r,h:[.154,.193,.164,.161,.129,.145,.17,.197,.119][j],
  color:[0xf6e8d3,0xc99762,0x92aea0,0xfff4dd,0x447780][t],tinte:tintes[t],
  nombre:forma+' '+nombres[j].split(' ')[t],precio:([4190,2790,3190,2990,1490][t]+j*200)}
}))
const fibras=['Algodón','Sisal','Yute','Lino','Cáñamo']
const tonos=['Natural','Musgo','Coral','Noche','Mostaza','Arcilla','Petróleo','Lavanda','Cobre','Marfil']
export const cuerdas=fibras.flatMap((f,i)=>tonos.map((tono,j)=>({
 nombre:f+' · '+tono,color:[0xdfc6a0,0x647347,0xc66852,0x303236,0xe3af42,0x9e543c,0x346c70,0x9985aa,0xad7349,0xfff5d7][j],
 radio:[.0047,.0036,.005,.0031,.004][i],vueltas:10+4*i,precio:890+i*200+j*40
})))
export const trenzas=['Cordón doble','Espiral','Trenza plana','Rombos','Macramé','Red con flecos']
export const anillos=['Circular','Óvalo','Cuadrado','Triángulo','Hexagonal','Doble','Gota','Octógono','Sol','Eslabón']
export const metales=['Latón','Acero','Cobre','Nogal','Bambú','Hierro']
export const diametros=[4,6,8,10,12]
export const modos=['Con maceta','Solo colgante','Solo maceta']
export const inicial={c:9,b:4,a:0,m:0,d:1,u:0}
export function producto(i,config=inicial){
 const p=macetas[i],{c,b,a,m,d,u}=config
 const precio=(u===2?0:cuerdas[c].precio+b*250+590+a*80+m*130+d*120)+(u===1?0:p.precio*p.n)
 const id=['aerea',i,c,b,a,m,d,u].join('.')
 return {id,i,c,b,a,m,d,u,precio,nombre:p.nombre+(u===1?' · Colgante':u===2?' · Recambio':''),categoria:'Aéreas',
  donde:'Rueda de herramientas · Aéreas',extra:true,maximo:8,
  detalle:[p.pared?'Pared':'Techo',modos[u],p.material,p.n+' plaza'+(p.n>1?'s':'')].join(' · ')}
}
export function decodificar(id){
 const [tipo,...v]=String(id).split('.'),[i,c,b,a,m,d,u]=v.map(Number)
 if(tipo!=='aerea'||v.length!==7||!v.every((x,j)=>/^(0|[1-9]\d?)$/.test(x)&&+x<[45,50,6,10,6,5,3][j]))return
 return producto(i,{c,b,a,m,d,u})
}
export const colgantes=['O082','O083','O095','X020','X050','X051','X052','X053','X091']
export const suculenta=k=>/^X0(0[1-9]|[12]\d|[34]\d|5[0-9]|60)$/.test(k)
export const compatible=(i,k)=>colgantes.includes(k)||!!macetas[i]?.pared&&suculenta(k)
export const lugar=(id,j)=>'aerea-'+id+'-'+j
export function hueco(s,k){
 const a=/^aerea-(\d+)-(\d)$/.exec(k)
 if(!a)return
 const f=s.aereas?.find(x=>x.id===+a[1]),j=+a[2]
 if(f&&j<f.vasos.length)return {f,j,i:f.vasos[j]}
}
export function recibir(s,q){
 if(q.u===2){
  s.recambios??={}
  s.recambios[q.i]=(s.recambios[q.i]||0)+macetas[q.i].n
 }else{
  s.serieAerea=(s.serieAerea||0)+1
  ;(s.aereas??=[]).push({id:s.serieAerea,sku:q.id,vasos:Array(macetas[q.i].n).fill(q.u===1?null:q.i)})
 }
}
export function centros(p){
 return p.n===1?[[0,0,0]]:p.j===4?[[-.14,.36,0],[.14,0,.04],[-.14,-.36,0]]:
 [[-.258,0,0],[0,p.pared?-.12:.135,p.pared?0:.156],[.258,0,0]]
}
