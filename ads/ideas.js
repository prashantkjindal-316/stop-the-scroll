(function(){var f=document.querySelector('form'),warn=document.querySelector('.warn'),G=window.ADGuard;
function val(n){return f.elements[n].value.replace(/[<>]/g,'').trim()}
function fill(){var b=val('biz'),a=val('area'),o=val('offer'),bad=o&&G?G.textIssues(f.dataset.niche,[o]).filter(function(i){return i.level==='block'})[0]:null;
warn.textContent=bad?bad.msg:'';if(bad)o='';
var sub=function(t){return t.split('{b}').join(b||'your business').split('{a}').join(a||'your area')};
var safe=function(t){return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')};
document.querySelectorAll('[data-t]').forEach(function(e){var s=sub(e.dataset.t);s=s.charAt(0).toUpperCase()+s.slice(1);if(e.tagName==='H3')e.innerHTML=safe(s).replace(/\*([^*]+)\*/g,'<em>$1</em>');else e.textContent=s});
var li=document.querySelector('.yours');li.hidden=!o;if(o){li.querySelector('h3').textContent=o;li.querySelector('h3').parentNode.style.setProperty('--f',size(o));li.querySelector('.cap').textContent=sub('{b}, {a}. Message us for details.').replace(/^./,function(c){return c.toUpperCase()})}
try{localStorage.setItem('adstudio.ideas',JSON.stringify([b,a,o]))}catch(e){}fit()}
function size(t){var n=t.length;return n<18?'17cqw':n<26?'14.5cqw':n<34?'12.6cqw':'11cqw'}
/* shrink any headline that would run out of its card */
function fit(){document.querySelectorAll('.art').forEach(function(a){if(!a.offsetParent)return;var h=a.querySelector('h3'),k=1;h.style.fontSize='';var base=parseFloat(getComputedStyle(h).fontSize),pic=a.querySelector('.pic');
function bad(){var r=h.getBoundingClientRect(),c=a.getBoundingClientRect(),t=a.querySelector('.biz').getBoundingClientRect(),flow=getComputedStyle(pic).position==='static';return h.scrollWidth>h.clientWidth+1||a.scrollHeight>a.clientHeight+2||(!flow&&r.top<t.bottom+4)||(flow&&pic.clientHeight<c.height*.32)}
while(bad()&&k>.55){k-=.05;h.style.fontSize=base*k+'px'}})}
if(document.fonts)document.fonts.ready.then(fit);window.addEventListener('load',fit);var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(fit,150)});
f.elements.photo.addEventListener('change',function(){var file=this.files[0];if(!file||!/^image\//.test(file.type))return;var u=URL.createObjectURL(file);document.querySelectorAll('.pic').forEach(function(i){i.src=u})});
try{var s=JSON.parse(localStorage.getItem('adstudio.ideas')||'[]');['biz','area','offer'].forEach(function(n,i){if(s[i])f.elements[n].value=s[i]});var m=JSON.parse(localStorage.getItem('adstudio.brief.v2')||'null');if(!s.length&&m&&m.niche===f.dataset.niche&&m.b){f.elements.biz.value=m.b.business||'';f.elements.area.value=m.b.city||''}}catch(e){}
f.addEventListener('input',fill);f.addEventListener('submit',function(e){e.preventDefault()});fill();
document.addEventListener('click',function(e){var btn=e.target.closest('button[data-copy],a[data-ask]');if(!btn)return;var li=btn.closest('li'),h=li.querySelector('h3').textContent,c=li.querySelector('.cap').textContent;
if(btn.dataset.copy!==undefined){(navigator.clipboard?navigator.clipboard.writeText(h+'\n\n'+c):Promise.reject()).then(function(){btn.textContent='Copied'},function(){btn.textContent='Press and hold the text to copy'});setTimeout(function(){btn.textContent='Copy words'},2500)}
else btn.href='https://wa.me/'+f.dataset.wa+'?text='+encodeURIComponent('Hi, please make this ad for '+(val('biz')||'my business')+(val('area')?', '+val('area'):'')+': "'+h+'" - '+c)})})();