import {form,cord,box,lock,ball,group,sin,max} from './forma.js';
import {patron} from './cortes.js';

// El plano inferior común permite cambiar el calzado sin recalibrar el paso.
// V lona, B bota de cuero, H caña alta, M mocasín, R running, S sandalia.
// L zapatilla con dos correas, T zapatilla de senderismo con puntera reforzada.
export function calzar(g,d,b,c){
  const {pie,metal,detalle,oscura}=patron(c);
  const {shoe,skin,perfil:{acento,lejano,medio}}=c;
  const zapato=group(g,'Zapatilla'+d),bota=pie==='B',alta=pie==='H',lona=pie==='V',
    running=pie==='R',sandalia=pie==='S',mocasin=pie==='M',correas=pie==='L',trek=pie==='T';
  const base=b?1.065:1;
  zapato.scale.set(base*(bota?1.06:mocasin?.95:1),1,base*(running?1.025:bota?1.013:.991));
  const punta=running?.111:.123,exponente=bota||lona?.73:running?.9:.818;
  const forma=(color,filas)=>form(zapato,color,filas,lejano?10:medio?14:24,detalle?2:1,exponente,
    (x,y,z)=>[x*(.978+.056*sin((z+.046)*17)),y+max(0,z-punta)**2*(running?3.6:2.54),z]);
  const hilo=oscura?'#dfd8ca':'#fff4de',goma=bota||oscura?'#1c1b29':'#5f4031';
  const canto=trek?c.rib:bota?'#352d35':mocasin?'#794733':sandalia?'#e7b26d':hilo;
  const grosor=bota||running||trek?.05:mocasin||sandalia?.032:.042;
  const y=-.096+grosor;
  if(lejano){
    // A distancia basta con conservar el perfil de la horma y el color de la suela.
    const alto=bota?.126:alta?.096:sandalia?.008:.042;
    forma(canto,[[-.096,.002,.002,.05],[-.096,.078,.145,.05],[y,.08,.149,.05]]);
    forma(shoe,[[y-.003,.08,.149,.05],[-.018,.074,.118,.023],[alto,.063,.078,-.006],[alto+.005,.045,.05]]);
    return
  }
  forma(goma,[[-.096,.002,.002,.05],[-.096,.068,.131,.05],[-.093,.078,.145,.05],[-.082,.08,.146,.05]]);
  forma(canto,[[-.083,.08,.146,.05],[y-.011,.082,.15,.05],[y-.004,.081,.149,.05],[y,.076,.146,.05]]);
  if(sandalia){
    forma(skin,[[y-.007,.068,.143,.051],[-.038,.069,.141,.048],[-.021,.065,.115,.023],[.009,.053,.069],[.031,.05,.05]]);
    for(const z of [.052,.131]){
      const h=z<.1?.016:-.014;
      lock(zapato,shoe,[[-.076,y-.003,z,.024],[-.071,h-.018,z,.024,.008],[0,h,z,.024,.007],[.071,h-.018,z,.024,.008],[.076,y-.003,z,.024]],[0,1,0],8,detalle?4:2);
      if(detalle)box(zapato,metal,d*.059,h-.006,z,.023,.01,.039,.003).rotation.z=-d*.38
    }
    ball(zapato,skin,0,.007,0,.053,.046,.058,detalle?16:8);
    return
  }
  const h=bota?.126:alta?.098:mocasin?.023:trek?.067:running?.059:correas?.033:.043;
  const perfil=[[y-.007,.079,.147,.049],[y+.019,.078,.144,.047],
    [mocasin?-.019:-.007,.072,mocasin?.126:.112,mocasin?.035:.019],
    [mocasin?.008:.018,.069,.085,-.003],[h,.067,.078,-.006]];
  forma(shoe,perfil);
  forma(mocasin?goma:bota?'#272333':alta?acento:hilo,
    [[h-.016,.069,.08,-.006],[h-.003,.071,.082,-.006],[h+.006,.068,.079,-.006],[h+.008,.05,.055]]);
  ball(zapato,bota||alta?shoe:c.skin,0,h-.006,0,.056,.024,.06,detalle?14:8);
  if(lona||alta||trek)ball(zapato,trek?goma:hilo,0,y+.016,.149,.074,.024,.055,detalle?18:8);
  if(bota)forma('#4e4141',[[y-.005,.08,.149,.049],[y+.002,.08,.15,.049]]);
  if(mocasin){
    box(zapato,shoe,0,-.005,.107,.131,.029,.048,.012);
    box(zapato,metal,0,.01,.11,.062,.009,.022,.004);
    if(detalle)cord(zapato,c.seam,[[-.067,-.02,.07],[-.056,-.016,.144],[0,-.019,.18],[.056,-.016,.144],[.067,-.02,.07]],.003,6,3);
    return
  }
  if(correas){
    for(let j=0;j<2;j++){
      const z=.08+.038*j,t=.031-j*.026;
      lock(zapato,hilo,[[-.065,t-.041,z,.009],[-.049,t-.004,z,.014,.006],[0,t+.003,z,.013,.006],[.052,t-.003,z,.015,.006],[.063,t-.031,z,.012]],[0,1,0],7,detalle?3:1);
      if(detalle)box(zapato,acento,.046*d,t,z,.024,.009,.025,.003)
    }
    return
  }
  if(running||alta||lona){
    for(const side of [-1,1]){
      lock(zapato,running?acento:lona?hilo:c.coat,[[side*.066,.018,-.051,.002],[side*.074,.002,-.009,.015,.004],
        [side*.078,-.023,.029,.017,.006],[side*.08,running?.004:-.031,.09,.002]],[side,0,0],7,2);
    }
    if(running)forma(shoe,[[y-.018,.083,.15,.05],[y-.01,.083,.15,.05]]);
  }
  const n=bota?6:alta?5:trek?4:3;
  for(let j=0;j<n;j++){
    const z=.119-.014*Math.min(j,3),t=-.007+j*.014+max(0,j-3)*.014;
    cord(zapato,trek?acento:bota?metal:hilo,[[-.04,t-.009,z],[0,t,z+.005],[.04,t-.009,z]],.0057,6,detalle?3:1);
  }
  if(!detalle)return;
  box(zapato,bota?acento:c.rib,0,h-.007,-.085,.033,.046,.012,.004);
  if(bota||trek){
    for(let j=0;j<6;j++)box(zapato,goma,0,-.093,-.05+j*.034,.141,.007,.017);
    if(bota)box(zapato,metal,d*.068,.082,-.009,.009,.026,.037,.004)
  }
}
