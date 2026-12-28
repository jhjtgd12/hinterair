'use strict';
/* 영어(기본)와 한국어 전환. 글자가 화면에 나오기 전에 바꾸고, 고른 언어는 이 브라우저에 남는다 */
(()=>{
const KEY='hinterair-lang',root=document.documentElement;
const D={
/* 메뉴와 공통 */
'Menu':'메뉴','Close':'닫기','Store':'스토어','Language':'언어','Sound':'소리','Perfumes':'향수','Notes':'노트','Gift set':'선물 세트','Experience':'체험','Bag':'장바구니',
'Our story':'브랜드 이야기','HINTERAIR means the air behind the place: what you remember of a morning field or a cold beach after the picture has faded.':'HINTERAIR는 장소 너머의 공기를 뜻합니다. 아침 들판이나 차가운 해변의 모습이 흐려진 뒤에도 남아 있는 기억입니다.',
'Each perfume keeps one hour of one day. Dawn in the petals, noon in the moss, dusk by the salt, night at the ember.':'향수마다 하루의 한 시간을 담았습니다. 꽃잎의 새벽, 이끼의 정오, 바다의 해 질 녘, 불씨의 밤입니다.',
'Scent notes':'향 노트','Top':'탑','Middle':'미들','Base':'베이스','Top Note':'탑 노트','Middle Note':'미들 노트','Base Note':'베이스 노트','Top notes':'탑 노트','Middle notes':'미들 노트','Base notes':'베이스 노트',
'Wearing and care':'사용과 보관',"Spray on the wrists and neck from a hand's width away, and let it dry without rubbing.":'손목과 목에서 한 뼘 정도 떨어져 뿌리고, 문지르지 말고 그대로 말리세요.',
'Keep the bottle upright, away from sunlight and heat. Glass and liquid both like a dark shelf.':'병은 세워서 햇빛과 열을 피해 보관하세요. 어두운 선반이 가장 좋습니다.',
'About this project':'프로젝트 소개','HINTERAIR is a fictional brand made for a portfolio. The store works like a real one up to checkout, but no order is placed and no payment is taken.':'HINTERAIR는 포트폴리오를 위해 만든 가상의 브랜드입니다. 스토어는 결제 직전까지 실제처럼 움직이지만, 주문이나 결제는 이루어지지 않습니다.',
'How it was made':'제작 과정','Contact':'연락처','For work, questions or a hello:':'작업 문의나 질문, 가벼운 인사도 좋습니다.',
'Copy address':'주소 복사','Copied':'복사했습니다','Copy failed':'복사하지 못했습니다','Back to top':'맨 위로','Visit the store':'스토어 가기','Experience the perfumes':'향수 체험하기',
/* 향료 */
'Sliced Bergamot':'얇게 썬 베르가못','Cold Dew':'차가운 이슬','Peony Silk':'작약','Rose Petals':'장미 꽃잎','Wet Grass':'젖은 풀','White Musk':'화이트 머스크',
'Snapped Fig Leaf':'갓 꺾은 무화과 잎','Rainwater':'빗물','Young Fern':'어린 고사리','Wild Gardenia':'야생 치자꽃','Sunlit Moss':'햇살 머금은 이끼','Cedar Bark':'삼나무 껍질',
'Sea Salt':'바다 소금','Cold Minerals':'차가운 미네랄','Green Kelp':'초록 다시마','Red Algae':'붉은 해조','Driftwood':'유목','Ambergris':'앰버그리스',
'Crushed Juniper':'으깬 주니퍼','Pink Pepper':'핑크 페퍼','Molten Amber':'녹아내리는 호박','Incense':'인센스','Charred Sandalwood':'그을린 샌달우드','Dry Tobacco':'마른 담뱃잎',
/* 메인 */
'First light reaches the clouds.':'첫 빛이 구름에 닿습니다.','The petals are already awake.':'꽃잎은 벌써 깨어 있습니다.','Scroll down':'아래로 스크롤하세요',
'Thin rounds of citrus, still wet.':'아직 물기가 남은 얇은 시트러스.','For ten minutes the air turns clear.':'십 분 동안 공기가 맑아집니다.',
'Layer on layer, turning in the wind.':'겹겹의 꽃잎이 바람에 돕니다.','Reach in and the scent parts.':'손을 넣으면 향이 갈라집니다.',
'It settles on the lawn and stays all day.':'잔디 위에 내려앉아 온종일 머뭅니다.','Brush the grass to make it bloom':'잔디를 쓸어 꽃을 피워 보세요',
'The rain has just stopped.':'비가 막 그쳤습니다.','Every leaf tip is waiting for noon.':'잎끝마다 정오를 기다립니다.','Green, milky and cool, fresh off the branch.':'가지에서 갓 꺾은 듯 푸르고 부드럽고 서늘합니다.','Touch a leaf to shake off the drops':'잎을 건드려 물방울을 털어 보세요',
'The drops rise back into the sky.':'물방울이 하늘로 되돌아갑니다.','White flowers wait to open.':'흰 꽃이 피어날 때를 기다립니다.','The damp has lifted.':'습기가 걷혔습니다.','What remains is warm, dry wood.':'따뜻하고 마른 나무 향만 남습니다.',
'Low sun, seen from below.':'물속에서 올려다본 낮은 해.','One last dive before dark.':'어두워지기 전 마지막 잠수.','Sharp, clean and cold, like breaking the surface.':'수면을 가르는 순간처럼 또렷하고 맑고 차갑습니다.','Stir the water to raise bubbles':'물을 휘저어 거품을 일으켜 보세요',
'Down to where the light still reaches.':'아직 빛이 닿는 깊이까지.','Kelp sways between the rocks.':'바위 사이로 다시마가 흔들립니다.','A wave leaves it on the sand.':'파도가 병을 모래 위에 두고 갑니다.','Dry wood, salt and the last of the heat.':'마른 나무와 소금, 마지막 온기.','Draw in the sand and let the tide erase it':'모래에 그림을 그리면 밀물이 지워 줍니다',
'The fire has burned down.':'불이 잦아들었습니다.','One piece of amber is still smoking.':'호박 한 조각이 아직 연기를 냅니다.','Dry berries crack beside the coals.':'마른 열매가 숯 옆에서 터집니다.','The first smoke is bright and peppery.':'첫 연기는 환하고 알싸합니다.','Move through the smoke to part it':'연기 사이를 지나 갈라 보세요',
'Resin melts and runs slowly.':'송진이 녹아 천천히 흐릅니다.','Incense drifts through the gaps.':'그 틈으로 인센스가 번집니다.','Old timber, steeped in ash.':'재가 깊이 밴 오래된 나무.','It keeps its warmth until morning.':'아침까지 온기를 품고 있습니다.',
'Thank you for staying until the fire went out.':'불이 꺼질 때까지 함께해 주셔서 고맙습니다.',
'Created by':'만든 사람','Project':'프로젝트','Concept brand and website, 2026':'가상 브랜드와 웹사이트, 2026','Work':'작업','Naming, bottle design, 3D, motion, code':'네이밍, 병 디자인, 3D, 모션, 코드','Built with':'제작 도구','Typefaces':'글꼴','Marcellus, Instrument Sans':'Marcellus, Instrument Sans, 고운바탕, Noto Sans KR',
'A fictional brand made for a portfolio. These perfumes are not for sale.':'포트폴리오를 위해 만든 가상의 브랜드이며, 실제로 판매하지 않습니다.',
/* 스토어 */
'Air from far places':'먼 곳에서 온 공기','Four perfumes for four hours of the day.':'하루의 네 시간을 담은 네 가지 향수.',
'Citrus, peony and wet grass':'시트러스, 작약, 젖은 풀','Fig leaf, fern and cedar':'무화과 잎, 고사리, 삼나무','Sea salt, kelp and driftwood':'바다 소금, 다시마, 유목','Juniper, amber and sandalwood':'주니퍼, 호박, 샌달우드',
'We think of scent as a place you can return to. Each perfume begins with one hour outdoors, and with what was growing, drying or burning there. We keep only the notes that belong to that hour, and nothing that would hide them.':'우리는 향을 다시 돌아갈 수 있는 장소라고 생각합니다. 모든 향수는 야외에서 보낸 한 시간과, 그곳에서 자라고 마르고 타던 것들에서 시작합니다. 그 시간에 어울리는 향만 남기고, 가리는 것은 덜어 냈습니다.',
'Where each one begins':'향이 시작된 곳','Made to be held':'손에 쥐는 향수','The 50 ml bottle is 7.5 cm wide and fits across four fingers. The glass is thick at the base, so it sits low and heavy in the palm.':'50 ml 병은 폭 7.5 cm로 네 손가락 안에 들어옵니다. 바닥 유리가 두꺼워 손바닥에 묵직하게 놓입니다.',
'Glass':'유리','Clear, polished by hand':'손으로 연마한 투명 유리','Cap':'뚜껑','Metal, with a different grip for each perfume':'향수마다 무늬가 다른 금속 뚜껑','Spray':'분사','Fine mist, about 500 sprays':'고운 입자, 약 500회',
'Four Hours Set':'네 시간 세트','All four perfumes in 10 ml travel bottles. Wear one from dawn and change with the light.':'네 가지 향수를 10 ml 여행용 병에 담았습니다. 새벽부터 빛을 따라 바꿔 뿌려 보세요.','Add to bag':'장바구니에 담기',
'Questions about the work?':'작업이 궁금하신가요?','Images':'이미지','3D rendered bottles, generated photographs':'3D로 만든 병, AI로 생성한 사진',
'Your bag is empty.':'장바구니가 비어 있습니다.','Subtotal':'합계','Check out':'결제하기','One less':'하나 빼기','One more':'하나 더','This is where the concept ends. HINTERAIR is a portfolio project, so no order was placed and nothing was charged.':'여기까지가 콘셉트입니다. HINTERAIR는 포트폴리오 작업이라 주문도 결제도 되지 않았습니다.',
/* 상품 */
'First light in the clouds, and petals already awake. Bright citrus first, then peony and rose on the wind.':'구름에 첫 빛이 들고, 꽃잎은 벌써 깨어 있습니다. 환한 시트러스가 먼저 오고, 작약과 장미가 바람을 타고 뒤따릅니다.',
'The rain has just stopped. Green fig and wet fern dry slowly into sunlit moss and warm cedar.':'비가 막 그쳤습니다. 푸른 무화과와 젖은 고사리가 천천히 말라, 햇살 머금은 이끼와 따뜻한 삼나무로 이어집니다.',
'One last dive before dark. Cold salt and green kelp, then driftwood holding the last of the heat.':'어두워지기 전 마지막 잠수. 차가운 소금과 초록 다시마가 지나면, 마지막 온기를 품은 유목이 남습니다.',
'The fire has burned down and one piece of amber still smokes. Pepper, resin and old charred timber.':'불은 잦아들고 호박 한 조각이 아직 연기를 냅니다. 후추와 송진, 오래 그을린 나무의 향입니다.',
'Eau de parfum':'오 드 퍼퓸','Size':'용량','Lasts':'지속 시간','Strength':'강도','Best worn':'어울리는 때',
'About 5 hours':'약 5시간','Light, close to the skin':'은은하고 살결에 가깝게','Mornings, spring':'아침, 봄','About 7 hours':'약 7시간','Moderate':'보통','Daytime, all year':'낮, 사계절','About 6 hours':'약 6시간','Light to moderate':'은은함에서 보통','Evenings, summer':'저녁, 여름','About 10 hours':'약 10시간','Strong':'진함','Nights, autumn and winter':'밤, 가을과 겨울',
'How to wear':'사용법','Care':'보관법','Keep the bottle upright, away from sunlight and heat.':'병은 세워서 햇빛과 열을 피해 보관하세요.','About this store':'스토어 안내','HINTERAIR is a portfolio concept. No order is placed and no payment is taken.':'HINTERAIR는 포트폴리오용 가상 브랜드입니다. 주문과 결제는 이루어지지 않습니다.','The other hours':'다른 시간의 향',
/* 이미지 설명 */
'on a wet stone in a meadow at dawn, beside cut peonies, bergamot and white mallow':'새벽 들판의 젖은 돌 위, 작약과 베르가못, 흰 꽃 옆','on a mossy cedar log after rain, under a fig branch, with ferns and gardenia':'비 갠 뒤 이끼 낀 삼나무 위, 무화과 가지 아래','on a wet rock by the sea at dusk, among kelp, red algae, pebbles and driftwood':'해 질 녘 바닷가의 젖은 바위 위, 해조와 유목 사이','on a charred beam at nightfall, beside melting amber, smoking incense and juniper':'해가 진 뒤 그을린 나무 위, 녹는 호박과 인센스 옆',
'where it was found':'향이 시작된 곳','from the front':'앞모습','from the side':'옆모습','close up':'가까이 본 모습','held in one hand':'손에 든 모습','perfume bottle':'향수병','bottle':'향수병',
'A woman in a dark wool coat looking across a meadow at dusk':'해 질 녘 들판을 바라보는 짙은 울 코트 차림의 여성','Close view of the Salt Dusk bottle, its waved cap and blue liquid':'물결무늬 뚜껑과 푸른 액체가 보이는 Salt Dusk 병','A hand holding the Ember Night bottle against a charcoal wool coat':'짙은 울 코트 앞에서 Ember Night 병을 든 손','Four slim 10 ml bottles standing in front of a dark green gift box':'진녹색 선물 상자 앞에 선 10 ml 병 네 개',
};
Object.assign(D,window.KO_PAGE);
const NAME=/^(Petal Dawn|Moss Noon|Salt Dusk|Ember Night) (.+)$/,R={};for(const k in D)R[D[k]]??=k;
/* 문장 그대로 있으면 그 번역을, 없으면 이어 붙인 글을 나눠서 찾는다 */
const tr=s=>{if(Object.hasOwn(D,s))return D[s];let m,a,b;
 if(m=/^See (.+) in motion$/.exec(s))return m[1]+' 장면 보기';
 if(m=/^(.+) \| HINTERAIR$/.exec(s))return(a=tr(m[1]))&&a+' | HINTERAIR';
 if(m=/^(.+)\. 50 ml$/.exec(s))return(a=tr(m[1]))&&a+'. 50 ml';
 if(m=NAME.exec(s))return(a=tr(m[2]))&&m[1]+' '+a;
 if(m=/^(.+),$/.exec(s))return(a=tr(m[1]))&&a+',';
 if(m=/^(.+)(?:, | and )(.+)$/.exec(s))return(a=tr(m[1]))&&(b=tr(m[2]))&&a+', '+b};
let lang='en';try{if(localStorage.getItem(KEY)==='ko')lang='ko'}catch{}
const seen=new WeakMap(),ATT=['alt','aria-label'];
const put=(n,k,get,set)=>{const v=get();if(!v||!/\S/.test(v))return;let r=seen.get(n);if(!r)seen.set(n,r={});let o=r[k];if(!o||v!==o.now){const t=v.trim(),src=R[t]&&!Object.hasOwn(D,t)?v.replace(t,()=>R[t]):v;o=r[k]={src}}
 const t=o.src.trim(),w=lang==='ko'&&tr(t.replace(/\s+/g,' ')),x=w?o.src.replace(t,()=>w):o.src;o.now=x;if(x!==v)set(x)};
const text=n=>{const p=n.parentNode;if(p&&!/^(SCRIPT|STYLE)$/.test(p.nodeName)&&!p.closest?.('[data-keep]'))put(n,'t',()=>n.data,x=>n.data=x)};
const attr=e=>{for(const a of ATT)if(e.hasAttribute(a))put(e,a,()=>e.getAttribute(a),x=>e.setAttribute(a,x))};
const walk=e=>{if(e.nodeType===3)return text(e);if(e.nodeType!==1&&e.nodeType!==9)return;if(e.nodeType===1)attr(e);const w=document.createTreeWalker(e,5);while(w.nextNode())w.currentNode.nodeType===3?text(w.currentNode):attr(w.currentNode)};
const font=()=>{if(lang!=='ko'||document.querySelector('#kofont'))return;const l=document.createElement('link');l.id='kofont';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Gowun+Batang&family=Noto+Sans+KR:wght@400;500;600&display=swap';document.head.append(l)};
const apply=()=>{root.lang=lang;font();walk(document);document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang))};
new MutationObserver(l=>{for(const m of l)if(m.type==='childList')m.addedNodes.forEach(walk);else if(m.type==='characterData')text(m.target);else attr(m.target)}).observe(document,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATT});
window.setLang=l=>{lang=l==='ko'?'ko':'en';try{localStorage.setItem(KEY,lang)}catch{}apply()};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-lang]');if(b)setLang(b.dataset.lang)});
/* 다른 탭에서 바꾸거나 뒤로 가기로 돌아와도 맞춘다 */
const sync=()=>{let v='en';try{v=localStorage.getItem(KEY)==='ko'?'ko':'en'}catch{return}if(v!==lang){lang=v;apply()}};
addEventListener('storage',sync);addEventListener('pageshow',sync);document.addEventListener('DOMContentLoaded',apply);
root.lang=lang;font();
})();
