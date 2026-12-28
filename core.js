'use strict';
/* 공통: 렌더러, 스크롤, 커서, 셰이더 조각 */
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const keys=(K,p)=>{let i=0;while(i<K.length-2&&p>K[i+1][0])i++;const a=K[i],b=K[i+1],t=ss(a[0],b[0],p);return a.slice(1).map((v,j)=>lerp(v,b[j+1],t))};
let _s=7;const rnd=()=>{_s=(_s*16807)%2147483647;return _s/2147483647};const rr=(a,b)=>a+(b-a)*rnd();
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),still=matchMedia('(prefers-reduced-motion: reduce)').matches,small=Math.min(innerWidth,innerHeight)<600;
const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,v=0.;for(int i=0;i<4;i++){v+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return v;}
`;
/* 수면이 모은 빛 그물 */
const CAU=`float cel(vec2 p,float t){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),h=vec2(h2(i+g),h2(i+g+37.));float d=length(g+.5+.40*sin(t+6.283*h)-f);if(d<a){b=a;a=d;}else b=min(b,d);}return b-a;}
float caustic(vec2 p){p+=.38*vec2(sin(p.y*2.1+time*.5),sin(p.x*1.9-time*.43))+.5*vec2(vn(p*.7),vn(p*.7+9.));float w=vn(p*.8+time*.15),a=cel(p*1.7,time*.7),b=cel(p*2.9+4.,time*.9);return exp(-a*mix(26.,9.,w))*mix(.45,1.35,smoothstep(.25,.75,vn(p*.45+4.)))+exp(-b*mix(22.,11.,w))*.26+.12*exp(-a*3.);}
`;
const FULL='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const stage=$('#stage'),R=new THREE.WebGLRenderer({canvas:stage,antialias:true,powerPreference:'high-performance'});
R.outputEncoding=THREE.LinearEncoding;R.info.autoReset=false;let dpr=Math.min(devicePixelRatio||1,small?1.5:1.6);
const cam=new THREE.PerspectiveCamera(30,1,.1,120),TAN=Math.tan(Math.PI/12);
const view={w:1,h:1,a:1,z:12,wide:1};
const mouse={x:0,y:0,px:-9,py:-9,sx:0,sy:0,vx:0,vy:0,on:false};
const G={time:{value:0},asp:{value:1},res:{value:new THREE.Vector2()}};
const worlds={},pending=[];let loaded=0,total=0;
const blob=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);return r.blob()};
const track=p=>{total++;const q=p.then(v=>{loaded++;$('#bar').style.width=loaded/total*100+'%';return v});pending.push(q);return q};
function tex(u,o={}){const t=new THREE.Texture();t.generateMipmaps=o.mip!==false;t.minFilter=t.generateMipmaps?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;track(blob(u).then(b=>createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'premultiply'})).then(b=>{t.image=b;t.flipY=false;t.needsUpdate=true}));return t}
/* 미리 렌더링한 유리병. 향수가 가득 찬 그림과 빈 그림을 두고, 수면은 실시간으로 계산해 출렁이게 한다 */
const BOTTLE_FS=`uniform sampler2D t,te;uniform vec3 dim;uniform vec4 pp;uniform float time,wav,gob,lvl,sat;uniform vec3 key;uniform float clp,cau,bead;varying float vY;varying vec2 vUv;${NOISE}${CAU}
/* 유리에 맺힌 물방울: (밀리는 양, 반짝임) */
vec3 beads(vec2 p){vec3 o=vec3(0.);for(float k=0.;k<3.;k++){vec2 q=p*(15.+k*17.)+k*4.7,i=floor(q),f=fract(q)-.5;float h=h2(i+k*13.),r=mix(.10,.36,pow(h2(i+4.),2.2));if(h<.16+.13*k){vec2 d=(f-(vec2(h2(i+1.),h2(i+7.))-.5)*(1.-2.6*r))/r;d.y*=d.y>0.?.80:1.;float l=length(d);if(l<1.){o.xy-=d*(.3+.7*l*l)*r/(15.+k*17.)*1.7;o.z+=smoothstep(.26,.10,length(d-vec2(-.3,.42)))*.40+smoothstep(.45,.95,l)*smoothstep(0.,-1.,d.y)*.22-smoothstep(.62,1.,l)*smoothstep(-.1,1.,d.y)*.30;}}}return o;}
vec2 slab(vec3 o,vec3 d,vec3 b){vec3 m=1./d,n=m*o,k=abs(m)*b,a=-n-k,z=-n+k;return vec2(max(max(a.x,a.y),a.z),min(min(z.x,z.y),z.z));}
float surf(vec3 p,vec3 n){return dot(p-vec3(0.,lvl,0.),n)+wav*(sin(p.x*7.+time*9.)*.6+sin(p.x*13.-time*12.+p.z*6.)*.4);}
void main(){vec3 bd=bead>0.?beads(vUv*vec2(.692,1.))*bead*(1.-smoothstep(.30,.24,abs(vUv.x-.5))*smoothstep(.095,.06,abs(vUv.y-.39))):vec3(0.);if(bead>0.&&texture2D(t,vUv+bd.xy).a<.98)bd=vec3(0.);vec2 vUv=vUv+bd.xy;vec4 c=texture2D(t,vUv);if(c.a<.03||vY>clp+.12*sin(vUv.x*14.+time*2.))discard;vec3 col=c.rgb;float sy=sin(pp.x),cx=cos(pp.x),sp=sin(pp.y),cp=cos(pp.y);
 vec3 d=vec3(sy*cp,sp,cx*cp),r=vec3(cx,0.,-sy),v=cross(d,r),ro=vec3(0.,.36,0.)+d*11.4,rd=normalize(-d*3.2+r*(vUv.x-.5)*.6923+v*(vUv.y-.5)),up=normalize(r*sin(pp.z)+vec3(0.,cos(pp.z),0.));
 vec2 o=slab(ro,rd,vec3(.9,1.17,.46));vec3 P=ro+rd*max(o.x,0.),q=abs(P)/vec3(.9,1.17,.46),n=q.x>q.y&&q.x>q.z?vec3(sign(P.x),0.,0.):q.y>q.z?vec3(0.,1.,0.):vec3(0.,0.,sign(P.z));
 vec3 g=refract(rd,n,1./1.51);const vec3 K=vec3(.762,.95,.345);vec3 po=P-vec3(0.,.06,0.);vec2 k=slab(po,g,K);bool in1=o.y>o.x&&k.y>k.x&&k.y>0.;vec3 A=in1?P+g*max(k.x,0.):P;float h=surf(A,up),w=clamp(fwidth(h),.002,.02);
 float ey=(vUv.y-.35)/.446154;if(ey>.004){vec4 e=texture2D(te,vec2(vUv.x,min(ey,1.)));if(ey>1.)e=c;float below=smoothstep(w,-w,h);vec3 em=e.rgb;
  if(in1&&ey<1.){vec2 k2=slab(A-vec3(0.,.06,0.)+rd*.001,rd,K);vec3 X=A+rd*max(k2.y,0.);float h2=surf(X,up);float top=smoothstep(w,-w,h2)*(1.-below);float tt=h/max(h-h2,.001);vec3 S=mix(A,X,clamp(tt,0.,1.));float gl=pow(vn(S.xz*vec2(5.,9.)+time*.5*step(.001,wav)+3.),2.);em=mix(em,mix(e.rgb,c.rgb,.62)*(1.02+.35*gl)+key*.05,top);
   float ln=exp(-pow(h/.014,2.)),ln2=exp(-pow((h-.028)/.016,2.));col=mix(em,col,below);col+=key*ln*.26;col*=1.-ln2*.20;}else col=mix(em,col,below);}
 /* 액체의 깊이감과 안쪽에서 일렁이는 빛 */
 if(in1){float dp=smoothstep(0.,1.5,-h);col*=mix(1.10,.80,dp);vec2 z=A.xy*vec2(1.5,1.0)+vec2(time*.10+pp.z*2.,-time*.06);float ca=pow(1.-abs(vn(z)*2.-1.),7.)*.6+pow(1.-abs(vn(z*2.1+5.)*2.-1.),9.)*.4;col+=col*key*ca*.11*smoothstep(.0,-.25,h);}
 /* 주변 풀과 잎이 유리에 드리우는 그림자 */
 float gs=smoothstep(.34,.64,vn(P.xy*vec2(2.1,1.3)+vec2(time*.05,3.))*.62+vn(P.xy*vec2(6.,3.2)-vec2(time*.08,0.))*.38);col*=mix(1.,mix(.52,1.18,gs),gob);
 col*=mix(.80,1.06,smoothstep(-1.17,-.35,P.y));if(cau>0.){float a=caustic(P.xy*vec2(.95,.80)+vec2(P.z*.7,0.));col+=(col*.75+.05*c.a)*(1.-.92*smoothstep(.35,.85,dot(col,vec3(.3,.55,.15))))*key*(a*.42+.03)*cau*smoothstep(-1.5,.9,P.y);}
 col*=1.+min(bd.z,0.);col+=key*max(bd.z,0.)*c.a;col=mix(vec3(dot(col,vec3(.3,.55,.15))),col,sat);gl_FragColor=vec4(col*dim,c.a);}`;
class Bottle{constructor(pre,n,pose,o={}){const W=2.466,H=3.5625;this.n=n;this.pose=pose;this.f=Array(n);this.cur=-1;const mk=()=>{const t=new THREE.Texture();t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.flipY=false;return t};this.t=mk();this.te=mk();
  /* 첫 병의 뼈대 컷만 먼저 받고, 나머지는 지금 보는 병과 다음 병 순서로 받는다. 멀어진 병의 컷은 메모리에서 내린다 */
  const step=small?2:1,opt={imageOrientation:'flipY',premultiplyAlpha:'premultiply',...(small?{resizeWidth:540,resizeQuality:'high'}:{})},one=u=>blob(u).then(b=>createImageBitmap(b,opt)),nn=i=>String(i).padStart(2,'0');
  this.get=i=>this.f[i]?null:Promise.all([one(`assets/${pre}${nn(i)}.webp`),one(`assets/${pre}e${nn(i)}.webp`)]).then(b=>this.f[i]=b);
  this.id=Bottle.all.push(this)-1;this.key=[];this.fill=[];for(let i=0;i<n;i+=6)this.key.push(i);for(let i=0;i<n;i+=step)if(i%6)this.fill.push(i);this.rest=this.fill.slice();
  if(!this.id)this.key.forEach(i=>track(this.get(i)));else this.rest=this.key.concat(this.rest);
  if(!this.id)setTimeout(()=>Promise.all(pending.slice()).then(async()=>{const k=Bottle.all.slice(1).flatMap(b=>b.key.map(i=>()=>b.get(i))),go=async()=>{while(k.length)await Promise.resolve(k.shift()()).catch(()=>{})};await Promise.all([go(),go(),go(),go()]);Bottle.ok=1;Bottle.pump()}),0);
  this.u={t:{value:this.t},te:{value:this.te},time:G.time,dim:{value:V3(1,1,1)},key:{value:o.key||V3(1,.95,.9)},pp:{value:new THREE.Vector4()},wav:{value:0},gob:{value:o.gob||0},lvl:{value:.56},sat:{value:1},clp:{value:1e3},cau:{value:0},bead:{value:0}};
  this.m=new THREE.Mesh(new THREE.PlaneGeometry(W,H).translate(0,1.53,0),new THREE.ShaderMaterial({uniforms:this.u,vertexShader:'varying vec2 vUv;varying float vY;void main(){vUv=uv;vY=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:BOTTLE_FS,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor}));this.m.renderOrder=5;this.ang=0;this.av=0;this.vx=0}
 static async pump(){if(!Bottle.ok)return;const A=Bottle.all,c=Bottle.act;A.forEach(b=>{if(Math.abs(b.id-c)>1&&b.f.some((v,i)=>v&&i%6)){b.fill.forEach(i=>{if(b.f[i]&&i!==b.cur){b.f[i].forEach(m=>m.close());b.f[i]=undefined}});b.rest=b.fill.slice()}});
  while(Bottle.run<3){const b=[A[Bottle.act],A[Bottle.act+1],A[Bottle.act-1]].find(b=>b&&b.rest.length);if(!b)return;const i=b.rest.shift();if(b.f[i])continue;Bottle.run++;Promise.resolve(b.get(i)).catch(()=>{}).then(()=>{Bottle.run--;Bottle.pump()})}}
 frame(x){if(Bottle.act!==this.id){Bottle.act=this.id;Bottle.pump()}x=Math.round(clamp(x,0,this.n-1));let b=-1;for(let d=0;d<this.n;d++){if(this.f[x-d]){b=x-d;break}if(this.f[x+d]){b=x+d;break}}if(b>=0&&b!==this.cur){this.cur=b;[this.t.image,this.te.image]=this.f[b];this.t.needsUpdate=this.te.needsUpdate=true;[this.u.pp.value.x,this.u.pp.value.y]=this.pose(b/(this.n-1))}}
 /* 수면은 늘 수평을 찾고, 병이 움직이거나 커서가 스치면 관성으로 출렁인다 */
 slosh(dt){const m=this.m,z=m.rotation.z,x=m.position.x,far=this.lz===undefined||Math.abs(x-this.lx)>2||Math.abs(z-this.lz)>.5;let av=this.av;if(far){this.ang=av=this.vx=0}else{const v=clamp((x-this.lx)/dt,-12,12),a=v-this.vx;this.vx=v;this.ang-=(z-this.lz)*.5;av-=clamp(a,-2,2)*.08;
   if(mouse.on){hv0.set(x,m.position.y+1.2,m.position.z).project(cam);const dx=(mouse.x-hv0.x)*view.a,dy=mouse.y-hv0.y;if(Math.hypot(dx,dy*.8)<.42)av+=mouse.vx*dt*.6}}
  this.lx=x;this.lz=z;av+=(-this.ang*40-av*3.6)*dt;this.ang=clamp(this.ang+av*dt,-.12,.12);this.av=av;const u=this.u;u.pp.value.z=clamp(z+(still?0:this.ang),-.55,.55);u.wav.value=still?0:Math.min(.016,Math.abs(av)*.010+Math.abs(this.ang)*.02)}}
Bottle.all=[];Bottle.act=0;Bottle.run=0;Bottle.ok=0;
const hv0=V3(0,0,0);
/* 사진처럼 보이게 하는 마무리: 초점 흐림, 빛 번짐, 색 보정, 필름 입자 */
const Post=(()=>{const cm=new THREE.OrthographicCamera(-1,1,1,-1,0,1),sc=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));q.frustumCulled=false;sc.add(q);let A,B0,C,D,E1,E2;const nea={value:null},lift={value:V3(0,0,0)},gain={value:V3(1,1,1)},CC=new THREE.Color();const pm={value:new THREE.Vector4()},foc={value:new THREE.Vector4(12,1,0,0)},px={value:new THREE.Vector2()},src={value:null},dep={value:null},half={value:null},blm={value:null},dir={value:new THREE.Vector2()},hz={value:.5};
 const M=(f,u)=>new THREE.ShaderMaterial({vertexShader:FULL,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false});
 const down=M(`uniform sampler2D src,dep;uniform vec4 foc;varying vec2 vUv;void main(){float z=texture2D(dep,vUv).r;z=12./(120.-z*119.9);float d=z-foc.x;float c=sign(d)*max(abs(d)-foc.y,0.)/z;c=c<0.?max(c*foc.z,-1.):min(c*foc.w,1.);vec3 k=min(texture2D(src,vUv).rgb,vec3(3.));gl_FragColor=vec4(k,c);}`,{src,dep,foc});
 const thr=M('uniform sampler2D half;varying vec2 vUv;void main(){vec3 c=texture2D(half,vUv).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.93,1.3,l),1.);}'.replaceAll('half','hlf'),{hlf:half});
 const blr=M('uniform sampler2D src;uniform vec2 dir;varying vec2 vUv;void main(){vec3 c=texture2D(src,vUv).rgb*.1964;c+=(texture2D(src,vUv+dir*1.41).rgb+texture2D(src,vUv-dir*1.41).rgb)*.2969;c+=(texture2D(src,vUv+dir*3.29).rgb+texture2D(src,vUv-dir*3.29).rgb)*.0945;c+=(texture2D(src,vUv+dir*5.2).rgb+texture2D(src,vUv-dir*5.2).rgb)*.0104;gl_FragColor=vec4(c,1.);}',{src,dir});
 const blA=M('uniform sampler2D src;uniform vec2 dir;varying vec2 vUv;void main(){vec4 c=vec4(0.);float w=0.;for(float i=-7.;i<=7.;i++){float k=exp(-i*i*.045);c+=texture2D(src,vUv+dir*i)*k;w+=k;}gl_FragColor=c/w;}',{src,dir});
 const fin=M(`uniform sampler2D src,hlf,blm,nea;uniform vec3 lift,gain;uniform float film;uniform vec2 px;uniform vec4 pm;uniform float time;varying vec2 vUv;float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
 /* 렌즈에 튄 바닷물: 물막이 흘러내리고 방울이 남아 뒤 풍경을 뒤집어 비춘다 */
 vec3 wet(vec2 p){float sh=smoothstep(.45,1.,film);vec2 a=vec2(vv(p*vec2(9.,1.7)+vec2(0.,time*1.7))-.5,vv(p*vec2(6.,2.3)+vec2(4.,time*1.3))-.5)*.030*sh+vec2(vv(p*vec2(26.,3.6)+vec2(0.,time*2.6))-.5,0.)*.012*sh;float s=0.;for(float k=0.;k<3.;k++){float z=7.+k*9.;vec2 q=p*z+k*7.3;float cx=floor(q.x),g=hh(vec2(cx,k+3.));q.y+=(1.-film)*(k<1.?2.6*g:.5*g);vec2 i=vec2(cx,floor(q.y)),f=fract(q)-.5;float r0=hh(i+k*17.),on=step(r0,film*(.16+.10*k)),r=mix(.05,.17,pow(hh(i+5.),3.))*smoothstep(0.,.06,film*(.16+.10*k)-r0);if(on>0.&&r>.01){vec2 c=(vec2(hh(i+2.),hh(i+9.))-.5)*(1.-2.7*r),d=(f-c)/r;d.y*=d.y>0.?.78:1.;d.x*=1.+.16*sin(d.y*3.+r0*40.);float l=length(d);if(l<1.){a-=d*(.35+.65*l*l)*r/z*3.4;s+=smoothstep(.20,.06,length(d-vec2(-.32,.46)))*.30+smoothstep(.4,.95,l)*smoothstep(-.1,-1.,d.y)*.09-smoothstep(.62,1.,l)*smoothstep(-.2,1.,d.y)*.26;}}}return vec3(a,s);}
 void main(){vec3 wt=film>.002?wet(vec2(gl_FragCoord.x*px.y,gl_FragCoord.y*px.y)):vec3(0.);vec2 vUv=clamp(vUv+wt.xy*vec2(px.x/px.y,1.),.001,.999);vec4 h0=texture2D(hlf,vUv);vec3 c=texture2D(src,vUv).rgb;if(pm.x>.5){vec3 s=h0.rgb*.6;float w=.6,nr=0.,a=hh(gl_FragCoord.xy)*6.28;const float N=${small?'14.':'20.'};for(float i=.5;i<N;i++){float r=sqrt(i/N);a+=2.39996;vec4 t=texture2D(hlf,vUv+vec2(cos(a),sin(a))*r*pm.x*px);float k=t.a>h0.a+.03&&t.a>0.?min(t.a,max(abs(h0.a),.0)):abs(t.a);k=smoothstep(r-.18,r+.04,k);s+=t.rgb*k;w+=k;nr+=step(t.a,-.04)*k;}
  s/=w;c=mix(c,s,clamp(max(smoothstep(.04,.22,abs(h0.a)),nr/N*2.4),0.,1.));}
  vec4 nn=texture2D(nea,vUv);c=c*(1.-nn.a)+nn.rgb;c+=texture2D(blm,vUv).rgb*pm.y;float lu=dot(clamp(c,0.,1.),vec3(.3,.55,.15));c=c*mix(vec3(1.),gain,smoothstep(.15,.9,lu))+lift*(1.-lu)*(1.-lu);vec3 g=vec3(dot(c,vec3(.3,.55,.15)));c=mix(g,c,pm.w);c*=1.+min(wt.z,0.);c+=max(wt.z,0.);c=clamp(c,0.,1.6);c=mix(c,c*c*(3.-2.*min(c,vec3(1.))),.20);vec2 v=vUv-.5;c*=1.-pm.z*smoothstep(.22,.86,length(v*vec2(1.05,1.)));c+=(hh(gl_FragCoord.xy+fract(time)*91.)-.5)*.022;gl_FragColor=vec4(c,1.);}`,{src:{value:null},hlf:half,blm,nea,lift,gain,px,pm,film:{value:0},time:G.time});
 const rt=(w,h,o={})=>new THREE.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,...o});
 const pass=(m,to)=>{q.material=m;R.setRenderTarget(to);R.render(sc,cm)};
 return{size(){const w=G.res.value.x,h=G.res.value.y;for(const t of [A,B0,C,D,E1,E2])if(t){t.depthTexture?.dispose();t.dispose()}A=rt(w,h,{depthBuffer:true,samples:4});A.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);B0=rt(w/2,h/2);C=rt(w/5,h/5);D=rt(w/5,h/5);E1=rt(w/3,h/3,{depthBuffer:true});E2=rt(w/3,h/3);px.value.set(1/w,1/h)},
 render(w){const p=w.post||{},H=G.res.value.y;pm.value.set((p.blur||0)*H,p.bloom??.4,p.vig??.3,p.sat??1);foc.value.set(p.focus||12,p.dead??1,p.near??0,p.far??0);R.setRenderTarget(A);R.render(w.scene,cam);src.value=A.texture;dep.value=A.depthTexture;pass(down,B0);half.value=B0.texture;pass(thr,C);for(const k of [1,2.6]){src.value=C.texture;dir.value.set(k/C.width,0);pass(blr,D);src.value=D.texture;dir.value.set(0,k/C.height);pass(blr,C)}blm.value=C.texture;const a0=R.getClearAlpha();R.setClearColor(0x000000,0);R.setRenderTarget(E1);R.clear();if(w.near&&w.near.visible!==false){w.lens.position.copy(cam.position);w.lens.quaternion.copy(cam.quaternion);R.render(w.near,cam);const r=(p.lens??.020)/7;for(const k of [1,.55]){src.value=E1.texture;dir.value.set(r*k/view.a,0);pass(blA,E2);src.value=E2.texture;dir.value.set(0,r*k);pass(blA,E1)}}nea.value=E1.texture;R.setClearColor(0x000000,a0);lift.value.fromArray(p.lift||[0,0,0]);gain.value.fromArray(p.gain||[1,1,1]);fin.uniforms.film.value=p.film||0;fin.uniforms.src.value=A.texture;pass(fin,null)}}})();
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
/* 커서로 밀리는 입자: 스프링으로 제자리에 돌아온다 */
class Push{constructor(n){this.o=new Float32Array(n*3);this.v=new Float32Array(n*3);this.s=new Float32Array(n);this.p=V3(0,0,0)}
 step(i,x,y,z,dt,rad,force){const o=this.o,v=this.v,k=i*3,r=ray.ray,P=this.p.set(x+o[k]-r.origin.x,y+o[k+1]-r.origin.y,z+o[k+2]-r.origin.z),t=P.dot(r.direction);P.addScaledVector(r.direction,-t);const d=P.length(),R0=rad*(.55+t*.04);
  if(mouse.on&&d<R0){const f=(1-d/R0)*force,q=1/(d+.08),sp=1+Math.min(3,Math.hypot(mouse.vx,mouse.vy)*.9);v[k]+=(P.x*q*f*sp+mouse.vx*2.2*(1-d/R0))*dt*9;v[k+1]+=(P.y*q*f*sp+mouse.vy*2.2*(1-d/R0))*dt*9;v[k+2]+=P.z*q*f*dt*9;this.s[i]+=dt*7*sp}
  const e=Math.exp(-dt*1.9);for(let j=0;j<3;j++){v[k+j]=(v[k+j]-o[k+j]*3.2*dt)*e;o[k+j]+=v[k+j]*dt}}}
/* 풀과 해초가 함께 쓰는 흔들림 장. 커서가 지나간 방향으로 끌려갔다가 이웃과 이어져 천천히 되돌아온다 */
class Sway{constructor(x0,x1,y0,y1,n,o){this.b=[x0,y0,x1-x0,y1-y0];this.n=n;this.c=o;this.o=new Float32Array(n*n*2);this.v=new Float32Array(n*n*2);this.d=new Uint16Array(n*n*2);this.live=0;const t=this.t=new THREE.DataTexture(this.d,n,n,THREE.RGFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;this.box=new THREE.Vector4(x0,y0,1/(x1-x0),1/(y1-y0));this.st=Float32Array.from({length:n*n},(_,i)=>{const s=Math.sin(i*12.9898)*43758.5;return .75+.5*(s-Math.floor(s))})}
 put(U){U.swT.value=this.t;U.swB.value=this.box}
 at(x,y,k){const n=this.n,i=Math.round((x-this.b[0])/this.b[2]*(n-1)),j=Math.round((y-this.b[1])/this.b[3]*(n-1));return i<0||j<0||i>=n||j>=n?0:this.o[(j*n+i)*2+k]}
 step(dt,on,x,y){const {n,b,c,o,v,d,st}=this;dt=Math.min(dt,1/40);if(!on||this.lx===undefined||Math.hypot(x-this.lx,y-this.ly)>c.r*9){this.lx=x;this.ly=y;this.vx=this.vy=0}if(on)this.live=6;else if((this.live-=dt)<0)return;
  const ax=this.lx,ay=this.ly,ex=x-ax,ey=y-ay,L=ex*ex+ey*ey,f=1-Math.exp(-dt*14);this.vx+=(ex/dt-this.vx)*f;this.vy+=(ey/dt-this.vy)*f;const sp=Math.hypot(this.vx,this.vy),q=Math.min(1,c.max/(sp+1e-6)),wx=this.vx*q*c.g,wy=this.vy*q*c.g,hx=b[2]/(n-1),hy=b[3]/(n-1),R2=1/(c.r*c.r),dmp=Math.exp(-c.c*dt);this.lx=x;this.ly=y;
  for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const k=(j*n+i)*2,ks=c.k*st[k>>1];let a0=-o[k]*ks+(o[k-2]+o[k+2]+o[k-n*2]+o[k+n*2]-4*o[k])*c.w,a1=-o[k+1]*ks+(o[k-1]+o[k+3]+o[k-n*2+1]+o[k+n*2+1]-4*o[k+1])*c.w;
   if(on){const X=b[0]+i*hx,Y=b[1]+j*hy,s=L>1e-9?clamp(((X-ax)*ex+(Y-ay)*ey)/L):1,dx=X-ax-ex*s,dy=Y-ay-ey*s,D=(dx*dx+dy*dy)*R2;if(D<7){const g=Math.exp(-D),z=g*Math.min(1,dt*9)*Math.min(1,sp*c.s),r=c.p*g/Math.sqrt(dx*dx+dy*dy+c.r*c.r*.12);v[k]+=(wx-v[k])*z;v[k+1]+=(wy-v[k+1])*z;a0+=dx*r;a1+=dy*r}}
   v[k]=(v[k]+a0*dt)*dmp;v[k+1]=(v[k+1]+a1*dt)*dmp}
  const H=THREE.DataUtils.toHalfFloat;for(let i=0;i<o.length;i+=2){let a=o[i]+v[i]*dt,e=o[i+1]+v[i+1]*dt;const m=Math.hypot(a,e);if(m>1.15){a*=1.15/m;e*=1.15/m}o[i]=a;o[i+1]=e;d[i]=H(a);d[i+1]=H(e)}this.t.needsUpdate=true}}
const SW0=new THREE.DataTexture(new Uint16Array(2),1,1,THREE.RGFormat,THREE.HalfFloatType);SW0.needsUpdate=true;
const secs=$$('.journey').map(el=>({el,id:el.dataset.world,beats:$$('.beat',el).map(b=>({b,a:+b.dataset.a,z:+b.dataset.b}))})),links=$$('header nav a');
/* 화면이 바쁘게 움직이는 구간에서만 해상도를 조금 낮춘다 */
let resQ=1,busy=1;
function size(){const w=innerWidth,h=stage.clientHeight||innerHeight;R.setPixelRatio(Math.max(Math.min(resQ<1?.92:1,dpr),dpr*resQ*(resQ<1?busy:1)));R.setSize(w,h,false);view.w=w;view.h=h;view.a=w/h;view.wide=view.a>1.05;cam.aspect=view.a;view.z=view.a>=1.25?12:clamp(12*Math.pow(1.25/view.a,.42),12,18);cam.updateProjectionMatrix();G.asp.value=view.a;R.getDrawingBufferSize(G.res.value);Post.size()}
function ptr(x,y){y-=stage.getBoundingClientRect().top;const nx=clamp(x/innerWidth*2-1,-1,1),ny=clamp(1-y/innerHeight*2,-1,1);if(!mouse.on){mouse.sx=nx;mouse.sy=ny;mouse.lx=nx;mouse.ly=ny}mouse.on=true;mouse.x=nx;mouse.y=ny;mouse.px=x;mouse.py=y}
addEventListener('pointermove',e=>ptr(e.clientX,e.clientY),{passive:true});addEventListener('pointerdown',e=>ptr(e.clientX,e.clientY),{passive:true});addEventListener('touchmove',e=>ptr(e.touches[0].clientX,e.touches[0].clientY),{passive:true});addEventListener('touchend',()=>mouse.on=false,{passive:true});document.documentElement.addEventListener('pointerleave',()=>mouse.on=false);
let last=0,act=null,slow=0;
function tick(now){requestAnimationFrame(tick);const raw=(now-last)/1000||.016,dt=Math.min(raw,1/30);last=now;if(document.hidden)return;
 const H=innerHeight;let cur=null,near=null;for(const s of secs){const r=s.el.getBoundingClientRect();s.t=clamp(-r.top/(r.height-H));if(s.p===undefined||Math.abs(s.t-s.p)>.35)s.p=s.t;s.p=still?s.t:lerp(s.p,s.t,1-Math.exp(-dt*6.5));if(r.top<=H*.5&&r.bottom>=H*.5)cur=s;if(r.top<H&&r.bottom>0)near=near||s}
 cur=cur||near;const mid=H*.5;let id='';for(const s of $$('main>section')){const r=s.getBoundingClientRect();if(r.top<=mid&&r.bottom>mid)id=s.id}
 if(!id)id=secs[secs.length-1].id;/* 맨 아래 크레딧에서는 마지막 향수로 */
 if(id&&id!==act){act=id;/* 끝에서 더 당겼을 때 보이는 바탕색 */document.documentElement.style.backgroundColor=id==='ember'?'#140b08':'';links.forEach(a=>a.hash==='#'+id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}
 for(const s of secs)for(const q of s.beats){const w=.028,o=ss(q.a-w,q.a+w*.4,s.p)*(1-ss(q.z-w*.4,q.z+w,s.p));if(o!==q.o){q.o=o;q.b.style.opacity=o;q.b.style.visibility=o>.01?'visible':'hidden'}}
 stage.style.visibility=cur?'visible':'hidden';if(!cur){$('header').style.color=id==='ember'?'#fff':'';return}
 const f=1-Math.exp(-dt*9);mouse.sx=lerp(mouse.sx,mouse.on?mouse.x:0,f);mouse.sy=lerp(mouse.sy,mouse.on?mouse.y:0,f);const hh=view.z*TAN;mouse.vx=clamp(lerp(mouse.vx,mouse.on?(mouse.x-(mouse.lx??mouse.x))*hh*view.a/raw:0,.35),-9,9);mouse.vy=clamp(lerp(mouse.vy,mouse.on?(mouse.y-(mouse.ly??mouse.y))*hh/raw:0,.35),-9,9);mouse.lx=mouse.x;mouse.ly=mouse.y;
 if(!still)G.time.value+=dt;const w=worlds[cur.id];if(!w)return;const rq=w.q?.(cur.p)||1;if(rq!==resQ){resQ=rq;size()}w.update(cur.p,dt);$('header').style.color=w.ink||'';$('header').classList.toggle('lite',w.ink==='#f1f3df');R.info.reset();Post.render(w);
 window.dbg={id:cur.id,p:cur.p,ms:lerp(window.dbg?.ms||16,raw*1000,.05),calls:R.info.render.calls,tri:R.info.render.triangles};
 /* 느린 기기에서는 해상도부터 낮춘다 */
 slow=raw>.026&&raw<.2?slow+1:Math.max(0,slow-.5);if(slow>70&&resQ<1&&busy>.8){busy=.78;slow=0;size()}else if(slow>70&&resQ===1&&dpr>1){dpr=Math.max(1,dpr-.25);slow=0;size()}}
function aim(){ndc.set(mouse.x,mouse.y);cam.updateMatrixWorld();ray.setFromCamera(ndc,cam)}
function start(){size();addEventListener('resize',size);const go=()=>{for(const k in worlds)if(worlds[k].scene)R.compile(worlds[k].scene,cam);/* 스크롤 중에 처음 그리느라 멈칫하지 않도록 미리 한 번씩 그려 둔다 */const e=worlds.ember;if(e){resQ=e.q();size();for(const p of [.1,.4,.52,.56,.59,.64,.8,.95]){e.update(p,1/60);Post.render(e)}
 /* 이 기기가 마지막 장면을 얼마나 빨리 그리는지 재서, 스크롤 전에 해상도를 정해 둔다 */
 const g=R.getContext(),b=new Uint8Array(4),one=()=>{e.update(.9,1/60);Post.render(e);R.setRenderTarget(null);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b)};one();one();const t0=performance.now();for(let i=0;i<6;i++)one();const ms=(performance.now()-t0)/6;busy=ms>13?clamp(Math.sqrt(13/ms),.78,1):1;window.gpuMs=ms}/* 스토어에서 넘어온 주소면 그 향수의 제목 자리로 */const hs=secs.find(q=>'#'+q.id===location.hash);if(hs)scrollTo({top:hs.el.offsetTop+(hs.el.offsetHeight-innerHeight)*(hs.id==='petal'?0:.08)});$('#load').classList.add('off')};Promise.all(pending).then(go,e=>{console.error(e);go()});requestAnimationFrame(tick)}
/* 메뉴를 누르면 어두운 전환 구간이 아니라 제목이 보이는 자리로 간다 */
links.concat($('.brand')).forEach(a=>a.addEventListener('click',e=>{const s=secs.find(q=>'#'+q.id===a.hash);if(!s)return;e.preventDefault();history.replaceState(null,'',a.hash);scrollTo({top:s.el.offsetTop+(s.el.offsetHeight-innerHeight)*(s.id==='petal'?0:.08)})}));
