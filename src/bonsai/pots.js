import * as T from 'three';

// Width, depth and height to the soil, followed by plan, profile and glaze.
const catalogue = [
  ['Mar interior','Rectangular suave','#266061',3.15,2.05,.50,4.8,'step','Petróleo y bronce','#b3925c'],
  ['Tierra roja','Rectangular','#9d5039',3.32,1.93,.56,9,'box','Gres de hierro'],
  ['Jade pálido','Ovalada','#92b7a6',3.26,1.98,.43,2,'bowl','Celadón craquelado'],
  ['Tambor de lluvia','Tambor circular','#47342e',2.55,2.45,.62,2,'drum','Gres con remaches'],
  ['Ciruelos','Ovalada','#e2d8bc',3.09,1.86,.52,2.28,'bell','Marfil pintado a mano','#635240'],
  ['Basalto','Octogonal','#424440',2.91,2.14,.58,-8,'box','Gres de ceniza'],
  ['Luna de otoño','Seis pétalos','#c9922c',2.75,2.32,.56,16,'bowl','Ámbar de hierro'],
  ['Tinta azul','Rectangular','#253b60',3.19,1.88,.46,7,'waist','Índigo y latón','#c19356'],
  ['Arenisca','Óvalo bajo','#b49a79',3.44,2.03,.38,2.38,'flat','Gres arenado'],
  ['Laca roja','Hexagonal','#91382a',2.69,2.27,.72,-6,'bell','Carmesí y carbón','#392822'],
  ['Ceniza de pino','Cuadrangular','#717852',2.61,2.33,.66,5.8,'step','Verde oliva jaspeado'],
  ['Niebla','Rectangular suave','#d1d5cd',3.27,1.79,.55,4.1,'box','Porcelana con paisaje','#485b6c'],
  ['Orilla','Bandeja ovalada','#497e87',3.45,2.09,.39,2,'flat','Turquesa y óxido','#734733'],
  ['Noche clara','Ocho pétalos','#382f30',2.66,2.31,.54,18,'bell','Tenmoku oscuro','#9e7345'],
  ['Valle de arcilla','Hexagonal','#ab7151',3.14,2.08,.49,-6,'step','Arcilla tostada'],
  ['Flor de nieve','Cuatro pétalos','#e3dfd1',2.89,2.29,.62,14,'waist','Blanco craquelado'],
  ['Río profundo','Ovalada alta','#215358',2.55,1.84,.86,2,'bell','Esmalte de cobre'],
  ['Bambú','Octogonal','#65735f',3.08,2.08,.57,-8,'drum','Musgo satinado'],
  ['Berenjena','Rectangular','#603c49',3.19,1.94,.46,8.3,'step','Ciruela bruñida','#b08459'],
  ['Sumi','Rectangular baja','#303535',3.39,1.76,.40,5.6,'flat','Carbón mate']
];
export const pots=catalogue.map(([name,shape,color,w,d,h,plan,profile,finish,trim])=>({name,shape,color,w,d,h,plan,profile,finish,trim}));

const PI=Math.PI, tau=2*PI, {sin,cos,sqrt,hypot,pow,abs,min,max}=Math;
function rng(seed){
  let n=seed|0;
  return ()=>{n=(Math.imul(n,1664525)+1013904223)|0;return (n>>>0)/4294967296};
}
const clamp=(x,a=0,b=1)=>min(b,max(a,x));
const C=(hex)=>new T.Color(hex);
const lerp=(x,y,t)=>x+(y-x)*t;
const tint=(hex,w)=>'#'+C(hex).multiplyScalar(w).getHexString();
const lip=.034;
const footHeight=p=>clamp(p.h*.18,.064,.115);
const profiles={
  // Coordinates are [wall height fraction, inset in world units, shading].
  step:[[0,.21,.46],[.035,.163,.61],[.09,.157,.88],[.108,.118,.91],[.15,.117,1],[.72,.066,1],[.76,.053,1],[.79,.052,.73],[.82,.061,.51],[.834,.021,.86],[.88,.002,1],[.96,0,1],[1,.014,1.18]],
  box:[[0,.145,.5],[.045,.12,.65],[.112,.12,.9],[.126,.088,1],[.775,.053,1],[.806,.06,.63],[.824,.019,.83],[.87,.001,1],[.974,0,1],[1,.012,1.15]],
  bowl:[[0,.32,.44],[.055,.245,.74],[.17,.164,.88],[.36,.094,.97],[.57,.055,1],[.79,.031,1],[.87,.032,.88],[.916,.004,1],[.97,0,1],[1,.012,1.17]],
  drum:[[0,.13,.43],[.056,.077,.8],[.09,.036,1],[.169,.033,.92],[.197,.065,.62],[.375,.012,1],[.50,0,1],[.625,.012,1],[.803,.065,.65],[.83,.035,.95],[.915,.033,1],[.974,.047,1],[1,.058,1.17]],
  flat:[[0,.255,.5],[.071,.215,.73],[.153,.185,.93],[.246,.124,1],[.74,.048,1],[.775,.07,.72],[.82,.067,.62],[.88,.019,1],[.945,0,1],[1,.008,1.24]],
  bell:[[0,.26,.51],[.037,.218,.75],[.11,.217,.84],[.128,.177,1],[.4,.148,1],[.59,.118,1],[.79,.069,.96],[.884,.027,.98],[.947,0,1],[.983,.003,1],[1,.013,1.2]],
  waist:[[0,.194,.51],[.047,.119,.84],[.1,.114,1],[.132,.139,.75],[.24,.101,1],[.38,.062,1],[.63,.061,1],[.75,.098,.92],[.819,.097,.69],[.866,.018,.94],[.916,0,1],[.971,0,1],[1,.014,1.14]]
};
function radius(plan,a){
  if(plan<0){
    const n=-plan,k=tau/n;
    return cos(PI/n)/cos(a-k*Math.round(a/k));
  }
  if(plan>=10)return 1-.047*(1-cos((plan-10)*a));
  return pow(pow(abs(sin(a)),plan)+pow(abs(cos(a)),plan),-1/plan);
}
function extents(p) {
  let x=0,z=0;
  for(let i=0;i<192;i++){
    const a=tau*i/192,r=radius(p.plan,a);
    x=max(x,abs(sin(a)*r));z=max(z,abs(cos(a)*r));
  }
  return [x,z];
}
export function potIcon(index=0){
  const p=pots[index]||pots[0],ys=footHeight(p),scale=31;
  const path=(a)=>a.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+','+y.toFixed(2)).join(' ')+'Z';
  const y=u=>41-(ys+u*(p.h+lip-ys))*scale, x=d=>(p.w/2-d)*scale;
  const l=profiles[p.profile].map(([u,d])=>[60-x(d),y(u)]);
  const body=path(l.concat(l.map(([a,b])=>[120-a,b]).reverse()));
  const dark=tint(p.color,.5),light=tint(p.color,1.52),b=x(.35);
  const geom=p.plan<0?'<path d="M'+(60-b)+' '+y(.1)+'L'+(54-b)+' '+y(.84)+'M'+(60+b)+' '+y(.1)+'L'+(66+b)+' '+y(.84)+'" stroke="#000" opacity=".21" />':'';
  const details=p.profile==='drum'?Array.from({length:13},(_,i)=>'<circle cx="'+(60+x(.14)*sin((i-6)*.224))+'" cy="'+y(.39)+'" r=".95" fill="'+light+'"/>').join(''):'';
  const feet=[-b,b].map(offset=>'<path d="M-6.2,-4.1H6L4.1,0H-4Z" fill="'+dark+'" transform="translate('+(60+offset)+' 41)"/>').join('');
  return '<svg viewBox="0 0 120 52" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse fill="#291d11" opacity=".15" cx="60" cy="41.2" rx="'+x(.17)+'" ry="2.9"/>'+feet+'<path d="'+body+'" fill="'+p.color+'"/><path d="M'+(60-x(.093))+' '+y(.8)+'H'+(60+x(.093))+'" stroke="'+dark+'" stroke-width="2.3"/>'+geom+details+'<path d="M'+(60-x(.067))+' '+y(.91)+'H'+(60+x(.067))+'" stroke="'+(p.trim||light)+'" stroke-width="1.7"/><ellipse cx="60" cy="'+y(1)+'" rx="'+x(.041)+'" ry="4.85" stroke="'+light+'" stroke-width="1.75" fill="'+dark+'"/></svg>';
}

// Each glaze has mottling, tiny iron spots and directional colour breaks under the lip.
// Store only the generated pixels, never a WebGL object shared between trees.
const glazeCache=new Map(),TW=1536,TH=96;
function glazeTexture(p,i){
  if(!glazeCache.has(i)){
    const rnd=rng(176419+i*317),field=new Float32Array(TW*TH),rgba=new Uint8ClampedArray(TW*TH*4);
    for(const [sx,sy,weight] of [[24,32,6],[8,48,6],[12,8,5],[4,4,5],[2,2,6],[1,1,10]]){
      const width=TW/sx,height=TH/sy+1;
      const values=Float32Array.from({length:width*height},()=>rnd()*2-1);
      for(let y=0;y<TH;y++){
        const offset=Math.floor(y/sy)*width;
        for(let x=0;x<TW;x++){
          const u=x/sx|0,v=(u+1)%width,f=x%sx/sx,a=offset+u,b=offset+v;
          field[y*TW+x]+=weight*lerp(lerp(values[a],values[b],f),lerp(values[a+width],values[b+width],f),y%sy/sy);
        }
      }
    }
    const matte=[1,3,5,8,14,19].includes(i),crackle=i===2||i===15;
    const tone=C(p.color).convertLinearToSRGB().multiplyScalar(255);
    const edge=C(p.trim||[0xB79566,0x86503a,0x896242][i%3]).convertLinearToSRGB().multiplyScalar(255);
    const nodes=crackle?Array.from({length:96*8},()=>[rnd(),rnd()]):null;
    for(let x=0;x<TW;x++){
      const droop=sin(x*tau*19/TW)+.63*sin(x*tau*63/TW)+.31*sin(x*tau*162/TW);
      for(let y=0;y<TH;y++){
        const k=y*TW+x,t=y/TH,n=field[k];
        const edgeHeat=matte?.06:clamp((t-.965+droop*.018+n*.0007)*21)*.68;
        const gloss=matte?.76:1;
        const drip=matte?0:clamp((t-.645+droop*.099+n*.002)*3.6)*(.74+droop*.15);
        const iron=rnd()<.015?-rnd()*38:0;
        let shade=(.88+.113*t+drip*.155);
        if(crackle){
          const fx=x/16+.015*droop,fy=max(0,y/16+.012*sin(x*.27)),u=Math.floor(fx),v=Math.floor(fy);
          let d1=4,d2=4;
          for(let j=v-1;j<=v+1;j++)for(let h=u-1;h<=u+1;h++){
            let [dx,dy]=nodes[(j+1)*96+(h+96)%96];
            const d=(dx+h-fx)**2+(dy+j-fy)**2;
            if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d;
          }
          shade-=clamp(1-(sqrt(d2)-sqrt(d1))*12)*.19;
        }
        const grain=n*gloss+iron;
        rgba[k*4]=lerp(tone.r,edge.r,edgeHeat)*shade+grain*.91;
        rgba[k*4+1]=lerp(tone.g,edge.g,edgeHeat)*shade+grain;
        rgba[k*4+2]=lerp(tone.b,edge.b,edgeHeat)*shade+grain*.90;
        rgba[k*4+3]=255;
      }
    }
    if((i===4||i===11)&&typeof document!=='undefined'){
      const canvas=document.createElement('canvas');canvas.width=TW;canvas.height=TH;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      ctx.putImageData(new ImageData(rgba,TW,TH),0,0);
      for(const offset of [0,TW/2,TW]){
        ctx.save();ctx.translate(offset,0);ctx.beginPath();ctx.rect(-340,9,680,68);ctx.clip();
        if(i===4){
          const twig=(x,y,h,angle,thickness,depth)=>{
            ctx.lineCap='round';ctx.lineWidth=thickness;ctx.strokeStyle='rgba(64,40,25,.81)';
            const a=x+h*cos(angle),b=y+h*sin(angle);
            ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+(a-x)*.65,y+(b-y)*.36,a,b);ctx.stroke();
            if(depth>0){for(let k=0;k<2;k++)twig(a,b,h*(.46+rnd()*.36),angle+(k?-.4:.41)+rnd()*.72-.28,thickness*.56,depth-1)}
            else{
              ctx.fillStyle=rnd()<.6?'rgba(149,35,38,.75)':'rgba(193,80,66,.74)';
              for(let k=0;k<5;k++){
                const g=tau*k/5;
                ctx.beginPath();ctx.arc(a+2.35*cos(g),b+2.35*sin(g),1.65+rnd(),0,tau);ctx.fill();
              }
              ctx.fillStyle='#e9ba51';ctx.fillRect(a-1,b-1,2,2);
            }
          };
          twig(-195,21,68,.21,4.1,4);twig(222,32,66,PI-.12,2.9,3);twig(-156,34,35,.36,1.95,3);twig(118,36,32,PI-.13,1.5,3);twig(-65,26,20,.32,1.5,3);
        }else{
          for(let j=0;j<3;j++){
            ctx.beginPath();ctx.moveTo(-276,8);
            let n=0;
            for(let x=-276;x<=276;x+=2){
              n=n*.87+rnd()*3-1.5;
              const mountain=max(0,1-abs(x-81+j*47)/76)*24;
              ctx.lineTo(x,44-9*j+sin(x*.04+3*j)*6+sin(x*.097)*2.25+mountain+n);
            }
            ctx.lineTo(276,8);ctx.fillStyle='rgba(33,62,88,'+(.19+j*.11)+')';ctx.fill();
          }
          ctx.fillStyle='#b45040';ctx.beginPath();ctx.arc(-89,62,9.5,0,tau);ctx.fill();
        }
        ctx.restore();
      }
      rgba.set(ctx.getImageData(0,0,TW,TH).data);
    }
    glazeCache.set(i,new Uint8Array(rgba.buffer));
  }
  const tex=new T.DataTexture(glazeCache.get(i),TW,TH);
  tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping;tex.generateMipmaps=true;
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=4;tex.needsUpdate=true;
  return tex;
}

class Surface {
  pos=[]; col=[]; uv=[]; indices=[];
  at(x,y,z,color,brightness=1,u=0,v=0){
    const i=this.pos.length/3;
    this.pos.push(x,y,z);this.col.push(color.r*brightness,color.g*brightness,color.b*brightness);this.uv.push(u,v);return i;
  }
  // All profiles move from the underside upward, then inward across the lip.
  rings(count,steps,point,capBottom=false,capTop=false){
    const first=this.pos.length/3;
    for(let j=0;j<count;j++){
      for(let k=0;k<=steps;k++){
        const b=point(j,tau*k/steps-PI,k/steps);
        if(k&&j){const a=b-steps-1;this.indices.push(a-1,a,b-1,a,b,b-1)}
      }
    }
    if(capBottom||capTop){
      const last=first+(count-1)*(steps+1);
      for(let k=1;k<steps-1;k++){
        if(capBottom)this.indices.push(first,first+k+1,first+k);
        if(capTop)this.indices.push(last,last+k,last+k+1);
      }
    }
  }
  mesh(root,name,material,cast=true){
    if(!this.indices.length)return;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(this.col,3));
    if(material.map)geo.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
    geo.setIndex(this.indices);geo.computeVertexNormals();
    const m=new T.Mesh(geo,material);m.castShadow=cast;m.receiveShadow=true;m.name=name;root.add(m);return m;
  }
}
const standard=params=>new T.MeshStandardMaterial({vertexColors:true,...params});
function ceramic(group,p,index,contour){
  const start=footHeight(p),rise=p.h+lip-start,tex=glazeTexture(p,index);
  const body=new Surface(),trim=new Surface(),white=C(0xffffff);
  const matte=[1,3,5,8,14,19].includes(index);
  const material=standard({map:tex,bumpMap:tex,bumpScale:matte?.004:.0022,roughness:matte?.78:.31,metalness:matte?.01:.075});
  const width=profiles[p.profile].slice(),inner=p.profile==='drum'?.123:.089;
  width.push([.994,inner-.019,1.08],[.956,inner,.8],[.79,inner+.007,.47],[.70,inner+.014,.35]);
  function spin(surface,profile,color,offset=0){
    surface.rings(profile.length,96,(j,a,u)=>{
      const [level,d,b]=profile[j];
      const [x,z]=contour(a,d-offset);
      return surface.at(x,start+rise*level,z,color,b,u,level);
    },surface===body);
  }
  spin(body,width,white);
  if(p.trim){
    const level=p.profile==='flat'?.915:p.profile==='bell'?.952:.922;
    const band=(t,w,offset=0)=>{
      function find(u){
        const k=width.findIndex(r=>r[0]>=u),[a,d]=width[k-1],[b,f]=width[k];
        return lerp(d,f,(u-a)/(b-a))-offset;
      }
      spin(trim,[[t-w,find(t-w),.67],[t,find(t)-.003,1.12],[t+w,find(t+w),.87]],C(p.trim),.002);
    };
    band(level,.014);if(index===0||index===7)band(.156,.006);
  }
  if(p.profile==='drum'){
    const n=index===17?24:30;
    for(let k=0;k<n;k++){
      const a=(k+.5)*tau/n,[x,z]=contour(a,.007);
      body.rings(5,8,(j,b,u)=>{
        const v=PI*(j/4-.5),d=cos(v)*.026;
        return body.at(x+sin(b)*d,start+rise*.47+.026*sin(v),z+cos(b)*d,white,.9+j*.145,u*.015+k/n,.4+.094*j/4)
      });
    }
  }
  const foot=profiles[p.profile][0][1];
  const footRadius=p.profile==='bowl'||p.profile==='flat'?.128:.147;
  const four=p.plan>=3&&p.plan<10;
  for(const side of [-1,1])for(const end of [-1,1]){
    const location=(p.plan===-6?.586:four?.835:.69);
    const [px,pz]=contour(location,foot+footRadius*.52);
    const cx=side*px,cz=end*pz;
    const dims=[[0,.75],[.08,.902],[.27,.93],[.45,.83],[.69,.92],[.90,1.18],[1.12,1.23]];
    const rot=side*end*(four?.12:.59);
    body.rings(dims.length,24,(j,a,u)=>{
      const [t,s]=dims[j],d=s*radius(4.6,a),x=footRadius*sin(a)*d,z=footRadius*.6*cos(a)*d;
      return body.at(cx+x*cos(rot)+z*sin(rot),t*start,cz+z*cos(rot)-x*sin(rot),white,.62-.16*t,u*.05+.19,t*.16);
    },true,true);
  }
  body.mesh(group,p.name,material);
  trim.mesh(group,'Filetes',standard({roughness:.41,metalness:.32}),false);
}
function stones(p,opts,ground,stoneData,inside,rnd){
  const centerX=opts.stoneX??.84,centerZ=opts.stoneZ??.17;
  const type=+opts.stone;
  const clusters=[
    [],
    // local x,z, radii x,z, exposed height, lean
    [[0,0,.24,.167,.333,-.117],[-.211,.054,.146,.115,.132,-.05],[.173,.089,.133,.103,.119,-.03]],
    [[0,0,.211,.144,.281,.064],[-.187,.054,.111,.092,.191,.077],[-.271,.061,.09,.073,.098,.042],[-.177,-.109,.093,.069,.085,-.024]],
    [[0,0,.226,.168,.117,.024],[-.17,.164,.097,.078,.068,-.032],[.196,.113,.135,.116,.085,.018],[-.218,-.082,.089,.069,.08,.018]]
  ];
  if(!clusters[type])return;
  const palette=[[],[0x686968,0x818077,0x68675d],[0x96533d,0x7d4336,0x985535,0xb2775a],[0xb6b0a0,0x555a56,0x898b86,0xd4caba]][type];
  clusters[type].forEach(([dx,dz,w,d,h,lean],k)=>{
    let cx=centerX+dx,cz=centerZ+dz;
    for(let j=0;j<20&&!inside(cx,cz,max(w,d)+.054);j++){cx*=.95;cz*=.95}
    stoneData.push([cx,cz,w,d]);
    const smooth=type===3,phase=rnd()*tau,c=C(palette[k]),facets=smooth?18:14,rows=smooth?10:9;
    const p1=rnd()*tau,p2=rnd()*tau;
    ground.rings(rows+1,facets,(j,a,v)=>{
      const b=j/rows,u=(b-.5)*PI,s=sin(u),t=(s+1)/2;
      const noise=sin(3*a+phase+u*.5)*.59+sin(a*5+p1-.6*u)*.37+sin(a*7+p2+u*1.2)*.41;
      const strata=smooth?1:1.25-.58*t+.12*sin(2.8*u+p1)+.065*sin(9*u);
      const r=pow(max(0,cos(u)),smooth?1:.73)*strata*(1+noise*(smooth?.055:.245));
      const x=w*r*sin(a)+lean*t,z=d*r*cos(a);
      const y=h*(t*1.28-.28+r*(smooth?.035:.16)*sin(a+phase)+.042*noise*r+(smooth?0:.078*sin(t*5+a*2)*r));
      const vein=!smooth&&abs(t+.4*x+.19*z+sin(a*3+u)*.034-.79)<.043;
      const grain=(vein?1.52:1)*(.44+.68*t+noise*.056+rnd()*(smooth?.077:.15));
      return ground.at(cx+x,p.h+y,cz+z,c,grain*1.49,v*1.5,b*.64)
    },true,true);
  });
}

let mineralMap;
function grainMap(){
  if(mineralMap)return mineralMap;
  const size=256,rand=rng(49247),pixels=new Uint8Array(size*size*4);
  for(let i=0;i<size*size;i++){
    const x=tau*(i%size)/size,y=tau*(i/size|0)/size;
    const value=clamp(217+sin(7*x+2*y+sin(3*x)*2)*10+sin(15*x-12*y)*9+rand()*60-30-(rand()<.24?rand()*66:0),65,255);
    pixels[i*4]=pixels[i*4+1]=pixels[i*4+2]=value;pixels[i*4+3]=255;
  }
  mineralMap=new T.DataTexture(pixels,size,size);
  mineralMap.userData.compartido=mineralMap.userData.keep=true;
  mineralMap.colorSpace=T.SRGBColorSpace;mineralMap.wrapS=mineralMap.wrapT=T.RepeatWrapping;
  mineralMap.generateMipmaps=true;mineralMap.magFilter=T.LinearFilter;
  mineralMap.minFilter=T.LinearMipmapLinearFilter;mineralMap.anisotropy=4;
  mineralMap.needsUpdate=true;return mineralMap;
}
function landscape(group,p,opts,contour,inside){
  const wet=clamp(opts.wet??.53),mix=opts.mix||0,deep=p.profile==='drum',edge=deep?.132:.099;
  const base=new Surface(),rock=new Surface(),moss=new Surface(),rnd=rng(50567),stoneData=[];
  stones(p,opts,rock,stoneData,inside,rng(11429));
  const shadow=(x,z)=>{
    let shade=.53+.47*clamp((x+.17)**2*3.15+z*z*3.15);
    for(const [cx,cz,w,d] of stoneData)shade*=.48+.52*clamp((((x-cx)/w)**2+((z-cz)/d)**2-.82)*.68);
    return shade;
  };
  const patches=[[-.78,-.13,.31,.21],[-.69,.217,.392,.33],[-.373,.356,.21,.18],[-.878,.478,.15,.134],[-.201,.371,.105,.083],[.216,.305,.205,.147],[.362,-.122,.291,.253],[.72,-.202,.269,.181],[.775,.108,.183,.141],[-.174,-.27,.341,.194]];
  function cover(x,z){
    if(!opts.moss||!inside(x,z,edge+.028))return 0;
    let f=0;
    for(const [cx,cz,w,d] of patches){
      const delta=((x-cx)/w)**2+((z-cz)/d)**2;
      f=max(f,1-delta);
    }
    if(!f)return 0;
    const wear=.12*sin(16*x+cos(12*z))+.1*sin(23*z+.3*cos(22*x))+.07*sin(34*x+42*z);
    return sqrt(clamp(f-.045+wear));
  }
  const earth=C([0x483225,0x443935,0x403024][mix]||0x493526);
  const scatter=[0x6f4c35,0x896246,0x574338,0x886447,0x704929,0x5f584c,0xb09c7b,0x92785b,0x584b43,0x51453e,0x77685b,0x80664a].map(C);
  base.rings(11,96,(j,a)=>{
    const [xx,zz]=contour(a,edge-.026),r=1-j/10,x=xx*r,z=zz*r;
    return base.at(x,p.h-.011+rnd()*.009,z,earth,shadow(x,z)*(.52+rnd()*.29)*(1-wet*.51)*(1-r**11*.57));
  });
  // Each low-poly grain intersects the substrate. Darkening the lower vertices
  // keeps the bed legible even when the scene has no real-time contact shadows.
  const n=Math.round(p.w*p.d*(opts.compact?39:301));
  for(let i=0;i<n;i++){
    const x=(rnd()-.5)*p.w,z=(rnd()-.5)*p.d;
    if(!inside(x,z,edge+.009))continue;
    const r=.011+.024*rnd(),w=r*(.69+rnd()*.73),d=r*(.62+rnd()*.58),a0=tau*rnd();
    const mat=rnd()<(mix===1?.4:mix===2?.11:.19)?6+Math.floor(rnd()*5):Math.floor(rnd()*6);
    const shade=shadow(x,z)*(.68+.44*rnd())*(1-wet*.49);
    const c=scatter[mat],tip=base.at(x+.4*w*cos(a0),p.h+r*(.2+.54*rnd()),z+.4*d*sin(a0),c,shade*1.36);
    for(let k=0;k<5;k++){
      const a=tau*k/5+a0;
      const j=base.at(x+sin(a)*w,p.h-.01+rnd()*.006,z+cos(a)*d,c,shade*.4);
      base.indices.push(tip,j,k===4?tip+1:j+1)
    }
  }
  if(opts.moss){
    const light=C(0xb2c956),dark=C(0x35572c),mid=C(0x637f2f);
    const grid=opts.compact?.079:.037,columns=Math.ceil(p.w/grid)+1,rows=Math.ceil(p.d/grid)+1;
    const heights=[];
    for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
      const x=(i+.23*rnd())*grid-p.w/2,z=(j+.23*rnd())*grid-p.d/2;
      const f=cover(x,z),g=(sin(8*x+3*z)+cos(17*z-6*x)+.67*sin(32*x-27*z)+3)/6;
      const yy=f*(.038+.047*g)+rnd()*.018-.009;
      const color=dark.clone().lerp(mid,clamp(f*1.2)).lerp(light,g*.8);
      const a=moss.at(clamp(x,-p.w*.49,p.w*.49),p.h+yy,clamp(z,-p.d*.49,p.d*.49),color,shadow(x,z)*(.35+.69*f)*(.64+.54*rnd())*(1-.15*wet));
      heights.push(f);
      if(i&&j&&(f||heights[a-1]||heights[a-columns]||heights[a-columns-1])){
        moss.indices.push(a-columns-1,a-1,a,a-columns-1,a,a-columns);
      }
    }
    for(let i=0;i<heights.length;i++){
      const f=heights[i];if(f<.12)continue;
      const x=moss.pos[3*i],y=moss.pos[3*i+1],z=moss.pos[3*i+2],shade=shadow(x,z)*(.43+.55*f);
      for(let k=0;k<3;k++){
        const angle=tau*rnd(),u=x+.008*cos(angle),v=z+.008*sin(angle),r=.003+rnd()*.006;
        const n=moss.at(u,y+.008+rnd()*.016,v,light,shade*(.67+.59*rnd()));
        moss.at(u+sin(angle)*r,y-.006,v+cos(angle)*r,mid,shade*.47);
        moss.at(u-sin(angle)*r,y-.006,v-cos(angle)*r,dark,shade*.7);
        moss.indices.push(n,n+1,n+2)
      }
    }
  }
  const grain=grainMap();
  for(const surface of [moss,base]){
    for(let i=0;i<surface.pos.length;i+=3){
      surface.uv[2*i/3]=surface.pos[i]*.92;surface.uv[2*i/3+1]=surface.pos[i+2]*.92;
    }
  }
  base.mesh(group,'Sustrato',standard({map:grain,color:new T.Color(1.71,1.71,1.71),roughness:.96-wet*.26,flatShading:true}),false);
  if(opts.moss)moss.mesh(group,'Musgo',standard({map:grain,color:new T.Color(1.52,1.52,1.52),roughness:.98,side:T.DoubleSide}),false);
  if(stoneData.length)rock.mesh(group,'Piedras',standard({map:grain,roughness:.84-wet*.12,flatShading:+opts.stone!==3}));
}

export function makePot(index=0,options={}){
  const p=pots[index]||pots[0],group=new T.Group(),[ex,ez]=extents(p);
  const contour=(a,inset=0)=>{
    const r=radius(p.plan,a);
    return [(p.w/2-inset)*r*sin(a)/ex,(p.d/2-inset)*r*cos(a)/ez];
  };
  const inside=(x,z,inset=0)=>{
    const X=x*ex/(p.w/2-inset),Z=z*ez/(p.d/2-inset);
    return hypot(X,Z)<=radius(p.plan,Math.atan2(X,Z));
  };
  group.name='Maceta · '+p.name;
  ceramic(group,p,index,contour);
  landscape(group,p,options,contour,inside);
  return group;
}
