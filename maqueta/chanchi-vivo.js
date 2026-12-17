/* Chanchi vivo: se monta encima del modelo de chanchi.glb.
   Pelusa, orejas, manos con dedos, patas con rodilla (IK), carne blanda y cara de esfuerzo.
   Los gestos siguen escribiendo en T/cur como siempre; este archivo traduce esa pose al rig nuevo,
   y para los ejercicios (EJ) la reemplaza por una pose propia con actuación. */
import * as THREE from 'three';

const {sin,cos,abs,PI}=Math, TAU=PI*2;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const mez=(a,b,k)=>a+(b-a)*k;

const GROUND=-2.62, LIFT=.2, ANK=GROUND+.27, L1=.42, L2=.42, LL=.77;

const base=()=>({estira:1,hombro:0,musculo:0,espalda:0,x:0,y:LIFT,z:0,rx:0,ry:0,rz:0,sy:1,hx:0,hy:0,hz:0,alx:0,alz:-.3,arx:0,arz:.3,elfL:.3,elfR:.3,elbL:0,elbR:0,
 cL:.4,cR:.4,mL:0,mR:0,sp:0,ola:.07,cad:.42,
 f0x:-.38,f0y:0,f0z:.02,f0p:0,f1x:.38,f1y:0,f1z:.02,f1p:0,f0o:.15,f1o:.15,f0d:0,f1d:0,f0w:0,f1w:0});

function paso(o,p,ST,STR,ALTO){
 [0,1].forEach(i=>{const u=(p+i*.5)%1;let z,y,pi;
  if(u<ST){const k=u/ST;z=STR*(1-2*k);y=0;pi=sm((k-.7)/.3)*.55}
  else{const k=(u-ST)/(1-ST);z=STR*(2*sm(k)-1);y=ALTO*Math.pow(sin(PI*Math.pow(k,.75)),1.3);pi=.55*(1-sm(k/.55))+.5*sin(PI*k)-.25*sm((k-.7)/.3)}
  o['f'+i+'z']=z;o['f'+i+'y']=y;o['f'+i+'p']=pi;o['f'+i+'x']=(i?1:-1)*.37});
}

function trote(o,p,A,f,amp,alto,cara){
 paso(o,p,.42,.4*amp,alto);
 const c2=cos(TAU*2*(p-.21)),s1=cos(TAU*(p-.21)),land=Math.max(0,c2),a=sin(TAU*p+PI/2-.25),a2=sin(TAU*p+PI/2-.95);
 Object.assign(o,{y:LIFT-.02-.11*c2,x:-.1*s1,rx:.17+.05*c2+.15*f,ry:.16*sin(TAU*p),rz:.075*s1,sy:1-.075*land*land+.055*Math.max(0,-c2),
  hx:-.1+.09*cos(TAU*2*(p-.3))+.14*f,hy:-.13*sin(TAU*p),hz:-.05*s1,alx:(.95*a-.15)*(1-.3*f),arx:(-.95*a-.15)*(1-.4*f),alz:-.34-.08*land,arz:.34+.08*land,
  elfL:1.3-.5*a2,elfR:1.3+.5*a2,cL:1+.18*a,cR:1-.18*a,mL:.22*a2,mR:-.22*a2,ola:.04});
 if(!cara)return;
 const aire=.5-.5*cos(TAU*2*p);
 if(f<.12)A.ceja=-.3;
 else if(f<.4){A.boca='o';A.abre=.2+.5*aire;A.ceja=.2;A.cachete=.07*(1-aire)}
 else if(f<.78){A.boca='jadeo';A.abre=.2+.7*aire;A.ceja=.45;A.ojo=.3}
 else{A.boca='dientes';A.abre=.5+.5*aire;A.ceja=.85;A.ojo=.6;A.cachete=.08;A.apreta=f>.93&&aire>.55?1:0}
}

// ejercicios con pose propia: (o, fase en ciclos, cansancio 0..1, cara, t, T) ; el número es ciclos por segundo sin cansancio
const EJ={
 jog:[1.38,(o,u,f,A)=>trote(o,u%1,A,f,1,.5,true)],
 run:[1.75,(o,u,f,A)=>{trote(o,u%1,A,Math.max(f,.45),1.2,.62,true);o.rx+=.08}],
 march:[.95,(o,u,f,A)=>{trote(o,u%1,A,f,.12,.6,true);o.rx=.04;o.hx=-.04}],
 walk:[.95,(o,u,f,A,t)=>{const p=u%1;paso(o,p,.6,.33,.24);
  const c2=cos(TAU*2*(p-.3)),s1=cos(TAU*(p-.3)),a=sin(TAU*p+PI/2-.2);
  Object.assign(o,{y:LIFT-.015-.045*c2,x:-.11*s1,rx:.04,ry:.14*sin(TAU*p),rz:.055*s1,sy:1-.025*c2,
   hx:-.05+.04*cos(TAU*2*(p-.4)),hy:-.11*sin(TAU*p),hz:-.04*s1,alx:.6*a,arx:-.6*a,alz:-.32,arz:.32,elfL:.55-.3*a,elfR:.55+.3*a,
   cL:.42+.28*a,cR:.42-.28*a,mL:.32*sin(TAU*p+PI/2-1.2),mR:-.32*sin(TAU*p+PI/2-1.2),ola:.1});
  const c=t%16;A.ceja=-.2;
  if(c>4.5&&c<9.5){A.boca='o';A.abre=.1+.25*abs(sin(t*4.3));A.ceja=-.7;A.my=.8;A.mx=sin(t*.9)}
  else if(c>11){A.feliz=1;A.ceja=-.6;A.boca='sonrisa';A.ancha=1}
  else{A.mx=sin(t*.8);A.cr=Math.max(0,sin(t*.8));A.boca='sonrisa';A.ancha=.5}}],
 squat:[.36,(o,ph_,f,A,t)=>{const u=ph_%1,b0=.34,b1=.44+.12*f,b2=.86,duro=f>.88;
  let s;
  if(u<b0)s=sm(u/b0);else if(u<b1)s=1;
  else if(u<b2){const k=(u-b1)/(b2-b1);s=!duro?1-sm(k):k<.28?1-.3*sm(k/.28):k<.5?.7+.25*sm((k-.28)/.22):.95*(1-sm((k-.5)/.5))}
  else s=0;
  const sube=u>b1&&u<b2?sin(PI*(u-b1)/(b2-b1)):0, fin=u>=b2?(u-b2)/(1-b2):0;
  const reb=fin?.05*sin(fin*9)*Math.exp(-fin*4)*(1-fin):0;
  const carga=u>b0*.7&&u<b2?sm((u-b0*.7)/.1)*(1-sm((u-b2+.08)/.08)):0;
  const tiem=carga*(.004+.028*f*f)*sin(t*31), hondo=s*(1-.07*f);
  Object.assign(o,{y:LIFT+.02-.27*hondo+reb,z:-.12*hondo,rx:(.22+.14*f)*s,cad:.42+.28*hondo,x:tiem,rz:.06*f*sube*sin(t*3),
   sy:1-.05*s+.06*sube*(1-.5*f),hx:-.28*s+(.1+.22*f)*sube,hz:tiem*2.5,
   alx:(-1.5+.5*f*sube)*sm(s*1.15),arx:(-1.5+.7*f*sube)*sm(s*1.15),alz:-.22-.2*f*sube,arz:.22+.2*f*sube,elfL:.15+(.2+.5*f)*sube,elfR:.15+(.2+.7*f)*sube,
   f0x:-.38-.7*sm(s*2.5),f1x:.38+.7*sm(s*2.5),f0o:.15+2.6*sm(s*2),f1o:.15+2.6*sm(s*2),f0w:-.75,f1w:.75,
   cL:.05+1.1*s,cR:.05+1.1*s,sp:.28*(1-s),mL:-.3*sube,mR:-.3*sube,ola:.07*(1-s)});
  const e=clamp(carga*(.3+.35*s)+sube*(.2+.75*f),0,1);
  A.ojo=e;A.ceja=e;A.apreta=f>.7&&sube>.25?1:0;A.abre=e;A.cachete=.1*e*(.4+.6*f);
  if(e>.42)A.boca='dientes';
  if(fin>0&&fin<.85&&f>.1){A.boca='o';A.abre=sin(PI*fin/.85);A.cachete=.13*(1-fin)*(.5+f);A.ceja=-.3*f;A.ojo=.35*f*(1-fin)}}],
 lunge:[.385,(o,ph_,f,A)=>{const n=Math.floor(ph_)%2,u=ph_%1,ad=n,at=1-n;
  const va=u<.25?sm(u/.25):u<.72?1:1-sm((u-.72)/.28), aire=(u<.25?sin(PI*u/.25):u>.72?sin(PI*(u-.72)/.28):0);
  const baja=sm((u-.18)/.27)*(1-sm((u-.58)/.17));
  o['f'+ad+'z']=.02+.7*va;o['f'+ad+'y']=.26*aire;o['f'+ad+'p']=-.3*aire;o['f'+ad+'o']=.15+1.35*va;o['f'+at+'o']=.15+.9*va;
  o['f'+ad+'x']=(ad?1:-1)*(.38+.32*va);o['f'+at+'x']=(at?1:-1)*(.38+.32*va);o.cad=.42+.14*va;
  o['f'+at+'z']=.02-.72*va;o['f'+at+'y']=.22*baja;o['f'+at+'p']=1.0*baja;o['f'+at+'d']=1.6*va;
  Object.assign(o,{y:LIFT+.02-.3*baja,z:.02*va,rx:.06+(.1+.15*f)*baja,ry:(ad?-.55:.55)*va,rz:(ad?-.04:.04)*aire,sy:1-.035*baja,hx:-.1*baja,
   alx:(ad?-.7:.5)*va,arx:(ad?.5:-.7)*va,alz:-.42,arz:.42,elfL:.3+.9*va,elfR:.3+.9*va,cL:.3+.8*baja,cR:.3+.8*baja,mL:.2*va,mR:.2*va});
  const e=clamp(baja*(.35+.8*f),0,1);
  A.ojo=e;A.ceja=e;A.abre=e;A.cachete=.11*e*(.4+.6*f);if(e>.4)A.boca='dientes';
  A.apreta=f>.7&&baja>.75?1:0;
  if(u>.78&&f>.1){A.boca='o';A.abre=sin(PI*(u-.78)/.22);A.ceja=-.3*f}}],
 jacks:[.725,(o,ph_,f,A)=>{const u=ph_*2,ab=.5-.5*cos(PI*u),sal=Math.pow(abs(sin(PI*u)),.8);
  const lag=(.5-.5*cos(PI*(u-.13)))*(1-.35*f),land=Math.pow(1-sal,3);
  Object.assign(o,{y:LIFT-.1+.34*sal,sy:1-.09*land+.06*sal,hx:-.08*sal+.06*land+.12*f,rx:.12*f,
   alz:-.3-2.45*lag,arz:.3+2.45*lag,elfL:.25+.5*sal,elfR:.25+.5*sal,cL:1-lag,cR:1-lag,sp:.38*lag,mL:-.4*lag,mR:-.4*lag,
   f0x:-.34-.46*ab,f1x:.34+.46*ab,f0y:.27*sal,f1y:.27*sal,f0p:.5*sal,f1p:.5*sal});
  if(f<.15){A.ceja=-.6;A.feliz=sal>.75?1:0}
  else if(f<.65){A.boca='o';A.abre=.2+.7*sal;A.ceja=.3*f;A.cachete=.1*(1-sal)}
  else{A.boca='dientes';A.abre=.6;A.ceja=.9;A.ojo=.55;A.cachete=.07;A.apreta=f>.88&&sal<.5?1:0}}],
 jump:[.667,(o,ph_,f,A,t,T)=>{const u=ph_%1;let y=0,fy=0,c=0,air=0,arm=0,fp=0;
  if(u<.28){c=sm(u/.28);arm=.8*c}
  else if(u<.74){const k=(u-.28)/.46;air=sin(PI*k);y=.6*(1-.3*f)*4*k*(1-k);fy=y+.3*Math.pow(air,1.5);c=1-sm(k/.12);arm=.8-1.0*sm(k/.35)+.2*sm((k-.6)/.4);fp=.7*(1-k)}
  else{const k=(u-.74)/.26;c=sin(PI*Math.min(1,k*1.6))*(1-k*.5)}
  Object.assign(o,{y:LIFT-.38*c+y,z:-.14*c,rx:.3*c-.08*air,sy:1-.13*c+.11*air,hx:.18*c-.2*air,
   alx:arm,arx:arm,alz:-.95,arz:.95,elfL:.9,elfR:.9,f0y:fy,f1y:fy,f0p:fp,f1p:fp,f0x:-.42,f1x:.42,cL:1.1,cR:1.1,ola:0});
  T.ropeT=TAU*(u-.51);
  if(u<.3){const e=sm(u/.28);A.ojo=.7*e;A.ceja=e;A.abre=e;A.cachete=.12*e;if(e>.45)A.boca='dientes'}
  else if(u<.72){if(f<.7){A.boca='jadeo';A.abre=.9;A.ceja=-.8;A.feliz=f<.3?1:0}else{A.boca='dientes';A.abre=.7;A.ceja=.8;A.apreta=1}}
  else{const k=(u-.72)/.28;A.boca='o';A.abre=sin(PI*k);A.cachete=.14*(1-k);A.ceja=.4*f;A.apreta=k<.25&&f>.45?1:0}}],
 trotadora:[1.38,(o,u,f,A,t)=>trote(o,u%1,A,f,.85,.42,true)],
 dance:[.95,(o,ph_,f,A,t)=>{const b=ph_*2,bote=abs(sin(PI*b)),ff=b%1,cual=Math.floor(b)%2;
  const up=sm(.5+.62*sin(PI*b/2)),dn=1-up,toque=Math.pow(sin(PI*ff),1.5);
  o['f'+cual+'y']=.24*toque;o['f'+cual+'p']=.5*toque;o['f'+cual+'x']=(cual?1:-1)*(.38+.22*toque);
  Object.assign(o,{y:LIFT-.17+.2*bote,x:.2*(cual?-1:1)*toque,rx:.05,ry:.32*sin(PI*b/2),rz:.13*(cual?1:-1)*toque,sy:1-.08*(1-bote)+.04*bote,
   hx:.12*cos(TAU*b),hy:.3*sin(PI*b/2-.5),hz:-.14*(cual?1:-1)*toque,
   alz:-.45-1.9*up,arz:.45+1.9*dn,alx:-.7*dn,arx:-.7*up,elfL:.4+.9*dn,elfR:.4+.9*up,cL:.1+.85*dn,cR:.1+.85*up,sp:.25,ola:.3,mL:.45*sin(PI*b),mR:-.45*sin(PI*b)});
  A.ceja=-.65;A.feliz=t%8>2.6&&t%8<5.2?1:0;
  A.cl=up>.75?.8:0;A.cr=up<.25?.8:0;
  if(up>.75||up<.25){A.boca='jadeo';A.abre=.55+.45*abs(sin(t*6))}else{A.boca='sonrisa';A.torcida=up>.5?.9:-.9}}],
 moon:[1.1,(o,ph_,f,A,t)=>{const p=ph_%1;
  // un pie plano se desliza hacia atrás mientras el otro espera en puntillas, y cambian
  [0,1].forEach(i=>{const u=(p+i*.5)%1,plano=u<.5,k=sm(plano?u/.5:(u-.5)/.5);
   o['f'+i+'x']=(i?1:-1)*.36;o['f'+i+'z']=plano?.3-.62*k:-.32+.62*k;
   o['f'+i+'p']=plano?.75*sm((u-.38)/.12):.75*(1-sm((u-.88)/.12));
   o['f'+i+'y']=o['f'+i+'p']*.2;o['f'+i+'o']=.3});
  const s=sin(TAU*p);
  Object.assign(o,{y:LIFT-.1+.03*abs(s),rx:.16,x:.04*s,rz:.04*s,hx:-.2,hz:.06*s,sy:1,
   alx:.45*s,arx:-.45*s,alz:-.42,arz:.42,elfL:.7,elfR:.7,cL:.25,cR:.25,sp:.2,mL:.3*s,mR:-.3*s,ola:.12});
  A.ceja=-.2;A.cr=1;A.ojo=.45;A.mx=.6*sin(t*1.3);A.boca='sonrisa';A.torcida=1}]
};

// cara y manos de los gestos que siguen con su pose de siempre.
// q = manos y pies; A = cara: ojo (entrecierra), grande, mx/my (mirada), ceja (+ ceño, - arriba), cl/cr (levanta una ceja),
// torcida (sonrisa chueca), triste (puchero), ancha (sonrisa grande), apreta (> <), feliz (^ ^), mareo, boca, abre, cachete
const tramo=(g,a,b,r=.22)=>sm((g-a)/r)*(1-sm((g-b+r)/r));
const TB=.42; // malabares: segundos entre lanzamiento y lanzamiento
const G={
 idle:(q,A,g,t)=>{q.ola=.1;const n=Math.floor(t/4.2),e=tramo(t%4.2,.5,3.1,.4);
  switch([0,1,2,3,1,4,5,2][n%8]){
   case 1:A.mx=e*sin(t*1.7);break;
   case 2:A.cr=e;A.mx=.8*e;A.torcida=.6*e;break;
   case 3:A.feliz=e>.7?1:0;A.ancha=e;break;
   case 4:A.my=e;A.mx=-.6*e;A.cl=.6*e;break;
   case 5:A.ancha=e;A.ceja=-.6*e;A.grande=.3*e;break;}},
 look:(q,A,g,t)=>{q.ola=.12;A.mx=sin(t*1.5+.5);A.grande=.3;A.cl=Math.max(0,sin(t*1.5));A.cr=Math.max(0,-sin(t*1.5))},
 hello:(q,A,g)=>{if(g<2.7){q.cR=0;q.sp=.4;q.ola=.22}
  if(g<.7){A.grande=.6;A.ceja=-.9}else if(g<2.3){A.feliz=1;A.ceja=-.7;A.boca='jadeo';A.abre=.8}else{A.boca='sonrisa';A.ancha=1}},
 stretch:(q,A,g,t)=>{const c=g%9,up=sm(c/.9)*(1-sm((c-7.1)/.7)),l=tramo(c,2.2,4.9,.9)-tramo(c,4.6,7.3,.9);
  q.hombro=.85*up;q.rz=.34*l;q.x=-.17*l;q.hz=.16*l;q.alz-=.22*l;q.arz-=.22*l;
  q.f0p=q.f1p=.6*up*(1-abs(l));q.f0y=q.f1y=.13*up*(1-abs(l));
  q.cL=q.cR=mez(.45,0,up);q.sp=.45*up;q.ola=.06+.3*sm((c-7.5)/.4);
  if(c<2.2){A.apreta=up>.85?1:0;A.boca='dientes';A.abre=.6;A.nariz=up;A.oreja=-.7*up}
  else if(c<7.3){A.ojo=.7;A.ceja=-.6*abs(l);A.boca='o';A.abre=.2+.5*abs(l);A.cachete=.1*abs(l);A.nariz=.6*abs(l);A.oreja=-.5}
  else{A.feliz=1;A.boca='jadeo';A.abre=.9;A.ceja=-.9;A.oreja=1}},
 sniff:(q,A,g)=>{if(g<1.3){A.cr=1;A.mx=.7;A.my=-.6;A.grande=.3}else{A.feliz=1;A.ancha=1;A.ceja=-.7}},
 yawn:(q,A,g)=>{const e=sin(clamp(g/3.2,0,1)*PI);q.cL=q.cR=mez(.45,0,e);q.sp=.4*e;A.apreta=e>.8?1:0;A.ceja=-.8*e;
  if(g>2.6){A.ojo=.75;A.boca='sonrisa';A.torcida=.7;A.cl=.4}},
 hop:(q,A,g)=>{const p=(g*1.9)%1;if(p>.22&&p<.78){q.cL=q.cR=0;q.sp=.4;A.feliz=1;A.boca='jadeo';A.abre=1;A.ceja=-.8}else{q.cL=q.cR=1;A.boca='dientes';A.abre=.3;A.ceja=.5}},
 drink:(q,A,g)=>{q.cR=.95;q.ola=.02;
  if(g<.8){A.grande=.6;A.ceja=-.8;A.mx=.8;A.my=-.4}else if(g<2.9){A.apreta=0;A.ojo=.85;A.ceja=-.4;A.cachete=.06+.06*abs(sin(g*4))}
  else if(g<3.7){A.feliz=1;A.ceja=-.9;A.boca='jadeo';A.abre=.9}else{A.boca='sonrisa';A.ancha=1}},
 snack:(q,A,g)=>{q.cR=.9;q.ola=.02;
  if(g<.9){A.grande=.8;A.ceja=-.9;A.mx=.8;A.my=-.5;A.boca='jadeo';A.abre=.7}
  else if(g<4){A.feliz=sin(g*5.7)>0?1:0;A.cachete=.1+.06*sin(g*18);A.ceja=-.5}
  else{A.feliz=1;A.boca='sonrisa';A.ancha=1}},
 bubble:(q,A,g)=>{if(g<.6){A.mx=0;A.my=-.6;A.ceja=.4}
  else if(g<2.8){const k=(g-.6)/2.2;A.my=-.9;A.grande=.7*k;A.ceja=-.9*k;A.cachete=.06+.1*sin(g*2.4)**2}
  else if(g<3.05){A.apreta=1}
  else{A.grande=.8;A.ceja=-.6;A.boca='sonrisa';A.triste=1;A.mx=sin(g*5)}},
 shiver:(q,A,g,t)=>{q.cL=q.cR=1.2;A.boca='dientes';A.abre=.3+.5*abs(sin(g*30));A.ceja=-.8;A.ojo=.35;A.mx=g>1.8?sin(g*2.6):0;A.apreta=g>2.7&&g<3.2?1:0},
 guitar:(q,A,g,t)=>{const solo=sm((g-2.8)/.35)*(1-sm((g-5.05)/.25)),fin=sm((g-6.25)/.35),ab=Math.max(solo,.85*fin);
  q.f0x=mez(q.f0x,-.68,ab);q.f1x=mez(q.f1x,.68,ab);q.f0o=q.f1o=mez(.15,1.5,ab);q.f0w=-.5*ab;q.f1w=.5*ab;q.y-=.2*ab;
  if(g<6.3){q.cL=.68;q.cR=.55;q.ola=.18;q.mR=.35*sin(g*15);q.mL=.2;
   const c=g%1.6;if(c<.95){A.feliz=1;A.ceja=-.6;A.boca='jadeo';A.abre=.6+.4*abs(sin(g*7.5))}else{A.apreta=1;A.boca='dientes';A.abre=.8}}
  else{q.cR=0;q.sp=.4;q.cL=.9;A.grande=.5;A.ceja=-1;A.boca='jadeo';A.abre=1}},
 juggle:(q,A,g,t)=>{const fin=sm((g-4.2)/.4),f=PI*(g-.5)/TB,a=sin(f)*(1-fin);
  q.elfL+=.32*a;q.elfR-=.32*a;q.alx-=.12*a;q.arx+=.12*a;q.alz-=.75*fin;q.arz+=.75*fin;
  q.cL=mez(.5-.3*a,.25,fin);q.cR=mez(.5+.3*a,.25,fin);q.sp=.2;q.ola=.03;q.rz=.045*a;q.hz=-.06*a;
  if(g<4.2){A.mx=.9*sin(f);A.my=.75;A.grande=.55;A.ceja=-.7;A.boca='o';A.abre=.35;A.nariz=.4*abs(a);A.oreja=.8}else{A.feliz=1;A.boca='jadeo';A.abre=.9;A.ceja=-.9;A.oreja=1}},
 sneeze:(q,A,g)=>{if(g<1.6){const k=g/1.6;A.ceja=-1*k;A.ojo=.8*k;A.cl=.5*abs(sin(g*7));A.boca='o';A.abre=k;A.my=.8*k}
  else if(g<2.25){A.apreta=1;A.boca='jadeo';A.abre=1;q.cL=q.cR=1.2}
  else{A.ojo=.55;A.ceja=-.7;A.boca='sonrisa';A.triste=.9;A.mx=sin(g*3)*.6}},
 spin:(q,A)=>{q.cL=q.cR=0;q.sp=.4;A.feliz=1;A.boca='jadeo';A.abre=1;A.ceja=-.9},
 dizzy:(q,A,g,t)=>{q.ola=.4;q.sp=.25;A.mareo=1;A.ceja=-.6;A.boca='sonrisa';A.torcida=sin(g*5)},
 flex:(q,A,g)=>{if(g<.8){q.cL=q.cR=.9;A.cr=1;A.torcida=.9;A.mx=.5}
  else if(g<1.9){q.cL=q.cR=1.35;A.boca='dientes';A.abre=.8;A.ceja=.9;A.ojo=.3}
  else if(g<3.1){q.cL=q.cR=1.35;A.mx=.9;A.cr=1;A.boca='sonrisa';A.torcida=1}
  else if(g<4.2){q.cL=q.cR=1.35;A.mx=-.9;A.boca='o';A.abre=.2}
  else if(g<5.4){q.cL=q.cR=1.35;A.feliz=1;A.boca='jadeo';A.abre=1;A.ceja=-.8}
  else if(g<6){A.boca='jadeo';A.abre=.5+.5*sin(g*9);A.ceja=-.7;A.ojo=.6}else{q.cL=q.cR=0;q.sp=.4;A.feliz=1;A.boca='sonrisa';A.ancha=1}},
 hiccup:(q,A,g)=>{const h=(g*1.3)%1;
  if(h<.14)A.apreta=1;else if(h<.45){A.grande=.9;A.ceja=-1}else{A.mx=Math.floor(g*1.3)%2?.9:-.9;A.cl=.8;A.boca='sonrisa';A.triste=.7}},
 scratch:(q,A,g)=>{q.cR=.65;q.ola=.02;q.mR=.35*sin(g*14);q.sp=.1;
  if(g<2.3){A.my=1;A.mx=.7;A.cl=1;A.boca='sonrisa';A.torcida=-.8}else{A.grande=.7;A.ceja=-.9;A.boca='jadeo';A.abre=.6}},
 belly:(q,A,g,t)=>{q.cL=q.cR=.25;q.ola=.28;q.sp=.25;A.feliz=1;A.ceja=-.7;A.boca='jadeo';A.abre=.6+.4*abs(sin(g*7));A.cachete=.07},
 peek:(q,A,g)=>{q.cR=.15;q.ola=.35;q.sp=.3;A.cr=1;A.mx=.9;A.boca='sonrisa';A.torcida=1},
 nap:(q,A,g)=>{if(g<4){q.cL=q.cR=.55;q.ola=.02;A.ojo=1;A.ceja=-.4;A.boca='o';A.abre=.2+.4*(.5+.5*sin(g*2));A.cachete=.05+.05*sin(g*2)}
  else if(g<4.75){q.cL=q.cR=0;q.sp=.45;A.grande=1;A.ceja=-1;A.boca='jadeo';A.abre=1}
  else{A.mx=sin(g*5);A.cr=.9;A.boca='sonrisa';A.torcida=.9}},
 karate:(q,A,g)=>{
  // kata: saludo, puños en jinete, bloqueo, canto, patada lateral, giro, grulla y patada en salto
  const P0={estira:1,y:LIFT,rx:0,ry:0,rz:0,hx:0,alx:-.1,alz:-.3,arx:-.1,arz:.3,elfL:.3,elfR:.3,cL:.5,cR:.5,mL:0,mR:0,hombro:0,
   f0x:-.34,f0y:0,f0z:.02,f0p:0,f0o:.15,f1x:.34,f1y:0,f1z:.02,f1p:0,f1o:.15};
  const jinete={y:LIFT-.2,f0x:-.7,f1x:.7,f0o:1.5,f1o:1.5,cL:1.35,cR:1.35},
   guardia={alx:-.55,alz:-.7,arx:-.55,arz:.7,elfL:1.5,elfR:1.5},
   grulla={f0x:-.66,f0y:.58,f0z:.62,f0p:.95,f0o:.25,f1x:.18,alx:0,alz:-2.5,arx:0,arz:2.5,elfL:.15,elfR:.15,cL:.2,cR:.2,mL:-1.15,mR:1.15,hombro:.68};
  const K=[[0,{}],
   [.35,{rx:.5,hx:.3}],[.75,{rx:.5,hx:.3}],
   [1.2,{...jinete,...guardia}],
   [1.42,{...jinete,...guardia,arx:-1.62,arz:.12,elfR:.05,ry:-.28}],[1.68,{...jinete,...guardia,arx:-1.62,arz:.12,elfR:.05,ry:-.28}],
   [1.92,{...jinete,...guardia,alx:-1.62,alz:-.12,elfL:.05,ry:.28}],[2.2,{...jinete,...guardia,alx:-1.62,alz:-.12,elfL:.05,ry:.28}],
   [2.6,{...jinete,...guardia,alx:-.4,alz:-2.25,elfL:1.15,hombro:.55,ry:.15}],[2.95,{...jinete,...guardia,alx:-.4,alz:-2.25,elfL:1.15,hombro:.55,ry:.15}],
   [3.25,{...jinete,...guardia,arx:-.3,arz:2.3,elfR:1.3,cR:0,hombro:.5,ry:.2}],
   [3.45,{...jinete,...guardia,arx:-1.25,arz:.55,elfR:.1,cR:0,ry:-.45}],[3.8,{...jinete,...guardia,arx:-1.25,arz:.55,elfR:.1,cR:0,ry:-.45}],
   [4.2,{...guardia,cL:1.35,cR:1.35,rz:.12,f0x:-.2,f1x:.72,f1y:.5,f1z:.3,f1p:.6,f1o:.9}],
   [4.42,{...guardia,cL:1.35,cR:1.35,rz:.34,f0x:-.16,f1x:1.22,f1y:.82,f1z:.12,f1p:.15,f1o:.9,arz:1.35,elfR:.3}],
   [4.85,{...guardia,cL:1.35,cR:1.35,rz:.34,f0x:-.16,f1x:1.22,f1y:.82,f1z:.12,f1p:.15,f1o:.9,arz:1.35,elfR:.3}],
   [5.25,{...guardia,cL:1.35,cR:1.35,y:LIFT-.1}],
   [5.7,{...guardia,cL:1.35,cR:1.35,y:LIFT+.22,f0y:.3,f1y:.3}],
   [6.2,{...guardia,cL:1.35,cR:1.35,y:LIFT-.06}],
   [6.85,grulla],[8.3,grulla],
   [8.55,{...grulla,y:LIFT-.12,alx:-.7,arx:-.7,alz:-.8,arz:.8,hombro:.1}],
   [8.78,{...grulla,y:LIFT+.25,ry:-.6}],
   [9.02,{...grulla,y:LIFT+.52,estira:1.75,ry:-1.05,rx:-.28,f0x:-.25,f0y:.34,f0z:.15,f0p:.8,f1x:.4,f1y:1.05,f1z:1.75,f1p:-.35}],
   [9.3,{...grulla,y:LIFT+.45,estira:1.75,ry:-1.05,rx:-.28,f0x:-.25,f0y:.34,f0z:.15,f0p:.8,f1x:.4,f1y:1.05,f1z:1.75,f1p:-.35}],
   [9.65,{...jinete,...guardia,y:LIFT-.24}],
   [10.2,{y:LIFT,alx:0,alz:-2.2,arx:0,arz:2.2,elfL:.5,elfR:.5,cL:1.35,cR:1.35,hombro:.55}],
   [11,{y:LIFT,alx:0,alz:-2.2,arx:0,arz:2.2,elfL:.5,elfR:.5,cL:1.35,cR:1.35,hombro:.55}],
   [11.6,{}]];
  let i=0;while(i<K.length-2&&g>K[i+1][0])i++;
  const k=sm((g-K[i][0])/(K[i+1][0]-K[i][0])),a={...P0,...K[i][1]},b={...P0,...K[i+1][1]};
  for(const n in P0)q[n]=mez(a[n],b[n],k);
  if(g>6.85&&g<8.3)q.rz+=.035*sin(g*3.4)*sin(PI*(g-6.85)/1.45);
  q.hy=q.hz=q.elbL=q.elbR=q.z=q.x=0;q.ola=0;q.sp=q.cR<.1?.1:0;
  if(g>5.3&&g<6.2)q.ry+=TAU*sm((g-5.3)/.9);
  const c=cos(q.ry),n=sin(q.ry);
  for(const j of [0,1]){const x=q['f'+j+'x'],z=q['f'+j+'z'];q['f'+j+'x']=x*c+z*n;q['f'+j+'z']=z*c-x*n;q['f'+j+'w']=q.ry}
  if(g<.9){A.ojo=1;A.ceja=-.3;A.boca='sonrisa'}
  else if(g<4.2){A.ceja=.95;A.boca='dientes';A.abre=.9}
  else if(g<5.25){A.apreta=1;A.boca='jadeo';A.abre=1}
  else if(g<6.85){A.feliz=1;A.boca='jadeo';A.abre=.8}
  else if(g<8.5){A.ceja=.9;A.ojo=.5;A.boca='o';A.abre=.15}
  else if(g<9.6){A.ceja=1;A.boca='jadeo';A.abre=1;A.grande=.5}
  else{A.boca='sonrisa';A.torcida=1;A.cr=1;A.ceja=-.3}},
 pesas:(q,A,g,t)=>{const a=.5-.5*cos(g*3.1),b=.5+.5*cos(g*3.1),e=a>b?a:b;
  Object.assign(q,{alx:-.25-.45*a,arx:-.25-.45*b,alz:-.55,arz:.55,elfL:.25+1.75*a,elfR:.25+1.75*b,elbL:0,elbR:0,cL:1.35,cR:1.35,ola:0,rz:.05*(a-b),hz:-.07*(a-b),f0x:-.5,f1x:.5,f0o:.6,f1o:.6});
  A.ceja=.8*e;A.boca=e>.75?'dientes':'o';A.abre=e;A.cachete=.1*e;A.apreta=g>5.2&&e>.9?1:0},
 barra:(q,A,g,t)=>{const s=.5-.5*cos(g*2.2),up=sm(s);
  Object.assign(q,{alx:-.85-.6*up,arx:-.85-.6*up,alz:-.55,arz:.55,elfL:.8-.45*up,elfR:.8-.45*up,elbL:0,elbR:0,cL:1.35,cR:1.35,ola:0,y:LIFT-.1*(1-up),rx:.08-.16*up,hx:-.15*up,
   f0x:-.55,f1x:.55,f0o:.9,f1o:.9,x:.02*sin(t*27)*up});
  A.ceja=1;A.ojo=.5*up;A.boca='dientes';A.abre=.4+.6*up;A.cachete=.12*up;A.rojo=.6*up;A.apreta=up>.93?1:0},
 batir:(q,A,g,t)=>{const a=g*9;Object.assign(q,{arx:-.8+.12*sin(a),arz:.62+.12*cos(a),elfR:1.3,elbR:0,alx:-.55,alz:-.78,elfL:1.25,elbL:0});q.cL=.8;q.cR=1.35;q.ola=0;q.rz=.03*sin(g*9);q.hx=.16;A.my=-.8;A.mx=.4*sin(g*2);
  if(g<3.6){A.boca='o';A.abre=.15+.15*abs(sin(g*4))}else{A.feliz=1;A.boca='sonrisa';A.ancha=1}},
 picar:(q,A,g,t)=>{const k=abs(sin(g*7.5))*(1-sm((g-4.3)/.3));Object.assign(q,{arx:-.6-.3*k,arz:.72,elfR:1.25+.2*k,elbR:0,alx:-.55,alz:-.78,elfL:1.2,elbL:0});q.cL=1.05;q.cR=1.35;q.ola=0;q.sp=0;q.hx=.2;q.y=LIFT+.03*abs(sin(g*7.5));
  if(g<4.3){A.ceja=.6;A.ojo=.3;A.my=-.8;A.boca='o';A.abre=.1}else{q.hx=-.05;A.cr=1;A.boca='sonrisa';A.torcida=1.1}},
 probar:(q,A,g,t)=>{const up=sm((g-2)/.7)*(1-sm((g-4.4)/.6));Object.assign(q,{arx:-.7-.55*up,arz:.68-.3*up,elfR:1.3+.55*up,elbR:0,alx:-.45,alz:-.78,elfL:1.1,elbL:0});q.cR=1.35;q.cL=.3;q.ola=.1;
  if(g<2){q.hx=.15;A.my=-.8;A.mx=-.6;A.ceja=-.3;A.boca='sonrisa';A.ancha=.6}
  else if(g<3){q.hx=.02;A.boca='o';A.abre=.9;A.grande=.3}
  else if(g<4.4){q.hx=-.1;A.apreta=1;A.boca='sonrisa';A.cachete=.1+.06*sin(g*9)}
  else{q.hz=.14;q.y=LIFT+.12*abs(sin(g*6));A.feliz=1;A.ceja=-.9;A.boca='jadeo';A.abre=1}},
 estrella:(q,A,g,t)=>{const izq=tramo(g,.3,2.3,.35),der=tramo(g,2.1,4.1,.35),fin=sm((g-4.1)/.45),s=sin(g*9);
  Object.assign(q,{alx:-.2,arx:-.2,alz:-.35-2.05*izq-2.1*fin,arz:.35+2.05*der+2.1*fin,elfL:.3,elfR:.3,elbL:(.5+.4*s)*izq,elbR:(.5+.4*s)*der,
   cL:.1,cR:.1,sp:.35,ola:.25,ry:.5*(der-izq),rz:.1*(izq-der),hy:.35*(der-izq),hz:-.12*(izq-der)+.1*fin,hx:-.14*fin,hombro:.5*(izq+der+fin),y:LIFT+.14*fin*abs(sin(g*5))});
  A.feliz=fin>.5?0:1;A.ceja=-.6;A.boca=fin>.5?'sonrisa':'jadeo';A.abre=.8;A.cr=fin;A.torcida=fin},
 slip:(q,A,g)=>{if(g<.9){A.feliz=1;A.boca='sonrisa';A.ancha=1;A.ceja=-.5}
  else if(g<1.7){q.cL=q.cR=0;q.sp=.45;A.grande=1.1;A.ceja=-1.1;A.boca='jadeo';A.abre=1}
  else if(g<2.8){A.apreta=1;A.boca='dientes';A.abre=1}
  else if(g<4){A.ojo=.3;A.ceja=-.8;A.boca='sonrisa';A.triste=1;A.mx=sin(g*4)*.7}
  else{q.cL=q.cR=.9;A.mx=sin(g*4.5);A.cr=.8;A.boca='sonrisa';A.torcida=1}},
 winded:(q,A,g,t)=>{if(g>=4.4&&g<6.6){q.cR=.95;A.ojo=.85;A.cachete=.08}
  else if(g<4.4){q.cL=q.cR=.15;q.sp=.2;A.ceja=-.8;A.ojo=.55;A.boca='jadeo';A.abre=.3+.7*(.5+.5*sin(g*7.5))}
  else{A.feliz=1;A.ceja=-.7}},
 cook:(q,A,g,t)=>{q.cL=1.25;q.cR=.2;q.ola=.18;q.sp=.15;const c=t%9;
  if(c<3.5){A.mx=-.9;A.my=-.6;A.ceja=.35;A.boca='sonrisa';A.torcida=-.6}
  else if(c<6.5){A.mx=-.7;A.my=.5*sin(t*4.2);A.grande=.5;A.ceja=-.7;A.boca='o';A.abre=.4}
  else{A.feliz=1;A.ceja=-.8;A.boca='jadeo';A.abre=.7}},
 gafas:(q,A,g)=>{q.ola=.03;
  if(g<.42){q.cR=.9;A.mx=.9;A.my=-.6;A.boca='sonrisa';A.torcida=1;A.oreja=.3}
  else if(g<1.2){q.cR=.75;q.mR=.45*sin(g*7);A.mx=.95;A.cr=1.3;A.boca='sonrisa';A.torcida=1.2;A.oreja=.8}
  else if(g<1.75){q.cR=.75;A.ojo=.6;A.ceja=-.6;A.boca='o';A.abre=.1;A.oreja=.2}
  else{q.cR=g<2.3?.15:.4;q.sp=.2;A.cr=1.3;A.boca='sonrisa';A.torcida=1.3;A.nariz=.7*tramo(g,1.9,2.5,.2);A.oreja=1}},
 strut:(q,A,g,t)=>{q.cR=.2;q.cL=.3;q.ola=.2;A.cr=.9;A.ceja=-.3;A.boca='sonrisa';A.torcida=1},
 kiss:(q,A,g)=>{q.cR=g>1.5?0:.6;q.sp=g>1.5?.4:0;
  if(g<.7){A.cr=1;A.torcida=1}else if(g<2.4){A.ceja=-.6;A.boca='o';A.abre=g<1.5?.1:.5;A.cachete=g<1.5?.09:0}else{A.boca='sonrisa';A.torcida=1;A.cr=.7}},
 pose:(q,A,g,t)=>{q.cR=.1;q.sp=.35;q.cL=1;A.boca='sonrisa';A.torcida=1;A.cr=.6+.4*sin(t*2.4);A.ceja=-.3},
 hips:(q,A,g,t)=>{q.cL=q.cR=1;A.ceja=-.6;A.cl=Math.max(0,sin(g*6.5));A.cr=Math.max(0,-sin(g*6.5));A.boca='jadeo';A.abre=.6+.4*abs(sin(g*6.5))},
 moonend:(q,A,g)=>{if(g<.9){q.cL=q.cR=1.1;A.feliz=1;A.boca='jadeo';A.abre=1;A.ceja=-.8}else{q.cR=0;q.sp=.42;q.cL=1.1;A.cr=1;A.boca='sonrisa';A.torcida=1}
  q.f0p=q.f1p=.75*sm(g/.3);q.f0y=q.f1y=.15*sm(g/.3)},
 culturismo:(q,A,g,t)=>{q.ola=.03;
  if(g<1.1){q.cL=q.cR=.5;q.ola=.35;A.cr=1.3;A.mx=.8;A.boca='sonrisa';A.torcida=1.3}
  else if(g<3.7){q.cL=q.cR=1.35;q.hombro=g<1.5?0:.62;
   if(g<1.5){A.ojo=.7;A.ceja=1;A.cachete=.16;A.boca='o';A.abre=0}
   else{A.grande=.5;A.mx=g<2.55?-1:1;A.ceja=-.6;A.boca='jadeo';A.abre=1}}
  else if(g<6){q.cR=1.35;q.cL=1.2;q.hombro=.55;
   if(g<4.95){A.ojo=.6;A.mx=1;A.ceja=-.7;A.boca='o';A.abre=.1+.5*sm((g-4.2)/.7);A.cachete=.17*sm((g-4.1)/.8)}
   else{A.feliz=1;A.ceja=-1.1;A.boca='jadeo';A.abre=1}}
  else if(g<7.9){q.cL=q.cR=1.3;q.hombro=.28;q.musculo=sm((g-6.15)/.55);
   if(g<7.1){A.boca='dientes';A.abre=1;A.ceja=1.2;A.ojo=.35;A.rojo=.9*q.musculo}else{const w=sin(g*11);A.cl=Math.max(0,w)*1.3;A.cr=Math.max(0,-w)*1.3;A.mx=w>0?-.8:.8;A.boca='sonrisa';A.torcida=1.3}}
  else if(g<10.2){q.cL=q.cR=1.35;q.hombro=.62;q.espalda=sm((g-8.35)/.5);A.cr=1.3;A.mx=.9;A.boca='sonrisa';A.torcida=1.3}
  else if(g<12.3){q.cL=q.cR=1.35;q.ola=0;q.hombro=.15;
   if(g<11.65){const e=sm((g-10.2)/1.3);A.boca='dientes';A.abre=1;A.ceja=1.3;A.cachete=.22*e;A.apreta=e>.45?1:0;A.rojo=1.5*e}
   else{A.grande=1.3;A.my=1;A.ceja=-1.3;A.boca='jadeo';A.abre=1;A.rojo=.9}}
  else{q.cL=q.cR=0;q.sp=.5;q.ola=.25;q.hombro=.35;
   if(g<13){A.grande=.7;A.my=1;A.ceja=-.9;A.boca='o';A.abre=.6}
   else if(g<13.9){A.feliz=1;A.ceja=-1.1;A.boca='jadeo';A.abre=1}else{A.boca='sonrisa';A.ancha=1.2;A.cr=1}}},
 cheer:(q,A,g,t)=>{q.cL=q.cR=0;q.sp=.42;q.ola=.25;A.feliz=1;A.ceja=-.9;A.boca='jadeo';A.abre=.8+.2*sin(t*6.5)},
 bell:(q,A,g,t)=>{q.cR=1.2;q.ola=0;A.mx=.7;A.grande=.4;A.ceja=-.6;A.boca='sonrisa';A.ancha=1},
 oh:(q,A)=>{q.cL=q.cR=.15;q.sp=.25;A.grande=.8;A.ceja=-.9},
 twist:(q,A,g,t)=>{q.cL=q.cR=.2;q.sp=.25;A.mx=sin(t*3);A.boca='sonrisa';A.ancha=.7},
 punch:(q,A,g,t,f)=>{q.cL=q.cR=1.35;q.ola=0;A.boca='dientes';A.abre=.5+.5*abs(sin(t*8));A.ceja=.6+.4*f;A.cachete=.08*f},
 circles:(q,A,g,t,f)=>{q.cL=q.cR=.15;q.sp=.3;if(f>.6){A.boca='o';A.abre=.3}},
 calf:(q,A,g,t,f)=>{const s=(1-cos(t*4))/2;q.cL=q.cR=.2+.7*s;q.f0p=q.f1p=.6*s;q.f0y=q.f1y=.16*s;A.ceja=.3*s*(.4+f);A.ojo=.3*s*f},
 bend:(q,A,g,t,f)=>{const s=(1-cos(t*2))/2;q.cL=q.cR=.1;q.sp=.3*s;A.ceja=-.4*s;if(s>.8)A.ojo=.6},
 breathe:(q,A,g,t)=>{const s=(1-cos(t*1.3))/2;q.cL=q.cR=mez(.5,0,s);q.sp=.35*s;A.feliz=s>.65?1:0;A.boca='sonrisa';A.ancha=s}
};

export function montar({pig,M,clamp:_c,onReady}){
 const root=pig.root, model=root.children[0], P=pig;
 const f=n=>model.getObjectByName(n);
 const mallaCabeza=f('head');

 /* ---------- pelusa ---------- */
 const fuzz=M.skin.clone();
 fuzz.roughness=.8;fuzz.clearcoat=0;fuzz.sheen=1;fuzz.sheenRoughness=.32;fuzz.sheenColor.set(0xffe4d6);
 fuzz.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
  `float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.6);
   outgoingLight+=fr*(outgoingLight*.55+vec3(.16,.095,.065));
   #include <opaque_fragment>`)};
 fuzz.customProgramCacheKey=()=>'durazno';
 const pelo=new THREE.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:`attribute float tip;varying float vT;varying vec3 vN,vV;
   void main(){vT=tip;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying float vT;varying vec3 vN,vV;
   void main(){vec3 n=normalize(vN);
    float dif=max(dot(n,normalize(vec3(-.4,.6,.7))),0.);
    float fr=pow(1.-clamp(abs(dot(n,normalize(vV))),0.,1.),2.);
    vec3 c=mix(vec3(.80,.47,.38),vec3(.94,.63,.53),vT)*(.5+.6*dif)+fr*vec3(.28,.15,.09);
    gl_FragColor=vec4(c,mix(.55,.12,vT));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});
 function pelusa(mesh,len,cara){
  mesh.material=fuzz;
  const g=mesh.geometry,P_=g.attributes.position,N_=g.attributes.normal,ix=g.index;
  const nt=(ix?ix.count:P_.count)/3,acc=new Float32Array(nt),A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3();
  const id=i=>ix?ix.getX(i):i;let tot=0;
  for(let i=0;i<nt;i++){A.fromBufferAttribute(P_,id(i*3));B.fromBufferAttribute(P_,id(i*3+1)).sub(A);C.fromBufferAttribute(P_,id(i*3+2)).sub(A);tot+=B.cross(C).length()/2;acc[i]=tot}
  const n=Math.round(tot*6500),pos=[],nor=[],tip=[];
  for(let k=0;k<n;k++){
   const r=Math.random()*tot;let lo=0,hi=nt-1;while(lo<hi){const m=(lo+hi)>>1;if(acc[m]<r)lo=m+1;else hi=m}
   let u=Math.random(),v=Math.random();if(u+v>1){u=1-u;v=1-v}
   const q=new THREE.Vector3(),nn=new THREE.Vector3();
   [1-u-v,u,v].forEach((wt,j)=>{q.addScaledVector(A.fromBufferAttribute(P_,id(lo*3+j)),wt);nn.addScaledVector(B.fromBufferAttribute(N_,id(lo*3+j)),wt)});
   nn.normalize();
   let L=len*(.6+.8*Math.random());
   if(cara){const d=Math.hypot(q.x/.95,(q.y-.3)/.9),fz=sm(q.z/.55);L*=1-fz*(1-sm((d-.72)/.5));if(L<len*.12)continue}
   const d1=nn.clone().multiplyScalar(.45).add(C.set((Math.random()-.5)*.5,-1,(Math.random()-.5)*.5)).normalize();
   const m1=q.clone().addScaledVector(nn,L*.55),m2=m1.clone().addScaledVector(d1,L*.6);
   pos.push(...q.toArray(),...m1.toArray(),...m1.toArray(),...m2.toArray());
   for(let j=0;j<4;j++)nor.push(...nn.toArray());
   tip.push(0,.55,.55,1);
  }
  const hg=new THREE.BufferGeometry();
  hg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  hg.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  hg.setAttribute('tip',new THREE.Float32BufferAttribute(tip,1));
  mesh.add(new THREE.LineSegments(hg,pelo));
 }

 /* ---------- orejas ---------- */
 function orejaNueva(sx,piv){
  const esc=q=>new THREE.Vector3(-.56+(q[0]+.56)*1.42,1.55+(q[1]-1.55)*1.28,0);
  const curva=pts=>new THREE.CatmullRomCurve3(pts.map(esc),false,'centripetal');
  const A=curva([[-.34,1.36],[-.56,1.58],[-.72,1.70],[-.92,1.74],[-1.07,1.72],[-1.13,1.64],[-1.16,1.48],[-1.15,1.29],[-1.13,1.10],[-1.09,.99]]);
  const B=curva([[-.42,1.18],[-.66,1.34],[-.8,1.35],[-.88,1.29],[-.96,1.16],[-1.04,1.03],[-1.09,.99]]);
  const U=64,V=28,pos=[],col=[],ind=[],out=new THREE.Color(0xeb9aa7),inn=new THREE.Color(0xc4607a);
  const giro=.62,cg=cos(giro),sg=sin(giro);
  for(const cara of [1,-1]){const o=pos.length/3;
   for(let i=0;i<=U;i++){const u=i/U,a=A.getPoint(u),b=B.getPoint(u);
    for(let j=0;j<=V;j++){const v=j/V,q=b.clone().lerp(a,v),arco=sin(PI*v),largo=Math.sqrt(sin(PI*(.06+.94*u)));
     const cuenco=-.27*arco*largo, grosor=(.012+.075*Math.pow(arco,.6))*(1-.6*u);
     const fondo=.42*sin(PI*Math.min(1,.28+.72*u));
     const z=cuenco+cara*grosor+.16*sm((u-.6)/.4)+(.5-v)*fondo;
     let x=(q.x-piv.x*-sx)*1.25; const y=q.y-piv.y;
     let X=x*cg-z*sg, Z=x*sg+z*cg;
     pos.push(sx<0?X:-X,y,Z);
     const k=cara>0?sm(arco*1.7-.55)*sm(u/.12)*(1-sm((u-.8)/.18)):0,c=out.clone().lerp(inn,k);col.push(c.r,c.g,c.b)}}
   for(let i=0;i<U;i++)for(let j=0;j<V;j++){const n=o+i*(V+1)+j,r=n+V+1;
    if((cara>0)===(sx<0))ind.push(n,r,n+1,n+1,r,r+1);else ind.push(n,n+1,r,n+1,r+1,r)}}
  const g=new THREE.BufferGeometry();g.setIndex(ind);
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  g.computeVertexNormals();
  return new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.5,sheen:.8,sheenColor:new THREE.Color(0xffc4cc),clearcoat:.2,clearcoatRoughness:.5,side:THREE.DoubleSide}));
 }
 [P.earL,P.earR].forEach(e=>{const sx=e===P.earL?-1:1,p1=new THREE.Vector3(sx*.7,1.5,.3);
  e.clear();e.position.copy(p1);const m=orejaNueva(sx,p1);m.castShadow=true;e.add(m)});

 /* ---------- manos ---------- */
 pig.yoga.position.y-=.12;
 const manos=[['L',-1,P.foreL],['R',1,P.foreR]].map(([n,sx,fo])=>{
  const viejos=[];fo.traverse(o=>{if(o.isMesh&&/_(hand|thumb|finger\d|band)$/.test(o.name))viejos.push(o)});
  viejos.forEach(o=>o.removeFromParent());
  const pon=(nombre,geo,m,x,y,z,en=fo)=>{const o=new THREE.Mesh(geo,m);o.name=nombre;o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;en.add(o);return o};
  const mu=new THREE.Group();mu.position.y=-.16;fo.add(mu);
  const g=new THREE.SphereGeometry(.27,48,36);g.scale(.68,1.02,1.04);
  pon('mano',g,M.skin,0,-.28,.02,mu);
  const falange=(nombre,en,l,r,x,y,z)=>{const q=new THREE.Group();q.position.set(x,y,z);en.add(q);
   const fg=new THREE.CapsuleGeometry(r,l,8,20);fg.translate(0,-l/2,0);pon(nombre,fg,M.skin,0,0,0,q);return q};
  const dedos=[[-.205,.12,.077],[-.07,.17,.084],[.07,.19,.086],[.205,.15,.082]].map(([z,l,r])=>{
   const a=falange('mano_finger',mu,l*.52,r,-sx*.01,-.45,.02+z),b=falange('mano_finger',a,l*.48,r*.97,0,-l*.52,0);
   return {a,b,z}});
  const pul=falange('mano_thumb',mu,.15,.092,-sx*.07,-.22,.23);
  const bg=new THREE.TorusGeometry(.25,.078,16,48);bg.scale(1,1,1.35);
  pon('muneca',bg,M.band,0,-.16,0).rotation.x=PI/2;
  return {n,sx,mu,dedos,pul};
 });

 /* ---------- patas con rodilla ---------- */
 const patas=[-1,1].map(sx=>{
  const L=sx<0?P.legL:P.legR, side=sx<0?'L':'R';
  const foot=new THREE.Group();root.add(foot);
  ['shoe','sole','lace'].forEach(k=>{const o=f('Leg'+side+'_'+k);foot.add(o);o.position.y+=.6});
  L.visible=false;
  const seg=r=>{const g=new THREE.Group(),m=new THREE.Mesh(new THREE.CapsuleGeometry(r,.4,10,28),M.skin);m.position.y=-.2;m.castShadow=true;g.add(m);root.add(g);return [g,m]};
  const [th,thM]=seg(.31),[shn,shM]=seg(.285);
  return {sx,foot,th,shn,thM,shM};
 });

 /* ---------- ojos ---------- */
 [P.eyeL,P.eyeR].forEach(e=>{const g=new THREE.Mesh(new THREE.SphereGeometry(.03,12,10),new THREE.MeshBasicMaterial({color:0xffffff}));g.position.set(-.055,.1,.1);e.add(g)});

 /* pelusa en todo lo que es piel a la vista (después de crear manos y patas) */
 const pieles=[];model.traverse(o=>{if(o.isMesh&&o.material===M.skin&&!/torso|elbow|bicep|Leg/.test(o.name))pieles.push(o)});
 pieles.forEach(o=>pelusa(o,/head/.test(o.name)?.042:/thumb|finger/.test(o.name)?.009:/mano/.test(o.name)?.016:.034,o.name==='head'));
 patas.forEach(l=>{pelusa(l.thM,.032);pelusa(l.shM,.032)});

 /* ---------- carne blanda ---------- */
 const U_={uJ:{value:new THREE.Vector3()},uPuff:{value:0},uJc:{value:0},uC1:{value:new THREE.Vector3()},uC2:{value:new THREE.Vector3()}};
 const GUATA=`vec3 blando(vec3 p){vec3 q=(p-vec3(0.,-1.15,.95))/vec3(1.,.8,.95);float w=exp(-dot(q,q)*1.6);
   return p+w*(vec3(0.,uJ.y,uJ.z)+normalize(p-vec3(0.,-1.,0.))*uJ.x);}
 `, CACHETE=`vec3 blando(vec3 p){vec3 a=p-uC1,b=p-uC2;float w=exp(-dot(a,a)*5.5)+exp(-dot(b,b)*5.5);
   return p+w*(normalize(p-vec3(0.,.3,0.))*uPuff+vec3(0.,uJc,0.));}
 `;
 function ablanda(b,fn,clave){
  const m=b.clone(),previo=b.onBeforeCompile,dec='uniform vec3 uJ,uC1,uC2;uniform float uPuff,uJc;\n'+fn;
  if(m.isShaderMaterial){Object.assign(m.uniforms,U_);m.vertexShader=dec+m.vertexShader.replace('vec4(position,1.)','vec4(blando(position),1.)');return m}
  m.color=b.color; // mismo objeto: el cambio de atuendo sigue llegando
  m.onBeforeCompile=(s,r)=>{previo.call(m,s,r);Object.assign(s.uniforms,U_);
   s.vertexShader=dec+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=blando(transformed);')};
  m.customProgramCacheKey=()=>clave;return m;
 }
 [['torso','guata-piel'],['tank','guata-polera'],['shorts','guata-short'],['waist_trim','guata-cinta']].forEach(([n,k])=>{const x=f(n);if(x)x.material=ablanda(x.material,GUATA,k)});
 // el delantal se deforma junto con la guata, pasa por encima de la cinta del short y lleva el nombre
 {const x=P.apron&&P.apron.children[0];if(x){
  x.updateMatrix();
  const viste=(g,sobre)=>{g.applyMatrix4(x.matrix).translate(0,1,0).scale(1.035,1.035,1.035).translate(0,-1,0);
   const p=g.attributes.position;
   for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,p.getZ(i)+.08*Math.max(0,1-((y+1)/1.2)**2)+.085*Math.exp(-(((y+1.34)/.17)**2))+sobre)}
   g.computeVertexNormals();return g};
  x.geometry=viste(x.geometry.clone(),0);
  const c=document.createElement('canvas');c.width=512;c.height=128;const k=c.getContext('2d');
  k.fillStyle='#fff6ec';k.font='800 92px system-ui,sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText('CHANCHI',256,70,490);
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  const letras=new THREE.Mesh(viste(new THREE.SphereGeometry(1.07,48,12,PI/2-.55,1.1,1.2,.29),.014),
   ablanda(new THREE.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,roughness:.8}),GUATA,'guata-letras'));
  x.position.set(0,0,0);x.scale.set(1,1,1);x.material=ablanda(x.material,GUATA,'guata-delantal');
  P.apron.add(letras)}}
 // músculos que brotan bajo la polera (se ubican lanzando rayos contra la tela)
 const musculos=new THREE.Group(),bultos=[];P.body.add(musculos);musculos.visible=false;
 {const telas=['tank','torso','shorts'].map(n=>f(n)).filter(Boolean).map(x=>new THREE.Mesh(x.geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})));
  telas.forEach(x=>x.updateMatrixWorld(true));
  const rc=new THREE.Raycaster();
  const toca=(o,dir)=>{rc.set(o,dir.normalize());return rc.intersectObjects(telas)[0]};
  const frente=(x,y)=>toca(new THREE.Vector3(x,y,4),new THREE.Vector3(0,0,-1));
  const tela=f('tank').material, raya=new THREE.MeshBasicMaterial({color:0x5b4a44,transparent:true,opacity:0,depthWrite:false});
  musculos.userData.raya=raya;
  const bulto=(h,n,rx,ry,rz,lado)=>{if(!h)return;const m=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),tela);
   m.position.copy(h.point).addScaledVector(n,-rz*.25);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),n);m.castShadow=m.receiveShadow=true;
   musculos.add(m);bultos.push({m,rx,ry,rz,lado})};
  const surco=pts=>{const q=pts.map(([x,y])=>{const h=frente(x,y);return h&&h.point.clone().add(new THREE.Vector3(0,0,.03))}).filter(Boolean);
   if(q.length>2)musculos.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q),24,.022,6),raya))};
  for(const sx of [-1,1]){
   let h=frente(sx*.37,-.74);bulto(h,new THREE.Vector3(sx*.3,.05,1).normalize(),.36,.25,.2,sx);
   for(const y of [-1.08,-1.31]){h=frente(sx*.165,y);bulto(h,new THREE.Vector3(sx*.15,-.15,1).normalize(),.145,.105,.11,0)}
   h=toca(new THREE.Vector3(sx*4,-.82,.15),new THREE.Vector3(-sx,0,0));bulto(h,new THREE.Vector3(sx,0,.25).normalize(),.3,.48,.3,0);
   surco([[sx*.06,-.95],[sx*.25,-1.01],[sx*.45,-.99],[sx*.62,-.86]]);
  }
  surco([[0,-.66],[0,-.85],[0,-1.03],[0,-1.2],[0,-1.4]]);
 }
 // brazos musculosos: deltoide, bíceps con punta, tríceps, antebrazo y vena (reemplazan la bola que se inflaba)
 P.bic.forEach(m=>m.removeFromParent());
 const brazos=[[-1,P.armL,P.foreL],[1,P.armR,P.foreR]].map(([sx,ar,fo])=>{
  const pieza=(en,rx,ry,rz,x,y,z,punta)=>{const g=new THREE.SphereGeometry(1,40,28),p=g.attributes.position;
   for(let i=0;i<p.count;i++){let a=p.getX(i);const b=p.getY(i);
    if(punta&&a*sx>0)a*=1+punta*Math.exp(-((b+.05)**2)*5.5);
    p.setXYZ(i,a*rx,b*ry,p.getZ(i)*rz)}
   g.computeVertexNormals();const m=new THREE.Mesh(g,fuzz);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;en.add(m);pelusa(m,.026);return m};
  const delt=pieza(ar,.33,.25,.33,sx*.07,-.03,.02,.12);
  const bi=pieza(ar,.25,.27,.27,sx*.17,-.31,.04,.55);
  const tri=pieza(ar,.19,.29,.24,-sx*.13,-.27,0,0);
  const ante=pieza(fo,.29,.25,.29,sx*.03,-.15,.02,.15);
  const pts=[[.2,-.17],[.28,-.07],[.34,.02],[.3,.1],[.22,.17]].map(([x,y],i)=>new THREE.Vector3(sx*x,y,.25-.35*x*x+(i%2)*.015));
  bi.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.019,6),new THREE.MeshStandardMaterial({color:0xd98f86,roughness:.6})));
  const lado=sx<0?'L':'R';
  return {sx,delt,bi,tri,ante,fo,alto:f('Arm'+lado+'_arm'),codo:f('Arm'+lado+'_elbow'),y:fo.position.y};
 });
 // espalda esculpida: un relieve continuo sobre la polera, con sombra en los surcos
 let lomoMalla=null,dorso=null;
 {const telas=['tank','torso'].map(n=>f(n)).filter(Boolean).map(x=>new THREE.Mesh(x.geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})));
  telas.forEach(x=>x.updateMatrixWorld(true));
  const rc=new THREE.Raycaster(),NX=72,NY=56,X0=-1,X1=1,Y0=-1.42,Y1=-.3;
  const gota=(x,y,cx,cy,rx,ry,giro,alto)=>{const c=cos(giro),si=sin(giro),dx=x-cx,dy=y-cy,u=(dx*c+dy*si)/rx,v=(-dx*si+dy*c)/ry,d=u*u+v*v;return d<1?alto*Math.pow(1-d,.55):0};
  const lados=(x,y)=>{const ax=abs(x);return [
   gota(ax,y,.48,-.9,.53,.185,.93,.17),     // dorsal
   gota(ax,y,.26,-.66,.2,.135,-.55,.125),  // omóplato
   gota(ax,y,.2,-.46,.34,.12,-.4,.11),  // trapecio
   gota(ax,y,.105,-1.08,.085,.3,0,.075)]};// lumbar
  const alto=(x,y)=>Math.max(...lados(x,y))*(1-.75*Math.exp(-((x/.04)**2)));
  const pos0=[],rel=[],col=[],ind=[],ok_=[];
  for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){
   const x=mez(X0,X1,i/NX),y=mez(Y0,Y1,j/NY);
   rc.set(new THREE.Vector3(x,y,-4),new THREE.Vector3(0,0,1));
   const h=rc.intersectObjects(telas)[0];ok_.push(!!h);
   const z=h?h.point.z:0,a=alto(x,y),e=.035;
   const hondo=Math.max(0,(alto(x-e,y)+alto(x+e,y)+alto(x,y-e)+alto(x,y+e))/4-a);
   const canal=Math.exp(-((x/.035)**2))*sm((y+1.32)/.15)*(1-sm((y+.5)/.15));
   const sombra=clamp(1-9*hondo-.3*canal,.5,1);
   pos0.push(x,y,z-.006);rel.push(x*.35*a,0,-a);
   col.push(sombra,sombra*.97,sombra*.95,clamp(a*30+canal,0,1));
  }
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const n=j*(NX+1)+i,r=n+NX+1;
   if(ok_[n]&&ok_[n+1]&&ok_[r]&&ok_[r+1])ind.push(n,r,n+1,n+1,r,r+1)}
  const g=new THREE.BufferGeometry();g.setIndex(ind);
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos0.slice(),3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,4));
  g.computeVertexNormals();
  const t0=f('tank').material,m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,transparent:true,side:THREE.DoubleSide});
  m.color=t0.color;
  lomoMalla=new THREE.Mesh(g,m);lomoMalla.visible=false;lomoMalla.receiveShadow=true;P.body.add(lomoMalla);
  dorso={pos0,rel,antes:-1};
 }
 // jockey: copa que se ve y visera curva pegada a ella
 {P.capG.clear();
  const g=new THREE.Group();g.position.set(0,.6,0);g.rotation.x=-.1;P.capG.add(g);
  const R=[1.273,1.18,1.172],T0=1.03;
  const tela=new THREE.MeshPhysicalMaterial({color:0xc4452b,roughness:.78,sheen:.7,sheenColor:new THREE.Color(0xff9a80),side:THREE.DoubleSide}),
   osc=new THREE.MeshPhysicalMaterial({color:0x8f2b1c,roughness:.7,side:THREE.DoubleSide});
  const pon=(geo,m)=>{const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;g.add(o);return o};
  const copa=new THREE.SphereGeometry(1,72,32,0,TAU,0,T0);copa.scale(...R);pon(copa,tela);
  const en=(th,fi,k=1)=>new THREE.Vector3(R[0]*k*sin(th)*sin(fi),R[1]*k*cos(th),R[2]*k*sin(th)*cos(fi));
  const cinta=[];for(let i=0;i<72;i++)cinta.push(en(T0,i/72*TAU,1.008));
  pon(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cinta,true),144,.028,8,true),tela);
  for(let k=0;k<6;k++){const c=[];for(let i=0;i<=16;i++)c.push(en(.06+(T0-.06)*i/16,k/6*TAU+PI/6,1.006));
   pon(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c),24,.014,5),osc)}
  const U=48,V=14,A=.82,borde=[],hoja=(dy,m)=>{const pos=[],ind=[];
   for(let i=0;i<=U;i++){const fi=-A+2*A*i/U,e0=en(T0,fi,1.01),largo=.78*Math.pow(cos(fi/A*PI/2),.55);
    for(let j=0;j<=V;j++){const w=j/V,q=e0.clone();q.x+=sin(fi)*largo*w;q.z+=cos(fi)*largo*w;
     q.y+=dy-.15*w-.04*w*w-.05*sin(fi)**2*w;pos.push(q.x,q.y,q.z);if(j===V&&!dy)borde.push(q)}}
   for(let i=0;i<U;i++)for(let j=0;j<V;j++){const n=i*(V+1)+j,r=n+V+1;ind.push(n,r,n+1,n+1,r,r+1)}
   const b=new THREE.BufferGeometry();b.setIndex(ind);b.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));b.computeVertexNormals();pon(b,m)};
  hoja(0,tela);hoja(-.04,osc);
  pon(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(borde.map(q=>q.clone().add(new THREE.Vector3(0,-.02,0)))),96,.024,8),tela);
  pon(new THREE.SphereGeometry(.11,20,14),osc).position.set(0,R[1]+.03,0);
  const parche=pon(new THREE.CylinderGeometry(.2,.2,.04,40),new THREE.MeshStandardMaterial({color:0xfff6ec,roughness:.8}));
  const th=.6,c=en(th,0,1.012),n=new THREE.Vector3(0,cos(th)/R[1],sin(th)/R[2]).normalize();
  parche.position.copy(c);parche.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),n);
 }
 const boca=P.mSmile;
 P.apple.position.set(-.1,-.62,.4); // en la punta de los dedos: dentro del puño no se veía
 // campanita: con mango en el puño y la campana colgando por debajo
 {const [campana,badajo]=P.bellS.children;campana.position.y=-.66;badajo.position.y=-.9;
  const palo=new THREE.MeshPhysicalMaterial({color:0x8a5a35,roughness:.5,clearcoat:.4});
  const mango=new THREE.Mesh(new THREE.CylinderGeometry(.065,.075,.66,20),palo);mango.position.y=-.01;mango.castShadow=true;
  const pomo=new THREE.Mesh(new THREE.SphereGeometry(.11,20,16),palo);pomo.position.y=.36;pomo.castShadow=true;
  P.bellS.add(mango,pomo);}
 U_.uC1.value.set(-.88,boca.position.y+.28,boca.position.z-.32);U_.uC2.value.set(.88,boca.position.y+.28,boca.position.z-.32);
 const hFuzz=ablanda(fuzz,CACHETE,'cachete');hFuzz.color=fuzz.color.clone();
 mallaCabeza.material=hFuzz;
 const hPelo=ablanda(pelo,CACHETE,'');
 mallaCabeza.children.forEach(x=>{if(x.isLineSegments)x.material=hPelo});

 /* ---------- cara ---------- */
 const centro=new THREE.Vector3(0,.3,0);
 const dientes=new THREE.Group();dientes.position.copy(boca.position);
 {const dir=boca.position.clone().sub(centro).normalize();dientes.lookAt(dir);
  const marco=new THREE.Mesh(new THREE.CapsuleGeometry(.085,.2,8,20),M.mouth);marco.rotation.z=PI/2;marco.scale.z=.4;
  const blanco=new THREE.Mesh(new THREE.CapsuleGeometry(.055,.2,8,20),M.white.clone());blanco.material.emissiveIntensity=.15;blanco.rotation.z=PI/2;blanco.scale.z=.4;blanco.position.z=.025;
  const raya=new THREE.Mesh(new THREE.BoxGeometry(.28,.014,.02),M.mouth);raya.position.z=.048;
  dientes.add(marco,blanco,raya);dientes.position.addScaledVector(dir,.015);dientes.visible=false;P.head.add(dientes)}
 const ojos=[P.eyeL,P.eyeR];
 const sobreOjo=(e,hijos)=>{const g=new THREE.Group();g.position.copy(e.position);
  const n=e.position.clone().sub(centro).normalize();g.lookAt(n);g.position.addScaledVector(n,.03);
  g.add(...hijos);g.visible=false;P.head.add(g);return g};
 const apret=ojos.map((e,i)=>{const sx=i?1:-1;return sobreOjo(e,[1,-1].map(k=>{
  const t=new THREE.Mesh(new THREE.CapsuleGeometry(.032,.19,6,12),M.dark);t.rotation.z=PI/2+k*sx*.42;t.position.y=k*.048;t.scale.z=.6;return t}))});
 const feliz=ojos.map(e=>{const a=new THREE.Mesh(new THREE.TorusGeometry(.115,.032,8,28,PI),M.dark);a.position.y=-.045;a.scale.z=.6;return sobreOjo(e,[a])});
 const remolino=ojos.map(e=>{const pts=[];for(let i=0;i<=80;i++){const a=i*.2,r=.012+i*.00175;pts.push(new THREE.Vector3(r*cos(a),r*sin(a),0))}
  const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),120,.02,6),M.dark);const g=sobreOjo(e,[m]),n=e.position.clone().sub(centro).normalize();g.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),n);g.position.copy(e.position).addScaledVector(n,.13);return g});
 const ojoY=ojos.map(e=>e.position.y),sonrisaY=P.mSmile.position.y;
 const calma=fuzz.color.clone(),rojo=new THREE.Color(0xef8a7e);

 /* ---------- estado por cuadro ---------- */
 const NOMBRES=Object.keys(base());
 let Q=null,desde=null,antes=null,fase=0,jy=0,jv=0,vyA=0,py=LIFT,suave={cachete:0,abre:0,ojo:0,ceja:0,nariz:0,grande:0,mx:0,my:0,cl:0,cr:0,torcida:0,triste:0,ancha:0},calor=0;
 const hombros=[P.armL.position.clone(),P.armR.position.clone()],gorro={y:P.capG.position.y,x:P.capG.position.x,rx:P.capG.rotation.x,rz:P.capG.rotation.z};
 let hom=0,fuerza=0,lomo=0,bajoGorro=1;
 const hocico={p:P.snout.position.clone(),r:P.snout.rotation.clone()};
 let ore=0,atras=0;
 // lentes: un solo objeto que viaja de la mano a la cara
 const gafas=new THREE.Group(),puesta=P.shades[2].position.clone();gafas.position.copy(puesta);P.head.add(gafas);
 P.shades.forEach(o=>{P.head.remove(o);o.position.sub(puesta);gafas.add(o)});
 function lentes(g,T){
  gafas.visible=!!T.shades;if(!gafas.visible)return;
  P.shades.forEach(o=>{o.visible=true;o.scale.setScalar(1)});
  root.updateWorldMatrix(true,true);
  const mano=P.head.worldToLocal(P.foreR.localToWorld(new THREE.Vector3(-.16,-.78,.4)));
  const k=sm((g-1.22)/.55),empuje=sm((g-1.88)/.16);
  gafas.position.copy(mano).lerp(puesta,k);gafas.position.z+=.55*sin(PI*k);
  gafas.position.y-=.13*k*(1-empuje);
  gafas.rotation.set(.18*k*(1-empuje),-.5*(1-k),(1-k)*(.25*sin(g*7)-.2));
  gafas.scale.setScalar(mez(.72,1,k));
 }
 const palma=(i)=>{const sx=i?1:-1;return root.worldToLocal((i?P.foreR:P.foreL).localToWorld(new THREE.Vector3(-sx*.22,-.62,.26)))};
 function malabares(g){
  root.updateWorldMatrix(true,true);
  const H=[palma(0),palma(1)],tt=g-.5,F=2.15*TB,fin=sm((g-4.2)/.45);
  P.balls.forEach((b,i)=>{
   let p;
   if(tt<i*TB){p=H[i%2].clone();if(i===2)p.y+=.34}
   else{const n=Math.floor((tt-i*TB)/(3*TB)),k=i+3*n,dt_=tt-k*TB,de=k%2,a=1-de;
    if(dt_<F){const u=dt_/F,arco=4*u*(1-u);p=H[de].clone().lerp(H[a],u);p.y+=1.75*arco;p.z+=.75*arco}
    else p=H[a].clone();}
   if(fin){const q=i<2?H[i].clone():P.capG.localToWorld(new THREE.Vector3(0,2.0,.1));if(i===2)root.worldToLocal(q);p.lerp(q,fin);p.y+=.9*sin(PI*fin)*(i===2?1:.3)}
   b.position.copy(p);});
 }
 // vaso: el borde va a la boca y el brazo lo sigue
 const vaso0={p:P.glass.position.clone(),q:P.glass.quaternion.clone(),s:P.glass.scale.x};
 function vaso(T,cur){
  const gl=P.glass,k=T.glass?sm(clamp(cur.gt/.62,0,1)):0;
  gl.position.copy(vaso0.p);gl.quaternion.copy(vaso0.q);gl.scale.setScalar(T.glass?1.5:vaso0.s);
  if(k<.002)return;
  root.updateWorldMatrix(true,true);
  const giro=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.5,0,.95));
  const borde=new THREE.Vector3(-.1,.21,-.1).multiplyScalar(1.5).applyQuaternion(giro);
  const enCabeza=P.mO.position.clone().add(new THREE.Vector3(0,-.01,.07)).sub(borde);
  const M1=P.head.matrixWorld.clone().multiply(new THREE.Matrix4().compose(enCabeza,giro,new THREE.Vector3(1.5,1.5,1.5)));
  const agarre=new THREE.Vector3(.19,-.1,.08).applyMatrix4(M1);
  const a=P.armR,f=P.foreR,h=new THREE.Vector3();
  const x=[a.rotation.x,a.rotation.z,f.rotation.x],x0=x.slice(),lim=[[-2.6,.6],[-1.3,.9],[-2.2,0]];
  const err=()=>{a.rotation.x=x[0];a.rotation.z=x[1];f.rotation.x=x[2];a.updateWorldMatrix(false,true);
   return f.localToWorld(h.set(-.22,-.55,.26)).distanceToSquared(agarre)};
  let e=err();
  for(let paso=.5;paso>.01;paso*=.6)for(let r=0;r<3;r++)for(let i=0;i<3;i++)for(const s of [1,-1]){
   const v=x[i];x[i]=clamp(v+s*paso,...lim[i]);const n=err();if(n<e)e=n;else x[i]=v}
  for(let i=0;i<3;i++)x[i]=mez(x0[i],x[i],k);
  err();
  P.glassH.quaternion.copy(a.quaternion).multiply(f.quaternion).invert();P.glassH.rotateX(-cur.gt);
  P.glassH.updateWorldMatrix(true,true);
  const meta=P.glassH.matrixWorld.clone().invert().multiply(M1),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();
  meta.decompose(p,q,s);
  gl.position.lerp(p,k);gl.quaternion.slerp(q,k);
 }
 // guitarra eléctrica: cuelga de la guata y las manos la buscan
 const GP={caja:[.04,-.98,1.2],giro:-.58};
 const guitarra=new THREE.Group();guitarra.visible=false;P.body.add(guitarra);
 {const m=(c,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:.3,clearcoat:1,clearcoatRoughness:.15,...o});
  const roja=m(0xc8322b),crema=m(0xfff3e0),madera=m(0xc99a63,{roughness:.55,clearcoat:.2}),negro=m(0x241a1c),metal=m(0xd9dde0,{metalness:.8,roughness:.25});
  const pon=(geo,mt,x,y,z)=>{const o=new THREE.Mesh(geo,mt);o.position.set(x,y,z);o.castShadow=true;guitarra.add(o);return o};
  const s=new THREE.Shape();
  s.moveTo(-.34,.13);s.bezierCurveTo(-.55,.62,-.3,.66,-.14,.38);s.bezierCurveTo(-.02,.26,.1,.3,.22,.42);
  s.bezierCurveTo(.72,.82,.92,-.78,.22,-.46);s.bezierCurveTo(.06,-.36,-.04,-.3,-.16,-.42);s.bezierCurveTo(-.4,-.68,-.58,-.5,-.34,-.13);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:.13,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:4,curveSegments:24});g.translate(0,0,-.065);
  pon(g,roja,0,0,0);
  const placa=new THREE.Shape();placa.absellipse(.06,-.02,.27,.19,0,TAU);
  pon(new THREE.ShapeGeometry(placa,32),crema,0,0,.104);
  for(const x of [-.06,.14])pon(new THREE.BoxGeometry(.1,.3,.04),negro,x,0,.12);
  pon(new THREE.BoxGeometry(.07,.3,.06),metal,.4,0,.12);
  for(const [x,y] of [[.3,-.3],[.43,-.33]])pon(new THREE.CylinderGeometry(.045,.045,.07,16),metal,x,y,.13).rotation.x=PI/2;
  pon(new THREE.BoxGeometry(1.2,.15,.09),madera,-.88,0,.04);
  for(let i=0;i<7;i++)pon(new THREE.BoxGeometry(.018,.15,.012),metal,-.42-i*.16,0,.09);
  const c=new THREE.Shape();c.moveTo(0,.085);c.bezierCurveTo(-.1,.12,-.25,.22,-.36,.17);c.bezierCurveTo(-.44,.1,-.42,-.06,-.34,-.1);c.bezierCurveTo(-.22,-.14,-.1,-.09,0,-.085);c.closePath();
  const gc=new THREE.ExtrudeGeometry(c,{depth:.09,bevelEnabled:false,curveSegments:16});gc.translate(0,0,-.005);
  pon(gc,roja,-1.46,0,0);
  for(let i=0;i<6;i++){pon(new THREE.CylinderGeometry(.006,.006,1.9,5),metal,-.54,(i-2.5)*.022,.135).rotation.z=PI/2}
  for(let i=0;i<3;i++)pon(new THREE.SphereGeometry(.04,12,10),metal,-1.58-i*.09,.2-i*.012,.04);
 }
 // lleva la mano hasta un punto; con brazos tan cortos, el hombro también se adelanta
 function alcanza(a,f,base,meta,k,lim,py=-.46){
  const h=new THREE.Vector3(),x=[a.rotation.x,a.rotation.z,f.rotation.x,0],x0=x.slice();
  const err=()=>{a.rotation.x=x[0];a.rotation.z=x[1];f.rotation.x=x[2];a.position.z=base.z+x[3];a.updateWorldMatrix(false,true);
   return f.localToWorld(h.set(0,py,.04)).distanceToSquared(meta)+.002*x[3]*x[3]};
  let e=err();
  for(let paso=.5;paso>.008;paso*=.6)for(let r=0;r<3;r++)for(let i=0;i<4;i++)for(const s of [1,-1]){
   const v=x[i];x[i]=clamp(v+s*paso,...lim[i]);const n=err();if(n<e)e=n;else x[i]=v}
  for(let i=0;i<4;i++)x[i]=mez(x0[i],x[i],k);
  err();
 }
 // traje de rockero, solo para la guitarra: chaleco de cuero, pantalón oscuro, muñequeras con tachas y mohicano
 const traje=[];
 {const forra=(nombre,m,gordo,clave)=>{const x=f(nombre);if(!x)return;
   const g=x.geometry.clone(),p=g.attributes.position,n=g.attributes.normal;
   for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+n.getX(i)*gordo,p.getY(i)+n.getY(i)*gordo,p.getZ(i)+n.getZ(i)*gordo);
   const o=new THREE.Mesh(g,ablanda(m,GUATA,clave));o.position.copy(x.position);o.quaternion.copy(x.quaternion);o.scale.copy(x.scale);
   o.castShadow=o.receiveShadow=true;o.visible=false;x.parent.add(o);traje.push(o)};
  const cuero=new THREE.MeshPhysicalMaterial({color:0x17151a,roughness:.42,clearcoat:.7,clearcoatRoughness:.3,side:THREE.DoubleSide});
  cuero.onBeforeCompile=sh=>{
   sh.vertexShader='varying vec3 vCuero;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCuero=position;');
   sh.fragmentShader='varying vec3 vCuero;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vCuero.z>0.&&abs(vCuero.x)<.2+.2*smoothstep(-.85,-.3,vCuero.y))discard;')};
  forra('tank',new THREE.MeshPhysicalMaterial({color:0x35323a,roughness:.85,sheen:.6,sheenColor:new THREE.Color(0x77707f),side:THREE.DoubleSide}),.02,'rock-polera');
  const bota={shoe:cuero.clone(),sole:new THREE.MeshPhysicalMaterial({color:0x08080a,roughness:.7}),lace:new THREE.MeshPhysicalMaterial({color:0xdfe3e8,metalness:.85,roughness:.22})};
  bota.shoe.onBeforeCompile=()=>{};bota.shoe.customProgramCacheKey=()=>'rock-bota';
  for(const l of patas)for(const x of [...l.foot.children]){const k=(/_(shoe|sole|lace)$/.exec(x.name)||[])[1];if(!k||!x.isMesh)continue;
   const g=x.geometry.clone(),p=g.attributes.position,nr=g.attributes.normal;
   for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+nr.getX(i)*.014,p.getY(i)+nr.getY(i)*.014,p.getZ(i)+nr.getZ(i)*.014);
   const b=new THREE.Mesh(g,bota[k]);b.position.copy(x.position);b.quaternion.copy(x.quaternion);b.scale.copy(x.scale);
   b.castShadow=b.receiveShadow=true;b.visible=false;l.foot.add(b);traje.push(b)}
  forra('tank',cuero,.04,'rock-chaleco');
  const jean=new THREE.MeshPhysicalMaterial({color:0x252936,roughness:.75,sheen:.5,sheenColor:new THREE.Color(0x6b7590)});
  forra('shorts',jean,.028,'rock-jean');
  forra('waist_trim',new THREE.MeshPhysicalMaterial({color:0x0f0e11,roughness:.35,clearcoat:1}),.025,'rock-cinturon');
  const negro=new THREE.MeshPhysicalMaterial({color:0x17151a,roughness:.4,clearcoat:.7}),
   metal=new THREE.MeshPhysicalMaterial({color:0xdfe3e8,metalness:.85,roughness:.22});
  for(const h of manos){const k=new THREE.Group();k.position.y=-.16;k.visible=false;h.mu.parent.add(k);traje.push(k);
   const tg=new THREE.TorusGeometry(.25,.098,16,48);tg.scale(1,1,1.35);
   const aro=new THREE.Mesh(tg,negro);aro.rotation.x=PI/2;aro.castShadow=true;k.add(aro);
   for(let i=0;i<9;i++){const a=i/9*TAU,d=new THREE.Vector3(cos(a),0,sin(a)*1.3),t=new THREE.Mesh(new THREE.ConeGeometry(.045,.11,10),metal);
    t.position.copy(d).multiplyScalar(.37);t.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());k.add(t)}}
  const x=f('head'),molde=new THREE.Mesh(x.geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
  molde.position.copy(x.position);molde.quaternion.copy(x.quaternion);molde.scale.copy(x.scale);molde.updateMatrixWorld(true);
  const cresta=new THREE.Group();cresta.visible=false;x.parent.add(cresta);traje.push(cresta);
  const pelos=[0xe0338a,0xb51f9e].map(c=>new THREE.MeshPhysicalMaterial({color:c,roughness:.5,sheen:1,sheenColor:new THREE.Color(0xffa3d6)}));
  const rc=new THREE.Raycaster(),N=11;
  for(let i=0;i<N;i++){const th=mez(.72,-1.25,i/(N-1)),d=new THREE.Vector3(0,cos(th),sin(th));
   rc.set(new THREE.Vector3(0,.3,0).addScaledVector(d,5),d.clone().negate());
   const hit=rc.intersectObject(molde)[0];if(!hit)continue;
   const alto=.42+.34*sin(PI*(i+.6)/N),cg=new THREE.ConeGeometry(.19,alto,14);cg.translate(0,alto/2,0);cg.scale(.62,1,1);
   const c=new THREE.Mesh(cg,pelos[i%2]);c.position.copy(hit.point).addScaledVector(d,-.05);
   c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().add(new THREE.Vector3(0,0,-.28)).normalize());
   c.castShadow=true;cresta.add(c)}
 }
 // traje de Michael, solo para el moonwalk: fedora, chaqueta de lentejuelas, brazalete, un guante, pantalón, calcetines arrugados y mocasines
 const michael=[],sinMichael=['badge','badge_dot'].map(f).filter(Boolean);
 {const pon=(geo,m,en,y=0)=>{const o=new THREE.Mesh(geo,m);o.position.y=y;o.castShadow=o.receiveShadow=true;o.visible=false;en.add(o);michael.push(o);return o};
  const infla=(x,m,gordo)=>{const g=x.geometry.clone(),p=g.attributes.position,n=g.attributes.normal;
   for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+n.getX(i)*gordo,p.getY(i)+n.getY(i)*gordo,p.getZ(i)+n.getZ(i)*gordo);
   const o=new THREE.Mesh(g,m);o.position.copy(x.position);o.quaternion.copy(x.quaternion);o.scale.copy(x.scale);
   o.castShadow=o.receiveShadow=true;o.visible=false;x.parent.add(o);michael.push(o);return o};
  // lentejuelas: puntitos que destellan sobre el color de base
  const brillante=(opc,cuantos,luz,abierta)=>{const m=new THREE.MeshPhysicalMaterial({roughness:.3,clearcoat:1,clearcoatRoughness:.2,side:THREE.DoubleSide,...opc});
   m.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 vLente;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLente=position;');
    sh.fragmentShader='varying vec3 vLente;\n'+sh.fragmentShader
     .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>'+(abierta?'\nif(vLente.z>0.&&abs(vLente.x)<.17+.25*smoothstep(-.85,-.3,vLente.y))discard;':''))
     .replace('#include <opaque_fragment>',`vec3 ce=floor(vLente*42.);float az=fract(sin(dot(ce,vec3(12.9898,78.233,37.719)))*43758.5453);
    outgoingLight+=step(${cuantos},az)*${luz}*(.35+fract(az*91.));
    #include <opaque_fragment>`)};
   m.customProgramCacheKey=()=>'mj'+cuantos+luz+!!abierta;return m};
  const lentejuela=abierta=>brillante({color:0x0d0d12},'.8','vec3(.3,.33,.45)',abierta),
   plata=brillante({color:0xcfd6e2,metalness:.55,emissive:0x596070,emissiveIntensity:.35},'.72','vec3(.95)'),
   negro=new THREE.MeshPhysicalMaterial({color:0x101014,roughness:.6,sheen:.6,sheenColor:new THREE.Color(0x5a5a68),side:THREE.DoubleSide}),
   fieltro=new THREE.MeshPhysicalMaterial({color:0x2b2b31,roughness:.8,sheen:.7,sheenColor:new THREE.Color(0x74747f),side:THREE.DoubleSide}),
   charol=new THREE.MeshPhysicalMaterial({color:0x08080a,roughness:.16,clearcoat:1}),
   blanco=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.85,sheen:.8,sheenColor:new THREE.Color(0xffffff)});
  const forra=(nombre,m,gordo,clave)=>{const x=f(nombre);if(x)infla(x,ablanda(m,GUATA,clave),gordo)};
  forra('tank',lentejuela(true),.04,'mj-saco');forra('shorts',negro,.028,'mj-pantalon');forra('waist_trim',charol,.025,'mj-cinturon');
  // mangas, puños y brazalete (en el brazo del guante)
  const manga=lentejuela(false);
  [[P.armL,P.foreL],[P.armR,P.foreR]].forEach(([ar,fo],i)=>{
   const piel=[];ar.traverse(x=>{if(x.isMesh&&!x.isInstancedMesh&&/^(Arm|Fore)[LR]_/.test(x.name)&&!/bicep|hand|thumb|finger|band/i.test(x.name))piel.push(x)});
   piel.forEach(x=>{const o=infla(x,manga,.065);x.add(o);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1)}); // hija del brazo: se alarga con él
   const pu=new THREE.TorusGeometry(.265,.105,16,48);pu.scale(1,1,1.35);pon(pu,manga,fo,-.16).rotation.x=PI/2;
   if(i)pon(new THREE.CylinderGeometry(.355,.345,.17,48,1,true),plata,ar,-.3);
  });
  // guante: una sola mano
  const piezas=[];
  manos[1].mu.traverse(x=>{if(x.isMesh&&!x.isInstancedMesh&&/^mano(_finger|_thumb)?$/.test(x.name))piezas.push(x)});
  piezas.forEach(x=>infla(x,plata,x.name==='mano'?.032:.022));
  // pantalón hasta la canilla, calcetines blancos arrugados y mocasines de charol
  for(const l of patas){
   infla(l.thM,negro,.06);
   pon(new THREE.SphereGeometry(.36,28,20),negro,l.shn);
   pon(new THREE.CylinderGeometry(.36,.375,.25,32),negro,l.shn,-.12);
   pon(new THREE.CylinderGeometry(.33,.31,.27,28),blanco,l.shn,-.36);
   [-.29,-.37,-.45].forEach((y,i)=>pon(new THREE.TorusGeometry(.32-.012*i,.062,12,36),blanco,l.shn,y).rotation.x=PI/2);
   for(const x of [...l.foot.children]){const k=(/_(shoe|sole|lace)$/.exec(x.name)||[])[1];if(k&&x.isMesh)infla(x,charol,.012)}
  }
  // fedora con cinta brillante
  const h=new THREE.Group();h.position.set(0,.6,0);h.rotation.x=-.13;h.visible=false;P.capG.parent.add(h);michael.push(h);michael.sombrero=h;
  const parte=(geo,m)=>{const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;h.add(o);return o};
  const perfil=[[1.285,.56],[1.28,.75],[1.22,1.05],[1.12,1.35],[1.02,1.5],[.75,1.56],[.4,1.47],[0,1.43]].map(([x,y])=>new THREE.Vector2(x,y));
  const copa=new THREE.LatheGeometry(perfil,64);copa.scale(1,1,.93);parte(copa,fieltro);
  const ala=new THREE.LatheGeometry([[1.25,.6],[1.5,.56],[1.68,.6],[1.74,.67],[1.68,.67],[1.5,.63],[1.25,.67]].map(([x,y])=>new THREE.Vector2(x,y)),72);ala.scale(.96,1,.95);parte(ala,fieltro);
  const cinta=new THREE.CylinderGeometry(1.287,1.3,.29,64,1,true);cinta.scale(1,1,.933);
  parte(cinta,plata).position.y=.8;
 }
 // traje de karate kid, solo para el karate: karategui, cinturón negro, cintillo con sol y a pata pelada
 const karate=[],sinKarate=['badge','badge_dot'].map(f).filter(Boolean);
 {const pon=(geo,m,en,y=0)=>{const o=new THREE.Mesh(geo,m);o.position.y=y;o.castShadow=o.receiveShadow=true;o.visible=false;en.add(o);karate.push(o);return o};
  const infla=(x,m,gordo)=>{const g=x.geometry.clone(),p=g.attributes.position,n=g.attributes.normal;
   for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+n.getX(i)*gordo,p.getY(i)+n.getY(i)*gordo,p.getZ(i)+n.getZ(i)*gordo);
   const o=new THREE.Mesh(g,m);o.position.copy(x.position);o.quaternion.copy(x.quaternion);o.scale.copy(x.scale);
   o.castShadow=o.receiveShadow=true;o.visible=false;x.parent.add(o);karate.push(o);return o};
  const tela=()=>new THREE.MeshPhysicalMaterial({color:0xf6f1e6,roughness:.88,sheen:.7,sheenColor:new THREE.Color(0xffffff),side:THREE.DoubleSide}),
   blanco=tela(),negro=new THREE.MeshPhysicalMaterial({color:0x121114,roughness:.75,sheen:.5,sheenColor:new THREE.Color(0x55555e)});
  const chaqueta=tela();
  chaqueta.onBeforeCompile=sh=>{
   sh.vertexShader='varying vec3 vGi;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGi=position;');
   sh.fragmentShader='varying vec3 vGi;\n'+sh.fragmentShader
    .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfloat escote=abs(vGi.x)-(vGi.y+.92)*.5;if(vGi.z>0.&&escote<0.)discard;')
    .replace('#include <color_fragment>','#include <color_fragment>\nif(vGi.z>0.)diffuseColor.rgb*=mix(.8,1.,smoothstep(.05,.075,escote));')};
  const forra=(nombre,m,gordo,clave)=>{const x=f(nombre);return x&&infla(x,ablanda(m,GUATA,clave),gordo)};
  forra('tank',new THREE.MeshPhysicalMaterial({color:M.skin.color,roughness:.85,sheen:1,sheenColor:new THREE.Color(0xffd9c8),side:THREE.DoubleSide}),.02,'gi-pecho');
  forra('tank',chaqueta,.042,'gi-chaqueta');forra('shorts',blanco,.028,'gi-pantalon');
  const cinturon=forra('waist_trim',negro,.05,'gi-cinturon');
  if(cinturon){cinturon.geometry.computeBoundingBox();cinturon.updateMatrix();
   const b=cinturon.geometry.boundingBox.clone().applyMatrix4(cinturon.matrix),y=(b.min.y+b.max.y)/2,en=cinturon.parent;
   const nudo=pon(new THREE.SphereGeometry(.15,20,16),negro,en);nudo.position.set(0,y,b.max.z+.07);nudo.scale.set(1.2,.85,.7);
   for(const sx of [-1,1]){const g=new THREE.BoxGeometry(.15,.62,.055);g.translate(0,-.31,0);
    const c=pon(g,negro,en);c.position.set(sx*.07,y-.03,b.max.z+.09);c.rotation.set(-.1,0,sx*.3)}
   const cv=document.createElement('canvas');cv.width=cv.height=128;const k=cv.getContext('2d');
   k.fillStyle='#1b1a1c';k.beginPath();k.arc(64,64,63,0,7);k.fill();k.fillStyle='#f1dfb6';k.beginPath();k.arc(64,64,55,0,7);k.fill();
   k.fillStyle='#5a3a22';k.fillRect(58,62,12,40);k.fillStyle='#3f7a3a';[[44,52,24],[82,46,26],[64,34,24]].forEach(([x,y,r])=>{k.beginPath();k.arc(x,y,r,0,7);k.fill()});
   const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
   const x=f('tank'),molde=new THREE.Mesh(x.geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
   molde.position.copy(x.position);molde.quaternion.copy(x.quaternion);molde.scale.copy(x.scale);molde.updateMatrixWorld(true);
   const rc=new THREE.Raycaster();rc.set(new THREE.Vector3(.56,-.78,4),new THREE.Vector3(0,0,-1));
   const hit=rc.intersectObject(molde)[0];
   if(hit){const n=new THREE.Vector3(.5,.15,.86).normalize(),e=pon(new THREE.CircleGeometry(.17,40),new THREE.MeshStandardMaterial({map:tex,roughness:.8}),x.parent);
    e.position.copy(hit.point).addScaledVector(n,.075);e.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),n)}}
  // mangas anchas
  [[P.armL,P.foreL],[P.armR,P.foreR]].forEach(([ar,fo])=>{
   const piel=[];ar.traverse(x=>{if(x.isMesh&&!x.isInstancedMesh&&/^(Arm|Fore)[LR]_/.test(x.name)&&!/bicep|hand|thumb|finger|band/i.test(x.name))piel.push(x)});
   piel.forEach(x=>{const o=infla(x,blanco,.07);x.add(o);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1)}); // hija del brazo: se alarga con él
   const pu=new THREE.TorusGeometry(.275,.115,16,48);pu.scale(1,1,1.35);pon(pu,blanco,fo,-.16).rotation.x=PI/2;
  });
  // pantalón largo y patas peladas
  const piel=new THREE.MeshPhysicalMaterial({color:M.skin.color,roughness:.75,sheen:1,sheenColor:new THREE.Color(0xffd9c8)}),
   pezuna=new THREE.MeshPhysicalMaterial({color:0xc97f86,roughness:.45,clearcoat:.5});
  for(const l of patas){
   infla(l.thM,blanco,.065);
   pon(new THREE.SphereGeometry(.365,28,20),blanco,l.shn);
   pon(new THREE.CylinderGeometry(.365,.39,.36,32),blanco,l.shn,-.18);pon(new THREE.CylinderGeometry(.235,.215,.3,24),piel,l.shn,-.4);
   const zap=l.foot.children.find(x=>/_shoe$/.test(x.name));
   zap.geometry.computeBoundingBox();zap.updateMatrix();
   const b=zap.geometry.boundingBox.clone().applyMatrix4(zap.matrix),c=b.getCenter(new THREE.Vector3()),t=b.getSize(new THREE.Vector3());
   const pie=pon(new THREE.SphereGeometry(.5,32,24),piel,l.foot);pie.position.set(c.x,b.min.y+t.y*.42,c.z);pie.scale.set(t.x*.95,t.y*.9,t.z*.97);
   for(const dx of [-.07,.07]){const u=pon(new THREE.SphereGeometry(.085,16,12),pezuna,l.foot);u.position.set(c.x+dx,b.min.y+t.y*.3,b.max.z-.06);u.scale.set(.9,.9,1.1)}
   karate.zapatos=(karate.zapatos||[]).concat(l.foot.children.filter(x=>/_(shoe|sole|lace)$/.test(x.name)),[l.thM,l.shM]); // la pierna peluda se esconde: su pelusa asomaba por la basta
  }
  // cintillo: una cinta que sigue la forma de la cabeza, con el sol al frente y las puntas atrás
  const x=f('head'),molde=new THREE.Mesh(x.geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
  molde.position.copy(x.position);molde.quaternion.copy(x.quaternion);molde.scale.copy(x.scale);molde.updateMatrixWorld(true);
  const rc=new THREE.Raycaster(),N=96,pos=[],uv=[],ind=[],alto=.28;
  for(let i=0;i<=N;i++){const a=i/N*TAU-PI,d=new THREE.Vector3(sin(a),0,cos(a)),yc=.97+.26*cos(a);
   for(const j of [0,1]){const y=yc+(j-.5)*alto;
    rc.set(new THREE.Vector3(0,y,0).addScaledVector(d,5),d.clone().negate());
    const h=rc.intersectObject(molde)[0],q=h?h.point.addScaledVector(d,.075):new THREE.Vector3(0,y,0).addScaledVector(d,1.2);
    pos.push(q.x,q.y,q.z);uv.push(i/N,j)}
   if(i<N){const n=i*2;ind.push(n,n+2,n+1,n+1,n+2,n+3)}}
  const g=new THREE.BufferGeometry();g.setIndex(ind);g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const cv=document.createElement('canvas');cv.width=2048;cv.height=128;const k=cv.getContext('2d');
  k.fillStyle='#fbf8f0';k.fillRect(0,0,2048,128);k.fillStyle='#24408f';k.strokeStyle='#24408f';k.lineWidth=9;
  for(let i=0;i<12;i++){const r=i/12*TAU;k.beginPath();k.moveTo(1024,64);k.lineTo(1024+cos(r)*120,64+sin(r)*60);k.stroke()}
  k.beginPath();k.arc(1024,64,34,0,7);k.fill();
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  const cabeza=new THREE.Group();cabeza.visible=false;x.parent.add(cabeza);karate.push(cabeza);
  const cinta=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tex,roughness:.85,side:THREE.DoubleSide}));cinta.castShadow=true;cabeza.add(cinta);
  rc.set(new THREE.Vector3(0,.73,-5),new THREE.Vector3(0,0,1));
  const atras=rc.intersectObject(molde)[0],z=atras?atras.point.z-.12:-1.2;
  const lazo=new THREE.Mesh(new THREE.SphereGeometry(.14,20,16),blanco);lazo.position.set(0,.73,z);cabeza.add(lazo);
  for(const sx of [-1,1]){const tg=new THREE.BoxGeometry(.17,.72,.04);tg.translate(0,-.36,0);
   const c=new THREE.Mesh(tg,blanco);c.position.set(sx*.06,.7,z-.04);c.rotation.set(.32,0,sx*.33);c.castShadow=true;cabeza.add(c)}
 }
 // utilería por escena: gimnasio, cocina y alfombra roja
 const escena=(()=>{
  const piezas={},mk=(n,o)=>{o.visible=false;(piezas[n]||=[]).push(o);return o};
  const mat=(c,r=.55,extra={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,...extra});
  const malla=(geo,m,en,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;en.add(o);return o};
  const cil=(r1,r2,h,n=32)=>new THREE.CylinderGeometry(r1,r2,h,n);
  const fierro=mat(0xb9c0c8,.3,{metalness:.85}),goma=mat(0x23262b,.7),acero=mat(0xdfe4e8,.22,{metalness:.9}),
   loza=mat(0xf4efe4,.35,{clearcoat:.6,side:THREE.DoubleSide}),madera=mat(0xc8945a,.7),naranjo=mat(0xf08a2c,.55),
   mueble=mat(0x8fb9a8,.6),oro=mat(0xe3b64f,.28,{metalness:.8}),rojo=mat(0xb4232f,.85,{sheen:1,sheenColor:new THREE.Color(0xff8a8a)});
  // mancuernas
  manos.forEach(h=>{const g=mk('pesas',new THREE.Group());h.mu.add(g);g.position.set(0,-.27,0);
   malla(cil(.055,.055,.72,16),fierro,g).rotation.x=PI/2;
   for(const s of [-1,1]){malla(cil(.25,.25,.16),goma,g,0,0,s*.37).rotation.x=PI/2;malla(cil(.19,.19,.13),goma,g,0,0,s*.5).rotation.x=PI/2}});
  // barra
  const barra=mk('barra',new THREE.Group());root.add(barra);
  malla(cil(.06,.06,4,16),fierro,barra).rotation.z=PI/2;
  for(const s of [-1,1]){malla(cil(.5,.5,.16,40),mat(0xd8433b,.6),barra,s*1.68).rotation.z=PI/2;malla(cil(.38,.38,.14,40),goma,barra,s*1.85).rotation.z=PI/2}
  // trotadora
  const tro=mk('trotadora',new THREE.Group());root.add(tro);tro.position.y=GROUND-.14;
  malla(new THREE.BoxGeometry(1.75,.2,3),mat(0x3a4049,.5),tro,0,0,.1);
  const cinta=document.createElement('canvas');cinta.width=16;cinta.height=128;
  {const k=cinta.getContext('2d');k.fillStyle='#1b1d21';k.fillRect(0,0,16,128);k.fillStyle='#3b4047';for(let y=0;y<128;y+=16)k.fillRect(0,y,16,4)}
  const tex=new THREE.CanvasTexture(cinta);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapT=THREE.RepeatWrapping;
  malla(new THREE.PlaneGeometry(1.45,2.75),new THREE.MeshStandardMaterial({map:tex,roughness:.9}),tro,0,.105,.1).rotation.x=-PI/2;
  for(const s of [-1,1]){const p=malla(cil(.07,.07,1.75,16),fierro,tro,s*.98,.85,1.35);p.rotation.x=.12;
   malla(cil(.07,.07,1.35,16),fierro,tro,s*.98,1.66,.78).rotation.x=PI/2}
  malla(cil(.07,.07,1.96,16),fierro,tro,0,1.68,1.45).rotation.z=PI/2;
  // mesón
  const meson=en=>{malla(new THREE.BoxGeometry(2.3,1.23,.85),mueble,en,0,GROUND+.615,1.72);malla(new THREE.BoxGeometry(2.45,.12,1),loza,en,0,GROUND+1.29,1.72)};
  const TAPA=GROUND+1.35;
  // batir
  const bat=mk('batir',new THREE.Group());root.add(bat);meson(bat);
  const perfil=[[0,0],[.3,.02],[.5,.2],[.6,.48],[.63,.5]].map(p=>new THREE.Vector2(p[0],p[1]));
  malla(new THREE.LatheGeometry(perfil,48),loza,bat,0,TAPA,1.65);
  malla(new THREE.CircleGeometry(.54,40),mat(0xf6dc8f,.5),bat,0,TAPA+.38,1.65).rotation.x=-PI/2;
  const batidor=mk('batir',new THREE.Group());root.add(batidor);
  malla(cil(.06,.06,.55,12),madera,batidor,0,.62);
  for(let i=0;i<4;i++){const a=malla(new THREE.TorusGeometry(.17,.018,8,32),acero,batidor,0,.18);a.rotation.y=i*PI/4;a.scale.y=1.6}
  // picar
  const pic=mk('picar',new THREE.Group());root.add(pic);meson(pic);
  malla(new THREE.BoxGeometry(1.5,.08,.7),madera,pic,0,TAPA+.04,1.68);
  const zana=(()=>{const g=cil(.13,.055,.95,20);g.translate(0,-.475,0);return malla(g,naranjo,pic,.2,TAPA+.21,1.68)})();zana.rotation.z=-PI/2;
  const hojas=malla(cil(.02,.11,.3,8),mat(0x4f8f3a,.8),pic,-.88,TAPA+.21,1.68);hojas.rotation.z=PI/2;
  const rodajas=[0,1,2,3,4,5].map(i=>{const r=malla(cil(.125,.125,.05,20),naranjo,pic,0,0,0);return r});
  const cuchillo=mk('picar',new THREE.Group());root.add(cuchillo);
  {const h=new THREE.Shape();h.moveTo(0,0);h.lineTo(-.48,0);h.quadraticCurveTo(-.66,.02,-.76,.19);h.lineTo(0,.22);h.closePath();
   malla(new THREE.ExtrudeGeometry(h,{depth:.02,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:2}),mat(0xeef3f7,.22,{metalness:.35,clearcoat:1}),cuchillo,0,0,-.01);
   malla(new THREE.BoxGeometry(.4,.12,.085),goma,cuchillo,.2,.15);
   for(const x of [.11,.29])malla(cil(.025,.025,.1,12),acero,cuchillo,x,.15).rotation.x=PI/2}
  // probar
  const pro=mk('probar',new THREE.Group());root.add(pro);meson(pro);
  malla(cil(.55,.52,.62,48),mat(0xd8433b,.3,{clearcoat:.8}),pro,-.35,TAPA+.31,1.68);
  malla(new THREE.CircleGeometry(.5,40),mat(0xe59a3a,.5),pro,-.35,TAPA+.625,1.68).rotation.x=-PI/2;
  const vapor=[0,1,2,3,4].map(()=>malla(new THREE.SphereGeometry(.16,16,12),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,depthWrite:false}),pro));
  vapor.forEach(o=>o.castShadow=false);
  const cuchara=mk('probar',new THREE.Group());root.add(cuchara);
  malla(cil(.04,.04,.78,12),madera,cuchara,0,.42);
  malla(new THREE.SphereGeometry(.16,20,14),madera,cuchara,0,-.04).scale.set(1,1.25,.5);
  // cinturón de levantador
  const tapa=(nombre,m,gordo,clave)=>{const x=f(nombre);if(!x)return;
   const g=x.geometry.clone(),p=g.attributes.position,n=g.attributes.normal;
   for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+n.getX(i)*gordo,p.getY(i)+n.getY(i)*gordo,p.getZ(i)+n.getZ(i)*gordo);
   const o=new THREE.Mesh(g,ablanda(m,GUATA,clave));o.position.copy(x.position);o.quaternion.copy(x.quaternion);o.scale.copy(x.scale);
   o.castShadow=o.receiveShadow=true;x.parent.add(o);return o};
  const cin=tapa('waist_trim',mat(0x6e3f1f,.55,{clearcoat:.3,side:THREE.DoubleSide}),.075,'gym-cinturon');
  if(cin){mk('gym',cin);cin.geometry.computeBoundingBox();cin.updateMatrix();
   const b=cin.geometry.boundingBox.clone().applyMatrix4(cin.matrix),h=mk('gym',malla(new THREE.BoxGeometry(.42,.32,.1),oro,cin.parent,0,(b.min.y+b.max.y)/2,b.max.z+.03))}
  // esmoquin
  const paño=()=>mat(0x15151a,.6,{sheen:.6,sheenColor:new THREE.Color(0x6a6a7a),side:THREE.DoubleSide});
  const frac=paño();
  frac.onBeforeCompile=sh=>{
   sh.vertexShader='varying vec3 vFr;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFr=position;');
   sh.fragmentShader='varying vec3 vFr;\n'+sh.fragmentShader
    .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vFr.z>0.&&abs(vFr.x)-(vFr.y+1.25)*.42<0.)discard;')};
  const camisa=tapa('tank',mat(0xffffff,.8,{side:THREE.DoubleSide}),.02,'gala-camisa');if(camisa)mk('gala',camisa);
  const saco=tapa('tank',frac,.045,'gala-saco');if(saco)mk('gala',saco);
  const pant=tapa('shorts',paño(),.03,'gala-pantalon');if(pant)mk('gala',pant);
  const manga=paño();
  [P.armL,P.armR].forEach(ar=>{const piel=[];ar.traverse(x=>{if(x.isMesh&&!x.isInstancedMesh&&/^(Arm|Fore)[LR]_/.test(x.name)&&!/bicep|hand|thumb|finger|band/i.test(x.name))piel.push(x)});
   piel.forEach(x=>{const g=x.geometry.clone(),p=g.attributes.position,n=g.attributes.normal;
    for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+n.getX(i)*.065,p.getY(i)+n.getY(i)*.065,p.getZ(i)+n.getZ(i)*.065);
    const o=new THREE.Mesh(g,manga);o.castShadow=true;x.add(o);mk('gala',o)})});
  for(const l of patas){
   const a=mk('gala',new THREE.Mesh(cil(.36,.345,.46,28),manga));a.position.y=-.21;l.th.add(a);
   const r=mk('gala',new THREE.Mesh(new THREE.SphereGeometry(.345,24,16),manga));l.shn.add(r);
   const c=mk('gala',new THREE.Mesh(cil(.345,.35,.36,28),manga));c.position.y=-.19;l.shn.add(c)}
  {const x=f('tank'),molde=new THREE.Mesh(x.geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
   molde.position.copy(x.position);molde.quaternion.copy(x.quaternion);molde.scale.copy(x.scale);molde.updateMatrixWorld(true);
   const rc=new THREE.Raycaster();rc.set(new THREE.Vector3(0,-.62,4),new THREE.Vector3(0,0,-1));
   const hit=rc.intersectObject(molde)[0];
   if(hit){const h=mk('gala',new THREE.Group());h.position.copy(hit.point);h.position.z+=.12;x.parent.add(h);
    malla(new THREE.SphereGeometry(.1,16,12),rojo,h);
    for(const s of [-1,1]){const al=malla(new THREE.ConeGeometry(.17,.34,24),rojo,h,s*.22);al.rotation.z=s*PI/2;al.scale.z=.5}}}
  // alfombra roja, catenarias y flashes: se quedan en el piso aunque Chanchi camine
  const set=mk('alfombra',new THREE.Group());
  malla(new THREE.BoxGeometry(5.6,.04,2.5),rojo,set,0,0,.3);
  for(const s of [-1,1]){
   for(const z of [-.75]){malla(cil(.06,.06,1.25,16),oro,set,s*2.05,.62,z);malla(cil(.24,.28,.1,24),oro,set,s*2.05,.06,z);malla(new THREE.SphereGeometry(.13,20,14),oro,set,s*2.05,1.3,z)}}
  malla(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-2.05,1.15,-.75),new THREE.Vector3(0,.2,-.75),new THREE.Vector3(2.05,1.15,-.75)),40,.07,10),rojo,set);
  const luz=document.createElement('canvas');luz.width=luz.height=128;
  {const k=luz.getContext('2d'),r=k.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.18,'rgba(255,252,225,.85)');r.addColorStop(1,'rgba(255,250,210,0)');k.fillStyle=r;k.fillRect(0,0,128,128);
   k.fillStyle='rgba(255,255,255,.95)';for(const v of [0,1]){k.save();k.translate(64,64);k.rotate(v*PI/2);k.beginPath();k.moveTo(-62,0);k.lineTo(0,-5);k.lineTo(62,0);k.lineTo(0,5);k.fill();k.restore()}}
  const texLuz=new THREE.CanvasTexture(luz);texLuz.colorSpace=THREE.SRGBColorSpace;
  const flashes=Array.from({length:7},(_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texLuz,transparent:true,depthWrite:false}));set.add(s);return s});
  let agarrando=false;
  // lleva la palma a un punto (en coordenadas de Chanchi): adelanta el hombro, gira el brazo y lo alarga lo que falte
  const sol=[null,null],V=()=>new THREE.Vector3();
  const palma=h=>root.worldToLocal(h.mu.localToWorld(new THREE.Vector3(0,-.25,0)));
  const lleva=(i,meta,w)=>{const ar=i?P.armR:P.armL,fo=i?P.foreR:P.foreL,h=manos[i],k=brazos.find(b=>b.fo===fo),sx=i?1:-1;
   root.updateWorldMatrix(true,true);
   const obj=palma(h).lerp(meta,w);
   ar.position.z=hombros[i].z+.28*w;ar.rotation.y=0;h.mu.rotation.set(0,0,0);
   const pone=v=>{ar.rotation.set(v[0],0,v[1]);fo.rotation.set(-v[2],0,0);fo.position.y=k.y-v[3];
    if(k.alto)k.alto.scale.y=1+v[3]/.5;if(k.codo)k.codo.position.y=-v[3];ar.updateWorldMatrix(false,true);
    return palma(h).distanceToSquared(obj)+.012*v[3]*v[3]};
   const lim=[[-2.6,.5],i?[-.9,1.6]:[-1.6,.9],[0,2.1],[0,.85]];
   let mejor=null,em=1e9;
   for(const ini of [sol[i],[-1.1,sx*.3,.7,.35],[-.6,sx*.8,1.3,.2]]){if(!ini)continue;
    const v=[...ini],paso=[.25,.25,.25,.12];let e=pone(v);
    for(let r=0;r<12;r++){for(let j=0;j<4;j++)for(const d of [1,-1]){const a=v[j];v[j]=clamp(a+d*paso[j],...lim[j]);const n=pone(v);if(n<e)e=n;else v[j]=a}
     for(let j=0;j<4;j++)paso[j]*=.72}
    if(e<em-1e-4){em=e;mejor=v}
    if(sol[i]&&em<.004)break}
   sol[i]=mejor;pone(mejor)};
  return (mood,g,t,T)=>{
   if(!set.parent&&root.parent){root.parent.add(set)}
   const gala=T.ctx==='gala',ver={pesas:mood==='pesas',barra:mood==='barra',trotadora:mood==='trotadora',batir:mood==='batir',picar:mood==='picar',probar:mood==='probar',
    gym:T.ctx==='gym'&&mood!=='karate',gala,alfombra:gala};
   for(const n in piezas)for(const o of piezas[n])o.visible=!!ver[n];
   if(gala){P.capG.visible=false;P.band.visible=false}if(ver.trotadora)P.yoga.visible=false;
   for(const o of sinKarate)if(gala)o.visible=false;
   if(gala){set.position.y=root.position.y+GROUND*root.scale.y;set.scale.setScalar(root.scale.y);
    flashes.forEach((s,i)=>{const p=t*(.55+.09*i)+i*.37,n=Math.floor(p),u=p-n,h=Math.sin(n*12.9898+i*78.233)*43758.5453,a=h-Math.floor(h),b=a*7.31%1;
     const lado=i%2?1:-1;s.position.set(lado*(1.55+1.15*a),.5+3.4*b,-1.2);
     const k=u<.22?sin(u/.22*PI):0;s.material.opacity=k;s.scale.setScalar(.5+1.5*k*(.6+.6*a))})}
   root.updateWorldMatrix(true,true);

   const w=sm((g-.15)/.45),pt=(x,y,z)=>new THREE.Vector3(x,y,z);
   const toma=(o,p,hacia,asa,largo)=>{ // utensilio en la mano: el mango en la palma y la punta en lo que usa
    const d=p.clone().sub(hacia),L=d.length();d.normalize();o.quaternion.setFromUnitVectors(pt(0,1,0),d);
    const e=clamp(L/largo,.7,1.7);o.scale.y=e;o.position.copy(p).addScaledVector(d,-asa*e)};
   if(ver.barra){const up=sm(.5-.5*cos(g*2.2)),y=mez(-1.2,-.68,up);
    lleva(0,pt(-.74,y,1.36),w);lleva(1,pt(.74,y,1.36),w);
    // los puños giran hasta alinearse con la barra, y la barra pasa por las dos palmas
    agarrando=true;root.updateWorldMatrix(true,true);
    const eje=manos[1].mu.getWorldPosition(V()).sub(manos[0].mu.getWorldPosition(V())).normalize();
    manos.forEach(h=>{const qw=h.mu.getWorldQuaternion(new THREE.Quaternion()),z=pt(0,0,1).applyQuaternion(qw);if(z.dot(eje)<0)z.negate();
     h.mu.quaternion.copy(h.mu.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(new THREE.Quaternion().setFromUnitVectors(z,eje).multiply(qw)));h.mu.updateWorldMatrix(false,true)});
    const [a,b]=manos.map(palma);
    barra.position.addVectors(a,b).multiplyScalar(.5);barra.rotation.z=Math.atan2(b.y-a.y,b.x-a.x)}
   else if(agarrando){agarrando=false;manos.forEach(h=>{h.mu.rotation.x=h.mu.rotation.y=0})}
   if(ver.batir){const a=g*9;
    lleva(0,pt(-.66,TAPA+.45,1.48),w);lleva(1,pt(.5+.12*cos(a),TAPA+.86,1.42+.1*sin(a)),w);
    toma(batidor,palma(manos[1]),pt(.19*cos(a),TAPA+.2,1.65+.15*sin(a)),.66,.75)}
   if(ver.picar){ // la punta queda apoyada en la tabla y sube y baja el mango; cada golpe corta una rodaja
    const fin=sm((g-4.3)/.35),k=mez(abs(sin(g*7.5)),1.15,fin),corte=sm((g-.5)/3.6);
    const punta=pt(.02,TAPA+.09,2.04),punL=pt(-.72,.08,0),e=new THREE.Euler(0,1,.4*k,'YXZ');
    cuchillo.rotation.copy(e);cuchillo.position.copy(punta).sub(punL.clone().applyEuler(e));
    lleva(1,pt(.22,.15,0).sub(punL).applyEuler(e).add(punta),w);
    const largo=1-.3*corte,xCorte=-.75+.95*largo;
    zana.scale.y=largo;zana.position.x=xCorte;
    lleva(0,pt(xCorte-.28,TAPA+.37,1.68),w);
    { // palma hacia abajo sobre la zanahoria, con los dedos doblándose alrededor
     const h=manos[0];agarrando=true;root.updateWorldMatrix(true,true);
     const quiere=root.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(pt(0,-.83,-.55),pt(0,.55,-.83),pt(1,0,0))));
     h.mu.quaternion.slerp(h.mu.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(quiere),w)}
    rodajas.forEach((r,n)=>{const u=clamp((g-.75-n*.55)/.3,0,1),c=sm(u),x0=-.75+.95*(1-.3*sm((.25+n*.55)/3.6));
     r.visible=u>0;r.position.set(mez(x0,.58+(n%2)*.22,c),mez(TAPA+.21,TAPA+.105+(n>>1)*.05,c)+.2*sin(PI*u),mez(1.68,1.9,c));r.rotation.set(0,0,PI/2*(1-c))})}
   if(ver.probar){const sube=sm((g-2)/.7)*(1-sm((g-4.4)/.6)),rev=1-sube;
    lleva(0,pt(-.98,TAPA+.42,1.5),w);
    const olla=pt(-.3+.18*cos(g*4)*rev,TAPA+.6,1.68+.14*sin(g*4)*rev);
    const boca=root.worldToLocal(P.mO.getWorldPosition(V()));boca.z+=.1;
    lleva(1,pt(.3,TAPA+1.12,1.5).lerp(pt(.82,boca.y-.2,1.32),sube),w);
    toma(cuchara,palma(manos[1]),olla.lerp(boca,sube),.72,.8);
    vapor.forEach((o,i)=>{const u=(t*.35+i/5)%1;o.position.set(-.35+.22*sin(i*2.1+t),TAPA+.75+1.3*u,1.6);o.scale.setScalar(.5+1.3*u);o.material.opacity=.5*sin(u*PI)})}
  }})();
 let tocando=false;
 const muL=manos[0].mu,trasteo=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,-1),new THREE.Vector3(0,-1,0),new THREE.Vector3(-1,0,0)));
 function tocar(mood,g){
  guitarra.visible=mood==='guitar';
  const vestido=guitarra.visible&&g>.2;traje.forEach(o=>o.visible=vestido);if(vestido)P.capG.visible=false;
  if(!guitarra.visible){if(tocando){tocando=false;P.armL.position.z=hombros[0].z;P.armR.position.z=hombros[1].z;muL.rotation.x=muL.rotation.y=0}return}
  tocando=true;
  const e=sm(g/.45),rebote=1+.18*sin(PI*e);
  guitarra.scale.setScalar(Math.max(.01,e*rebote));
  guitarra.position.set(...GP.caja);guitarra.rotation.set(-.12,-.3+(1-e)*TAU,GP.giro+.05*sin(g*7.5)-.2*sm((g-2.8)/.4)*(1-sm((g-5)/.3)));
  root.updateWorldMatrix(true,true);
  const w=sm((g-.25)/.4),fin=sm((g-6.25)/.3);
  const mano=(x,y,z)=>guitarra.localToWorld(new THREE.Vector3(x,y,z));
  alcanza(P.armL,P.foreL,hombros[0],mano(-.7+.1*sin(g*2.6),-.45,.4),w,[[-2.6,.6],[-1.6,.9],[-2.2,0],[0,.8]],-.16);
  // la mano va por debajo del mástil, con los dedos subiendo sobre las cuerdas
  muL.rotation.x=muL.rotation.y=0;
  const giro=P.foreL.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(guitarra.getWorldQuaternion(new THREE.Quaternion())).multiply(trasteo);
  muL.quaternion.slerp(giro,w);
  if(fin<1)alcanza(P.armR,P.foreR,hombros[1],mano(.14,.08+.21*sin(g*15),.52),w*(1-fin),[[-2.6,.6],[-.9,1.3],[-2.2,0],[0,.8]]);
  else P.armR.position.z=hombros[1].z;
 }
 const v3=new THREE.Vector3(),ABAJO=new THREE.Vector3(0,-1,0);

 function traduce(cur,o){
  // la pose de siempre (ángulo de cadera + altura del cuerpo) convertida en posición de cada pie
  o.y=LIFT+cur.by;o.rx=cur.bx;
  const bajo=clamp(-cur.by,0,.6);
  [cur.llx,cur.lrx].forEach((a,i)=>{const sx=i?1:-1,l=LL*(1-.22*abs(sin(a)));
   o['f'+i+'x']=sx*(.38+.55*bajo);o['f'+i+'o']=.15+3*bajo;o['f'+i+'w']=sx*bajo;
   o['f'+i+'y']=LL-l*cos(a)+Math.max(0,cur.by);
   o['f'+i+'z']=.02-l*sin(a);o['f'+i+'p']=clamp(a*.55,-.7,.7)});
  o.cad=.42+.3*bajo;
 }

 function cuadro({t,dt,g,mood,T,cur,f:cansa,bl}){
  const E=EJ[mood];
  if(mood!==antes){antes=mood;fase=0;desde=Q?{...Q}:null}
  const A={ojo:0,apreta:0,feliz:0,mareo:0,rojo:0,nariz:0,oreja:0,ceja:0,boca:null,abre:.5,cachete:0,grande:0,mx:0,my:0,cl:0,cr:0,torcida:0,triste:0,ancha:0};
  let o=base();
  o.alx=P.armL.rotation.x;o.alz=P.armL.rotation.z;o.arx=P.armR.rotation.x;o.arz=P.armR.rotation.z;
  o.elfL=-P.foreL.rotation.x;o.elfR=-P.foreR.rotation.x;o.elbL=-P.foreL.rotation.z;o.elbR=P.foreR.rotation.z;
  o.hx=P.head.rotation.x;o.hy=P.head.rotation.y;o.hz=P.head.rotation.z;
  if(E){
   const gen={hx:0,hy:0,hz:0};o=base();
   fase+=dt*E[0]*(1-.35*cansa*cansa);
   E[1](o,fase,cansa,A,t,T);
  }else{traduce(cur,o);const fn=g<2.45&&(mood==='strut'||mood==='pose'||mood==='hips')?G.gafas:G[mood];if(fn)fn(o,A,g,t,cansa)}
  const k=sm(g/.35);
  if(desde&&k<1)for(const n of NOMBRES)o[n]=mez(desde[n],o[n],k);
  Q=o;

  root.position.y-=.12; // el cuerpo nuevo es más alto: así cabe igual en pantalla
  const b=P.body;
  b.position.set(Q.x,Q.y,Q.z);b.rotation.set(Q.rx,Q.ry,Q.rz);
  if(E){b.scale.set(1/Math.sqrt(Q.sy),Q.sy,1/Math.sqrt(Q.sy))}
  P.head.rotation.set(Q.hx,Q.hy,Q.hz);
  P.armL.rotation.set(Q.alx,0,Q.alz);P.armR.rotation.set(Q.arx,0,Q.arz);
  P.foreL.rotation.set(-Q.elfL,0,-Q.elbL);P.foreR.rotation.set(-Q.elfR,0,Q.elbR);

  hom+=(Q.hombro-hom)*(1-Math.exp(-dt*9)); // en las poses de fuerza los brazos salen de atrás de la cabezota
  P.armL.position.x=hombros[0].x-hom*.12;P.armR.position.x=hombros[1].x+hom*.12;
  P.armL.position.y=hombros[0].y+hom*.3;P.armR.position.y=hombros[1].y+hom*.3;
  for(const k of brazos){const e=hom*.85,est=1+e/.5;k.fo.position.y=k.y-e;
   if(k.alto)k.alto.scale.y=est;if(k.codo)k.codo.position.y=-e;
   k.bi.position.y=-.31*est;k.tri.position.y=-.27*est;}
  fuerza+=(Q.musculo-fuerza)*(1-Math.exp(-dt*10));
  musculos.visible=fuerza>.02;
  if(musculos.visible){musculos.userData.raya.opacity=.28*fuerza*fuerza;
   for(const k of bultos){const baile=k.lado&&mood==='culturismo'&&g>7.1?1+.55*Math.max(0,k.lado*sin(g*11)):1;
    k.m.scale.set(k.rx*(.6+.4*fuerza),k.ry*(.6+.4*fuerza)*baile,k.rz*fuerza*baile)}}
  lomo+=(Q.espalda-lomo)*(1-Math.exp(-dt*10));
  lomoMalla.visible=lomo>.02;
  if(lomoMalla.visible){lomoMalla.material.opacity=sm(lomo*2);
   const at=lomoMalla.geometry.attributes.position,w=.3*sin(g*7.5);
   for(let i=0,n=at.count;i<n;i++){const k=i*3,d=dorso,b=lomo*(1+w*Math.sign(d.pos0[k]));
    at.array[k]=d.pos0[k]+d.rel[k]*b;at.array[k+2]=d.pos0[k+2]+d.rel[k+2]*b}
   at.needsUpdate=true;lomoMalla.geometry.computeVertexNormals()}
  for(const k of brazos){const m=sm(cur.bic),pump=clamp(cur.bic-1,0,1.6);
   for(const x of [k.delt,k.bi,k.tri,k.ante]){x.visible=cur.bic>.06;x.scale.setScalar(.6+.4*m)}
   k.bi.scale.set((.6+.4*m)*(1+.34*pump),(.6+.4*m)*(1+.1*pump),(.6+.4*m)*(1+.14*pump));
   k.bi.position.x=k.sx*(.04+.13*m+.04*pump);k.delt.scale.multiplyScalar(1+.07*pump);
   k.bi.children[k.bi.children.length-1].visible=pump>.35;}
  { // culturismo: el jockey sale disparado con la fuerza y vuelve a caerle en la cabeza
   const u=mood==='culturismo'?(g-11.65)/1.35:-1,h=u>0&&u<1?sin(PI*u):0;
   P.capG.position.y=gorro.y+1.15*h;P.capG.position.x=gorro.x;
   P.capG.rotation.x=gorro.rx;P.capG.rotation.z=gorro.rz;P.capG.rotation.y=h?TAU*2*sm(u):0;}
  for(const h of manos){const c=Q['c'+h.n];
   h.mu.rotation.z=-h.sx*Q['m'+h.n];
   h.dedos.forEach((d,i)=>{const kk=Math.max(-.05,c*(.88+.08*i)+Q.ola*sin(t*3.4-i*.75+(h.sx<0?0:1.3)));
    d.a.rotation.set(-d.z*(.55+2.2*Q.sp),0,-h.sx*(.12+.8*kk));d.b.rotation.z=-h.sx*(.08+.95*kk)});
   h.pul.rotation.set(-.72-.5*Q.sp+.3*c,0,-h.sx*(.12+.55*c));}

  b.updateMatrix();
  for(const l of patas){
   const i=l.sx<0?0:1,q=n=>Q['f'+i+n],e_=i?Q.estira:1,l1=L1*e_,l2=L2*e_;l.th.scale.y=l.shn.scale.y=e_;
   v3.set(l.sx*Q.cad,-1.78,.02).applyMatrix4(b.matrix);
   const D=new THREE.Vector3(q('x'),ANK+q('y'),q('z')).sub(v3),d=clamp(D.length(),.3,l1+l2-.005);D.normalize();
   const polo=new THREE.Vector3(l.sx*q('o'),-q('d'),1);polo.addScaledVector(D,-polo.dot(D)).normalize();
   const ad=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-ad*ad));
   const rod=v3.clone().addScaledVector(D,ad).addScaledVector(polo,h),e=v3.clone().addScaledVector(D,d);
   l.th.position.copy(v3);l.th.quaternion.setFromUnitVectors(ABAJO,rod.clone().sub(v3).normalize());
   l.shn.position.copy(rod);l.shn.quaternion.setFromUnitVectors(ABAJO,e.clone().sub(rod).normalize());
   l.foot.position.set(e.x,e.y,e.z-.02);
   l.foot.rotation.set(q('p'),q('w'),0,'YXZ');
  }

  // cara: lo que pida la actuación manda; si no pide nada, queda lo del gesto
  const s=1-Math.exp(-dt*16);
  for(const n in suave)suave[n]+=(A[n]-suave[n])*s;
  const cerrado=A.apreta>.5, mareado=A.mareo>.5, contento=!cerrado&&!mareado&&A.feliz>.5&&!T.wink;
  const gr=1.14*(1+.28*suave.grande);
  ojos.forEach((e,i)=>{e.visible=!cerrado&&!contento&&!mareado;e.scale.x=e.scale.z=gr;e.scale.y*=gr*(1-.6*suave.ojo);
   e.position.x+=.075*suave.mx;e.position.y=ojoY[i]+.065*suave.my;
   apret[i].visible=cerrado;feliz[i].visible=contento;remolino[i].visible=mareado;
   if(mareado)remolino[i].children[0].rotation.z=(i?-1:1)*t*7});
  P.browL.position.y+=.11*suave.cl+.07*Math.max(0,-suave.ceja);P.browR.position.y+=.11*suave.cr+.07*Math.max(0,-suave.ceja);
  P.browL.rotation.z-=.6*suave.ceja;P.browR.rotation.z+=.6*suave.ceja;
  if(A.boca){P.mSmile.visible=A.boca==='sonrisa';P.mO.visible=A.boca==='o';P.mBig.visible=A.boca==='jadeo'}
  P.mSmile.rotation.z=suave.triste>.4?PI:.38*suave.torcida;
  P.mSmile.position.y=sonrisaY-.09*suave.triste;
  P.mSmile.scale.set(1+.45*suave.ancha,1+.55*suave.ancha,1);
  dientes.visible=A.boca==='dientes';dientes.scale.set(1,.85+.3*suave.abre,1);
  P.mO.scale.setScalar(A.boca==='o'?.9+.7*suave.abre:1);
  if(A.boca==='jadeo')P.mBig.scale.set(.85+.15*suave.abre,.45+.65*suave.abre,1);else P.mBig.scale.setScalar(1);
  U_.uPuff.value=suave.cachete;
  calor+=(Math.max(A.rojo,E?.85*cansa*cansa+.15*cansa:cansa*.5)-calor)*(1-Math.exp(-dt*2));
  hFuzz.color.copy(calma).lerp(rojo,.55*calor);

  // guata y cachetes van un poco atrasados respecto del cuerpo
  const vy=dt>0?clamp((Q.y-py)/dt,-4,4):0;py=Q.y;
  const ac=dt>0?clamp((vy-vyA)/dt,-40,40):0;vyA=vy;
  jv+=(-jy*140-jv*7-ac*.22)*dt;jy=clamp(jy+jv*dt,-.16,.16);
  const ap=clamp((1-b.scale.y)*1.3,0,.16)+clamp((LIFT-Q.y)*.3,0,.1);
  U_.uJ.value.set(ap*.6,jy,ap+abs(jy)*.3);U_.uJc.value=jy*.45;

  if(mood==='juggle')malabares(g);
  vaso(T,cur);
  tocar(mood,g);
  {const si=mood==='moon'||mood==='moonend';michael.forEach(o=>o.visible=si);const ka=mood==='karate';karate.forEach(o=>o.visible=ka);karate.zapatos.forEach(o=>o.visible=!ka);if(ka){P.capG.visible=false;P.band.visible=false}
   sinMichael.forEach(o=>o.visible=!si&&!ka);if(si)P.capG.visible=false}

  // brazos arriba: con esa cabezota las manos quedaban detrás, así que el brazo gira hacia adelante (sin despegar el hombro) y la palma mira al frente
  [P.armL,P.armR].forEach((a,i)=>{
   if(mood==='guitar'&&(!i||g<6.55))return;
   const sx=i?1:-1,L=mood==='scratch'||mood==='culturismo'||mood==='juggle'||['barra','batir','picar','probar','estrella'].includes(mood)?0:sm((sx*a.rotation.z-1.55)/.75);
   a.position.x+=sx*.05*L;a.position.y+=.05*L;a.position.z=hombros[i].z+.16*L;a.rotation.z-=sx*Math.max(0,sx*a.rotation.z-2)*L+sx*.1*L;a.rotation.y=-sx*.55*L;(i?P.foreR:P.foreL).rotation.z*=1-.85*L;
   manos[i].mu.rotation.y=sx*PI/2*L;});
  escena(mood,g,t,T);
  lentes(g,T);

  // nariz: se arruga con la fuerza, sube con la risa, cae con el puchero, y de vez en cuando husmea sola
  const tic=Math.pow(Math.max(0,sin(t*.9)),14)*sin(t*24);
  const arr=clamp(suave.nariz+.8*Math.max(0,suave.ceja)+(cerrado?.9:0)+(A.boca==='dientes'?.5:0),0,1.2);
  const sube=(contento?.6:0)+.5*suave.ancha-.7*suave.triste+(A.boca==='jadeo'?.5*suave.abre:0);
  const sn=P.snout;
  sn.scale.x*=1+.1*arr+.035*tic;sn.scale.y*=1-.15*arr+.06*tic;
  sn.position.set(hocico.p.x+.05*suave.torcida,hocico.p.y+.06*arr+.055*sube+.02*tic,hocico.p.z);
  sn.rotation.set(hocico.r.x-.16*arr-.1*sube,hocico.r.y,hocico.r.z+.13*suave.torcida+.11*(suave.cr-suave.cl)+.05*tic);

  // orejas: se paran con la sorpresa y la alegría, se caen con la pena, se echan atrás con la fuerza
  const quiere=clamp(A.oreja+.9*suave.grande+(contento?.7:0)+.4*suave.ancha-1.2*suave.triste-.5*suave.ojo,-1.2,1.2);
  const echa=clamp(.9*Math.max(0,suave.ceja)+(cerrado?.9:0),0,1);
  ore+=(quiere-ore)*(1-Math.exp(-dt*9));atras+=(echa-atras)*(1-Math.exp(-dt*9));
  const or=clamp(-vy*.14,-.55,.55),aleteo=contento?.13*sin(t*13):0;
  // con el jockey puesto salen por el costado; si sale volando, se paran
  const puesto=michael.sombrero.visible||P.capG.visible&&P.capG.position.y-gorro.y<.25?1:0;
  bajoGorro+=(puesto-bajoGorro)*(1-Math.exp(-dt*14));
  [P.earL,P.earR].forEach((e,i)=>{const sx=i?1:-1,tiron=Math.pow(Math.max(0,sin(t*.63+i*2.6)),30)*sin(t*30)*.22;
   e.position.set(sx*mez(.7,.97,bajoGorro),mez(1.5,1.3,bajoGorro),mez(.3,.22,bajoGorro));
   e.rotation.set(or*.3-.22*atras,sx*.5*atras,-sx*(.12*bajoGorro+or*.25+sin(t*1.7+i)*.03-.34*ore+aleteo+tiron));
   if(michael.sombrero.visible){const O=[1.06,.98,.12,.75,0]; // con fedora salen por debajo del ala
    e.position.set(sx*O[0],O[1],O[2]);e.rotation.set(0,sx*O[4],-sx*(O[3]+.06*sin(t*1.7+i)+.4*or))}});
 }
 return {cuadro,propio:m=>!!EJ[m]};
}
