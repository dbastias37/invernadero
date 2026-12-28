// A procedurally painted backdrop. All the marks are seeded so changing the
// viewport (or taking a photograph) preserves the landscape.
let washi
function paper() {
  if (washi) return washi
  const n=256, tile=document.createElement('canvas')
  tile.width=tile.height=n
  const c=tile.getContext('2d',{willReadFrequently:true}), pixels=c.createImageData(n,n)
  let s=53721
  const noise=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
  // Nested grains, from water stains to individual wood fibres.
  const f=new Float32Array(n*n)
  for(let step=64;step>=2;step>>=1){
    const d=n/step, grid=Float32Array.from({length:d*d},()=>noise()-.5)
    for(let y=0;y<n;y++){
      const i=y/step|0,u=i*d,v=((i+1)%d)*d,fy=y/step-i
      for(let x=0;x<n;x++){
        const j=x/step|0,k=(j+1)%d,fx=x/step-j
        f[x+y*n]+=(grid[u+j]*(1-fx)+grid[u+k]*fx)*(1-fy)+(grid[v+j]*(1-fx)+grid[v+k]*fx)*fy
      }
    }
  }
  for(let i=0;i<f.length;i++){
    const a=6+f[i]*3.9+(noise()+noise()+noise()-1.5)*6.5
    pixels.data[4*i]=255-a*.9
    pixels.data[4*i+1]=255-a
    pixels.data[4*i+2]=255-a*1.18
    pixels.data[4*i+3]=255
  }
  c.putImageData(pixels,0,0)
  for(let i=0;i<1000;i++){
    let x=noise()*n,y=noise()*n,r=1+noise()**5*12,t=noise()*6.28
    let dx=Math.cos(t)*r,dy=Math.sin(t)*r
    c.strokeStyle='rgba(92,69,36,'+(.02+noise()**5*.08)+')'
    c.lineWidth=.25+noise()*.6
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*.38+dy*.15,y+dy*.38-dx*.15,x+dx,y+dy);c.stroke()
  }
  return washi=tile
}

export function paintScenery(canvas) {
  const w=canvas.width,h=canvas.height
  if(!w||!h)return
  const c=canvas.getContext('2d',{willReadFrequently:true})
  c.save()
  c.setTransform(1,0,0,1,0,0)
  c.globalAlpha=1
  c.globalCompositeOperation='source-over'
  const scale=Math.min(w/1450,h/900), portrait=Math.max(0,Math.min(1,(1.2-w/h)*1.35))
  let seed=440876
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const jitter=()=>random()*2-1
  const mix=(x,y,f)=>x+(y-x)*f
  function field(n) {
    const a=Float32Array.from({length:n},jitter)
    return t=>{
      const i=Math.floor(t), f=t-i
      return mix(a[i&(n-1)],a[(i+1)&(n-1)],f*f*(3-2*f))
    }
  }
  const grain=field(1024)
  function gradient(x,y,X,Y,...stops){
    const g=c.createLinearGradient(x,y,X,Y)
    for(const [p,col] of stops)g.addColorStop(p,col)
    return g
  }
  c.fillStyle=gradient(w*.27,0,w*.56,h,[0,'#fcf9f1'],[.35,'#fff9ea'],[.65,'#fcf7ed'],[.83,'#faf5e9'],[1,'#ede8da'])
  c.fillRect(0,0,w,h)
  const tint=c.createRadialGradient(w*.72,h*.25,0,w*.72,h*.25,Math.min(.52*w,.62*h))
  tint.addColorStop(0,'#ffdfad59'); tint.addColorStop(1,'#ffdfad00')
  c.fillStyle=tint;c.fillRect(0,0,w,h)
  // Broad streaks left by a brush running out of water.
  function wisp(x,y,len,thick,color,alpha){
    c.fillStyle=color;c.globalAlpha=alpha;c.beginPath()
    const ph=random()*321
    for (let i=0;i<=48;i++){
      const f=i/24,u=f>1?2-f:f,t=Math.sin(Math.PI*u)
      const o=(i>24?1:-1)*t*(.31+.24*grain(ph+f*8)+jitter()*.09)
      const b=.23*(grain(ph+u*6)+grain(ph+u*3))
      c.lineTo(x+u*len,y+thick*(o+b))
    }
    c.fill();c.globalAlpha=1
  }
  const sx=w*(.844-portrait*.014),sy=h*(.27-portrait*.03),R=Math.min(.07*w,.11*h)*(1+portrait*.36)
  c.save()
  const sun=gradient(0,sy-R,0,sy+R,[0,'#d66046'],[.48,'#e27c57'],[.85,'#eba378'],[1,'#f5ca9f'])
  c.fillStyle=sun;c.globalAlpha=.79;c.beginPath()
  for(let i=0;i<520;i++){
    const a=i*2*Math.PI/520,r=R*(1+.004*jitter()+.004*grain(i*.056))
    c.lineTo(sx+Math.cos(a)*r,sy+Math.sin(a)*r)
  }
  c.closePath();c.fill();c.clip()
  for(let i=0;i<80;i++) wisp(sx+jitter()*R-R*.7,sy+jitter()*R,R*(.25+random()*1.55),R*(.02+random()*.16),i%3?'#fff4dc':'#d03a26',random()*.065)
  c.restore()
  for(let i=0;i<18;i++) {
    const y=sy+R*((i%3?.72:.38)+jitter()*.08)
    wisp(sx+(i%3?-.28:-1.55)*R+jitter()*R*.6,y,R*(.4+random()*2.1),R*(.015+random()*.08),'#fff5de',.1+random()*.2)
  }

  // Side ridges are articulated by several scales of broken contour. The
  // lower edge of each wash disappears into a different band of valley fog.
  function ridge(knots,ink,density,depth,fuzz,detail,woods=[]) {
    const wave=field(1024),n=Math.ceil(Math.min(w,2400))
    let path=new Float32Array(n+1),k=1
    for(let i=0;i<=n;i++){
      const f=i/n
      while(k<knots.length-1&&f>knots[k][0])k++
      const [x0,y0]=knots[k-1],[x1,y1]=knots[k],t=(f-x0)/(x1-x0)
      const rough=(wave(f*49)*.42+wave(f*173)*.19+wave(f*490)*.1+wave(f*1153)*.06+jitter()*.04)
      path[i]=h*mix(y0,y1,t)+rough*fuzz*scale
    }
    const yAt=x=>path[Math.max(0,Math.min(n,Math.round(x*n/w)))]
    c.save();c.beginPath();c.moveTo(0,h)
    for(let i=0;i<=n;i++)c.lineTo((i/n)*w,path[i])
    c.lineTo(w,h);c.closePath()
    const bottom=depth*h, top=Math.min(...path)
    c.fillStyle=gradient(0,top,0,bottom,[0,ink],[.32,ink+'d9'],[.69,ink+'75'],[1,ink+'00'])
    c.globalAlpha=density;c.fill();c.clip()
    // Thin broken facets on the rock faces collect pigment along their edges.
    for(let j=0;j<detail*.6;j++) {
      let start=random()*w
      if(start>w*.32&&start<w*.68)continue
      let y=yAt(start),dy=(bottom-y)*(.32+random()*.65)
      if(dy<0)continue
      let dx=dy*(grain(start/w*37)*.7+jitter()*.18),b=(2+random()**3*50)*scale
      const col=random()>.58?'#fffee8':ink
      c.fillStyle=gradient(0,y,0,y+dy,[0,col],[1,col+'00'])
      c.globalAlpha=density*random()*.18
      c.beginPath();c.moveTo(start,y)
      for(let t=1;t<=24;t++){
        const f=t/12,u=(f<1?f:2-f)
        c.lineTo(start+dx*u+b*((f<1?1:-1)*(.2+.35*jitter())+grain(start*3+7*u)*.4),y+dy*u)
      }
      c.fill()
    }
    c.restore()
    // Conifer silhouettes range from indistinct specks to forked, windswept trunks.
    for(const [x0,x1,num,size] of woods){
      for(let i=0;i<num*.65;i++){
        const u=random(), x=(x0+u*(x1-x0))*w
        const y=yAt(x)
        if(y>bottom)continue
        const high=size*scale*(.15+random()**2*.9)*(.66+grain(x/w*40)*.55)
        const strength=density*Math.min(1,(bottom-y)/(bottom-top)*1.6)*(.52+random()*.58)
        c.globalAlpha=strength;c.fillStyle=ink
        c.beginPath()
        let lean=high*(.09*jitter()-.03)
        for(let p=0;p<=16;p++) {
          const t=p/8,f=t<1?t:2-t,sign=t<1?1:-1
          c.lineTo(x+lean*(1-f)+sign*high*(.024+.19*f)*(.36+random()*.95),y+(f*1.23-1)*high)
        }
        c.fill()
      }
    }
    c.globalAlpha=1
    return yAt
  }
  ridge([[0,.37],[.075,.43],[.105,.402],[.135,.42],[.162,.41],[.23,.48],[.29,.445],[.35,.51],[.48,.56],[.7,.52],[.756,.462],[.79,.478],[.88,.383],[.918,.404],[.958,.367],[1,.392]],'#94a49c',.22,.61,28,470)
  ridge([[0,.404],[.033,.437],[.056,.428],[.091,.49],[.125,.461],[.18,.498],[.215,.48],[.295,.54],[.36,.593],[.53,.63],[.69,.61],[.77,.518],[.797,.526],[.873,.442],[.90,.46],[.969,.394],[1,.39]],'#839b93',.29,.644,30,450,[[0,.33,700,10],[.72,1,640,11]])
  ridge([[0,.465],[.038,.455],[.07,.496],[.095,.505],[.136,.555],[.2,.535],[.24,.569],[.315,.586],[.393,.634],[.574,.674],[.677,.59],[.693,.605],[.79,.56],[.812,.532],[.845,.574],[.893,.493],[.93,.54],[.99,.476],[1,.48]],'#66887c',.32,.686,24,460,[[0,.38,940,17],[.677,1,900,17]])
  for(let i=0;i<83;i++){
    const f=random(),y=.53+.15*random()
    wisp((f-.17)*w,y*h,(.09+random()*.31)*w,(.004+random()*.035)*h,'#fffaee',.06+random()*.18)
  }
  const mid=ridge([[0,.505],[.039,.55],[.065,.542],[.102,.582],[.153,.592],[.18,.628],[.227,.634],[.289,.69],[.36,.69],[.55,.747],[.673,.717],[.738,.655],[.805,.629],[.843,.632],[.869,.611],[.91,.608],[.943,.573],[1,.54]],'#42695f',.45,.727,19,380,[[0,.26,780,26],[.747,1,670,31]])

  function pine(x,y,height,col,a){
    c.save();c.translate(x,y);c.scale(height,height)
    const lean=jitter()*.17-.06
    c.fillStyle=gradient(0,0,0,-1,[0,col+"00"],[.35,col])
    c.strokeStyle=col
    const drift=jitter()*63
    const axis=t=>lean*t+grain(t*6+drift)*.026
    c.beginPath()
    for(let i=0;i<=40;i++){
      let t=i/20,v=t>1?2-t:t
      c.lineTo(axis(v)+(t>1?-1:1)*(.013*(1-v)+.002),-v)
    }
    c.globalAlpha=a;c.fill()
    c.fillStyle=col
    c.lineWidth=.005;c.lineJoin=c.lineCap='round'
    const levels=9+Math.floor(random()*6)
    for(let i=0;i<levels;i++) {
      let t=.27+.715*(i+jitter()*.3)/(levels-1)
      const dir=i%2?1:-1,L=(.49+random()*.55)*(.34*(1-t)+.047)*dir
      const b=axis(t),rise=.05+jitter()*.05
      c.beginPath();c.moveTo(b,-t)
      c.quadraticCurveTo(b+L*.48,-t+.025,b+L,-t-rise)
      c.stroke()
      for(let q=0;q<3;q++){
        let f=(q+1)/3
        const X=b+L*f,Y=-t-rise*f*f+.055*(1-f)*f
        const radius=(.034+.091*(1-t))*(.49+random()*.7)
        c.globalAlpha=a*(.52+.44*random())
        c.beginPath()
        for(let j=0;j<16;j++){
          const ang=j*Math.PI/8,radiusAt=radius*(.54+random()*.59)
          c.lineTo(X+radiusAt*Math.cos(ang),Y+radiusAt*Math.sin(ang)*.47-.014)
        }
        c.fill()
      }
    }
    c.restore()
  }
  function grove(yAt,x0,x1,count,H,col,alpha){
    for(let i=0;i<count;i++){
      const x=w*mix(x0,x1,random()),y=yAt(x),height=scale*H*(.22+random()**2*.87)
      pine(x,y+height*(.27+random()*.24),height,col,alpha*(.43+random()*.62))
    }
  }
  grove(mid,0,.158,29,61,'#40665d',.34)
  grove(mid,.83,1,26,68,'#365e55',.34)
  for(let i=0;i<55;i++)wisp((random()-.17)*w,(.613+random()*.09)*h,(.13+random()*.32)*w,h*(.007+random()*.04),'#fff9ee',random()*.28)
  const near=ridge([[0,.59],[.026,.613],[.062,.651],[.101,.685],[.15,.708],[.226,.724],[.304,.759],[.53,.86],[.714,.772],[.761,.738],[.827,.727],[.87,.704],[.902,.68],[.928,.677],[.95,.633],[1,.62]],'#36554c',.54,.787,20,420,[[0,.155,410,31],[.83,1,440,26]])
  grove(near,0,.141,24,92,'#345449',.53)
  grove(near,.903,1,18,108,'#355347',.53)
  pine(.014*w,near(w*.014)+scale*40,scale*170,'#284a40',.69)
  pine(.049*w,near(w*.049)+scale*23,scale*105,'#35564a',.58)
  pine(.965*w,near(w*.965)+scale*30,scale*154,'#294b43',.62)
  pine(.988*w,near(w*.988)+scale*28,scale*185,'#294c43',.58)
  for(let i=0;i<49;i++){
    const f=random(),y=(.678+random()*.092)*h
    wisp((f-.15)*w,y,w*(.071+random()*.24),scale*(3+random()*22),'#fffaef',random()*.29)
  }
  c.fillStyle=gradient(0,.7*h,0,.815*h,[0,'#faf5e900'],[.68,'#faf5e9a0'],[1,'#faf5e900'])
  c.fillRect(0,h*.7,w,h*.12)
  // Distant cranes. Each wing is a single loaded, tapering brush mark.
  function crane(x,y,d,a){
    c.save();c.translate(x,y);c.rotate(a);c.scale(d,d)
    c.fillStyle='#364943';c.globalAlpha=.71
    c.beginPath();c.moveTo(-.59,-.08)
    c.quadraticCurveTo(-.17,-.16,0,.09)
    c.quadraticCurveTo(.21,-.18,.58,-.2)
    c.quadraticCurveTo(.34,-.12,.23,-.02)
    c.quadraticCurveTo(.13,.02,.02,.21)
    c.quadraticCurveTo(-.1,-.01,-.34,-.031);c.closePath();c.fill();c.restore()
  }
  for(const [x,y,d,a] of [[.07,.48,19,.17],[.41,.25,14,-.12],[.59,.62,22,.04],[.9,.37,13,-.15],[1.15,.53,11,.1],[1.69,.14,9,.06],[1.86,.35,7,-.11]]){
    crane(sx+x*R,sy+y*R,scale*d,a)
  }
  // Tooth of the paper stays visible through the ink and the tabletop.
  c.globalCompositeOperation='multiply'
  c.fillStyle=c.createPattern(paper(),'repeat')
  c.fillRect(0,0,w,h)
  c.restore()
}
