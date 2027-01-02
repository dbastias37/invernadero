// Retícula en metros de mundo, +Y arriba. Independiente de Three y del reloj del juego.
// Un nodo por cruce, incluso en la costura UV de un tubo cerrado.
const h=1/120, h2=h*h
const {max,min,sqrt,exp}=Math
const peso=(x,y,z)=>sqrt(x*x+y*y+z*z)
function distancia(p,a,b){
 return peso(p[a]-p[b],p[a+1]-p[b+1],p[a+2]-p[b+2])
}
function repartir(area,p,a,b,c){
 const i=a*3,j=b*3,k=c*3
 const x=p[j]-p[i],y=p[j+1]-p[i+1],z=p[j+2]-p[i+2]
 const u=p[k]-p[i],v=p[k+1]-p[i+1],w=p[k+2]-p[i+2]
 const parte=peso(y*w-z*v,z*u-x*w,x*v-y*u)/6
 area[a]+=parte;area[b]+=parte;area[c]+=parte
}

// Costuras con libertad 0 son cinemáticas. El resto recibe un radio máximo
// de separación del molde articulado. Al lado de una costura queda menos juego.
export function crearPano({columnas:n,filas:m,cerrado=true,base,libertad,tejido,red}){
 const total=red?libertad.length:n*m
 if((!red&&(!Number.isInteger(n)||!Number.isInteger(m)||n<5||m<3))||base.length!==3*total||
    libertad.length!==total||!base.every(Number.isFinite)||!libertad.every(v=>Number.isFinite(v)&&v>=0))
  throw new RangeError('Retícula textil inválida')
 const x=new Float64Array(base),previo=x.slice(),origen=x.slice(),meta=x.slice(),guia=x.slice()
 const area=new Float64Array(total),inv=new Float64Array(total)
 const lista=[],adyacentes=Array.from({length:total},()=>[])
 function unir(a,b,tipo){
  adyacentes[max(a,b)].push(min(a,b))
  const r=distancia(x,3*a,3*b)
  if(r>1e-6&&(libertad[a]||libertad[b]))lista.push([a,b,r,tipo])
 }
 if(red){
  // Un único grafo mecánico. Cada arista cosida pesa y se resuelve una vez.
  const vistos=new Set(),vecinos=Array.from({length:total},()=>[])
  function lado(a,b,tipo){
   const k=min(a,b)*total+max(a,b)
   if(vistos.has(k))return
   vistos.add(k);unir(a,b,tipo)
   vecinos[a].push(b);vecinos[b].push(a)
  }
  for(const [a,b,c,d] of red.caras){
   lado(a,b,'ancho');lado(d,c,'ancho');lado(a,d,'largo');lado(b,c,'largo')
   unir(a,c,'sesgo');unir(b,d,'sesgo')
   repartir(area,x,a,b,d);repartir(area,x,b,c,d)
  }
  // Opuestos en torno al nodo, incluso cuando la costura cambia de dirección.
  for(let i=0;i<total;i++){
   const v=vecinos[i]
   for(let j=0;j<v.length;j++)for(let k=j+1;k<v.length;k++){
    const a=v[j],b=v[k],da=distancia(x,i*3,a*3),db=distancia(x,i*3,b*3)
    if(distancia(x,a*3,b*3)**2>da*da+db*db+da*db)unir(a,b,'flexion')
   }
  }
 }else for(let j=0;j<m;j++)for(let i=0;i<n;i++){
  const a=j*n+i,b=j*n+(i+1)%n,lado=cerrado||i<n-1
  if(lado)unir(a,b,'ancho')
  if(cerrado||i<n-2)unir(a,j*n+(i+2)%n,'flexion')
  if(j<m-2)unir(a,a+2*n,'flexion')
  if(j===m-1)continue
  unir(a,a+n,'largo')
  if(lado){
   unir(a,b+n,'sesgo');unir(b,a+n,'sesgo')
   repartir(area,x,a,b,a+n);repartir(area,x,b,b+n,a+n)
  }
 }
 const A=Uint32Array.from(lista,e=>e[0]),B=Uint32Array.from(lista,e=>e[1])
 const largo=Float64Array.from(lista,e=>e[2]),alfa=new Float64Array(lista.length)
 const multiplicador=alfa.slice(),corta=alfa.slice()
 let densidad,retencion,espesor,memoria,holgura,resto=0
 function calibrar(tela){
  for(const k of ['gramaje','mm','ancho','largo','sesgo','flexion','perdida','aire']){
   if(!Number.isFinite(tela[k])||tela[k]<0||(k==='gramaje'&&!tela[k]))throw new RangeError(k)
  }
  for(const k of ['tension','compresion'])if(tela[k]!==undefined&&!(Number.isFinite(tela[k])&&tela[k]>0))throw new RangeError(k)
  if(tela.holgura!==undefined&&(!Number.isFinite(tela.holgura)||tela.holgura<0))throw new RangeError('holgura')
  holgura=(tela.holgura??2)*.001
  densidad=tela.gramaje/1000
  retencion=exp(-h*(tela.perdida+tela.aire/densidad))
  espesor=tela.mm*.0005
  // Un material que resiste más la flexión conserva mejor el volumen del corte.
  memoria=min(2.8,max(.48,(.095/max(.001,tela.flexion))**.36))
  for(let i=0;i<total;i++)inv[i]=libertad[i]?1/(max(1e-7,area[i])*densidad):0
  for(let i=0;i<lista.length;i++){
   const tipo=lista[i][3],axial=tipo==='ancho'||tipo==='largo',valor=tela[tipo]/h2
   alfa[i]=valor/(axial?tela.tension??1:1)
   corta[i]=valor/(axial?tela.compresion??1:1)
  }
 }
 calibrar(tejido)

 // XPBD para alargamiento, diagonales y puentes de segundo vecino.
 // Estos últimos aproximan la flexión sin calcular diedros.
 function proyectar(){
  for(let e=0;e<A.length;e++){
   const a=A[e],b=B[e],i=3*a,j=3*b
   const u=x[i]-x[j],v=x[i+1]-x[j+1],w=x[i+2]-x[j+2]
   const d=peso(u,v,w)
   if(d<1e-9)continue
   const rig=d<largo[e]?corta[e]:alfa[e]
   const dl=(largo[e]-d-rig*multiplicador[e])/(inv[a]+inv[b]+rig)
   multiplicador[e]+=dl
   const f=dl*inv[a]/d,g=dl*inv[b]/d
   x[i]+=u*f;x[i+1]+=v*f;x[i+2]+=w*f
   x[j]-=u*g;x[j+1]-=v*g;x[j+2]-=w*g
  }
 }
 function contacto(k,c,suelo){
  const a=c.a,b=c.b,r=c.radio+espesor
  const u=b.x-a.x,v=b.y-a.y,w=b.z-a.z
  const dx=x[k]-a.x,dy=x[k+1]-a.y,dz=x[k+2]-a.z
  const t=min(1,max(0,(u*dx+v*dy+w*dz)/max(1e-12,u*u+v*v+w*w)))
  let q=dx-u*t,s=dy-v*t,z=dz-w*t
  const d2=q*q+s*s+z*z
  if(d2>=r*r)return
  if(d2<1e-16){
   // Punto sobre el eje. Elegir una normal perpendicular, también en una esfera.
   q=-u*v;s=u*u+w*w;z=-w*v
   if(q*q+s*s+z*z<1e-16){q=1;s=0;z=0}
  }
  // Si el suelo anularía la proyección, salir por el costado en vez de
  // dejar el nodo atrapado entre las dos superficies.
  if(a.y+t*v+s*r/peso(q,s,z)<suelo+espesor){
   const signo=w*q-u*z<0?-1:1
   q=signo*w;s=0;z=-signo*u
   if(q*q+z*z<1e-16){q=1;z=0}
  }
  const f=r/peso(q,s,z)
  x[k]=a.x+t*u+q*f;x[k+1]=a.y+t*v+s*f;x[k+2]=a.z+t*w+z*f
 }
 // Autocontacto local. Celdas de dos diámetros y ocho vecinos posibles.
 // Reutilizar los índices y consultar solo los puntos ya insertados.
 const cabecera=new Int32Array(4096),siguiente=new Int32Array(total)
 const celda=(a,b,c)=>(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791))&4095
 function separar(){
  const r=2*espesor+holgura
  if(!r)return
  const esc=.5/r
  cabecera.fill(-1)
  for(let i=0,k=0;i<total;i++,k+=3){
   const a=x[k]*esc,b=x[k+1]*esc,c=x[k+2]*esc
   const X=Math.floor(a-.5),Y=Math.floor(b-.5),Z=Math.floor(c-.5)
   for(let v=0;v<8;v++){
    const llave=celda(X+(v&1),Y+((v>>1)&1),Z+(v>>2))
    for(let j=cabecera[llave];j!==-1;j=siguiente[j]){
     const p=3*j,suma=inv[i]+inv[j]
     if(!suma)continue
     let u=x[k]-x[p],y=x[k+1]-x[p+1],w=x[k+2]-x[p+2]
     const d2=u*u+y*y+w*w
     if(d2>=r*r||adyacentes[i].includes(j))continue
     if(d2<1e-16){
      u=guia[k]-guia[p];y=guia[k+1]-guia[p+1];w=guia[k+2]-guia[p+2]
      if(u*u+y*y+w*w<1e-16)u=1
     }
     const f=(r-sqrt(d2))/(suma*peso(u,y,w)),fi=inv[i]*f,fj=inv[j]*f
     x[k]+=u*fi;x[k+1]+=y*fi;x[k+2]+=w*fi
     x[p]-=u*fj;x[p+1]-=y*fj;x[p+2]-=w*fj
    }
   }
   const llave=celda(Math.floor(a),Math.floor(b),Math.floor(c))
   siguiente[i]=cabecera[llave];cabecera[llave]=i
  }
 }
 function integrar(t,gravedad,cuerpos,suelo,planos){
  for(let i=0;i<total;i++){
   const limite=libertad[i],ajuste=min(.25,h2*1.8*memoria/(densidad*(.006+limite)))
   for(let k=i*3;k<i*3+3;k++){
    const p=x[k],a=guia[k]=origen[k]+t*(meta[k]-origen[k])
    x[k]=limite?p+(p-previo[k])*retencion+(a-p)*ajuste: a
    previo[k]=p
   }
   if(limite)x[3*i+1]-=gravedad*h2
  }
  multiplicador.fill(0)
  for(let it=0;it<2;it++){
   proyectar()
   if(it===1)separar()
   for(let i=0;i<total;i++){
    const limite=libertad[i]
    if(!limite)continue
    const k=3*i,d=distanciaGuia(k)
    if(d>limite){
     const f=limite/d
     for(let p=k;p<k+3;p++)x[p]=guia[p]+(x[p]-guia[p])*f
    }
    const colision=red?red.contactos[i]:cuerpos
    for(let j=0;j<colision.length;j++)contacto(k,colision[j],suelo)
    if(planos){
     const a=i*4,u=planos[a],v=planos[a+1],w=planos[a+2]
     const d=planos[a+3]+espesor-(u*x[k]+v*x[k+1]+w*x[k+2])
     if(d>0){x[k]+=d*u;x[k+1]+=d*v;x[k+2]+=d*w}
    }
    x[k+1]=max(x[k+1],suelo+espesor)
   }
   red?.limitar(x,guia,espesor,holgura)
  }
 }
 function distanciaGuia(k){
  return peso(x[k]-guia[k],x[k+1]-guia[k+1],x[k+2]-guia[k+2])
 }
 function recolocar(objetivo){
  x.set(objetivo);red?.limitar(x,objetivo,espesor,holgura);previo.set(x);origen.set(x);meta.set(x);guia.set(x);resto=0
 }
 function paso(dt,objetivo,{gravedad=9.81,cuerpos=[],suelo=-Infinity,planos}={}){
  if(!Number.isFinite(dt)||dt<0||!Number.isFinite(gravedad)||gravedad<0||
     !(Number.isFinite(suelo)||suelo===-Infinity)||objetivo.length!==x.length||!objetivo.every(Number.isFinite))
   throw new RangeError('Tiempo, gravedad, suelo o pose inválidos')
  if(dt>.1){recolocar(objetivo);return}
  meta.set(objetivo)
  const antes=resto
  resto+=dt
  const pasos=Math.floor((resto+1e-10)/h)
  for(let s=1;s<=pasos;s++)integrar(min(1,(s*h-antes)/dt),gravedad,cuerpos,suelo,planos)
  resto=max(0,resto-h*pasos)
  origen.set(meta)
  // Las costuras siguen al cuerpo aun cuando el monitor supera los 120 Hz.
  for(let i=0;i<total;i++)if(!libertad[i])for(let k=3*i;k<3*i+3;k++)x[k]=meta[k]
  if(red)red.limitar(x,meta,espesor,holgura)
 }
 return {posiciones:x,calibrar,recolocar,paso,libertad,
  get masaKg(){return area.reduce((s,a)=>s+a,0)*densidad}}
}
