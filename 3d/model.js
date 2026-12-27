import * as THREE from './three.module.min.js';
import {OrbitControls} from './OrbitControls.js';
import {RoomEnvironment} from './RoomEnvironment.js';
// Все размеры в сантиметрах. x: длина, y: высота, z: глубина
const RES={green:[0x0fa866,0x00261a],blue:[0x0d8fd0,0x011a3a],black:[0x16191b,0x040506],clear:[0xcfe3dc,0x8fb0a5],amber:[0xc4740f,0x4a1e02]};
const SAP={samanea:[2.0,2.3,2.5],walnut:[2.3,2.6,2.7],teak:[1.35,1.5,1.7],oak:[1.12,1.16,1.2],mango:[1.15,1.2,1.3],dark:[3,3.2,3]};
const wob=(t,s)=>Math.sin(t*.93+s)*.46+Math.sin(t*2.17+s*2.3)*.26+Math.sin(t*4.9+s*4.1)*.14+Math.sin(t*11.3+s*7.7)*.07+Math.sin(t*23+s*3.1)*.04;
export function create(host,{base='../img/tex/',calm=false,labels=null}={}){
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.98;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
  host.append(r.domElement);
  const scene=new THREE.Scene(),pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromScene(new RoomEnvironment(),.03).texture;scene.environmentIntensity=.5;
  const cam=new THREE.PerspectiveCamera(30,1,10,4000);
  const key=new THREE.DirectionalLight(0xffecd0,2.15);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=7;key.shadow.bias=-.0006;key.shadow.normalBias=.6;scene.add(key,key.target);
  const rim=new THREE.DirectionalLight(0xcfe9dc,.8);scene.add(rim);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000),new THREE.ShadowMaterial({opacity:.34}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
  const ctl=new OrbitControls(cam,r.domElement);ctl.enableZoom=false;ctl.enablePan=false;ctl.enableDamping=true;ctl.dampingFactor=.06;ctl.minPolarAngle=.55;ctl.maxPolarAngle=1.5;ctl.autoRotate=!calm;ctl.autoRotateSpeed=.75;r.domElement.style.touchAction='pan-y';
  ctl.addEventListener('start',()=>{ctl.autoRotate=false});
  const tl=new THREE.TextureLoader(),tex={},wood=k=>tex[k]||(tex[k]=new Promise((ok,no)=>tl.load(base+k+'.webp',t=>{t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;ok(t)},0,no)));
  let g=null,dims=[0,0,0],spec=null,alive=true,vis=true,W=0,H=0,grow=1,fit=1;
  const steel=new THREE.MeshStandardMaterial({color:0x17191a,metalness:.75,roughness:.42});
  const linen=new THREE.MeshStandardMaterial({color:0xe9e4d8,roughness:.95});
  function build(s,t){
    const G=new THREE.Group(),add=(m,x=0,y=0,z=0)=>{m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;G.add(m);return m};
    const mat=(v=false)=>new THREE.MeshPhysicalMaterial({map:t,bumpMap:t,bumpScale:.35,roughness:.44,clearcoat:.4,clearcoatRoughness:.28,vertexColors:v,side:v?THREE.DoubleSide:THREE.FrontSide});
    const wm=mat(),em=mat(true),live=s.edge==='live',res=RES[s.resin];
    // доска: рисунок дерева всегда вдоль длинной стороны
    const box=(a,b,c,x,y,z,m=wm)=>{const q=new THREE.BoxGeometry(a,b,c),p=q.attributes.position,n=q.attributes.normal,uv=q.attributes.uv,ax=a>=b&&a>=c?0:b>=c?1:2,o=(x*.013+z*.021+y*.017)%1;
      for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],nn=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],f=nn[0]>.5?0:nn[1]>.5?1:2;let u=v[ax],w=v[[0,1,2].find(k=>k!==ax&&k!==f)];if(f===ax){u=v[(ax+1)%3]*.2;w=v[(ax+2)%3]}uv.setXY(i,u/150+o,w/95+o*3)}
      return add(new THREE.Mesh(q,m),x,y,z)};
    // полоса между двумя кривыми: столешница, слэб, река
    const strip=(L,f0,f1,y0,y1,m,col,NX=150,NZ=18)=>{const P=[],U=[],C=[],I=[];const row=(y,flip)=>{const b=P.length/3;for(let i=0;i<=NX;i++){const x=(i/NX-.5)*L,a=f0(x),e=f1(x);for(let j=0;j<=NZ;j++){const k=j/NZ,z=a+(e-a)*k;P.push(x,y,z);const d=Math.min(z-a,e-z);U.push(x/150,(z+(1-2*k)*0)/95+wob(x/60,1.3)*.012);C.push(...col(k,d,x,z))}}
      for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){const q=b+i*(NZ+1)+j,w=q+NZ+1;flip?I.push(q,w,q+1,w,w+1,q+1):I.push(q,q+1,w,w,q+1,w+1)}};
      row(y1,false);row(y0,true);
      const wall=(pts,flip)=>{const S=4,b=P.length/3;pts.forEach(([x,z,u,k,o],i)=>{for(let j=0;j<=S;j++){const v=j/S,bul=Math.sin(v*Math.PI)*o;P.push(x,y0+(y1-y0)*v,z+bul);U.push(u,(z+(1-v)*(y1-y0))/95);C.push(...col(k,0,x,z))}});for(let i=0;i<pts.length-1;i++)for(let j=0;j<S;j++){const q=b+i*(S+1)+j,w=q+S+1;flip?I.push(q,w,q+1,w,w+1,q+1):I.push(q,q+1,w,w,q+1,w+1)}};
      const A=[],B=[];for(let i=0;i<=NX;i++){const x=(i/NX-.5)*L;A.push([x,f0(x),x/150,0,live?-1.1:0]);B.push([x,f1(x),x/150,1,live?1.1:0])}
      wall(A,true);wall(B,false);for(const e of[-1,1]){const x=e*L/2,p=[];for(let j=0;j<=NZ;j++){const z=f0(x)+(f1(x)-f0(x))*j/NZ;p.push([x,z,x/150+z/900,j/NZ,0])}wall(p,e<0?false:true)}
      const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));q.setAttribute('color',new THREE.Float32BufferAttribute(C,3));q.setIndex(I);q.computeVertexNormals();return add(new THREE.Mesh(q,m))};
    const sap=SAP[s.wood];
    function top(L,D,y0,y1,{round=false,river=res,lv=live}={}){
      const h=D/2,end=x=>{const k=Math.abs(x)/(L/2);return lv?1-.42*Math.pow(k,22):1};
      const a=round?x=>-Math.sqrt(Math.max(0,1-(2*x/L)**2))*h:x=>lv?(-h+(.5+wob(x/44,.4)*.6)*D*.1)*end(x):-h,b=round?x=>-a(x):x=>lv?(h-(.5+wob(x/39,2.9)*.6)*D*.1)*end(x):h;
      const edge=side=>(k,d)=>{const e=side==='both'?d:side==='a'?1e9:1e9;return e},w=Math.max(2,D*.05);
      const shade=(on)=>(k,d,x,z)=>{if(!lv)return[1,1,1];const da=on.a?z-a(x):1e9,db=on.b?b(x)-z:1e9,q=Math.min(da,db)+wob(x/18,5)*w*.35,m=1-THREE.MathUtils.smoothstep(q,w*.75,w*1.15);return sap.map(c=>1+(c-1)*m)};
      if(river){const rw=D*(round?.24:.25),c=x=>wob(x/48,1.1)*D*.13*(round?.6:1),clip=(x,z)=>Math.max(a(x),Math.min(b(x),z)),r0=x=>clip(x,c(x)-rw*(.5+wob(x/30,3.3)*.55)),r1=x=>clip(x,c(x)+rw*(.5+wob(x/27,6.1)*.55));
        strip(L,a,r0,y0,y1,em,shade({a:1}),220,10);strip(L,r1,b,y0,y1,em,shade({b:1}),220,10);
        const hi=new THREE.Color(river[0]),lo=new THREE.Color(river[1]),cl=s.resin==='clear',rm=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.2,metalness:.15,clearcoat:.55,clearcoatRoughness:.04,transparent:true,opacity:cl?.5:.93,side:THREE.DoubleSide,envMapIntensity:.22,emissive:river[0],emissiveIntensity:cl?0:.03});
        strip(L,r0,r1,y0+.1,y1-.05,rm,(k,d,x)=>{const q=Math.pow(Math.sin(Math.min(1,Math.max(0,k))*Math.PI),1.1)*(.86+wob(x/16,k*5+2)*.42),z=hi.clone().lerp(lo,THREE.MathUtils.clamp(q,0,1));return[z.r,z.g,z.b]},220,14)}
      else strip(L,a,b,y0,y1,em,shade({a:1,b:1}),150,26)}
    const tube=(a,b,c,x,y,z)=>add(new THREE.Mesh(new THREE.BoxGeometry(a,b,c),steel),x,y,z);
    const taper=(hh,w,x,z,tx=0,tz=0)=>{const q=new THREE.CylinderGeometry(w*.72,w*.46,hh,20),u=q.attributes.uv,p=q.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getY(i)/150+x*.01,u.getX(i)*.25);const m=add(new THREE.Mesh(q,wm),x,hh/2,z);m.rotation.set(tz,0,tx);return m};
    function legs(L,D,h,kind,ins=.14){const w=Math.max(3,Math.min(9,h*.085));
      if(kind==='wood')for(const i of[-1,1])for(const j of[-1,1])taper(h,w,i*(L/2-L*ins*.75),j*(D/2-Math.max(w,D*.16)),i*.07,-j*.07);
      else for(const i of[-1,1]){const x=i*(L/2-L*ins-w/2),d=D*.7,k=w*.95;tube(k,h,k,x,h/2,-d/2+k/2);tube(k,h,k,x,h/2,d/2-k/2);tube(k,k,d-2*k,x,k/2,0);tube(k,k,d-2*k,x,h-k/2,0)}}
    const {l:L,w:D,h:Hh,type:T}=s,th=(k)=>Math.max(2.5,Math.min(9,k));
    if(['table','coffee','desk','bar','bench','stool'].includes(T)){const t0=th(T==='stool'?4:L*.022+(live?1.5:0)),ro=s.shape==='round';top(L,D,Hh-t0,Hh,{round:ro});
      if(ro&&s.legs!=='wood'){const c=(a,b,h,y)=>add(new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,48),steel),0,y,0);c(Math.max(3,L*.045),Math.max(3,L*.045),Hh-t0,(Hh-t0)/2);c(L*.26,L*.27,2,1);c(L*.2,L*.2,1.2,Hh-t0-.6)}
      else if(s.legs==='none'&&T!=='bar'){for(const i of[-1,1])box(Math.max(5,L*.03),Hh-t0,D*.82,i*(L/2-L*.13),(Hh-t0)/2,0)}
      else legs(L,D,Hh-t0,s.legs==='wood'?'wood':'steel',ro?.2:.12);
      if(T==='desk'&&s.legs!=='none')box(L*.3,9,D*.7,L*.2,Hh-t0-4.6,0);
      if(T==='bar')tube(L*.7,2.4,2.4,0,Hh*.24,D*.3)}
    else if(T==='slab'){const t0=th(Hh);top(L,D,12,12+t0);for(const i of[-1,1])box(8,12,D*.8,i*L*.3,6,0)}
    else if(T==='chair'){const sh=Math.min(46,Hh*.5),t0=3.4;top(L,D,sh-t0,sh,{river:null,lv:false});for(const i of[-1,1]){taper(sh-t0,4.2,i*(L/2-5),D/2-5,i*.06,-.06);const p=taper(sh-t0,4.2,i*(L/2-5),-D/2+5,i*.06,.08);const u=box(3.2,Hh-sh,3,i*(L/2-4),sh+(Hh-sh)/2,-D/2+1.5);u.rotation.x=-.12;u.position.z-=(Hh-sh)*.055}
      const n=Math.max(3,Math.round(L/9));for(let i=1;i<n;i++){const u=box(1.5,(Hh-sh)*.82,1.4,-L/2+4+(L-8)*i/n,sh+(Hh-sh)*.42,-D/2+1.5);u.rotation.x=-.12;u.position.z-=(Hh-sh)*.045}const b=box(L-1,(Hh-sh)*.24,2.8,0,Hh-(Hh-sh)*.12,-D/2);b.rotation.x=-.12;b.position.z-=(Hh-sh)*.1}
    else if(T==='bed'){const f=30,w=D+10,l=L+8;box(l,14,5,0,f-7,w/2-2.5);box(l,14,5,0,f-7,-w/2+2.5);box(5,14,w-10,l/2-2.5,f-7,0);box(l-10,3,w-10,0,f-6,0);for(const i of[-1,1])for(const j of[-1,1])box(9,f-14,9,i*(l/2-9),(f-14)/2,j*(w/2-9));
      const hb=new THREE.Group();const keep=G.children.length;top(w+8,Math.max(30,Hh-24),-3,3,{river:res});for(const m of G.children.splice(keep))hb.add(m);hb.rotation.set(Math.PI/2,0,Math.PI/2,'YXZ');hb.rotation.set(0,0,0);const inn=new THREE.Group();inn.add(hb);hb.rotation.x=Math.PI/2;inn.rotation.y=Math.PI/2;inn.position.set(-l/2-3,24+(Hh-24)/2,0);G.add(inn);
      const sh=(a,b,c,R)=>{const q=new THREE.Shape(),x=a/2-R,y=c/2-R;q.moveTo(-x,-c/2);q.lineTo(x,-c/2);q.quadraticCurveTo(a/2,-c/2,a/2,-y);q.lineTo(a/2,y);q.quadraticCurveTo(a/2,c/2,x,c/2);q.lineTo(-x,c/2);q.quadraticCurveTo(-a/2,c/2,-a/2,y);q.lineTo(-a/2,-y);q.quadraticCurveTo(-a/2,-c/2,-x,-c/2);const e=new THREE.ExtrudeGeometry(q,{depth:b-6,bevelSize:3,bevelThickness:3,bevelSegments:5,curveSegments:8});e.rotateX(-Math.PI/2);return e};
      add(new THREE.Mesh(sh(L-8,22,D-8,8),linen),0,f-1,0);for(const j of D>130?[-1,1]:[0]){const p=add(new THREE.Mesh(sh(38,13,Math.min(66,D*.42),10),linen),-L/2+28,f+21,j*D*.24);p.rotation.z=.16}}
    else if(T==='shelf'){const n=Math.max(2,Math.min(7,s.levels||Math.round(Hh/38)+1)),t0=th(3.4);const st=s.legs==='steel';for(let i=0;i<n;i++){const y=(st?6:t0/2)+(Hh-t0-(st?6:0))*i/(n-1);const keep=G.children.length;top(L,D,y-t0/2+t0/2,y+t0/2+t0/2,{river:null});void keep}
      for(const i of[-1,1])st?[-1,1].forEach(j=>tube(2.6,Hh,2.6,i*(L/2-6),Hh/2,j*(D/2-3))):box(3.4,Hh,D*(live?.86:1),i*(L/2-(live?5:1.7)),Hh/2,0)}
    else if(T==='cabinet'){const lg=Math.min(16,Hh*.16),b=Hh-lg,n=Math.max(2,Math.round(L/50));box(L,3,D,0,Hh-1.5,0);box(L,3,D,0,lg+1.5,0);for(const i of[-1,1])box(3,b-6,D,i*(L/2-1.5),lg+b/2,0);box(L-6,b-6,1.5,0,lg+b/2,-D/2+1);for(let i=0;i<n;i++){const w=(L-7)/n,x=-L/2+3.5+w*(i+.5);box(w-.7,b-7,2.2,x,lg+b/2,D/2-1.6);tube(1,Math.min(16,b*.3),1.6,x+(i%2?-1:1)*(w/2-4),lg+b*.55,D/2+.4)}legs(L*1.12,D,lg,s.legs==='wood'?'wood':'steel')}
    else if(T==='door'){box(9,Hh+4,D+9,-L/2-4.5,Hh/2+2,0);box(9,Hh+4,D+9,L/2+4.5,Hh/2+2,0);box(L+18,9,D+9,0,Hh+8.5,0);const d=Math.max(3.5,Math.min(D,7));box(L-1,Hh-1,d*.6,0,Hh/2,0);for(const i of[-1,1])box(L*.15,Hh-1,d,i*(L/2-L*.075-.5),Hh/2,0);for(const y of[.035,.4,.965])box(L*.7,Hh*.07,d,0,Hh*y,0);tube(2,26,2.2,L*.4,Hh*.48,d/2+3);for(const k of[-10,10])tube(1.6,1.6,4,L*.4,Hh*.48+k,d/2+1)}
    else if(T==='wall'){const p=Math.max(3.4,Math.min(8,L/34)),n=Math.floor(L/p);const bk=add(new THREE.Mesh(new THREE.BoxGeometry(L,Hh,1.2),new THREE.MeshStandardMaterial({color:0x14100d,roughness:.95})),0,Hh/2,-D/2);void bk;for(let i=0;i<n;i++)box(p*.62,Hh,Math.max(2,Math.min(D,6)),-L/2+p*(i+.5),Hh/2,0)}
    else if(T==='pergola'){const p=Math.max(10,Math.min(16,L*.035)),rf=Hh-22;for(const i of[-1,1])for(const j of[-1,1])box(p,rf,p,i*(L/2-p*1.4),rf/2,j*(D/2-p*1.4));for(const j of[-1,1])box(L,14,6,0,rf+7,j*(D/2-p*1.4));const n=Math.max(6,Math.round(L/26));for(let i=0;i<n;i++)box(4.5,9,D,-L/2+8+(L-16)*i/(n-1),rf+18.5,0);box(L-p*2,5,D-p*2,0,2.5,0)}
    else return null;return G}
  function frame(){if(!W||!H)return;const [L,h,D]=dims,R=Math.hypot(L,h*1.05,D)/2,v=cam.fov*Math.PI/360,hh=Math.atan(Math.tan(v)*W/H);const d=Math.max(R/Math.sin(v)*.86,R/Math.sin(hh)*1.1)*fit;const dir=cam.position.clone().sub(ctl.target);if(dir.lengthSq()<1)dir.set(.62,.42,.9);dir.normalize().multiplyScalar(d);ctl.target.set(0,h*.47,0);cam.position.copy(ctl.target).add(dir);cam.near=d/20;cam.far=d*6;cam.updateProjectionMatrix();
    key.position.set(-L*.3-70,h+330,D*.5+110);key.target.position.set(0,h*.4,0);const c=key.shadow.camera,e=R*1.35;Object.assign(c,{left:-e,right:e,top:e,bottom:-e,near:20,far:1600+R*2});c.updateProjectionMatrix();rim.position.set(L+150,h+120,-D-260)}
  let seq=0;
  async function set(s){const id=++seq,t=await wood(s.wood);if(id!==seq)return true;const n=build(s,t);if(!n)return false;const first=!g,old=spec;if(g){scene.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}g=n;scene.add(g);spec={...s};
    const b=new THREE.Box3().setFromObject(g),z=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());g.position.set(-c.x,-b.min.y,-c.z);dims=[z.x,z.y,z.z];frame();if(!calm&&(first||old.type!==s.type))grow=0;kick();return true}
  const v3=new THREE.Vector3(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function lab(){if(!labels||!spec||!g)return;const [L,h,D]=dims,put=(el,x,y,z)=>{v3.set(x,y,z).project(cam);el.style.transform=`translate(-50%,-50%) translate(${clamp((v3.x+1)/2*W,36,W-36).toFixed(1)}px,${clamp((1-v3.y)/2*H,20,H-64).toFixed(1)}px)`};const sz=cam.position.z>=0?1:-1,sx=cam.position.x>=0?1:-1;put(labels[0],0,-h*.03-4,sz*(D/2+L*.05+8));put(labels[1],sx*(L/2+L*.06+8),-2,0);put(labels[2],-sx*(L/2+L*.05+8),h*.5,sz*D/2)}
  let raf=0,idle=0,pt=0;
  function tick(n){raf=0;if(!alive||!vis||document.hidden)return;const dt=Math.min(50,n-pt||16);pt=n;if(grow<1){grow=Math.min(1,grow+dt/900);const e=1-Math.pow(1-grow,4);if(g){g.scale.set(.86+.14*e,.02+.98*e,.86+.14*e)}}const moved=ctl.update(dt/1000);r.render(scene,cam);lab();if(ctl.autoRotate||moved||grow<1)idle=0;else idle++;if(idle<40)raf=requestAnimationFrame(tick)}
  const kick=()=>{idle=0;if(!raf)raf=requestAnimationFrame(tick)};
  ctl.addEventListener('change',kick);for(const e of['pointerdown','pointermove'])r.domElement.addEventListener(e,kick,{passive:true});document.addEventListener('visibilitychange',kick);
  new ResizeObserver(()=>{W=host.clientWidth;H=host.clientHeight;if(!W||!H)return;r.setSize(W,H,false);cam.aspect=W/H;frame();kick()}).observe(host);
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;kick()}).observe(host);
  // снимок для картинки: светлый фон, ровный ракурс
  function snap(w=512,h=384){if(!g)return null;const P=cam.position.clone(),T=ctl.target.clone(),a=cam.aspect,oW=W,oH=H,pr=r.getPixelRatio(),bg=scene.background,sc=g.scale.clone();g.scale.set(1,1,1);W=w;H=h;fit=1.2;cam.aspect=w/h;ctl.target.set(0,0,0);cam.position.set(.5,.42,1);frame();cam.lookAt(ctl.target);scene.background=new THREE.Color(0xcfcac0);r.setPixelRatio(1);r.setSize(w,h,false);r.render(scene,cam);const u=r.domElement.toDataURL('image/jpeg',.86);
    fit=1;W=oW;H=oH;scene.background=bg;g.scale.copy(sc);r.setPixelRatio(pr);r.setSize(W,H,false);cam.aspect=a;ctl.target.copy(T);cam.position.copy(P);cam.updateProjectionMatrix();frame();cam.lookAt(ctl.target);kick();return u}
  return{set,snap,view(x,y,z){ctl.target.set(0,0,0);cam.position.set(x,y,z);frame();ctl.update();kick()},spin(v){ctl.autoRotate=v&&!calm;kick()},el:r.domElement}}
