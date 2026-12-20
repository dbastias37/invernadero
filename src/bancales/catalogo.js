// Dimensiones de la pieza en metros, capacidad útil en mililitros.
export const lineas=[
 ['greda','Greda',[350,350,.116,.108],[1000,1000,.157,.141],[3000,1990,.212,.193]],
 ['basalto','Basalto',[1000,3490,.149,.125],[3000,4990,.205,.188],[6000,6890,.257,.219]],
 ['trenza','Trenza',[0,3990,.19,.149],[0,4990,.252,.2],[0,6990,.322,.247]],
 ['pliegue','Pliegue',[700,4990,.155,.09],[1500,6490,.197,.115]],
 ['surco','Surco',[1000,6990,.144,.131],[3000,8990,.199,.18],[8000,11990,.27,.234]],
 ['cacao','Cacao',[1000,1290,.155,.131]],
 ['patio','Patio',[20000,5990,.367,.342],[35000,8990,.44,.421]]
]
export const macetas=lineas.flatMap(([tipo,nombre,...modelos])=>modelos.flatMap(([ml,precio,w,h],v)=>
 Array.from({length:tipo==='cacao'?9:2},(_,i)=>({
  tipo,nombre,ml,precio,w,h,v,id:tipo+'-extra-'+(ml||w*1000)+'-'+i
 }))))
export const porId=new Map(macetas.map(p=>[p.id,p]))
export const maxBancales=16
export const clave=(n,i)=>'sector-B'+n+'-'+i
export const detectar=k=>/^sector-B([1-9]\d?)-(\d{1,2})$/.exec(k)
export function cotizar(w,d,martillo=false){
 if(!Number.isInteger(w)||!Number.isInteger(d)||Math.min(w,d)<2||Math.min(w,d)>4||Math.max(w,d)>8)return null
 const n=w*d,p=2*(w+d),clavos=Math.ceil((8*p+8)/50),sacos=Math.ceil(105*n/100)
 const total=p*1800+clavos*1800+n*2700+sacos*9990+8500+(martillo?8990:0)
 return {n,p,clavos,sacos,total}
}
// Un trazado que envuelve por completo un bancal vacío reutiliza el
// perímetro, drenaje, piso y reserva anteriores. Se cobra el nuevo despacho.
export function ampliable(s,{w,d,x,z}){
 return s.medio?.bancales?.find(b=>b.paso===6&&w*d>b.w*b.d&&
  Math.abs(b.x-x)<=(w-b.w)*.2+.001&&Math.abs(b.z-z)<=(d-b.d)*.2+.001&&
  !Array.from({length:b.w*b.d},(_,i)=>clave(b.n,i)).some(k=>s.plantas[k]||s.medio.suelos[k]))
}
export function presupuesto(s,b,agregarMartillo){
 const kit=cotizar(b.w,b.d,agregarMartillo)
 if(!kit)return null
 const previo=ampliable(s,b)
 if(previo){
  const uso=cotizar(previo.w,previo.d)
  kit.total-=uso.total-8500
  kit.sacos-=uso.sacos
  kit.amplia=previo.n
 }
 return kit
}
export const mismaForma=(b,original)=>b.w*b.d===original.w*original.d&&Math.min(b.w,b.d)===Math.min(original.w,original.d)
export function compatible(b,compra,kit){
 if(!compra)return true
 const original=compra.plano||compra
 // Los envíos antiguos solo guardaban el precio hasta abrir la caja.
 return (original.w==null||mismaForma(b,original))&&
  (original.amplia===undefined||(kit.amplia||0)===original.amplia)&&kit.total<=compra.precio
}
export function encargar(s,m,orden){
 const {w,d,x,z}=orden
 const kit=presupuesto(s,orden,!m.martillo&&!m.kit&&!orden.tieneMartillo)
 if(!kit||![x,z].every(Number.isFinite)||x-.2*w<8.49||x+.2*w>29.9||z-.2*d<.1||z+.2*d>8)return {error:'Rectifica las esquinas del plano.'}
 const lista=m.bancales??=[]
 if(!kit.amplia&&lista.length>=maxBancales)return {error:'Ya hay dieciséis bancales en esta sede.'}
 if(lista.some(b=>b.n!==kit.amplia&&Math.abs(b.x-x)<.2*(w+b.w)&&Math.abs(b.z-z)<.2*(d+b.d)))return {error:'Ya hay un bancal en ese lugar.'}
 const pago=s.kitPagado
 if(pago){
  if(!compatible(orden,pago,kit))return {error:'El kit no cubre ese plano. Vuelve al trazado original.'}
  delete s.kitPagado
 }else{
  if(s.saldo<kit.total)return {error:'Saldo insuficiente para el kit y el despacho.'}
  s.saldo-=kit.total
 }
 const n=kit.amplia||lista.length+1
 lista[n-1]={n,x,z,w,d,paso:0,sacos:kit.sacos}
 m.martillo=true
 return {mensaje:'Kit entregado · Toma el martillo del escritorio.'}
}
