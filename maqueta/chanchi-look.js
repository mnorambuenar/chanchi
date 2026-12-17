// Look "de película": pelaje con volumen, ojos con iris, luz cálida, sombra en el piso y un fondo según la situación.
// Si el teléfono no da (menos de 28 cuadros por segundo), se apaga solo hasta la próxima vez que se abra la app.
export function montarLook({THREE,renderer,scene,pig,M,key,rim,rim2,phone}){
const root=pig.root, model=root.children[0];
const nuevo=[], viejo=[], alCambiar=[];

/* ---------- pelaje por capas ---------- */
const CAPAS=16, viento={value:new THREE.Vector3()};
function pelaje(mesh,largo,cara){
 const geo=mesh.geometry.clone(),p=geo.attributes.position,L=new Float32Array(p.count);
 const sm=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
 for(let i=0;i<p.count;i++){let l=largo;
  if(cara){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),d=Math.hypot(X/.95,(Y-.3)/.9),fz=sm(Z/.55);
   l*=(1-fz*(1-.8*sm((d-.72)/.6)))*(1+.55*sm((Math.abs(X)-.75)/.5)*sm((.55-Y)/.6));
   l=Math.max(l,largo*.13);}
  L[i]=l}
 geo.setAttribute('largo',new THREE.BufferAttribute(L,1));
 const m=new THREE.MeshPhysicalMaterial({color:M.skin.color,roughness:.85,sheen:1,sheenRoughness:.35,sheenColor:new THREE.Color(0xffd9c8)});
 m.onBeforeCompile=s=>{s.uniforms.uViento=viento;
  s.vertexShader='attribute float largo;uniform vec3 uViento;varying float vH;varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>',
   `#include <begin_vertex>
   vH=float(gl_InstanceID+1)/${CAPAS}.;vP=position;
   vec3 abajo=(vec4(0.,-1.,0.,0.)*modelMatrix).xyz; abajo=normalize(abajo);
   vec3 ai=(vec4(uViento,0.)*modelMatrix).xyz;
   transformed+=normal*largo*vH*(1.-.45*vH)+(abajo*1.25+ai)*largo*vH*vH;`);
  s.fragmentShader=`varying float vH;varying vec3 vP;
   vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
  \n`+s.fragmentShader.replace('#include <color_fragment>',
   `#include <color_fragment>
   vec3 cel=mat3(.8,.36,-.48,-.6,.48,-.64,0.,.8,.6)*(vP+.006*sin(vP.yzx*47.)+.004*sin(vP.zxy*91.))*135.;vec3 ce=floor(cel);vec3 r=h3(ce);
   float d=length(fract(cel)-.2-.6*r);
   float alto=.45+.55*r.x;
   if(vH>alto||d>.72*(1.-vH/alto*.8))discard;
   diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.13,.99,1.0),vec3(1.,.87,.87),.1+.6*vH)*(.97+.06*r.y);`)
   .replace('#include <opaque_fragment>',`float halo=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.2);
   outgoingLight+=halo*vec3(.42,.32,.28)*(.35+.65*vH);
   #include <opaque_fragment>`);
 };
 m.customProgramCacheKey=()=>'pelaje';
 const im=new THREE.InstancedMesh(geo,m,CAPAS),I=new THREE.Matrix4();
 for(let i=0;i<CAPAS;i++)im.setMatrixAt(i,I);
 im.frustumCulled=false;im.castShadow=false;im.receiveShadow=true;im.raycast=()=>{};
 mesh.add(im);nuevo.push(im);
}
const lineas=[];root.traverse(o=>{if(o.isLineSegments&&o.geometry.attributes.tip)lineas.push(o)});
for(const l of lineas){const m=l.parent;viejo.push(l);
 pelaje(m,/head/.test(m.name)?.058:/thumb|finger/.test(m.name)?.014:/mano/.test(m.name)?.024:.046,m.name==='head');}

/* ---------- ojos: iris, pupila y córnea húmeda ---------- */
function irisTex(){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),q=x.createRadialGradient(128,150,8,128,128,128);
 q.addColorStop(0,'#a2602c');q.addColorStop(.6,'#5a2d14');q.addColorStop(1,'#1d0d07');
 x.fillStyle=q;x.beginPath();x.arc(128,128,128,0,7);x.fill();
 for(let i=0;i<220;i++){const a=Math.random()*7,r0=55+Math.random()*25,r1=95+Math.random()*30;x.strokeStyle=`rgba(255,${160+Math.random()*70|0},90,${Math.random()*.3})`;x.lineWidth=1.5;x.beginPath();x.moveTo(128+Math.cos(a)*r0,128+Math.sin(a)*r0);x.lineTo(128+Math.cos(a)*r1,128+Math.sin(a)*r1);x.stroke()}
 x.fillStyle='#0a0506';x.beginPath();x.arc(128,128,62,0,7);x.fill();
 x.fillStyle='rgba(255,255,255,.95)';x.beginPath();x.roundRect(64,42,58,66,14);x.fill();
 x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.arc(176,186,19,0,7);x.fill();
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
const tex=irisTex();
for(const E of [pig.eyeL,pig.eyeR]){
 const ojo=E.children.find(o=>/^eye[LR]$/.test(o.name));
 E.children.filter(o=>o!==ojo&&o.isMesh&&(/eye_hl/.test(o.name)||o.material.isMeshBasicMaterial)).forEach(o=>viejo.push(o));
 ojo.geometry.computeBoundingBox();const b=ojo.geometry.boundingBox,c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3()).multiplyScalar(.5);
 const g=new THREE.SphereGeometry(1,48,32,0,Math.PI*2,0,1.2);g.rotateX(Math.PI/2);
 const p=g.attributes.position,uv=g.attributes.uv,k=Math.sin(1.2)*2;
 for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/k,.5+p.getY(i)/k);
 const ir=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.35,roughness:.08,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.6}));
 ir.position.copy(c);ir.scale.copy(s).multiplyScalar(1.035);
 ojo.add(ir);nuevo.push(ir);
}

/* ---------- materiales ---------- */
// los clones comparten el color con el original: la app cambia la ropa de color según la pantalla
const clon=a=>{const b=a.clone();b.color=a.color;return b};
for(const e of [pig.earL,pig.earR])e.traverse(o=>{if(!o.isMesh||!o.material.vertexColors)return;
 const a=o.material,b=clon(a);
 b.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
  `float luz=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),1.4);
   outgoingLight+=diffuseColor.rgb*vec3(1.,.38,.3)*(.28+1.5*luz);
   #include <opaque_fragment>`)};
 b.customProgramCacheKey=()=>'oreja-luz';
 alCambiar.push(on=>o.material=on?b:a)});
const humedo=a=>{const b=clon(a);b.roughness=.22;b.clearcoat=1;b.clearcoatRoughness=.12;return b};
const tela=base=>{const m=clon(base),previo=base.onBeforeCompile,clave=base.customProgramCacheKey();
 m.onBeforeCompile=(s,r)=>{previo.call(m,s,r);
  s.vertexShader='varying vec3 vTela;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTela=position;');
  s.fragmentShader='varying vec3 vTela;\n'+s.fragmentShader.replace('#include <color_fragment>',
   `#include <color_fragment>
   vec3 t=vTela*150.;float trama=sin(t.x+t.z)*sin(t.y);
   float f=clamp(1.-length(fwidth(t))*.35,0.,1.);
   diffuseColor.rgb*=1.+.13*trama*f;
   diffuseColor.rgb*=.93+.07*sin(vTela.y*9.+sin(vTela.x*6.)*2.);`)};
 m.customProgramCacheKey=()=>'tela'+clave;return m};
for(const [nom,mk] of [['snout_disc',humedo],['tank',tela],['shorts',tela]]){
 const o=model.getObjectByName(nom);if(!o)continue;const a=o.material,b=mk(a);alCambiar.push(on=>o.material=on?b:a);}

// el rubor está dibujado sobre la piel: con pelaje hay que subirlo, o los pelos lo tapan a parches
for(const m of pig.blush||[]){const p0=m.position.clone();alCambiar.push(on=>{m.position.copy(p0);if(on)m.translateZ(.085)})}

/* ---------- luz y sombra en el piso ---------- */
const piso=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.ShadowMaterial({opacity:.22,color:0x3a2114}));
piso.rotation.x=-Math.PI/2;piso.position.y=-2.56;piso.receiveShadow=true;scene.add(piso);nuevo.push(piso);
const contra=new THREE.DirectionalLight(0xffc27a,0);contra.position.set(-2,4.5,-6);scene.add(contra);
const antes={k:key.intensity,kp:key.position.clone(),r:rim.intensity,r2:rim2.intensity,env:scene.environmentIntensity,exp:renderer.toneMappingExposure};
alCambiar.push(on=>{
 key.intensity=on?2.5:antes.k;key.position.copy(on?new THREE.Vector3(-4.5,6,4.5):antes.kp);
 rim.intensity=on?5:antes.r;rim2.intensity=on?3:antes.r2;contra.intensity=on?3.2:0;
 scene.environmentIntensity=on?.26:antes.env;renderer.toneMappingExposure=on?1.02:antes.exp;
});

/* ---------- fondos desenfocados (claros, para que el texto se siga leyendo) ---------- */
function pinta(cual){
 const c=document.createElement('canvas'),W=c.width=450,H=c.height=900,x=c.getContext('2d'),F=H*.5;
 const P={gym:['#e8d9c6','#d9c0a2','#cdb094','#b99b80'],cocina:['#f2ead9','#e6d8bd','#d8c3a2','#c4ab88'],
  gala:['#4a2740','#7a3348','#9c2f38','#6e1d27'],casa:['#eef0e4','#dfe5d4','#d2c8ae','#bcae92'],noche:['#d9d6e6','#c3bfd8','#b3abc2','#9b93ad']}[cual];
 const g=(y0,y1,a,b)=>{const q=x.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
 const caja=(col,...r)=>{x.fillStyle=col;x.fillRect(...r)}, bola=(col,a,b,r)=>{x.fillStyle=col;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
 caja(g(0,F,P[0],P[1]),0,0,W,F);caja(g(F,H,P[2],P[3]),0,F,W,H-F);
 const luz=cual==='noche'?['#4f4a78','#8b84b5']:['#fffbe9','#ffe0ac'], vent=(vx,vw,vy,vh)=>{
  caja(g(vy,vy+vh,luz[0],luz[1]),vx,vy,vw,vh);for(let i=0;i<=2;i++)caja('rgba(110,90,75,.5)',vx+i*vw/2-4,vy,8,vh);caja('rgba(110,90,75,.5)',vx,vy+vh*.45,vw,8)};
 if(cual==='gym'){vent(10,150,H*.06,H*.3);vent(300,145,H*.06,H*.3);
  const fe='rgba(75,60,52,.55)';caja(fe,190,H*.2,11,F-H*.2);caja(fe,265,H*.2,11,F-H*.2);caja(fe,178,H*.2,110,11);caja(fe,140,H*.3,190,8);
  caja(fe,316,F-100,134,9);caja(fe,316,F-48,134,9);
  for(let r=0;r<2;r++)for(let i=0;i<3;i++)bola(['#cf7364','#5d9d97','#e3b368'][i],342+i*42,F-119+r*53,19);
  bola('#6fa9a2',62,F-48,62);
  x.fillStyle='rgba(75,60,52,.6)';x.font='900 50px system-ui';x.textAlign='center';x.fillText('CHANCHI GYM',W/2,H*.15);
  caja('#d3ea5a',W/2-160,H*.165,320,9);}
 if(cual==='cocina'){vent(140,170,H*.08,H*.24);
  caja('#c9dcd3',0,H*.07,115,H*.17);caja('#c9dcd3',335,H*.07,115,H*.17);
  caja('#8f7a63',0,F-105,W,14);caja('#a9c3b8',0,F-91,W,91);
  for(let i=1;i<4;i++)caja('rgba(70,90,80,.25)',i*W/4,F-91,5,91);
  caja('rgba(90,70,55,.6)',120,H*.055,210,7);
  [[155,'#c9765f',34],[225,'#8a939b',42],[295,'#e5b25e',30]].forEach(([px,col,r])=>{caja('rgba(70,60,55,.6)',px-3,H*.055,6,34);bola(col,px,H*.055+34+r,r)});
  for(let i=0;i<9;i++)caja('rgba(255,255,255,.35)',i*52,H*.335,3,F-105-H*.335);
  bola('#c9765f',55,F-140,38);bola('#e5b25e',120,F-128,26);caja('#6f8f62',370,F-190,55,85);bola('#7fa66b',398,F-215,58);}
 if(cual==='casa'||cual==='noche'){vent(235,190,H*.07,H*.29);
  caja(cual==='noche'?'#8f86a6':'#9fb9a2',-30,F-145,230,145);bola(cual==='noche'?'#a39ab8':'#b3c9b3',40,F-145,62);bola('#d9a085',150,F-135,48);
  caja('#8a6d58',372,F-90,58,90);bola('#6f9a5f',400,F-175,88);bola('#86ab6f',355,F-215,56);
  if(cual==='noche'){caja('#7d7390',205,F-250,9,250);bola('#ffe2a8',210,F-262,55);bola('#fffbe9',372,H*.13,24);}}
 if(cual==='gala'){
  for(let i=0;i<7;i++){const a=i*26;caja(i%2?'#8d2231':'#a62c3b',a-40,0,26,F);caja(i%2?'#8d2231':'#a62c3b',W+14-a,0,26,F)}
  caja('#f0d9a0',115,H*.055,220,92);caja('#3a1f2e',127,H*.055+12,196,68);
  x.fillStyle='#ffe9ae';x.font='900 46px system-ui';x.textAlign='center';x.fillText('CHANCHI',W/2,H*.055+63);
  for(let i=0;i<9;i++){bola('#fff6cf',125+i*25,H*.055+6,7);bola('#fff6cf',125+i*25,H*.055+86,7)}
  for(const [bx,fin] of [[40,330],[410,120]]){const q=x.createLinearGradient(bx,F,fin,0);q.addColorStop(0,'rgba(255,240,190,.55)');q.addColorStop(1,'rgba(255,240,190,0)');
   x.fillStyle=q;x.beginPath();x.moveTo(bx,F);x.lineTo(fin-90,0);x.lineTo(fin+90,0);x.fill()}
  for(let i=0;i<6;i++){const px=i<3?18+i*58:W-18-(i-3)*58,py=F-95-(i%3)*22;
   bola('rgba(30,18,28,.85)',px,py,30);caja('rgba(30,18,28,.85)',px-42,py+22,84,F-py-22);caja('#1a1218',px-24,py-4,48,32);bola('#fffdf0',px+10,py-22,13)}
  x.fillStyle=g(F,H,'#c23440','#7c1d27');x.beginPath();x.moveTo(W*.3,F);x.lineTo(W*.7,F);x.lineTo(W*1.05,H);x.lineTo(-W*.05,H);x.fill();}
 x.globalCompositeOperation='screen';
 for(let i=0;i<26;i++){const bx=Math.random()*W,by=Math.random()*H*.55,r=10+Math.random()*28,q=x.createRadialGradient(bx,by,0,bx,by,r);
  q.addColorStop(0,`rgba(255,${200+Math.random()*40|0},150,${.1+Math.random()*.2})`);q.addColorStop(1,'rgba(255,210,150,0)');x.fillStyle=q;x.beginPath();x.arc(bx,by,r,0,7);x.fill()}
 return c.toDataURL('image/jpeg',.82);
}
const css=document.createElement('style');css.textContent=`
.fondos{position:absolute;inset:0;pointer-events:none;overflow:hidden;opacity:0;transition:opacity .6s}
.phone.cine .fondos{opacity:1}.phone.cine .bg{opacity:0}
.fondos i{position:absolute;inset:-16px;background-size:cover;background-position:center top;filter:blur(6px);opacity:0;transition:opacity .8s}
.fondos i.on{opacity:1}
.fondos b{position:absolute;inset:0;background:linear-gradient(180deg,rgba(248,246,240,.72) 0%,rgba(248,246,240,.18) 17%,rgba(248,246,240,.12) 48%,rgba(243,241,234,.78) 78%,rgba(243,241,234,.9) 100%)}`;
document.head.appendChild(css);
const fondos=document.createElement('div');fondos.className='fondos';
const capas={};for(const k of ['gym','cocina','gala','casa','noche']){const i=capas[k]=document.createElement('i');fondos.appendChild(i)}
fondos.appendChild(document.createElement('b'));phone.insertBefore(fondos,phone.firstChild);
let escena='';
function fondo(ctx){
 let k=ctx;if(k==='casa'){const h=new Date().getHours();if(h>=20||h<7)k='noche'}
 if(k===escena)return;escena=k;
 if(!capas[k].style.backgroundImage)capas[k].style.backgroundImage=`url(${pinta(k)})`;
 for(const n in capas)capas[n].classList.toggle('on',n===k);
}

function poner(on){
 nuevo.forEach(o=>o.visible=on);viejo.forEach(o=>o.visible=!on);alCambiar.forEach(f=>f(on));
 phone.classList.toggle('cine',on);
}
poner(true);
let activo=true,n=0,t0=0,ult=0,malas=0;
const v=new THREE.Vector3(),ant=new THREE.Vector3(),vel=new THREE.Vector3(),tmp=new THREE.Vector3();
return {poner,get activo(){return activo},
 cuadro(now,ctx){
  if(!activo)return;
  fondo(ctx);
  pig.head.getWorldPosition(v);vel.lerp(tmp.copy(ant).sub(v).multiplyScalar(9).clampLength(0,.9),.15);ant.copy(v);viento.value.copy(vel);
  // medidor: ventanas de 4 s seguidos en pantalla; tres lentas seguidas apagan el look
  if(now-ult>2000||document.hidden){n=0;t0=now+2500}
  ult=now;if(now<t0)return;
  if(++n&&now-t0>=4000){malas=n*1000/(now-t0)<28?malas+1:0;n=0;t0=now;
   if(malas>=3){activo=false;poner(false)}}
 }};
}
