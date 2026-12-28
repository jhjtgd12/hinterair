'use strict';
(()=>{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],usd=n=>'$'+n.toLocaleString('en-US');
/* 작은 사진을 누르면 큰 사진이 바뀐다 */
$$('.thumbs button').forEach(b=>b.addEventListener('click',()=>{const g=$('#big');g.src=b.dataset.src;g.alt=b.getAttribute('aria-label');$$('.thumbs button').forEach(o=>o.setAttribute('aria-pressed',o===b))}));
/* 장바구니: 이 브라우저에만 남는다 */
const pic={petal:'petal',moss:'moss',salt:'salt',ember:'ember',set:'petal'},KEY='hinterair-bag';let bag=[];try{const v=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(v))bag=v.filter(l=>pic[l.id]&&l.q>0&&l.p>0)}catch{}
const dlg=$('#bag'),box=drawer(dlg,$('#bagb')),ul=$('#lines');
const draw=()=>{try{localStorage.setItem(KEY,JSON.stringify(bag))}catch{}
 ul.replaceChildren(...bag.map((l,i)=>{const li=document.createElement('li');li.innerHTML=`<img src="assets/shop/${pic[l.id]}-front.webp" width="1120" height="1400" alt=""><div><strong></strong><small></small><div class="qty"><button type="button" data-d="-1" aria-label="One less">\u2212</button><output></output><button type="button" data-d="1" aria-label="One more">+</button></div></div><span></span>`;$('strong',li).textContent=l.n;$('small',li).textContent=l.s+' ml';$('output',li).textContent=l.q;li.lastChild.textContent=usd(l.q*l.p);$$('button',li).forEach(b=>b.onclick=()=>{l.q=Math.min(9,l.q+ +b.dataset.d);if(l.q<1)bag.splice(i,1);draw();(ul.children[i]?$(`[data-d="${b.dataset.d}"]`,ul.children[i]):$('[data-close]',dlg)).focus()});return li}));
 $('#count').textContent=bag.reduce((s,l)=>s+l.q,0);$('#total').textContent=usd(bag.reduce((s,l)=>s+l.q*l.p,0));dlg.classList.toggle('empty',!bag.length);$('#msg').textContent=''};
$$('.buy').forEach(f=>{const pick=()=>$('[name=size]:checked',f)||$('[name=size]',f);f.addEventListener('change',()=>$('.price',f).textContent=usd(+pick().dataset.p));
 f.addEventListener('submit',e=>{e.preventDefault();const o=pick(),l=bag.find(l=>l.id===f.dataset.id&&l.s===o.value);if(l)l.q=Math.min(9,l.q+1);else bag.push({id:f.dataset.id,n:f.dataset.name,s:o.value,p:+o.dataset.p,q:1});draw();box.open()})});
$('#pay').onclick=()=>$('#msg').textContent='This is where the concept ends. HINTERAIR is a portfolio project, so no order was placed and nothing was charged.';
draw();
})();
