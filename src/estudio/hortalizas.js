import {guiar,hasta} from '../poda/brotes.js'
import {v,y,offset,polar,curva,tinta,cos,sin,PI,tau,max,min} from './malla.js'
import {lamina,flor,oro,tira,eje} from './organos.js'
export function roseta(b){
 const {m,parte,t,j,r,color,variante:V,base}=b,head=j===1||j===3
 const N=[17,27,18,23,24][j],g=curva(t,2,6.8)
 const tam=[.201,.31,.192,V?.235:.173,.205][j]*(V&&j===4?1.13:1)
 const centro=offset(base,y,(head?.051:.015)*g)
 if(g)m.tallo([base,centro],.012*g,0xa6b867,.006*g)
 for(let i=0;i<N;i++){
  const s=i/N,u=curva(t,1.9+3.92*s,3.26+3.56*s)
  if(!u)continue
  const a=i*oro+1.43+.23*r(i),dir=polar(a)
  const L=tam*(.26+.74*g)*u*(.89+.17*r(i+30))*(1-.39*s**3),an=L*[.26,.396,.22,.408,.29][j]
  const p=offset(base,y,s*g*(head?.048:.014)),ap=curva(s,.15,.72),h=head?curva(t,3.33,6.82)*curva(s,.15,.45):0
  const exterior=tinta(0x326335,0x769637,s),c=j===3?tinta(exterior,color,curva(s,.13,.36)):tinta(color,0xe1e58c,s**2*(j===4?.91:.38))
  const mat=(head?i>=5:i===0)?parte:m
  const ang=.23+s*.95+.23*r(i+100)+h*.1
  let l=L*[.34,.13,.27,.17,.14][j],q=offset(p,dir,l*cos(ang),y,l*sin(ang))
  const vein=j===3?0xf6debc:tinta(c,0xe3ed94,.62)
  const inicioHoja=mat.pos.length/3
  mat.peciolo([p,q],L*.024,vein,L*.012)
  lamina({...b,expansionHoja:u},mat,q,a,L-l,an*(j===2&&V?.66:1),ang-.16,head?-.31+2.01*h-.58*ap*h:-(.27+.23*r(i+23)),c,['espinaca','col','rucula','radicchio','escarola'][j],vein)
  mat.foliar(inicioHoja,'h'+i)
  if(i===(head?5:0))b.ancla=q
 }
}
export function pencas(b){
 const {m,parte,t,j,r,color,variante:V,base}=b
 const n=j===7?12:j===5?12:16,apio=j===7
 for(let i=0;i<n;i++){
  const mat=i===0?parte:m,s=i/n,a=i*oro+1.3,d=polar(a),u=curva(t,1.91+3.2*s,3.37+3.45*s)
  if(!u)continue
  const L=(apio?.379:j===5?.23:.265)*u*(.32+.68*curva(t,2.34,6.3))*(.75+.37*r(i+17))
  const ang=(apio?1.09:j===5?.69:.49)+s*(apio?.42:.92)+.12*r(i)-.39*b.estres
  const side=polar(a+PI/2),q=eje(16,k=>offset(base,d,L*(cos(ang)*k+.109*k*k),y,L*(sin(ang)*k-.093*k*k)))
  const w=L*(apio?.045:.0083),vein=tinta(color,0xe2ed83,apio?.66:.38)
  if(apio){
   mat.banda(16,14,(x,az)=>mat.punto(offset(q(x),side,w*(1-.79*x)*cos(az),d,w*(.43*sin(az)+.45*sin(az)**2)*(1-.77*x)),vein,.82+.16*cos(5*az)))
   mat.vaina(q.path,w,vein)
  }else mat.tallo(q.path,w,vein,w*.27)
  if(!i)b.ancla=q(.19)
  for(let k=0;k<7;k++){
   const h=k===6?1:.54+.144*Math.floor(k/2),A=a+(k===6?0:(k%2?1:-1)*(1.28-.29*h)),p=q(h)
   const len=L*(apio?.22:.269)*(1.22-.38*h),lobe=offset(p,polar(A),len*.43,y,len*.16)
   mat.tallo([p,lobe],w*(apio?.116:.36),vein,w*.09)
   for(let z=-1;z<=1;z++){
    const fine=j===5&&(V||t>7.3&&i>n*.54)
    lamina(b,mat,lobe,A+z*(apio?.64:.89),len*(z?.72:.98),len*(fine?.06:j===5?.34:.29),.55+.32*r(k+i+58),-.6,tinta(color,0xbad250,r(i+31)*.28),j===5?'cilantro':'foliolo')
   }
  }
 }
}
export function albahaca(b){
 const {m,parte,t,r,color,base,variante:V}=b
 const g=curva(t,1.84,6.4),H=(V?.305:.38)*curva(b.poda?.cortes.a?.edad??t,1.84,6.4)
 if(!g)return
 const main=eje(40,k=>offset(base,y,H*k,polar(.65),.018*g*sin(k*5)))
 const cima=guiar(b,'a',main.path,.7,.005*g)
 m.tallo(hasta(main.path.slice(0,32),cima/.775),.005*g,tinta(color,0x977140,.27),.003*g,4)
 if(cima>.775)parte.tallo(hasta(main.path.slice(31),(cima-.775)/.225),.003*g,color,.0015*g,4)
 b.ancla=main(.78)
 for(let branch=0;branch<7;branch++){
  const a=branch*oro,gr=branch?curva(t,3.3+.291*branch,5.81+.164*branch):g
  if(!gr)continue
  const at=.16+.13*Math.floor((branch-1)/2)
  if(at>cima)continue
  let z=main(at),p=branch?eje(8,k=>offset(z,polar(a),gr*.127*sin(1.62*k)*(b.poda?.ancho||1),y,gr*.169*k)):main
  const fin=branch?guiar(b,'r'+branch,p.path,a,.003*gr):cima
  if(!fin)continue
  if(branch)m.tallo(hasta(p.path,fin),.003*gr,color,.001*gr,4)
  const n=branch?4:8
  for(let i=0;i<n;i++)for(let s of [0,1]){
   let k=(i+1)/n,A=i*PI/2+s*PI+a+.24,L=.094*gr*(1-.54*k*k)*(branch?.78:1)*(V?.81:1)
   if(k>fin)continue
   const mat=!branch&&k>.775?parte:m
   const sitio=p(k),peciolo=offset(sitio,polar(A),L*.146,y,L*(.061+.063*k))
   const desde=mat.pos.length/3
   mat.peciolo([sitio,peciolo],.017*L,color,.011*L,5)
   lamina(b,mat,peciolo,A,L*.91,L*.34,.43+.55*k,-1.2,tinta(color,0xc3c853,r(i+branch)*.13),'basil')
   mat.foliar(desde,'b'+branch+'.'+i+'.'+s)
  }
  if(fin===1&&t>7){
   const u=curva(t,7+branch*.029,7.62+branch*.043),q=k=>offset(p(1),y,.103*u*k),mat=branch?m:parte
   mat.tallo([p(1),q(1)],.0015*u,color)
   for(let h=1;h<=8;h++)for(let l=0;l<5;l++){
    let ang=l*tau/5+h,pt=offset(q(h/8),polar(ang),.003*u)
    mat.huevo(pt,.003*u,.004*u,.003*u,color,6)
    let age=curva(t,7.1+.065*h+.03*branch,7.28+.062*h+.03*branch)
    if(age)mat.disco(offset(pt,polar(ang),.004*age),.003*age,.0028*age,.004*age,tinta(V?0xeac2e4:0xfff6ec,0xa08b57,curva(t,7.64+.04*h,8.1)),7)
   }
  }
 }
}
export function allium(b){
 const {m,parte,t,j,r,color,base,variante:V}=b
 const g=curva(t,1.6,6.32),bulbo=j===10,puerro=j===11,crece=curva(t,4.1,7)
 if(!g)return
 let eje=v(),recip=parte
 for(let u=0;u<(j===9?5:1);u++){
  const gr=u?curva(t,3+.48*u,5+.38*u):g
  if(!gr)continue
  const M=u?m:parte,dir=polar(oro*u),p=offset(base,dir,u?.0194*gr:0)
  let H=(bulbo?.062:puerro?V?.155:.225:.097)*gr,R=(puerro?V?.026:.018:bulbo?.012:.009)*gr
  let q=k=>offset(p,y,k*H,dir,u?k*.026*gr:0)
  // La corona se ensancha en arco. Ningún disco plano en el punto donde nacen las raíces.
  const cap=Math.min(.29,1.36*R/H),D=bulbo?.035*crece:0
  M.banda(42,32,(s,a)=>{
   const k=s<.25?cap*(1-cos(s*2*PI)):cap+(1-cap)*(s-.25)/.75
   let rb=R*(1.13-.25*k)+D*max(0,sin(PI*k))**.69
   if(s<.25)rb*=sin(s*2*PI)
   rb*=1+.018*cos(5*a+1.4*k)+.006*cos(14*a+3*k)
   let c=tinta(0xf4edcf,bulbo?color:V&&j===9?color:0x8eaf60,bulbo?crece:curva(k,.08,.93))
   M.punto(offset(q(k),polar(a),rb),tinta(c,0xb39b62,.62*(1-curva(s,0,.12))),.955+.04*cos(a*14+k))
  })
  M.banda(1,32,(s,a)=>M.punto(offset(q(1),polar(a),R*.88*s),0xe1dbb3))
  // Filamentos adheridos a cada base. Acompañan a la pieza al levantarla.
  const N=u?11:26
  for(let z=0;z<N;z++){
   let a=z*oro+u,d=polar(a),s=polar(a+PI/2),L=gr*(u?.029:.053)*(.41+.71*r(33+z)),w=.00085*gr
   let pt=k=>offset(p,d,R*(.08+.5*r(z))+.31*L*k,s,L*.041*(sin(k*10+a)-sin(a)),y,R*.36-L*k)
   M.tallo(Array.from({length:10},(_,i)=>pt(i/9)),w,0xead3a2,w*.13,6)
  }
  if(!u){b.ancla=q(.67);eje=q(1)}
  const n=puerro?10:bulbo?9:5
  for(let k=0;k<n;k++){
   let A=puerro?.3+PI*k:oro*k+u,sp=polar(A),u1=curva(t,1.91+k*.39+u*.31,3.85+k*.28+u*.27)
   if(!u1)continue
   let L=(puerro?.341:bulbo?.376:.326)*u1*(.68+.39*r(k+u*5))*(.53+.47*gr)
   const ang=1.21+.25*k/n+.073*sin(k)-.38*b.estres
   let c=tinta(puerro?color:0x448061,0xa3bf8b,r(k)*.26)
   if(puerro)lamina(b,M,q(.81+.019*k),A,L,L*.073,ang,-1.48+1.24*k/n,c,'cinta')
   else{
    const w=L*.017,drop=bulbo?curva(t,6.51,7)*(.75-.47*k/n):.02
    const inicioHoja=M.pos.length/3
    M.banda(17,10,(s,a)=>{
     const x=ang-.43*s*(1-k/n)-drop*curva(s,.08,.69)
     const C=offset(q(.94),sp,L*s*cos(x),y,L*s*sin(x))
     M.punto(offset(C,polar(A+PI/2),w*cos(a)*(1-s**5),sp,w*sin(a)*(1-s**5)),tinta(c,0xb8974b,drop*s))
    })
    M.limbo('h'+u+'.'+k,'tubo',u1)
    M.foliar(inicioHoja,'h'+u+'.'+k)
   }
  }
 }
 const inicioUmbela=recip.pos.length/3
 if(t>7){
  let u=curva(t,7,7.64),top=offset(eje,y,(puerro?.49:.55)*u)
  recip.tallo([eje,top],.006*u,0x719450,.003*u)
  for(let n=0;n<96;n++){
   let y0=2*(n+.5)/96-1,a=n*oro,k=Math.sqrt(1-y0*y0),d=offset(v(),polar(a),k,y,y0),q=offset(top,d,u*(puerro?.06:.048))
   recip.tallo([top,q],.00046*u,0x89a650,.00029,4)
   recip.disco(q,.0059*u,.0059*u,.0059*u,tinta(puerro?0xddb8df:0xf8f2d5,0xa39252,curva(t,7.82+r(n)*.12,8.02)),6)
  }
 }
 recip.brote('umbela',eje,inicioUmbela)
}
export function vara(b){
 const {m,base,t,j,r}=b,comp=j===3||j===4,api=j>=5,u=curva(t,7,7.63)
 if(!u)return
 const h=[.45,.61,.41,.64,.61,.51,.56,.64][j]*u,p=x=>offset(base,y,h*x)
 m.tallo([base,p(1)],.005*u,0x749135,.0016*u)
 for(let k=0;k<8;k++){
  let a=k*oro,z=p(.4+.073*k),q=offset(z,polar(a),.136*u*(1-k*.073),y,h*.23)
  m.tallo([z,q],.002*u,0x7b9636,.00076*u)
  lamina(b,m,z,a,.061*u,.011*u,.56,-.24,0x789f38,'fino')
  let g=curva(t,7.19+k*.052,7.44+k*.041),seco=curva(t,7.76+k*.02,7.98+k*.012)
  if(api)for(let n=0;n<13;n++){
   let d=polar(n*oro),pt=offset(q,d,.0087*Math.sqrt(n)*g,y,.024*g)
   m.tallo([q,pt],.00045*g,0x819337,.00029)
   for(let l=0;l<6;l++)m.disco(offset(pt,polar(l*oro),.005*g),.003*g,.003*g,.003*g,tinta(j===6?0xd4db66:0xfff8da,0xa9854d,seco),6)
  }
  else if(comp)flor(b,q,a,.018*g,tinta(j===3?0x709ce3:0xaf9cd8,0x937854,seco),17)
  else for(let n=0;n<7;n++){
   let pt=q.clone().lerp(z,n*.11)
   if(j===0)m.disco(pt,.005*u,.008*u,.005*u,0x939e4a,7)
   else {
    flor(b,pt,a,.012*g*(1-seco),j===1?0xffde31:0xffefc5,4)
    if(seco)m.tallo([pt,offset(pt,polar(a+n),.023*seco,y,.04*seco)],.0021*seco,0x92a34b,.0004)
   }
  }
 }
}
