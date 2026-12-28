'use strict';
/* 배경음악과 효과음. 음원 파일 없이 브라우저에서 바로 만들고, 소리 버튼을 눌러야 켜진다 */
(()=>{
const KEY='hinterair-sound',btn=document.querySelector('#snd');if(!btn||!(window.AudioContext||window.webkitAudioContext)){btn?.remove();return}
const mx=(a,b,t)=>a+(b-a)*t,st=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},rnd=(a,b)=>a+Math.random()*(b-a),hz=m=>440*Math.pow(2,(m-69)/12),pick=a=>a[Math.random()*a.length|0];
let ac,on=false,out,mus,wet,musF,white,brown,beds,timer,chordAt=0,noteAt=0,ci=0,last={},t0={};
const gain=(v,to)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g};
const filt=(type,f,q,to)=>{const n=ac.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;n.connect(to);return n};
const buf=(s,fn,ch=1)=>{const b=ac.createBuffer(ch,s*ac.sampleRate|0,ac.sampleRate);for(let c=0;c<ch;c++)fn(b.getChannelData(c));return b};
const loop=(b,to,rate=1)=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=rate;s.connect(to);s.start(0,rnd(0,b.duration));return s};
const to=(p,v,k=.25)=>p.setTargetAtTime(v,ac.currentTime,k);
/* 장면마다 화음과 가락의 높이만 다르고 조는 같아서, 넘어갈 때 자연스럽게 이어진다 */
const SONG={petal:{c:[[50,57,62,66,69,76],[43,50,59,62,66,69]],n:[74,76,78,81,83,86],v:.9},moss:{c:[[43,50,55,59,64,69],[40,47,55,59,62,66]],n:[71,74,76,79,81],v:.85},salt:{c:[[47,54,57,62,66,73],[43,50,54,59,62,69]],n:[66,69,71,74,78],v:.9},ember:{c:[[40,47,50,55,59,66],[45,52,55,59,62,64],[35,42,50,54,57,62]],n:[59,62,64,66,69],v:.8}};
function build(){ac=new(window.AudioContext||window.webkitAudioContext)();const lim=ac.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=5;lim.connect(ac.destination);out=gain(0,lim);
 white=buf(4,d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1});brown=buf(7,d=>{let v=0;const n=d.length,f=ac.sampleRate/2|0;for(let i=0;i<n;i++){v=(v+.02*(Math.random()*2-1))/1.02;d[i]=v*3.5}for(let i=0;i<f;i++){const k=i/f;d[i]=d[i]*k+d[n-f+i]*(1-k)}});/* 이음매 */brown.end=brown.duration-.5;
 const rv=ac.createConvolver();rv.buffer=buf(3.4,d=>{for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3.2)},2);rv.connect(gain(.55,out));wet=gain(1,rv);
 musF=filt('lowpass',5000,.4,out);mus=gain(.5,musF);mus.connect(gain(.55,wet));
 const bed=(...L)=>{const g=gain(0,out),o={g};for(const [k,b,type,f,q,v,r] of L){const a=gain(v,g),h=filt(type,f,q,a);const s=loop(b,h,r);if(b===brown){s.loopEnd=brown.end}o[k]={a,h}}return o};
 beds={petal:bed(['wind',brown,'bandpass',420,.5,.9,1.1],['air',white,'bandpass',2600,.7,.02,.8]),moss:bed(['rain',white,'highpass',3800,.3,.03,1],['leaf',brown,'bandpass',700,.5,.45,1]),salt:bed(['deep',brown,'lowpass',210,.6,0,.7],['sea',white,'lowpass',900,.2,0,.8],['sky',brown,'bandpass',500,.5,.5,1]),ember:bed(['low',brown,'lowpass',160,.5,.75,.6],['hiss',white,'bandpass',1500,.4,.012,.7])}}
/* 짧은 소리들 */
const env=(g,v,a,d,at=ac.currentTime)=>{g.gain.setValueAtTime(0.0001,at);g.gain.linearRampToValueAtTime(v,at+a);g.gain.exponentialRampToValueAtTime(.0001,at+a+d)};
const pan=x=>{if(!ac.createStereoPanner)return out;const p=ac.createStereoPanner();p.pan.value=Math.max(-.8,Math.min(.8,x));p.connect(out);p.connect(wet);return p};
const tone=(f0,f1,v,a,d,x=0,type='sine')=>{const t=ac.currentTime,o=ac.createOscillator(),g=gain(0,pan(x));o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+a+d*.6);env(g,v,a,d);o.connect(g);o.start(t);o.stop(t+a+d+.05)};
const rush=(type,f0,f1,q,v,a,d,x=0,b=white)=>{const t=ac.currentTime,g=gain(0,pan(x)),h=filt(type,f0,q,g),s=ac.createBufferSource();h.frequency.setValueAtTime(f0,t);h.frequency.exponentialRampToValueAtTime(f1,t+a+d);env(g,v,a,d);s.buffer=b;s.loop=true;s.connect(h);s.start(t,rnd(0,3));s.stop(t+a+d+.05)};
const drip=x=>tone(rnd(700,1100),rnd(1500,2100),.05,.004,.09,x),bubble=x=>tone(rnd(240,420),rnd(620,980),.06,.01,.11,x),crack=(x,v)=>rush('bandpass',rnd(1800,5200),rnd(900,1600),1.2,v,.001,rnd(.012,.05),x),chirp=()=>{const f=rnd(2900,3700),x=rnd(-.8,.8);for(let i=0,n=2+(Math.random()*3|0);i<n;i++)setTimeout(()=>on&&tone(f*rnd(.95,1.05),f*rnd(1.12,1.3),.012,.012,.07,x),i*rnd(95,140))};
const every=(k,ms,fn)=>{const n=performance.now();if(n-(t0[k]||0)<ms)return;t0[k]=n;fn()};
const chord=s=>{const c=s.c[ci++%s.c.length],t=ac.currentTime;c.forEach((m,i)=>{for(const [type,dt,v] of [['triangle',-4,.045],['sine',5,.06]]){const o=ac.createOscillator(),g=gain(0,mus);o.type=type;o.frequency.value=hz(m);o.detune.value=dt+rnd(-2,2);const V=v*s.v*(i<2?1.25:.8),a=2.6+i*.35;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(V,t+a);g.gain.setValueAtTime(V,t+6.5);g.gain.linearRampToValueAtTime(0,t+12.5);o.connect(g);o.start(t);o.stop(t+12.6)}})};
const note=s=>{const f=hz(pick(s.n)),t=ac.currentTime;for(const [k,v,d] of [[1,.085,2.8],[2,.022,1.4],[3.01,.007,.6]]){const o=ac.createOscillator(),g=gain(0,mus);o.frequency.value=f*k;env(g,v*s.v,.012,d);o.connect(g);o.start(t);o.stop(t+d+.1)}};
/* 스크롤이 어떤 지점을 막 지났는지. 메뉴로 건너뛴 경우는 울리지 않는다 */
const pass=(id,p,at)=>last.id===id&&Math.abs(p-last.p)<.09&&last.p<at&&p>=at;
function step(){const d=window.dbg;if(!d||!on)return;const id=d.id,p=d.p,x=mouse.sx||0,sp=mouse.on?Math.hypot(mouse.vx,mouse.vy):0,now=ac.currentTime,s=SONG[id];if(!s)return;
 for(const k in beds)to(beds[k].g.gain,k===id?.55:0,.7);
 if(now>chordAt){chord(s);chordAt=now+8.4}if(now>noteAt){note(s);noteAt=now+pick([1.4,2.1,2.8,4.2])}
 const br=.5+.5*Math.sin(now*.33)*Math.sin(now*.21+1),b=beds[id],under=id==='salt'?st(.075,.10,p)*(1-st(.52,.56,p)):0;to(musF.frequency,mx(5000,620,under),.3);
 if(id!==last.id&&last.id)rush('bandpass',300,1400,.7,.10,.5,1.1);
 if(id==='petal'){to(b.wind.a.gain,.55+.6*br+.5*st(.34,.5,p)*(1-st(.6,.72,p)));to(b.wind.h.frequency,360+320*br);to(b.air.a.gain,.012+.02*br);if(sp>2)every('r',130,()=>rush('bandpass',rnd(2200,3800),rnd(1500,2200),.8,Math.min(.045,sp*.007),.04,.18,x));if(p>.78&&sp>1)every('n',240,()=>{const f=hz(pick(s.n)+12);tone(f,f*1.001,.018,.01,.7,x)});if(pass(id,p,.72))rush('lowpass',900,220,.4,.16,.12,.7)}
 else if(id==='moss'){const dry=st(.36,.72,p);to(b.rain.a.gain,.026*(1-dry)+.0008);to(b.leaf.a.gain,.3+.35*br);if(dry<.95&&Math.random()<.10*(1-dry))drip(rnd(-.8,.8));if(sp>2)every('d',110,()=>dry<.9?drip(x):rush('bandpass',2600,1700,.8,.02,.03,.14,x));if(dry>.45&&Math.random()<.018)chirp()}
 else if(id==='salt'){const sea=st(.53,.60,p),w=.5+.5*Math.sin(now*.42),w2=w*w;to(b.deep.a.gain,.8*under);to(b.sea.a.gain,(.03+.13*w2)*sea,.4);to(b.sea.h.frequency,500+1500*w2,.4);to(b.sky.a.gain,.45*(1-under));if(under>.5){if(Math.random()<.06)bubble(rnd(-.7,.7));if(sp>1.6)every('b',90,()=>bubble(x))}else if(sea>.9&&sp>1.5&&mouse.y<-.1)every('s',140,()=>rush('bandpass',1500,900,.7,.03,.03,.16,x));
  if(pass(id,p,.08)){rush('lowpass',5200,260,.3,.42,.015,1.5);tone(120,42,.28,.01,.5);for(let i=0;i<9;i++)setTimeout(()=>on&&bubble(rnd(-.6,.6)),200+i*rnd(70,130))}if(pass(id,p,.515))rush('lowpass',500,4200,.3,.34,.55,2.4)}
 else{const melt=st(.36,.44,p)*(1-st(.52,.60,p));to(b.low.a.gain,.55+.35*br);to(b.hiss.a.gain,.010+.012*st(.56,.7,p));const r=.10*(1-melt)+.05*st(.6,.8,p);if(Math.random()<r)crack(rnd(-.7,.7),rnd(.05,.2));if(Math.random()<r*.12)for(let i=0;i<5;i++)setTimeout(()=>on&&crack(rnd(-.4,.4),rnd(.04,.14)),i*rnd(20,60));if(sp>2)every('m',170,()=>rush('bandpass',rnd(500,900),300,.6,Math.min(.06,sp*.009),.08,.3,x));if(pass(id,p,.55))rush('bandpass',3200,480,.5,.30,.03,1.7)}
 last={id,p}}
const show=()=>{btn.setAttribute('aria-pressed',on)};
async function set(v){if(v&&!ac)build();on=v;show();try{localStorage.setItem(KEY,v?'on':'off')}catch{}
 if(v){await ac.resume();if(!on)return;last={};chordAt=noteAt=0;to(out.gain,.9,.6);clearInterval(timer);timer=setInterval(step,60)}
 else{clearInterval(timer);to(out.gain,0,.12);setTimeout(()=>{if(!on)ac.suspend()},700)}}
btn.addEventListener('click',()=>set(!on));
document.addEventListener('visibilitychange',()=>{if(!ac||!on)return;document.hidden?ac.suspend():ac.resume()});
/* 지난번에 켜 두었으면 첫 클릭 때 이어서 켠다. 브라우저가 누르기 전에는 소리를 막는다 */
let was=false;try{was=localStorage.getItem(KEY)==='on'}catch{}
if(was){const go=e=>{removeEventListener('pointerup',go);removeEventListener('keydown',go);if(!e.target.closest?.('#snd')&&!on)set(true)};addEventListener('pointerup',go);addEventListener('keydown',go)}
window.sndTap=()=>{const a=ac.createAnalyser();a.fftSize=2048;out.connect(a);return a};
show();
})();
