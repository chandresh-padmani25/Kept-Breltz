/* Kept — core: data, metrics, formatting, animated charts, UI primitives, persistence */
const E=ENG,CFG=E.CFG,L=E.genLedger(7),NOW_W=E.WEEKS-1;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TEAMS=CFG.teams;
/* ---------- ad spend allocated to each order, so every filter stays consistent ---------- */
const OTHER_SPEND={google:220000,infl:160000,amz:140000,myn:30000},META_OVER=1.15,SPEND={};
(function(){const g={};L.forEach(r=>{const k=r.src.startsWith('c')?r.src:(r.ch==='amz'?'amz':r.ch==='myn'?'myn':r.src);(g[r.w]=g[r.w]||{});g[r.w][k]=(g[r.w][k]||0)+r.net;});const rr=E.rng(99);
 for(let w=0;w<E.WEEKS;w++){SPEND[w]={};for(const k in g[w]){if(E.CREATIVES[k]){SPEND[w][k]=g[w][k]*META_OVER/E.CREATIVES[k].roas;SPEND[w][k+'_rep']=g[w][k]*META_OVER*(.94+.12*rr());}else if(OTHER_SPEND[k])SPEND[w][k]=OTHER_SPEND[k]*(E.SALE_WEEKS.includes(w)?1.3:1);}}
 L.forEach(r=>{const k=r.src.startsWith('c')?r.src:(r.ch==='amz'?'amz':r.ch==='myn'?'myn':r.src);r.m=SPEND[r.w][k]?SPEND[r.w][k]*r.net/g[r.w][k]:0;});})();
/* ---------- state + persistence ---------- */
const DEF_F={period:4,ch:'all',sku:'all',cust:'all',pay:'all'};
const KEY='kept_breltz_v3';
const S={page:'home',tab:{insights:'reasons',teams:'care'},issue:null,f:Object.assign({},DEF_F),moreF:false,team:'all',rank:'profit',groupBy:'skucol',cxF:'all',work:'board',moreQ:false,
 actions:[],tests:{},log:[],cx:{},fast:{},shifts:[],rules:[],seen:{},started:{},toured:false};
const PERSIST=['team','actions','tests','log','cx','fast','shifts','rules','seen','started','toured'];
function save(){try{const o={};PERSIST.forEach(k=>o[k]=S[k]);localStorage.setItem(KEY,JSON.stringify(o));}catch(e){}}
function load(){try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o)PERSIST.forEach(k=>{if(o[k]!==undefined)S[k]=o[k];});}catch(e){}}
/* ---------- filtering & aggregation ---------- */
const per=()=>S.f.period;
function F(o){o=Object.assign({},S.f,o||{});const w0=o.w0!==undefined?o.w0:E.WEEKS-o.period,w1=o.w1!==undefined?o.w1:E.WEEKS-1;
 return L.filter(r=>r.w>=w0&&r.w<=w1&&(o.ch==='all'||r.ch===o.ch)&&(o.sku==='all'||r.sku===o.sku)&&(o.cust==='all'||r.cust===o.cust)&&(o.pay==='all'||r.pay===o.pay)&&(!o.fn||o.fn(r)));}
const inP=r=>r.w>=E.WEEKS-per();
/* profit lost by one return, compared with the customer keeping the bag */
function delta(r){return E.keptMargin(r)+E.returnCost(r);}
function agg(a){const o={n:a.length,rto:0,del:0,ret:0,gross:0,nr:0,c:0,m:0,leak:0,rs:{},cls:0,gA:0,gB:0,gC:0,rtoCost:0};
 for(const r of a){o.gross+=r.net;o.c+=r.c;o.m+=r.m;if(r.rto){o.rto++;o.rtoCost-=r.c;continue;}o.del++;
  if(r.ret){o.ret++;o.leak+=delta(r);o.rs[r.reason]=(o.rs[r.reason]||0)+1;if(r.cls!=='none')o.cls++;o['g'+r.grade]++;}else o.nr+=r.net;}
 o.rr=o.del?o.ret/o.del:0;o.rtoR=o.n?o.rto/o.n:0;o.cm=o.nr?(o.c-o.m)/o.nr:0;o.clsR=o.ret?o.cls/o.ret:0;o.aR=o.ret?o.gA/o.ret:0;return o;}
function weekly(fn,o){const out=[];for(let w=0;w<E.WEEKS;w++)out.push(fn(agg(F(Object.assign({},o,{w0:w,w1:w})))));return out;}
const FAM={exp:{l:'Not what they expected',k:['fit','small','colour'],c:'#0a84ff',d:'Size, laptop fit or colour'},beh:{l:'Changed their mind',k:['multi','mind','gift'],c:'#ff9f0a',d:'Ordered two to compare, no longer needed, gift'},op:{l:'Product or delivery problem',k:['quality','damage','wrong'],c:'#30b0c7',d:'Defect, damaged in delivery, wrong item'}};
const famOf=k=>Object.keys(FAM).find(f=>FAM[f].k.includes(k));
function famShare(A,f){return A.ret?FAM[f].k.reduce((s,k)=>s+(A.rs[k]||0),0)/A.ret:0;}
/* ---------- formatting ---------- */
function inr(x,d){const s=x<0?'−':'';x=Math.abs(x);if(x>=1e7)return s+'₹'+(x/1e7).toFixed(2)+' Cr';if(x>=1e5)return s+'₹'+(x/1e5).toFixed(d===undefined?1:d)+' L';if(x>=1e3)return s+'₹'+(x/1e3).toFixed(0)+'k';return s+'₹'+Math.round(x).toLocaleString('en-IN');}
const rupee=x=>'₹'+Math.round(x).toLocaleString('en-IN');
const r1=x=>'₹'+x.toFixed(2);
const pct=(x,d)=>(x*100).toFixed(d===undefined?1:d)+'%';
const num=x=>Math.round(x).toLocaleString('en-IN');
const pts=x=>(x>=0?'+':'−')+Math.abs(x*100).toFixed(1)+' pts';
const skuName=k=>E.SKUS[k]?E.SKUS[k].name:k;
const srcName=k=>E.CREATIVES[k]?E.CREATIVES[k].short:(E.SRC_LABEL[k]||k);
const sw=c=>`<span class="sw" style="background:${E.COLOURS[c]||'#ccc'}"></span>`;
const team=k=>`<span class="team t-${k}">${esc(TEAMS[k]||k)}</span>`;
const help=t=>`<span class="hint" tabindex="0" data-tip="${esc(t)}">i</span>`;
const SAMPLE='<span class="sample" data-tip="Realistic sample data generated for this prototype. Replace with Breltz pilot data.">Sample data</span>';
const chName={all:'all channels',web:'website',amz:'Amazon',myn:'Myntra'};
const ICO={doc:'<path d="M8 4h8l4 4v12H8z"/><path d="M16 4v4h4M11 12h6M11 16h6"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01"/>',plug:'<path d="M9 3v5M15 3v5M7 8h10v4a5 5 0 01-10 0zM12 17v4"/>',reset:'<path d="M4 4v6h6"/><path d="M5 15a8 8 0 102-8.5L4 10"/>',play:'<path d="M7 5l12 7-12 7z"/>',ff:'<path d="M4 6l8 6-8 6zM12 6l8 6-8 6z"/>',
 down:'<path d="M3 7l6 6 4-4 8 8"/><path d="M21 11v6h-6"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',flask:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/><path d="M7.5 15h9"/>',ok:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',warn:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
 arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',filter:'<path d="M4 5h16l-6 8v5l-4 2v-7z"/>',shield:'<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/><path d="M9 12l2 2 4-4"/>',check:'<path d="M5 12l5 5L20 7"/>',spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>'};
const ico=(n,s,c)=>`<svg class="ic" width="${s||16}" height="${s||16}" viewBox="0 0 24 24" fill="none" stroke="${c||'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[n]}</svg>`;
/* ---------- animated charts (SVG) ---------- */
function hbars(items,o){o=o||{};const W=o.w||560,rh=o.rh||34,lw=o.lw||170,H=items.length*rh+4,max=o.max||Math.max(...items.map(i=>i.v),1e-9);
 let s=`<svg viewBox="0 0 ${W} ${H}" role="img">`;
 items.forEach((it,i)=>{const y=i*rh+2,bw=Math.max(4,(W-lw-100)*Math.max(0,it.v)/max);
  s+=`<g ${it.click?`class="hov" data-act="${it.click}"`:''} data-tip="${esc(it.tip||it.l+': '+(o.fmt?o.fmt(it.v):it.v))}"><text x="0" y="${y+rh/2+4}" class="ax lab">${esc(it.l)}</text>
  <rect x="${lw}" y="${y+9}" width="${W-lw-100}" height="${rh-18}" rx="${(rh-18)/2}" fill="#f2f2f7"/><rect class="bar" style="animation-delay:${i*55}ms" x="${lw}" y="${y+9}" width="${bw}" height="${rh-18}" rx="${(rh-18)/2}" fill="${it.c||'#0a84ff'}"/>
  <text x="${lw+bw+10}" y="${y+rh/2+4}" class="ax val fadein" style="animation-delay:${300+i*55}ms">${o.fmt?o.fmt(it.v):it.v}${it.sub?` <tspan class="sub">${esc(it.sub)}</tspan>`:''}</text></g>`;});
 if(o.mark!==undefined){const x=lw+(W-lw-100)*o.mark/max;s+=`<line x1="${x}" x2="${x}" y1="0" y2="${H}" stroke="#34c759" stroke-dasharray="3 4" stroke-width="1.5"/><text x="${x+5}" y="10" class="ax" style="fill:#248a3d;font-weight:600">${esc(o.markL||'goal')}</text>`;}
 return s+'</svg>';}
function stackBar(parts,o){o=o||{};const tot=parts.reduce((a,p)=>a+p.v,0)||1;
 return `<div class="stack" style="height:${o.h||12}px">${parts.filter(p=>p.v>0).map((p,i)=>`<i style="width:${p.v/tot*100}%;background:${p.c};animation-delay:${i*90}ms" data-tip="${esc(p.l)}: ${o.fmt?o.fmt(p.v):pct(p.v/tot,0)}" ${p.click?`data-act="${p.click}"`:''}></i>`).join('')}</div>`;}
function lines(series,o){o=o||{};const W=o.w||640,H=o.h||220,pl=42,pr=12,pt=16,pb=26,labels=o.labels||E.WEEK_LABELS;
 const all=series.flatMap(s=>s.d.filter(v=>v!=null));let mx=o.max!==undefined?o.max:Math.max(...all,o.target||0)*1.2,mn=o.min!==undefined?o.min:0;if(mx===mn)mx=mn+1;
 const X=i=>pl+(W-pl-pr)*i/(labels.length-1),Y=v=>pt+(H-pt-pb)*(1-(v-mn)/(mx-mn));const uid='g'+Math.random().toString(36).slice(2,7);
 let s=`<svg viewBox="0 0 ${W} ${H}" role="img"><defs>${series.map((se,i)=>`<linearGradient id="${uid}${i}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${se.c}" stop-opacity=".18"/><stop offset="1" stop-color="${se.c}" stop-opacity="0"/></linearGradient>`).join('')}</defs>`;
 if(o.shade!==undefined){const x0=X(o.shade)-(W-pl-pr)/(labels.length-1)/2;s+=`<rect x="${x0}" y="${pt}" width="${W-pr-x0}" height="${H-pt-pb}" fill="#0a84ff" opacity=".04" rx="8"/>`;}
 (o.bands||[]).forEach(b=>{s+=`<rect x="${X(b[0])-9}" y="${pt}" width="${X(b[1])-X(b[0])+18}" height="${H-pt-pb}" fill="#ff9f0a" opacity=".09" rx="6"/><text x="${(X(b[0])+X(b[1]))/2}" y="${pt+12}" text-anchor="middle" class="ax" style="fill:#c93400">sale</text>`;});
 for(let i=0;i<=4;i++){const v=mn+(mx-mn)*i/4,y=Y(v);s+=`<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" class="gl"/><text x="${pl-8}" y="${y+4}" text-anchor="end" class="ax">${o.fmt?o.fmt(v):v.toFixed(0)}</text>`;}
 labels.forEach((l,i)=>{if(i%2===0||i===labels.length-1)s+=`<text x="${X(i)}" y="${H-6}" text-anchor="middle" class="ax">${l}</text>`;});
 if(o.target!==undefined){const y=Y(o.target);s+=`<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" stroke="#34c759" stroke-dasharray="4 5" stroke-width="1.5"/><text x="${W-pr}" y="${y-6}" text-anchor="end" class="ax" style="fill:#248a3d;font-weight:600">${esc(o.targetL||'goal')}</text>`;}
 series.forEach((se,si)=>{const p=se.d.map((v,i)=>v==null?null:[X(i),Y(v)]).filter(Boolean);const d='M'+p.map(q=>q.map(n=>n.toFixed(1)).join(',')).join('L');
  if(!se.dash)s+=`<path class="area" style="animation-delay:${400+si*150}ms" d="${d}L${p[p.length-1][0]},${Y(mn)}L${p[0][0]},${Y(mn)}Z" fill="url(#${uid}${si})"/>`;
  s+=`<path class="ln" style="animation-delay:${si*150}ms" d="${d}" fill="none" stroke="${se.c}" stroke-width="${se.w||2.5}" ${se.dash?'stroke-dasharray="5 5" opacity=".7"':''} stroke-linejoin="round" stroke-linecap="round"/>`;
  se.d.forEach((v,i)=>{if(v!=null)s+=`<circle class="dot" style="animation-delay:${600+i*40}ms" cx="${X(i)}" cy="${Y(v)}" r="3.5" fill="#fff" stroke="${se.c}" stroke-width="2" data-tip="${esc(se.n)} · week of ${labels[i]}: ${o.fmt?o.fmt(v):v}"/>`;});});
 return s+`</svg><div class="legend">${series.map(se=>`<span><i style="background:${se.c}"></i>${esc(se.n)}</span>`).join('')}</div>`;}
function waterfall(steps,o){o=o||{};const W=o.w||680,H=o.h||260,pb=46,pt=22,n=steps.length,bw=W/n;let run=0,mx=0,mn=0;
 const bars=steps.map(s=>{let a,b;if(s.total){a=0;b=s.v;run=s.v;}else{a=run;b=run+s.v;run=b;}mx=Math.max(mx,a,b);mn=Math.min(mn,a,b);return {a,b,s};});
 if(o.ref)mx=Math.max(mx,o.ref.v);const Y=v=>pt+(H-pt-pb)*(1-(v-mn)/((mx-mn)||1));
 let s=`<svg viewBox="0 0 ${W} ${H}" role="img"><line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="#e5e5ea"/>`;
 bars.forEach((b,i)=>{const x=i*bw+bw*.17,w=bw*.66,y1=Y(Math.max(b.a,b.b)),h=Math.max(3,Math.abs(Y(b.a)-Y(b.b)));const c=b.s.c||(b.s.total?'#0a84ff':(b.s.v<0?'#ff8fa3':'#34c759'));
  s+=`<rect class="vbar" style="animation-delay:${i*80}ms" x="${x}" y="${y1}" width="${w}" height="${h}" rx="7" fill="${c}" data-tip="${esc(b.s.l)}: ${o.fmt?o.fmt(b.s.v):b.s.v}"/><text x="${x+w/2}" y="${y1-7}" text-anchor="middle" class="ax val fadein" style="animation-delay:${300+i*80}ms">${o.fmt?o.fmt(b.s.v):b.s.v}</text>`;
  const words=b.s.l.split(' ');const l1=[],l2=[];words.forEach(wd=>{((l1.join(' ')+' '+wd).trim().length<=12&&!l2.length?l1:l2).push(wd);});
  s+=`<text x="${x+w/2}" y="${H-pb+18}" text-anchor="middle" class="ax">${esc(l1.join(' '))}</text><text x="${x+w/2}" y="${H-pb+32}" text-anchor="middle" class="ax">${esc(l2.join(' '))}</text>`;});
 if(o.ref){const y=Y(o.ref.v);s+=`<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="#1d1d1f" stroke-dasharray="5 4" opacity=".6"/><rect x="2" y="${y-19}" width="${o.ref.l.length*6.3+14}" height="17" rx="8.5" fill="#1d1d1f"/><text x="9" y="${y-7}" style="font-size:10.5px;font-weight:600;fill:#fff">${esc(o.ref.l)}</text>`;}
 return s+'</svg>';}
function donut(parts,o){o=o||{};const R=56,r=40,C=2*Math.PI*((R+r)/2);let off=0;const tot=parts.reduce((a,p)=>a+p.v,0)||1;
 let s=`<svg viewBox="0 0 130 130" class="donut">`;parts.forEach((p,i)=>{const len=C*p.v/tot;s+=`<circle class="dseg" style="--len:${len};--gap:${C-len};animation-delay:${i*120}ms" cx="65" cy="65" r="${(R+r)/2}" fill="none" stroke="${p.c}" stroke-width="${R-r}" stroke-dasharray="0 ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 65 65)" data-tip="${esc(p.l)}: ${pct(p.v/tot,0)}"/>`;off+=len;});
 s+=`<text x="65" y="64" text-anchor="middle" class="dnum">${o.center||''}</text><text x="65" y="81" text-anchor="middle" class="ax">${o.sub||''}</text></svg>`;
 return `<div class="donutwrap">${s}<div class="legend col">${parts.map(p=>`<span><i style="background:${p.c}"></i>${esc(p.l)} <b>${pct(p.v/tot,0)}</b></span>`).join('')}</div></div>`;}
/* Apple-style activity ring: value vs goal */
function ring(o){const R=46,C=2*Math.PI*R,f=Math.max(0,Math.min(1,o.frac));
 return `<svg viewBox="0 0 110 110" class="ring"><circle cx="55" cy="55" r="${R}" fill="none" stroke="${o.track||'#f2f2f7'}" stroke-width="11"/>
 <circle class="ringv" cx="55" cy="55" r="${R}" fill="none" stroke="${o.c}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-off="${C*(1-f)}" transform="rotate(-90 55 55)"/>
 ${o.goal!==undefined?`<circle cx="${55+R*Math.sin(2*Math.PI*o.goal)}" cy="${55-R*Math.cos(2*Math.PI*o.goal)}" r="4" fill="#fff" stroke="#1d1d1f" stroke-width="2"/>`:''}</svg>`;}
function dots(n,labels){return `<span class="dots" data-tip="${esc(labels.map((l,i)=>(i<n?'✓ ':'○ ')+l).join(' · '))}">${labels.map((l,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`;}
/* ---------- motion: count-up numbers + ring fills after each render ---------- */
const reduce=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function animate(root){root=root||document;
 root.querySelectorAll('.ringv').forEach(c=>{requestAnimationFrame(()=>requestAnimationFrame(()=>{c.style.strokeDashoffset=c.dataset.off;}));});
 if(reduce())return;
 root.querySelectorAll('.cu').forEach(el=>{if(el.dataset.done)return;el.dataset.done=1;const t=el.textContent,m=t.match(/-?[\d,]*\.?\d+/);if(!m)return;
  const raw=m[0],target=parseFloat(raw.replace(/,/g,'')),dec=(raw.split('.')[1]||'').length,pre=t.slice(0,m.index),post=t.slice(m.index+raw.length),comma=raw.includes(',');
  const t0=performance.now(),dur=900;function step(now){const k=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-k,3),v=target*e;let s=v.toFixed(dec);if(comma)s=Number(s).toLocaleString('en-IN',{minimumFractionDigits:dec,maximumFractionDigits:dec});el.textContent=pre+s+post;if(k<1)requestAnimationFrame(step);}
  el.textContent=pre+(0).toFixed(dec)+post;requestAnimationFrame(step);});}
/* ---------- UI primitives ---------- */
function toast(msg){const t=document.createElement('div');t.className='toast';t.innerHTML=`<i>${ico('check',12,'#fff')}</i><span>${msg}</span>`;$('#toasts').appendChild(t);setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),400);},3000);}
function openPanel(title,sub,body,foot){$('#pTitle2').innerHTML=title;$('#pSub2').innerHTML=sub||'';$('#pBody').innerHTML=body;$('#pFoot').innerHTML=foot||'';$('#pFoot').style.display=foot?'flex':'none';$('#pBody').scrollTop=0;$('#panel').classList.add('on');$('#scrim').classList.add('on');animate($('#panel'));}
function closePanel(){S.panelAd=null;$('#panel').classList.remove('on');if(!$('#modal').classList.contains('on'))$('#scrim').classList.remove('on');}
function openModal(title,body,foot,wide){$('#mTitle').innerHTML=title;$('#mBody').innerHTML=body;$('#mFoot').innerHTML=foot;$('#modal').classList.toggle('wide',!!wide);$('#modal').classList.add('on');$('#scrim').classList.add('on');}
function closeModal(){$('#modal').classList.remove('on');if(!$('#panel').classList.contains('on'))$('#scrim').classList.remove('on');}
document.addEventListener('mouseover',e=>{const t=e.target.closest('[data-tip]'),tip=$('#tip');if(!tip)return;if(!t){tip.classList.remove('on');return;}tip.innerHTML=t.getAttribute('data-tip');tip.classList.add('on');});
document.addEventListener('mousemove',e=>{const tip=$('#tip');if(!tip||!tip.classList.contains('on'))return;let x=e.clientX+14,y=e.clientY+16;const w=tip.offsetWidth,h=tip.offsetHeight;if(x+w>innerWidth-8)x=e.clientX-w-12;if(y+h>innerHeight-8)y=e.clientY-h-12;tip.style.left=x+'px';tip.style.top=y+'px';});
const ACT={};function on(n,fn){ACT[n]=fn;}
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;const [n,...a]=el.getAttribute('data-act').split('|');if(ACT[n]){e.preventDefault();e.stopPropagation();ACT[n](...a,el);}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#modal').classList.contains('on'))closeModal();else closePanel();$('#side').classList.remove('open');}
 if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-act]:not(button)')){e.preventDefault();e.target.click();}});
on('closePanel',()=>closePanel());on('closeModal',()=>closeModal());on('scrim',()=>{closeModal();closePanel();$('#side').classList.remove('open');});
function logL(t,k){S.log.unshift({t,k:k||'info',when:new Date().toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})});save();}
function addAction(o){const id='A'+String(S.actions.length+1).padStart(2,'0');const a=Object.assign({id,status:'todo',created:new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short'})},o);S.actions.unshift(a);logL(`Fix started — ${o.title}`,'act');save();return a;}

