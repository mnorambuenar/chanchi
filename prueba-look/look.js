// Prueba del look "de película" sobre el Chanchi actual. Todo se puede prender y apagar.
const {THREE,renderer,scene,pig,M,key,rim,rim2}=window.__escena;
const root=pig.root, model=root.children[0];
const nuevo=[], viejo=[], alCambiar=[];

/* ---------- gimnasio desenfocado (se pinta una vez) ---------- */
function gimnasio(){
 const c=document.createElement('canvas'),W=c.width=450,H=c.height=900,x=c.getContext('2d');
 const g=(y0,y1,a,b)=>{const q=x.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
 const F=H*.67;
 x.fillStyle=g(0,F,'#4a3b33','#8a6a54');x.fillRect(0,0,W,F);
 x.fillStyle=g(F,H,'#6d4f3b','#2e211b');x.fillRect(0,F,W,H-F);
 x.strokeStyle='rgba(20,10,5,.25)';x.lineWidth=2;
 for(let i=-8;i<=8;i++){x.beginPath();x.moveTo(W/2+i*28,F);x.lineTo(W/2+i*130,H);x.stroke()}
 const vent=(vx,vw)=>{x.fillStyle=g(H*.12,H*.5,'#fff3d6','#ffc983');x.fillRect(vx,H*.12,vw,H*.37);
  x.fillStyle='#3a2c25';for(let i=0;i<=3;i++)x.fillRect(vx+i*vw/3-4,H*.12,8,H*.37);x.fillRect(vx,H*.29,vw,8)};
 vent(14,150);vent(300,145);
 x.fillStyle='#241b18';
 x.fillRect(186,H*.3,12,F-H*.3);x.fillRect(268,H*.3,12,F-H*.3);x.fillRect(176,H*.3,114,12);
 x.fillRect(150,H*.43,166,8);
 for(const px of [140,166,300,326]){x.beginPath();x.ellipse(px,H*.434,16,48,0,0,7);x.fill()}
 x.fillRect(318,F-105,132,10);x.fillRect(318,F-50,132,10);
 for(let r=0;r<2;r++)for(let i=0;i<3;i++){x.fillStyle=['#b8473a','#2f6f6a','#d79a3c'][i];x.beginPath();x.arc(342+i*42,F-124+r*55,19,0,7);x.fill()}
 x.fillStyle='#2f6f6a';x.beginPath();x.arc(72,F-52,66,0,7);x.fill();
 x.globalCompositeOperation='screen';
 const haz=x.createLinearGradient(0,H*.1,W*.8,H*.9);haz.addColorStop(0,'rgba(255,214,150,.42)');haz.addColorStop(1,'rgba(255,200,130,0)');
 x.fillStyle=haz;x.beginPath();x.moveTo(14,H*.12);x.lineTo(164,H*.12);x.lineTo(W,H*.92);x.lineTo(110,H);x.fill();
 for(let i=0;i<34;i++){const bx=Math.random()*W,by=Math.random()*H*.6,r=8+Math.random()*26,q=x.createRadialGradient(bx,by,0,bx,by,r);
  q.addColorStop(0,`rgba(255,${190+Math.random()*50|0},130,${.12+Math.random()*.22})`);q.addColorStop(1,'rgba(255,200,130,0)');x.fillStyle=q;x.beginPath();x.arc(bx,by,r,0,7);x.fill()}
 return c.toDataURL('image/jpeg',.85);
}
const fondo=document.createElement('div');fondo.id='gym';
fondo.innerHTML=`<i style="background-image:url(${gimnasio()})"></i><b></b>`;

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
   transformed+=normal*largo*vH+(abajo*.55+ai)*largo*vH*vH;`);
  s.fragmentShader=`varying float vH;varying vec3 vP;
   vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
  \n`+s.fragmentShader.replace('#include <color_fragment>',
   `#include <color_fragment>
   vec3 cel=vP*68.;vec3 ce=floor(cel);vec3 r=h3(ce);
   float d=length(fract(cel)-.2-.6*r);
   float alto=.45+.55*r.x;
   if(vH>alto||d>.72*(1.-vH/alto*.8))discard;
   diffuseColor.rgb*=mix(.86,1.25,vH)*(.94+.12*r.y)*vec3(1.08,.97,.93);`);
 };
 m.customProgramCacheKey=()=>'pelaje';
 const im=new THREE.InstancedMesh(geo,m,CAPAS),I=new THREE.Matrix4();
 for(let i=0;i<CAPAS;i++)im.setMatrixAt(i,I);
 im.frustumCulled=false;im.castShadow=false;im.receiveShadow=true;im.raycast=()=>{};
 mesh.add(im);nuevo.push(im);
}
const lineas=[];root.traverse(o=>{if(o.isLineSegments&&o.geometry.attributes.tip)lineas.push(o)});
for(const l of lineas){const m=l.parent;viejo.push(l);
 pelaje(m,/head/.test(m.name)?.105:/thumb|finger/.test(m.name)?.024:/mano/.test(m.name)?.04:.075,m.name==='head');}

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
const orejas=[];for(const e of [pig.earL,pig.earR])e.traverse(o=>{if(o.isMesh&&o.material.vertexColors)orejas.push(o)});
for(const o of orejas){const a=o.material,b=a.clone();
 b.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
  `float luz=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),1.4);
   outgoingLight+=diffuseColor.rgb*vec3(1.,.38,.3)*(.28+1.5*luz);
   #include <opaque_fragment>`)};
 b.customProgramCacheKey=()=>'oreja-luz';
 alCambiar.push(on=>o.material=on?b:a);}
const humedo=M.pink.clone();humedo.roughness=.22;humedo.clearcoat=1;humedo.clearcoatRoughness=.12;
const tela=base=>{const m=base.clone(),previo=base.onBeforeCompile,clave=base.customProgramCacheKey();
 m.onBeforeCompile=(s,r)=>{previo.call(m,s,r);
  s.vertexShader='varying vec3 vTela;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTela=position;');
  s.fragmentShader='varying vec3 vTela;\n'+s.fragmentShader.replace('#include <color_fragment>',
   `#include <color_fragment>
   vec3 t=vTela*150.;float trama=sin(t.x+t.z)*sin(t.y);
   float f=clamp(1.-length(fwidth(t))*.35,0.,1.);
   diffuseColor.rgb*=1.+.13*trama*f;
   diffuseColor.rgb*=.93+.07*sin(vTela.y*9.+sin(vTela.x*6.)*2.);`)};
 m.customProgramCacheKey=()=>'tela'+clave;return m};
for(const [nom,mk] of [['snout_disc',()=>humedo],['tank',tela],['shorts',tela]]){
 const o=model.getObjectByName(nom);if(!o)continue;const a=o.material,b=mk(a);alCambiar.push(on=>o.material=on?b:a);}

/* ---------- luz de cine y sombra en el piso ---------- */
const piso=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.ShadowMaterial({opacity:.38,color:0x1c0d06}));
piso.rotation.x=-Math.PI/2;piso.position.y=-2.56;piso.receiveShadow=true;scene.add(piso);nuevo.push(piso);
const contra=new THREE.DirectionalLight(0xffc27a,0);contra.position.set(-2,4.5,-6);scene.add(contra);
const antes={k:key.intensity,kp:key.position.clone(),r:rim.intensity,r2:rim2.intensity,env:scene.environmentIntensity,exp:renderer.toneMappingExposure};
alCambiar.push(on=>{
 key.intensity=on?2.5:antes.k;key.position.copy(on?new THREE.Vector3(-4.5,6,4.5):antes.kp);
 rim.intensity=on?5:antes.r;rim2.intensity=on?3:antes.r2;contra.intensity=on?3.2:0;
 scene.environmentIntensity=on?.26:antes.env;renderer.toneMappingExposure=on?1.02:antes.exp;
});

/* ---------- pantalla de la prueba ---------- */
const css=document.createElement('style');css.textContent=`
body>*:not(#look){visibility:hidden!important}
#look{position:fixed;inset:0;z-index:99990;display:flex;justify-content:center;background:#171210}
#look .marco{position:relative;width:min(100%,520px);height:100%;overflow:hidden;background:linear-gradient(180deg,#eceee4 0%,#dce6d5 55%,#c9d9c3 100%)}
#gym{position:absolute;inset:0;opacity:0;transition:opacity .25s}
#gym i{position:absolute;inset:-14px;background-size:cover;background-position:center;filter:blur(5px)}
#gym b{position:absolute;inset:0;background:radial-gradient(90% 65% at 50% 52%,transparent 45%,rgba(20,10,5,.55))}
.nuevo #gym{opacity:1}
#look canvas{position:absolute;left:0;top:14%;width:100%!important;height:66%!important}
#look .btns{position:absolute;left:0;right:0;bottom:max(20px,env(safe-area-inset-bottom));display:flex;gap:8px;justify-content:center}
#look button{border:0;border-radius:999px;padding:12px 15px;font:600 14px system-ui;white-space:nowrap;background:rgba(255,255,255,.75);color:#24322a}
#look button.on{background:#24322a;color:#fff;box-shadow:0 0 0 2px #fff8}
#look .fps{position:absolute;top:10px;right:12px;font:600 12px system-ui;color:#fff;background:#0007;border-radius:99px;padding:5px 10px}`;
document.head.appendChild(css);
const ui=document.createElement('div');ui.id='look';
ui.innerHTML=`<div class="marco"><div class="btns"><button data-l="0">Ahora</button><button data-l="1">Look nuevo</button><button data-m></button></div><div class="fps">…</div></div>`;
const marco=ui.firstChild;marco.prepend(fondo);document.body.appendChild(ui);

function poner(on){
 nuevo.forEach(o=>o.visible=on);viejo.forEach(o=>o.visible=!on);alCambiar.forEach(f=>f(on));
 marco.classList.toggle('nuevo',on);
 ui.querySelectorAll('[data-l]').forEach(b=>b.classList.toggle('on',+b.dataset.l===+on));
}
ui.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>poner(!!+b.dataset.l));
let gesto='jog';const bm=ui.querySelector('[data-m]');
const rotulo=()=>bm.textContent=gesto==='jog'?'Quieto':'Trotar';
bm.onclick=()=>{gesto=gesto==='jog'?'idle':'jog';C.S.baseMood=gesto;C.setMood(gesto);rotulo()};rotulo();

let C,n=0,t0=performance.now();
const v=new THREE.Vector3(),ant=new THREE.Vector3(),vel=new THREE.Vector3(),cab=pig.head;
function tic(t){
 requestAnimationFrame(tic);
 const cv=renderer.domElement;
 if(cv.parentNode!==marco)marco.insertBefore(cv,fondo.nextSibling);
 if(C&&C.mood!==gesto)C.setMood(gesto);
 cab.getWorldPosition(v);vel.lerp(ant.clone().sub(v).multiplyScalar(9).clampLength(0,.9),.15);ant.copy(v);viento.value.copy(vel);
 if(++n>=30){ui.querySelector('.fps').textContent=Math.round(n*1000/(t-t0))+' cuadros/s';n=0;t0=t}
}
requestAnimationFrame(tic);
setTimeout(()=>{C=window.__chanchi;C.go('home');C.S.baseMood=gesto;C.setMood(gesto);
 // el canvas ya no vive en la pantalla de la app: se ajusta al marco
 const fit=()=>{const w=marco.clientWidth,h=Math.round(marco.clientHeight*.66);renderer.setSize(w,h,false);const c=window.__escena.camera;c.aspect=w/h;c.position.z=Math.max(14.5,6.4/(2*Math.tan(THREE.MathUtils.degToRad(14))*c.aspect));c.lookAt(0,-.2,0);c.updateProjectionMatrix()};
 fit();setInterval(fit,500);},300);
poner(true);
window.__poner=poner;
