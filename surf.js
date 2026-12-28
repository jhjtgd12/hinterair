'use strict';
/* 화면을 덮는 파도: 물벽이 일어나 말리고(roller) → 하얗게 부서지고 → 거품 막이 흘러내린다(sheet) */
const makeSurge=(SKY,sU)=>{
/* 단면 (앞뒤, 높이): 아직 서 있는 물결 → 앞으로 말려 떨어지는 물결 */
const P0=[[2.6,-.02],[1.7,-.01],[1,.03],[.6,.10],[.36,.24],[.22,.42],[.13,.6],[.07,.74],[.03,.84],[.01,.9],[0,.93],[-.02,.945],[-.06,.95],[-.14,.93],[-.3,.86],[-.6,.68],[-1.2,.36],[-2.2,.08]],
P1=[[2.6,-.03],[1.7,-.02],[1,.03],[.5,.14],[.16,.36],[.02,.62],[.1,.86],[.32,1.01],[.58,1.02],[.8,.9],[.9,.68],[.98,.8],[.88,1.04],[.56,1.16],[.15,1.14],[-.4,.95],[-1.1,.55],[-2.2,.12]];
const curve=P=>new THREE.CatmullRomCurve3(P.map(([z,y])=>V3(0,y,z))),c0=curve(P0),c1=curve(P1),nv=small?110:210,nx=small?110:280,TIP=10/17,g=new THREE.BufferGeometry(),A=[],B=[],TA=[],TB=[],P=[],I=[];
let arc=0,at=0,pr=null;const ar=[];for(let j=0;j<=nv;j++){const q=c1.getPoint(j/nv);if(pr)arc+=q.distanceTo(pr);pr=q;ar.push(arc);if(j/nv<=TIP)at=arc}
for(let j=0;j<=nv;j++){const v=j/nv,a=c0.getPoint(v),b=c1.getPoint(v),s=c0.getTangent(v),t=c1.getTangent(v);for(let i=0;i<=nx;i++){P.push(i/nx*2-1,ar[j]-at,0);A.push(a.z,a.y);B.push(b.z,b.y);TA.push(s.z,s.y);TB.push(t.z,t.y)}}
for(let j=0;j<nv;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;I.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}
g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('a0',new THREE.Float32BufferAttribute(A,2));g.setAttribute('a1',new THREE.Float32BufferAttribute(B,2));g.setAttribute('t0',new THREE.Float32BufferAttribute(TA,2));g.setAttribute('t1',new THREE.Float32BufferAttribute(TB,2));g.setIndex(I);
const u={...sU,wB:{value:0},wY:{value:-3},flow:{value:0},cvr:{value:0},drn:{value:0},warm:{value:0},asp:G.asp};
/* 옆으로 가면서 말리는 정도와 높이가 달라져 한 줄로 똑같이 무너지지 않는다 */
const SHP=`uniform float wZ,wB,wH,wY,flow;float brkX(float x){return smoothstep(0.,1.,wB*2.1-.34-.060*abs(x-2.5)+.80*(vn(vec2(x*.23,2.))-.5)+.22*(vn(vec2(x*.9,5.))-.5));}float hX(float x){return wH*(.80+.30*vn(vec2(x*.16+3.,1.))+.10*vn(vec2(x*.55,8.)));}float zX(float x){return wZ+3.2*(vn(vec2(x*.12,7.))-.5)-.012*x*x;}`;
/* 앞면을 타고 빨려 올라가는 물의 좌표 */
const FLOWQ='vec2 fq(float x,float T,float H){vec2 q=vec2(x+.45*T,T*H);q.x+=.9*(vn(vec2(x*.35,q.y*.22-flow*.25))-.5);return q;}';
const roller=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,uniforms:u,vertexShader:`attribute vec2 a0,a1,t0,t1;varying vec3 vW,vN;varying vec4 vS;uniform float time;uniform sampler2D fx;${NOISE}${SHP}
vec3 at(float x,out float b){b=brkX(x);float H=hX(x),T=position.y,w=exp(-T*T*22.)*b;vec2 c=mix(a0,a1,b);
 c.y-=w*(.02+.16*vn(vec2(x*.9,flow*.4))+.09*vn(vec2(x*2.9,flow*.8))+.05*vn(vec2(x*7.,flow)));c.x+=w*.16*(vn(vec2(x*1.7,flow*.5+4.))-.4);
 vec2 t=normalize(mix(t0,t1,b));vec2 nn=vec2(t.y,-t.x);
 /* 부서진 물은 덩이져 부풀어 오른다 */
 float l=b*smoothstep(-.12,.10,T)*smoothstep(2.6,1.2,T);vec2 uv=vec2(x*.15,T*H*.13-flow*.05);float d=textureLod(fx,uv,2.).b*.7+textureLod(fx,uv*2.3+.4,1.).b*.3;c-=nn*l*(d-.42)*.30;
 return vec3(x,wY+c.y*H,zX(x)+c.x*H*.72);}
void main(){float x=position.x*${small?'9.':'17.'},b,k;vec3 p=at(x,b),q=at(x+.12,k);vec2 t=mix(t0,t1,b);vN=normalize(cross(q-p,vec3(0.,t.y,t.x*.72)));vW=p;vS=vec4(position.y,b,(p.y-wY)/hX(x),hX(x));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
fragmentShader:`varying vec3 vW,vN;varying vec4 vS;${NOISE}${LIGHT}${SKY}${FOAM}${SHP}${FLOWQ}
float rip(vec2 a,vec2 b,vec2 c){return texture2D(fx,a).a*.62+texture2D(fx,b).a*.24+texture2D(fx,c).a*.085;}
void main(){vec3 e=normalize(cameraPosition-vW),n=normalize(vN);if(dot(n,e)<0.)n=-n;float T=vS.x,b=vS.y,y=clamp(vS.z,0.,1.2),H=vS.w,x=vW.x,D=length(cameraPosition-vW),face=smoothstep(.02,-.02,T);
 vec2 q=fq(x,T,H);
 /* 유리 같은 앞면: 위로 당겨지며 늘어난 큰 굴곡 위에 바람이 만든 잔물결 */
 vec2 a=vec2(q.x*.115,q.y*.055-flow*.030),c2=vec2(q.x*.23+.3,q.y*.20-flow*.075),d2=mat2(.9,.43,-.43,.9)*vec2(q.x*.62,q.y*.60-flow*.16);
 float r0=rip(a,c2,d2),rx=rip(a+dFdx(a),c2+dFdx(c2),d2+dFdx(d2)),ry=rip(a+dFdy(a),c2+dFdy(c2),d2+dFdy(d2)),am=mix(1.1,.55,y);vec3 m=bmp3(vW,n,r0*am,rx*am,ry*am);
 /* 두께: 물마루 끝은 얇고 아래로 갈수록 두껍다. 빛이 지나온 거리만큼 붉은빛부터 사라진다 */
 float top=face*exp(-max(-T,0.)*2.3),L=mix(11.,.40,pow(clamp(y,0.,1.),.80)*mix(.80,1.,b))*(.42+1.25*r0)+.9*(1.-face);
 vec3 S=exp(-vec3(.86,.262,.238)*L);
 vec3 rf=refract(-e,m,.752);rf=normalize(vec3(rf.x,abs(rf.y)*.6+.035,-abs(rf.z)));float gx=rf.x/-rf.z-az,sg=exp(-gx*gx*7.);
 vec3 thru=min(skyR(rf),vec3(1.9,1.35,.95))*.92+vec3(1.25,.72,.34)*sg*(.18+.55*top);
 vec3 deep=vec3(.006,.040,.050)*(skyC*2.2+sunC*.20)+vec3(.006,.060,.055)*sunC*.22*smoothstep(.05,.75,y)*(.5+.9*r0);
 vec3 c=thru*S+deep*(1.-S.g);
 /* 표면 반사: 앞쪽 하늘은 어둡고 푸르다. 아래로 꺾인 반사에는 노을 비친 바다가 담긴다 */
 vec3 Rv=reflect(-e,m);float F=.02+.98*pow(1.-max(dot(e,m),0.),5.);vec3 up=mix(vec3(.23,.21,.27),vec3(.085,.13,.22),smoothstep(0.,.8,Rv.y)),dn=mix(vec3(.17,.12,.12),vec3(.03,.05,.075),smoothstep(.0,-.7,Rv.y));c=mix(c,Rv.y>0.?up:dn,clamp(F*1.1,0.,.85));
 /* 물마루를 스치는 해의 잔 반짝임 */
 vec3 hv=normalize(e+normalize(vec3(sun.x,.42,.15)));c+=sunC*.10*pow(max(dot(m,hv),0.),180.)*(.4+y);
 /* 거품이 덮인 정도 */
 vec2 z=vec2(q.x*.17,q.y*.095-flow*.045);float cl=texture2D(fx,z*.43+.2).b;
 float lipf=exp(-pow(max(-T,0.)*mix(9.,5.,cl),1.2))*b,crest=(1.-face)*smoothstep(.02,.30,b)*smoothstep(1.9,.3,T);
 float web=(.18+.42*b)*smoothstep(.44,.68,cl+.18*(vn(vec2(q.x*.9,q.y*.25-flow*.2))-.5))*mix(1.,.6,y),tr=.66*smoothstep(.20,.0,y+.10*(vn(vec2(x*.8,flow*.3))-.5))*smoothstep(.1,.6,b+.35);
 float ds=abs(x-.35)+.5*(vn(vec2(x*2.,flow))-.5);float f=clamp(max(max(lipf*1.02,crest*mix(.42,1.,smoothstep(.35,.72,cl+.22*(vn(vec2(x*.8,T*2.5-flow*.15))-.5)))),max(max(web,tr),.80*smoothstep(1.9,.9,ds)*exp(-pow((vW.z-.35)*1.7,2.)))),0.,1.);
 float w0=.055+.010*max(D-6.,0.)*.4,cov=lace(z,f,w0);cov=max(cov,smoothstep(.84,1.,f));
 /* 부서진 물의 덩이와 잔 기포에 드리운 명암 */
 vec2 hh=vec2(x*.25+.05*T,T*H*mix(.10,.17,face)-flow*.060);float h0=froth(hh),hx=froth(hh+dFdx(hh)),hy=froth(hh+dFdy(hh)),hl=froth(hh+vec2(-.018,.034)),hb=texture2D(fx,hh+vec2(-.05,.10)).b,am2=mix(.22,1.15,smoothstep(.35,.95,f));vec3 fn=bmp3(vW,n,h0*am2,hx*am2,hy*am2);
 float occ=clamp(1.-(hl-h0)*4.2,.28,1.25)*clamp(1.-(hb-h0)*1.1,.45,1.12),cav=smoothstep(.10,.62,h0);
 vec3 sw=mix(vec3(dot(sunC,vec3(.33))),sunC,.62);float rim=pow(1.-max(dot(fn,e),0.),2.6),bk=max(dot(-e,sun),0.);
 vec3 fc=vec3(.93,.95,.97)*(skyC*vec3(.98,1.02,1.08)*(.62+.50*fn.y)*mix(.45,1.06,cav)*occ+sw*(.115*max(dot(fn,normalize(vec3(sun.x,.55,-.10))),0.)*occ+.085*rim*mix(.4,1.,bk)+.030*bk*(1.-smoothstep(.35,.9,f))));
 /* 말려 든 안쪽은 그늘지고 청록빛이 배어든다 */
 float ins=face*smoothstep(.0,-.35,T);fc=mix(fc,fc*vec3(.50,.70,.74)+thru*S*.16,ins*.75);fc*=mix(.72,1.,smoothstep(.0,.35,y));
 fc*=.92+.16*texture2D(fx,hh*4.1).g;
 c*=1.-.35*smoothstep(.08,.55,f)*(1.-cov);c=mix(c,fc,cov*mix(.80,1.,smoothstep(.2,.7,f)));
 /* 떨어지는 물결 끝은 실과 방울로 찢어진다 */
 float tp=smoothstep(.17,.0,abs(T+.03))*b;if(tp>.02){float t1=texture2D(fx,vec2(x*.21,T*.42-flow*.03)).r*.6+texture2D(fx,vec2(x*.55,T*1.3-flow*.07)).r*.4;if(t1<.30+tp*.34)discard;}
 vec3 fg=skyR(normalize(vec3(-e.x,.16,-e.z)))*.72;c=mix(fg,c,exp(-max(D-13.,0.)*.020));gl_FragColor=vec4(tone(c),smoothstep(-.01,.085,y+.05*(vn(vec2(x*1.4,flow*.2))-.5)));}`}));
roller.frustumCulled=false;roller.renderOrder=1;
/* 물마루에서 튀는 물방울: 크기가 제각각이고 빠른 것은 길게 늘어진다 */
const n=small?1600:6500,sp=new Float32Array(n*3),sr=new Float32Array(n*3);for(let i=0;i<n;i++){sp.set([rr(-1,1)*(small?8:15),rnd(),rnd()],i*3);sr.set([rnd(),rnd(),rnd()],i*3)}
const spray=new THREE.Group(),drops=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(sp,3)).setAttribute('r',new THREE.BufferAttribute(sr,3)),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...u,res:G.res},vertexShader:`attribute vec3 r;uniform vec2 res;uniform float az;varying vec4 vC;varying vec2 vD;${NOISE}${SHP}void main(){float cl=floor(r.z*46.),x=(h2(vec2(cl,3.))*2.-1.)*${small?'8.':'15.'}+(position.x)*.075*(1.+2.*r.y);if(r.x>.55)x=position.x;float b=brkX(x),H=hX(x),t=fract(flow*(.10+.05*h2(vec2(cl,9.)))+h2(vec2(cl,5.))+position.y*.22);
 float kd=fract(r.x*7.3+r.z);vec3 p=vec3(x,wY+H*mix(.98,.70,r.x),zX(x)+H*.72*mix(.92,1.02,r.x)),v=vec3((position.z-.5)*1.1,mix(-1.6,1.4,r.y),mix(.2,1.6,position.z))*H*.17;if(kd>.42){p=vec3(x,wY+H*mix(1.06,1.14,r.x),zX(x)+H*.72*mix(.1,.75,r.x));v=vec3((position.z-.5)*1.6,mix(.8,4.6,r.y*r.y),mix(-2.4,.8,position.z))*H*.17;}if(kd>.68){p=vec3(x,wY+H*.02,zX(x)+H*.72*mix(.75,1.25,r.x));v=vec3((position.z-.5)*2.2,mix(1.2,5.4,r.y),mix(-.4,1.8,position.z))*H*.17;}float g0=5.4*H*.17;p+=v*t-vec3(0.,.5*g0*t*t,0.);v.y-=g0*t;
 vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;float s=mix(.013,.085,pow(fract(r.y*7.7),7.));gl_PointSize=clamp(res.y*s/-q.z*3.6,1.6,res.y*.045);vec3 vv=mat3(viewMatrix)*v;vD=normalize(vv.xy+1e-4)*min(length(vv.xy)*.22,.62);
 float gx=x-(cameraPosition.x+az*(cameraPosition.z-p.z));vC=vec4(mix(vec3(.80,.83,.88),vec3(1.35,1.10,.84),exp(-gx*gx*.05)*.75+.12),b*smoothstep(0.,.05,t)*smoothstep(1.,.45,t)*mix(.95,.6,r.x));}`,fragmentShader:'varying vec4 vC;varying vec2 vD;void main(){vec2 p=gl_PointCoord*2.-1.;p.y=-p.y;float L=length(vD);vec2 d=vD/max(L,1e-4);vec2 q=vec2(dot(p,d),dot(p,vec2(-d.y,d.x))*(1.+L*3.));float l=length(q);gl_FragColor=vec4(vC.rgb*(.72+.5*smoothstep(.6,.0,length(q-vec2(-.2,.2)))),smoothstep(1.,.45,l)*vC.a);}'}));drops.frustumCulled=false;drops.renderOrder=31;
/* 부서지는 자리에서 피어오르는 물안개 */
const nm=small?26:64,mg=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(2,2)),mo=new Float32Array(nm*4);for(let i=0;i<nm;i++)mo.set([rr(-1,1)*(small?8:15),rnd(),rnd(),rnd()],i*4);mg.setAttribute('o',new THREE.InstancedBufferAttribute(mo,4));mg.instanceCount=nm;
const mist=new THREE.Mesh(mg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,vertexShader:`attribute vec4 o;uniform float az;varying vec2 vP;varying vec4 vC;varying float vR;${NOISE}${SHP}void main(){float x=o.x,b=brkX(x),H=hX(x),t=fract(flow*.055+o.y);bool lo=fract(o.y*9.7)<.5;vec3 p=vec3(x+(o.z-.5)*t*1.6,wY+H*(lo?.03+.26*t:mix(1.0,1.15,o.w)+.22*t),zX(x)+H*.72*(lo?mix(.8,1.2,o.z):mix(.1,.8,o.z)-t*.5));vec4 q=viewMatrix*vec4(p,1.);float s=H*mix(.13,.30,o.w)*(.6+1.1*t);float a=o.z*6.28;vP=position.xy;vR=o.w;q.xy+=vec2(position.x*1.35,position.y*.80)*s;float gx=x-(cameraPosition.x+az*(cameraPosition.z-p.z));vC=vec4(mix(vec3(.62,.62,.66),vec3(1.15,.88,.64),exp(-gx*gx*.045)*.8),b*smoothstep(0.,.18,t)*smoothstep(1.,.35,t)*.85);gl_Position=projectionMatrix*q;}`,fragmentShader:`varying vec2 vP;varying vec4 vC;varying float vR;uniform float flow;${NOISE}${FOAM}void main(){float r=length(vP);vec2 k=vP*.16+vec2(vR*7.3,vR*3.1-flow*.012);float a=smoothstep(1.,.15,r+.55*(texture2D(fx,k).b-.55))*smoothstep(.22,.72,texture2D(fx,k*2.1+.3).b);gl_FragColor=vec4(vC.rgb,a*vC.a);}`}));mist.frustumCulled=false;mist.renderOrder=30;spray.add(mist,drops);
/* 렌즈를 덮친 흰 물과 흘러내리는 거품 막 */
const sheet=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 vP;uniform float asp;void main(){vP=position.xy*vec2(asp,1.);gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 vP;uniform float cvr,drn,warm,flow,time;${NOISE}${FOAM}
void main(){vec2 p=vP;float out_=step(.0001,drn);p.x+=.06*sin(p.y*2.+1.);
 float ed=mix(1.9,-1.9,drn)+.75*(vn(vec2(p.x*.95+3.,1.))-.5)+.30*(vn(vec2(p.x*2.7,2.))-.5),d=ed-p.y,inn=cvr*3.9-(1.-p.y)*1.0-.15+1.1*(vn(vec2(p.x*1.3,p.y*.8+flow*.2))-.5)+.6*(vn(vec2(p.x*3.7,p.y*1.6+flow*.4))-.5);
 float cov=mix(smoothstep(-.1,1.7,inn),smoothstep(-.05,1.9,d),out_);float eg=mix(inn,d,out_);if(eg<-.75)discard;
 float full=smoothstep(.55,1.,cvr)*(1.-smoothstep(0.,.30,drn));
 /* 물막 색: 위쪽은 노을빛, 아래쪽은 깊은 청록 */
 vec3 c=mix(vec3(.10,.27,.28),vec3(.52,.44,.38),smoothstep(-1.,1.2,p.y+.6*(vn(p*1.1+flow*.1)-.5)));float al=0.;
 for(float k=0.;k<3.;k++){if(k<1.&&drn>.45)continue;vec2 q=p*vec2(1.,mix(.52,.72,out_*drn))*(.21-.045*k)+vec2(k*.37,flow*(.030+.030*k)+drn*(.24+.12*k));q.x+=.020*sin(p.y*3.1+k*2.);
  float cl=texture2D(fx,q*.55+k*.31).b,f=clamp(mix(cov*(.34+1.0*smoothstep(.25,.80,cl)),cov*(.62+.55*smoothstep(.2,.7,cl)),full)-.05*k,0.,1.),A=max(lace(q,f,mix(.12,.06,full)),smoothstep(.86,1.,f));
  vec2 hq=q*1.05+.17*k;vec2 gq=q*vec2(1.9,2.5);float g0=texture2D(fx,gq).g,g1=texture2D(fx,gq+vec2(-.0022,.0030)).g,bub=(g0-g1)*.22+(g0-.8)*.12;float h0=froth(hq),h1=froth(hq+vec2(-.014,.022)),h2_=texture2D(fx,hq+vec2(-.045,.070)).b,lt=clamp(.60+(h0-h1)*2.6+(h0-h2_)*.55+(h0-.5)*1.7+bub,0.,1.25);
  float s1=vn(vec2(p.x*2.1+k*4.,p.y*.55+flow*(.25+.1*k)));lt*=.78+.32*s1;
  vec3 fc=mix(vec3(.38,.50,.53),vec3(.83,.84,.84),smoothstep(.05,.72,lt));fc=mix(fc,vec3(1.02,.965,.89),smoothstep(.72,1.15,lt));fc*=mix(vec3(.80,.88,.90),vec3(1.07,1.02,.97),smoothstep(-1.2,1.1,p.y+.5*(cl-.5)))*(.80+.10*k);fc*=.93+.13*texture2D(fx,q*5.3).g;
  c=mix(c,fc,A);al=1.-(1.-al)*(1.-A);}
 /* 끝에서 흩어지는 물방울 */
 for(float k=0.;k<3.;k++){vec2 z=(p+vec2(0.,flow*(.10+.05*k)))*(9.+k*10.)+k*3.7,i=floor(z),g=fract(z)-.5;float h=h2(i+k*9.),r=mix(.045,.19,pow(h2(i+2.),4.));vec2 o=(vec2(h2(i+4.),h2(i+6.))-.5)*(1.-2.*r);vec2 e=(g-o)/r;e.y*=.72;float l=length(e),on=step(h,.50*exp(-abs(eg+.05)*3.4));float a=smoothstep(1.,.65,l)*on;c=mix(c,mix(vec3(.74,.78,.79),vec3(1.10,1.04,.95),smoothstep(1.,.1,length(e-vec2(-.25,.3)))),a*(1.-al*.6));al=max(al,a*.72);}
 float wf=.62*mix(smoothstep(.1,1.5,inn),smoothstep(.1,1.4,d)*(1.-.7*drn),out_);wf=max(wf,smoothstep(.75,1.,cvr)*(1.-smoothstep(0.,.14,drn)));gl_FragColor=vec4(c,max(al,wf));}`}));sheet.frustumCulled=false;sheet.renderOrder=60;
return{u,roller,spray,sheet}};
