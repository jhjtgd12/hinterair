'use strict';
/* 거품과 잔물결 무늬를 시작할 때 한 번 계산해 둔다 (이어 붙는 무늬)
   r: 물살에 끌려 찢어진 거품 그물, g: 잔 기포, b: 부서진 물의 뭉게뭉게한 덩이, a: 잔물결 높이 */
const FX=(()=>{const N=small?512:1024,rt=new THREE.WebGLRenderTarget(N,N,{type:THREE.HalfFloatType,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,generateMipmaps:true,depthBuffer:false});rt.texture.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
const m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:FULL,fragmentShader:`varying vec2 vUv;${NOISE}
float hp(vec2 i,float P,float s){return h2(mod(i,P)+s*17.31);}
float pn(vec2 p,float P,float s){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hp(i,P,s),hp(i+vec2(1,0),P,s),f.x),mix(hp(i+vec2(0,1),P,s),hp(i+vec2(1,1),P,s),f.x),f.y);}
vec2 pv(vec2 p,float P,float s){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=vec2(x,y);float d=length(g+vec2(hp(i+g,P,s),hp(i+g,P,s+5.))-f);if(d<a){b=a;a=d;}else b=min(b,d);}return vec2(a,b);}
float psi(vec2 u){return pn(u*3.,3.,1.)+.55*pn(u*7.,7.,2.)+.28*pn(u*16.,16.,3.)+.10*pn(u*37.,37.,4.);}
vec2 adv(vec2 u,float k){for(int i=0;i<18;i++){const float e=.003;u+=k*vec2(psi(u+vec2(0.,e))-psi(u-vec2(0.,e)),psi(u-vec2(e,0.))-psi(u+vec2(e,0.)))/(2.*e);}return u;}
float bump(vec2 p,float P,float s){float d=pv(p,P,s).x;return sqrt(max(0.,1.-d*d*.95));}
void main(){vec2 v=adv(vUv,.00024),w=adv(vUv,.00005);
 vec2 a=pv(v*6.,6.,1.),b=pv(v*15.,15.,2.),c=pv(w*38.,38.,3.),d=pv(w*90.,90.,4.);
 float L=1.05*(1.-smoothstep(.0,.62,a.y-a.x))+.62*(1.-smoothstep(0.,.60,b.y-b.x))+.34*(1.-smoothstep(0.,.6,c.y-c.x))+.16*(1.-smoothstep(0.,.6,d.y-d.x))+.95*pn(v*4.,4.,6.)+.55*pn(v*11.,11.,7.);
 float g0=pv(vUv*76.+.6*vec2(pn(vUv*20.,20.,1.),pn(vUv*20.,20.,2.)),76.,8.).x,g1=pv(vUv*150.,150.,9.).x,G=.62*sqrt(max(0.,1.-g0*g0*1.7))+.38*sqrt(max(0.,1.-g1*g1*1.6));
 float B=.46*bump(w*4.,4.,11.)+.27*bump(w*9.,9.,12.)+.17*bump(w*20.,20.,13.)+.10*bump(w*44.,44.,14.)+.055*bump(w*96.,96.,15.)+.30*(pn(w*3.,3.,16.)-.5);
 float A=0.,z=0.;vec2 q=vUv+.020*vec2(pn(vUv*5.,5.,21.),pn(vUv*5.,5.,22.));for(float i=0.;i<30.;i++){float th=(h2(vec2(i,3.))-.5)*2.5+1.5708,fr=3.*pow(1.105,i);vec2 k=floor(vec2(cos(th),sin(th))*fr+.5);float am=pow(1.105,-i*.80);A+=am*exp(sin(6.28318*dot(k,q)+h2(vec2(i,9.))*6.28)-1.);z+=am;}
 gl_FragColor=vec4(L*.28,G,(B-.35)*.95,A/z);}`});
const s=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;s.add(q);R.setRenderTarget(rt);R.render(s,new THREE.OrthographicCamera(-1,1,1,-1,0,1));R.setRenderTarget(null);m.dispose();q.geometry.dispose();return{value:rt.texture,rt}})();
/* 거품 그리기에 함께 쓰는 식 */
const FOAM=`uniform sampler2D fx;
/* 덮임 f(0~1)만큼 남은 거품. 큰 그물이 먼저 찢어지고 그 안에 잔 구멍이 난다 */
float lace(vec2 u,float f,float w){float h=1.-f,a=texture2D(fx,u).r,b=texture2D(fx,mat2(.80,.60,-.60,.80)*u*2.73+.37).r;return smoothstep(h-w,h+w,a*.80+b*.20)*smoothstep(h*.62-w*1.6,h*.62+w*1.6,b)*smoothstep(.0,.10,f);}
/* 부서진 물의 높이 */
float froth(vec2 u){vec4 a=texture2D(fx,u*.8),b=texture2D(fx,mat2(.6,.8,-.8,.6)*u*1.9+.21);return a.b*.42+a.r*.34+b.b*.12+b.r*.15;}
vec3 bmp3(vec3 P,vec3 n,float h,float hx,float hy){vec3 a=dFdx(P),b=dFdy(P),r=cross(b,n),q=cross(n,a);float d=dot(a,r);return normalize(abs(d)*n-sign(d)*((hx-h)*r+(hy-h)*q));}
`;
