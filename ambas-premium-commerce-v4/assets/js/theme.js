(function(){'use strict';
const cfg=window.apcV3||{};const qs=(s,c=document)=>c.querySelector(s);const qsa=(s,c=document)=>Array.from(c.querySelectorAll(s));
const debounce=(fn,ms=260)=>{let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn.apply(null,a),ms)}};
const store={get(k){try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return[]}},set(k,v){localStorage.setItem(k,JSON.stringify(v))},toggle(k,id){let a=this.get(k).map(String);id=String(id||'');if(!id)return false;const has=a.includes(id);a=has?a.filter(x=>x!==id):[...a,id];this.set(k,a);return !has}};
function initSearch(){qsa('[data-apc-search]').forEach(form=>{const input=qs('input[type="search"]',form);const results=qs('[data-apc-search-results]',form);const clear=qs('[data-apc-search-clear]',form);if(!input||!results)return;const open=()=>form.classList.add('is-open');input.addEventListener('focus',open);document.addEventListener('click',e=>{if(!form.contains(e.target))form.classList.remove('is-open')});clear&&clear.addEventListener('click',()=>{input.value='';input.focus();results.innerHTML=results.dataset.defaultHtml||results.innerHTML});const run=debounce(()=>{const term=input.value.trim();if(term.length<2)return;open();results.dataset.defaultHtml=results.dataset.defaultHtml||results.innerHTML;results.innerHTML='<div class="apc-search-empty"><strong>'+(cfg.i18n?.loading||'Searching…')+'</strong></div>';const url=new URL(cfg.ajaxUrl||'/wp-admin/admin-ajax.php', window.location.origin);url.searchParams.set('action','apc_v3_search');url.searchParams.set('nonce',cfg.nonce||'');url.searchParams.set('term',term);fetch(url,{credentials:'same-origin'}).then(r=>r.json()).then(data=>{results.innerHTML=data?.data?.html||'<div class="apc-search-empty"><strong>No results.</strong></div>'}).catch(()=>{results.innerHTML='<div class="apc-search-empty"><strong>No internet connection</strong><p>Check your connection and try again.</p></div>'})},250);input.addEventListener('input',run);});
qsa('[data-apc-mobile-search],[data-apc-bottom-search]').forEach(btn=>btn.addEventListener('click',e=>{e.preventDefault();const form=qs('[data-apc-search]');const input=qs('#apc-search-input');if(form){form.classList.add('is-mobile-open','is-open');setTimeout(()=>input&&input.focus(),120)}}));document.addEventListener('keydown',e=>{if(e.key==='Escape')qsa('[data-apc-search]').forEach(f=>f.classList.remove('is-mobile-open','is-open'))});}

function initFilterLinks(){qsa('[data-apc-filter-link]').forEach(input=>input.addEventListener('change',()=>{const url=input.dataset.apcFilterLink;if(url){window.location.href=url;}}));}

function initFilters(){const panel=qs('[data-apc-filters]');qsa('[data-apc-filter-toggle]').forEach(b=>b.addEventListener('click',()=>panel&&panel.classList.add('is-open')));qsa('[data-apc-filter-close]').forEach(b=>b.addEventListener('click',()=>panel&&panel.classList.remove('is-open')));}
function initWishlistCompare(){qsa('[data-apc-wishlist]').forEach(btn=>{const id=btn.dataset.productId; if(id&&store.get('apcWishlist').map(String).includes(String(id)))btn.classList.add('is-active');btn.addEventListener('click',e=>{e.preventDefault();const active=store.toggle('apcWishlist',id);btn.classList.toggle('is-active',active);btn.textContent=active?'♥':'♡';document.dispatchEvent(new CustomEvent('apc:wishlist',{detail:{id,active}}));});});qsa('[data-apc-compare]').forEach(btn=>btn.addEventListener('click',e=>{e.preventDefault();const active=store.toggle('apcCompare',btn.dataset.productId);btn.classList.toggle('is-active',active);}));}
function initDrawers(){qsa('[data-apc-drawer-open]').forEach(btn=>btn.addEventListener('click',e=>{e.preventDefault();const d=qs(btn.dataset.apcDrawerOpen);d&&d.classList.add('is-open');document.body.classList.add('apc-drawer-active')}));qsa('[data-apc-drawer-close]').forEach(btn=>btn.addEventListener('click',()=>{qsa('.apc-drawer,.apc-menu-drawer').forEach(d=>d.classList.remove('is-open'));document.body.classList.remove('apc-drawer-active')}));document.addEventListener('click',e=>{if(e.target.matches('.apc-drawer-backdrop')){qsa('.apc-drawer,.apc-menu-drawer').forEach(d=>d.classList.remove('is-open'));document.body.classList.remove('apc-drawer-active')}});}
function initStickyHeader(){const header=qs('[data-apc-header]');if(!header)return;let last=window.scrollY;window.addEventListener('scroll',()=>{const y=window.scrollY;header.classList.toggle('is-compact',y>120);header.classList.toggle('is-hidden',y>last&&y>360);last=y},{passive:true});}
function initTabs(){qsa('[data-apc-tab]').forEach(btn=>btn.addEventListener('click',()=>{const group=btn.closest('[data-apc-tabs]');if(!group)return;qsa('[data-apc-tab]',group).forEach(b=>b.classList.remove('is-active'));btn.classList.add('is-active');qsa('[data-apc-panel]',group).forEach(p=>p.hidden=p.dataset.apcPanel!==btn.dataset.apcTab);}));}

function initQuickView(){qsa('[data-apc-quick-view]').forEach(btn=>btn.addEventListener('click',e=>{e.preventDefault();const drawer=qs('#apc-quick-view');const content=qs('[data-apc-quick-view-content]',drawer||document);if(!drawer||!content)return;drawer.classList.add('is-open');document.body.classList.add('apc-drawer-active');content.innerHTML='<div class="apc-search-empty"><strong>'+(cfg.i18n?.loading||'Loading…')+'</strong></div>';const url=new URL(cfg.ajaxUrl||'/wp-admin/admin-ajax.php',window.location.origin);url.searchParams.set('action','apc_v3_quick_view');url.searchParams.set('nonce',cfg.nonce||'');url.searchParams.set('product_id',btn.dataset.productId||'0');fetch(url,{credentials:'same-origin'}).then(r=>r.json()).then(data=>{content.innerHTML=data?.data?.html||'<p>Product not available.</p>'}).catch(()=>{content.innerHTML='<p>Unable to load product.</p>'});}));}

function initBackTop(){const b=qs('[data-apc-backtop]');if(!b)return;window.addEventListener('scroll',()=>b.classList.toggle('is-visible',window.scrollY>650),{passive:true});b.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));}
document.addEventListener('DOMContentLoaded',()=>{initSearch();initFilters();initFilterLinks();initWishlistCompare();initDrawers();initStickyHeader();initTabs();initQuickView();initBackTop();});
})();
(function(){'use strict';
function qs(s,c=document){return c.querySelector(s)}function qsa(s,c=document){return Array.from(c.querySelectorAll(s))}
function toast(msg){let t=qs('.apc-toast');if(!t){t=document.createElement('div');t.className='apc-toast';document.body.appendChild(t)}t.textContent=msg;t.classList.add('is-visible');clearTimeout(t._timer);t._timer=setTimeout(()=>t.classList.remove('is-visible'),2600)}
function initQty(){qsa('[data-apc-qty]').forEach(w=>{const input=qs('input',w),card=w.closest('.apc-card'),link=card?qs('.ajax_add_to_cart',card):null;if(!input)return;const sync=()=>{let v=parseInt(input.value||'1',10);v=isNaN(v)||v<1?1:v;input.value=v;if(link){link.dataset.quantity=String(v);try{const u=new URL(link.getAttribute('href'),window.location.origin);u.searchParams.set('quantity',String(v));link.setAttribute('href',u.toString())}catch(e){}}};qsa('[data-apc-qty-minus]',w).forEach(b=>b.addEventListener('click',()=>{input.value=Math.max(1,(parseInt(input.value||'1',10)||1)-1);sync()}));qsa('[data-apc-qty-plus]',w).forEach(b=>b.addEventListener('click',()=>{input.value=(parseInt(input.value||'1',10)||1)+1;sync()}));input.addEventListener('change',sync);sync();});}
function initCarousels(){qsa('[data-apc-carousel]').forEach(car=>{const track=qs('[data-apc-carousel-track]',car);if(!track)return;const step=()=>Math.max(220,track.clientWidth*.75);qsa('[data-apc-carousel-prev]',car).forEach(b=>b.addEventListener('click',()=>track.scrollBy({left:-step(),behavior:'smooth'})));qsa('[data-apc-carousel-next]',car).forEach(b=>b.addEventListener('click',()=>track.scrollBy({left:step(),behavior:'smooth'})));});}
function initWooNotices(){if(window.jQuery){jQuery(document.body).on('adding_to_cart',function(e,button){button&&button.addClass('is-loading')});jQuery(document.body).on('added_to_cart',function(e,fragments,cartHash,button){button&&button.removeClass('is-loading').addClass('is-added');toast('Added to cart');setTimeout(()=>button&&button.removeClass('is-added'),1200)});jQuery(document.body).on('wc_cart_button_updated',function(e,button){button&&button.removeClass('is-loading')});}}
function initGalleryThumbs(){qsa('.apc-thumbs--v4 span').forEach(thumb=>thumb.addEventListener('click',()=>{const gallery=thumb.closest('.apc-product-gallery--v4'),main=gallery?qs('.apc-product-image-main',gallery):null,img=qs('img',thumb);if(!main||!img)return;qsa('.apc-thumbs--v4 span',gallery).forEach(t=>t.classList.remove('is-active'));thumb.classList.add('is-active');main.innerHTML='';const clone=img.cloneNode(true);main.appendChild(clone);}));}
document.addEventListener('DOMContentLoaded',()=>{initQty();initCarousels();initWooNotices();initGalleryThumbs();});
})();


(function(){'use strict';
document.addEventListener('DOMContentLoaded',function(){
	document.querySelectorAll('.apc-shop-page--mockup-final .apc-card--reference').forEach(function(card){
		var measure=card.querySelector('.apc-card__measure');
		var qty=card.querySelector('.apc-card-qty input');
		if(measure && qty && measure.textContent.trim()){
			qty.value=measure.textContent.trim().slice(0,8);
		}
	});
});
})();


(function(){'use strict';
document.addEventListener('DOMContentLoaded',function(){
	document.querySelectorAll('.apc-shop-page--v44 .apc-card--reference').forEach(function(card){
		var measure=card.querySelector('.apc-card__measure');
		var qty=card.querySelector('.apc-card-qty input');
		if(measure && qty && measure.textContent.trim()){
			qty.value=measure.textContent.trim().slice(0,8);
		}
	});
});
})();
