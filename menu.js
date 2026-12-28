'use strict';
/* 두 페이지가 함께 쓰는 메뉴창과 메일 복사 */
(()=>{
const home=!!document.querySelector('#stage'),page={petal:'petal-dawn',moss:'moss-noon',salt:'salt-dusk',ember:'ember-night'},to=id=>home?'#'+id:page[id]+'.html';/* 스토어에서는 상품 페이지로 */
const d=document.createElement('dialog');d.className='drawer menu';d.setAttribute('aria-label','Menu');
d.innerHTML=`<div class="bar"><b>Menu</b><button type="button" data-close>Close</button></div>
<div class="lang" role="group" aria-label="Language"><span>Language</span><button type="button" data-lang="en" lang="en" data-keep>English</button><button type="button" data-lang="ko" lang="ko" data-keep>한국어</button></div>
<ul class="big"><li><a href="store.html">Store</a></li><li><a href="${to('petal')}">Petal Dawn</a></li><li><a href="${to('moss')}">Moss Noon</a></li><li><a href="${to('salt')}">Salt Dusk</a></li><li><a href="${to('ember')}">Ember Night</a></li></ul>
<div class="info">
<details name="info"><summary>Our story</summary><p>HINTERAIR means the air behind the place: what you remember of a morning field or a cold beach after the picture has faded.</p><p>Each perfume keeps one hour of one day. Dawn in the petals, noon in the moss, dusk by the salt, night at the ember.</p></details>
<details name="info"><summary>Scent notes</summary><table><thead><tr><td></td><th scope="col">Top</th><th scope="col">Middle</th><th scope="col">Base</th></tr></thead><tbody>
<tr><th scope="row">Petal Dawn</th><td>Sliced Bergamot, Cold Dew</td><td>Peony Silk, Rose Petals</td><td>Wet Grass, White Musk</td></tr>
<tr><th scope="row">Moss Noon</th><td>Snapped Fig Leaf, Rainwater</td><td>Young Fern, Wild Gardenia</td><td>Sunlit Moss, Cedar Bark</td></tr>
<tr><th scope="row">Salt Dusk</th><td>Sea Salt, Cold Minerals</td><td>Green Kelp, Red Algae</td><td>Driftwood, Ambergris</td></tr>
<tr><th scope="row">Ember Night</th><td>Crushed Juniper, Pink Pepper</td><td>Molten Amber, Incense</td><td>Charred Sandalwood, Dry Tobacco</td></tr></tbody></table></details>
<details name="info"><summary>Wearing and care</summary><p>Spray on the wrists and neck from a hand's width away, and let it dry without rubbing.</p><p>Keep the bottle upright, away from sunlight and heat. Glass and liquid both like a dark shelf.</p></details>
<details name="info"><summary>About this project</summary><p>HINTERAIR is a fictional brand made for a portfolio. The store works like a real one up to checkout, but no order is placed and no payment is taken.</p><p><a class="line" href="work.html">How it was made</a></p></details>
<details name="info"><summary>Contact</summary><p>For work, questions or a hello:</p><p><a class="line" href="mailto:jhjtgd12@gmail.com">jhjtgd12@gmail.com</a></p></details>
</div>`;
document.body.append(d);d.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===(document.documentElement.lang==='ko'?'ko':'en')));
/* 창 열고 닫기: 바깥을 눌러도 닫히고, 열린 동안 뒤 화면은 움직이지 않는다 */
window.drawer=(dlg,btn)=>{const shut=()=>{if(!dlg.open||dlg.classList.contains('out'))return;dlg.classList.add('out');setTimeout(()=>{dlg.classList.remove('out');dlg.close()},matchMedia('(prefers-reduced-motion: reduce)').matches?0:260)};
 const open=()=>{if(dlg.open)return;dlg.showModal();document.documentElement.classList.add('locked')};
 btn?.addEventListener('click',open);dlg.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.documentElement.classList.remove('locked')});dlg.addEventListener('cancel',e=>{e.preventDefault();shut()});
 dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-close]'))shut()});return{open,shut}};
const m=drawer(d,document.querySelector('#menu'));
d.querySelectorAll('.big a').forEach(a=>a.addEventListener('click',e=>{const h=home&&a.hash&&document.querySelector(`header nav a[href="${a.hash}"]`);if(h){e.preventDefault();d.close();document.documentElement.classList.remove('locked');h.click()}else if(location.pathname.endsWith('store.html')&&a.pathname.endsWith('store.html')){e.preventDefault();m.shut();scrollTo({top:0})}}));
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{const t=b.textContent;try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Copied'}catch{b.textContent='Copy failed'}setTimeout(()=>b.textContent=t,1800)}));
document.querySelectorAll('[data-top]').forEach(b=>b.addEventListener('click',()=>scrollTo({top:0})));
})();
