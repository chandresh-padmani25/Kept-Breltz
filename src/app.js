/* Kept — shell, Home, Fixes, guided Fix page (4 steps + next-step bar), tests */
const PAGES={home:['Home'],fixes:['Fixes'],issue:['Fix'],insights:['Insights'],teams:['Teams'],progress:['Progress']};
const NAV=['home','fixes','insights','teams','progress'];
const ICON={home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',fixes:'<path d="M14.7 6.3a4 4 0 00-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 005.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
 insights:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',teams:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.2A5 5 0 0121 19"/>',progress:'<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>'};
const TABS={insights:[['reasons','Why returns happen'],['ads','Ads that pay'],['listings','Listings & claims']],teams:[['care','Customer care'],['stock','Returned stock'],['tasks','Tasks & tests']]};
const FB={home:['period','ch','sku'],fixes:['period'],issue:['period'],'insights:reasons':['period','ch','sku'],'insights:ads':['period','sku'],'insights:listings':['period'],progress:['period','ch','sku']};
const MOREF={home:1,'insights:reasons':1,'insights:ads':1,progress:1};
const FOPT={ch:[['all','All channels'],['web','Website'],['amz','Amazon'],['myn','Myntra']],sku:[['all','All products'],...Object.entries(E.SKUS).map(([k,s])=>[k,s.name])],cust:[['all','All customers'],['new','First-time buyers'],['rep','Repeat buyers']],pay:[['all','All payments'],['pre','Paid online'],['cod','Cash on delivery']]};
const pkey=()=>S.page==='insights'||S.page==='teams'?S.page+':'+S.tab[S.page]:S.page;
function shellV3(){const logo=`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1 12H7z"/><path d="M9 8V6a3 3 0 016 0v2"/><path d="M9.5 14l2 2 3.5-3.5"/></svg>`;
 return `<div class="app"><aside class="side" id="side"><div class="brand"><div class="logo">${logo}</div><div><b>${CFG.product.name}</b><small>${CFG.product.tagline}</small></div></div>
 <div class="ws"><i></i>${CFG.product.client}</div>
 <nav class="nav">${NAV.map(k=>`<button id="nav-${k}" data-act="nav|${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>${PAGES[k][0]}<span class="bd" id="bd-${k}" hidden></span></button>`).join('')}</nav>
 <div class="sfoot"><button data-act="summary">${ico('doc')} Team summary</button><button data-act="help">${ico('help')} How it works</button><button data-act="sources">${ico('shield')} Data & checks</button><button data-act="reset">${ico('reset')} Reset demo</button></div></aside>
 <div class="main"><header class="top" id="top"><button class="burger" data-act="burger" aria-label="Open menu">☰</button><div class="crumb" id="crumb"></div><div class="grow"></div>
 <select class="sel" id="teamSel" aria-label="View for team" onchange="ACT.setTeam(this.value)"><option value="all">Everyone</option>${Object.entries(TEAMS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select>${SAMPLE}</header>
 <main class="content" id="content"></main></div></div>
 <div class="scrim" id="scrim" data-act="scrim"></div>
 <aside class="panel" id="panel" role="dialog" aria-modal="true"><div class="ph"><div style="min-width:0"><h2 id="pTitle2"></h2><div id="pSub2" class="flex" style="margin-top:8px"></div></div><button class="x" data-act="closePanel" aria-label="Close">×</button></div><div class="pb" id="pBody"></div><div class="pf" id="pFoot"></div></aside>
 <div class="modal" id="modal" role="dialog" aria-modal="true"><div class="ph"><h2 id="mTitle"></h2><button class="x" data-act="closeModal" aria-label="Close">×</button></div><div class="pb" id="mBody"></div><div class="pf" id="mFoot"></div></div>
 <div class="nextbar" id="nextbar"></div><div class="toasts" id="toasts" aria-live="polite"></div><div class="tip" id="tip"></div>`;}
function fbar(){const keys=FB[pkey()]||[];if(!keys.length)return '';const mk=MOREF[pkey()]?['cust','pay']:[];const dirty=[...keys,...mk].some(k=>String(S.f[k])!==String(DEF_F[k]));const moreOn=S.moreF||mk.some(k=>S.f[k]!=='all');
 const sel=k=>`<select class="sel ${String(S.f[k])!==String(DEF_F[k])?'on':''}" aria-label="${k}" onchange="ACT.filt('${k}',this.value)">${FOPT[k].map(o=>`<option value="${o[0]}" ${String(S.f[k])===String(o[0])?'selected':''}>${o[1]}</option>`).join('')}</select>`;
 return `<div class="fbar">${keys.includes('period')?`<div class="seg">${[[4,'4 weeks'],[8,'8 weeks'],[12,'12 weeks']].map(o=>`<button class="${S.f.period===o[0]?'on':''}" data-act="filt|period|${o[0]}">${o[1]}</button>`).join('')}</div>`:''}
 ${keys.filter(k=>k!=='period').map(sel).join('')}${mk.length?(moreOn?`<span class="more">${mk.map(sel).join('')}</span>`:`<button class="btn sm" data-act="moreF">${ico('filter',14)} More filters</button>`):''}
 ${dirty?'<button class="link" data-act="clearF">Clear</button>':''}</div>`;}
let _iss=null,_issK='';function ISS(){const k=per()+JSON.stringify([S.tests,S.fast,S.seen,S.started,S.actions.length]);if(k!==_issK){_iss=issues();_issK=k;}return _iss;}
function renderV3(){const p=S.page;document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('on',b.id==='nav-'+(p==='issue'?'fixes':p)));
 $('#teamSel').value=S.team;$('#teamSel').classList.toggle('on',S.team!=='all');
 const fn={home:pHome,fixes:pFixes,issue:pIssue,insights:pInsights,teams:pTeams,progress:pProgress}[p];
 $('#content').innerHTML=`<div class="page">${fn()}</div>`;$('#crumb').textContent=p==='issue'?(ISS().find(x=>x.id===S.issue)||{}).head||'Fix':PAGES[p][0];
 badges();nextBar();animate($('#content'));reveal();if(p==='progress')ACT.calc();save();}
function badgesV3(){const I=ISS().filter(d=>d.stage<3).length,care=CARE.filter(t=>!S.cx[t.id]).length,ready=Object.values(S.tests).filter(t=>t.status==='ready').length;
 const set=(k,n,mute)=>{const b=$('#bd-'+k);if(!b)return;b.hidden=!n;b.textContent=n;b.classList.toggle('n',!!mute);};set('fixes',I);set('teams',care+ready,false);}
function reveal(){if(!('IntersectionObserver' in window)){$$('.reveal').forEach(e=>e.classList.add('in'));return;}
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');animate(e.target);io.unobserve(e.target);}}),{rootMargin:'0px 0px -40px 0px'});$$('.reveal').forEach(e=>io.observe(e));}
window.addEventListener('scroll',()=>{const t=$('#top');if(t)t.classList.toggle('scrolled',scrollY>40);
 if(S.page==='issue'){let cur=0;['s1','s2','s3','s4'].forEach((id,i)=>{const el=document.getElementById(id);if(el&&el.getBoundingClientRect().top<200)cur=i;});$$('.stepnav button').forEach((b,i)=>b.classList.toggle('on',i===cur));}},{passive:true});
on('nav',(p,tab)=>{S.page=p;if(typeof tab==='string'&&tab)S.tab[p]=tab;closePanel();closeModal();$('#side').classList.remove('open');$('#scrim').classList.remove('on');window.scrollTo({top:0});render();});
on('tab',(p,t)=>{S.tab[p]=t;render();});
ACT.filt=(k,v)=>{S.f[k]=k==='period'?+v:v;const y=scrollY;render();scrollTo(0,y);};
on('moreF',()=>{S.moreF=true;render();});on('clearF',()=>{S.f=Object.assign({},DEF_F);S.moreF=false;render();toast('Filters cleared');});
ACT.setTeam=v=>{S.team=v;render();toast(v==='all'?'Showing everything':`Showing what ${TEAMS[v]} owns`);};
on('burger',()=>{$('#side').classList.toggle('open');$('#scrim').classList.toggle('on');});
on('reset',()=>{openModal('Reset the demo?','<p style="margin:0;color:var(--ink2)">This clears started fixes, tests, customer-care outcomes and notes saved in this browser. The data itself stays the same.</p>','<button class="btn" data-act="closeModal">Cancel</button><button class="btn danger" data-act="doReset">Reset</button>');});
on('doReset',()=>{Object.assign(S,{actions:[],tests:{},log:[],cx:{},fast:{},shifts:[],rules:[],seen:{},started:{},team:'all',page:'home'});S.f=Object.assign({},DEF_F);save();closeModal();_issK='';render();toast('Demo reset');});
/* ---------------- HOME ---------------- */
const saleIn=(a,b)=>E.SALE_WEEKS.some(w=>w>=a&&w<=b);
function prevScope(o){const P=per();return 2*P<=E.WEEKS?agg(F(Object.assign({},o,{w0:E.WEEKS-2*P,w1:E.WEEKS-P-1}))):null;}
function famLeak(rows){const o={exp:0,beh:0,op:0};rows.forEach(r=>{if(r.ret)o[famOf(r.reason)]+=delta(r);});return o;}
function rcard(o){return `<div class="card rcard">${ring({frac:o.frac,c:o.c,goal:o.goal})}<div style="min-width:0"><div class="l">${o.l}${o.h?help(o.h):''}</div><div class="v cu">${o.v}</div><div class="s">${o.s}</div>${o.chg?`<span class="chg ${o.cg}">${o.chg}</span>`:''}</div></div>`;}
function pHome(){const P=per(),ch=S.f.ch==='all'?'web':S.f.ch,rows=F(),sc=agg(F({ch})),all=agg(rows),pv=prevScope({ch}),pall=prevScope({});
 const fl=famLeak(rows),rto=all.rtoCost,tot=fl.exp+fl.beh+fl.op+rto,exp=famShare(sc,'exp'),op=famShare(sc,'op');
 const I=ISS().filter(d=>S.team==='all'||d.team===S.team),focus=I.find(d=>d.stage<5&&!d.page)||I[0];const nrW=all.nr/P,pnr=pall?pall.nr/P:null,saleBefore=saleIn(E.WEEKS-2*P,E.WEEKS-P-1);
 const chg=(a,b,lowGood,f)=>a==null?'':`${(b-a)>=0?'▲':'▼'} ${f(Math.abs(b-a))} vs previous ${P} wks`;
 const leg=[['exp',FAM.exp.l,fl.exp,FAM.exp.c,FAM.exp.d,'goReasons|exp'],['beh',FAM.beh.l,fl.beh,FAM.beh.c,FAM.beh.d,'goReasons|beh'],['op',FAM.op.l,fl.op,FAM.op.c,FAM.op.d,'nav|teams|stock'],['rto','Never delivered',rto,'#aeaeb2','Cash on delivery refused or unreachable','openIssue|D8']];
 const changes=pv?[['Return rate · '+chName[ch],pv.rr,sc.rr],['Commuter laptop-fit returns',rateRange(isCMTweb,E.WEEKS-2*P,E.WEEKS-P-1,'fit'),rateRange(isCMTweb,E.WEEKS-P,E.WEEKS-1,'fit')],['Dusty Rose colour returns',rateRange(r=>isCMTweb(r)&&r.col==='Dusty Rose',E.WEEKS-2*P,E.WEEKS-P-1,'colour'),rateRange(r=>isCMTweb(r)&&r.col==='Dusty Rose',E.WEEKS-P,E.WEEKS-1,'colour')],['Never delivered · '+chName[ch],pv.rtoR,sc.rtoR]]:null;
 const stageIdx=focus?Math.min(4,Math.max(1,focus.stage-1)):1;const J=['Problem','Why','Fix','Proven'];
 const done=Object.values(S.tests).filter(t=>t.status==='done'),gained=done.reduce((s,t)=>s+t.res.dW,0);
 return `<h1 class="headline">Returns are costing Breltz <em class="cu">${inr(tot/P)}</em> of profit every week.</h1>
 <p class="lede">In the last ${P} weeks, <b>${pct(sc.rr)}</b> of delivered ${chName[ch]} orders came back — the goal is under 12%. <b>${pct(exp,0)}</b> of these customers said the bag wasn't what they expected. Only ${pct(op,0)} were quality or delivery problems.</p>
 ${fbar()}
 <div class="rings">
 ${rcard({l:'Return rate · '+chName[ch],h:'Of the orders customers received, how many they sent back. Undelivered orders are not included.',frac:sc.rr/.3,goal:.12/.3,c:sc.rr<=.12?'#34c759':'#ff3b30',v:pct(sc.rr),s:'Goal: under 12%',chg:pv?chg(pv.rr,sc.rr,1,x=>pts(x).slice(1)):'',cg:pv&&sc.rr<=pv.rr?'good':'bad'})}
 ${rcard({l:'Profit margin',h:'Profit after product cost, shipping, returns, undelivered orders and ads — as a share of the sales we keep.',frac:all.cm/.25,goal:.18/.25,c:'#0a84ff',v:pct(all.cm),s:'Goal: 18% or more',chg:pall?chg(pall.cm,all.cm,0,x=>pts(x).slice(1)):'',cg:pall&&all.cm>=pall.cm?'good':'bad'})}
 ${rcard({l:'Sales kept a week',h:'Sales after returns and undelivered orders. We must cut returns while this keeps growing.',frac:pnr?Math.min(1,nrW/Math.max(nrW,pnr)):1,c:'#5e5ce6',v:inr(nrW),s:'Growth check',chg:pnr?`${nrW>=pnr?'▲':'▼'} ${Math.abs((nrW/pnr-1)*100).toFixed(1)}%${saleBefore?' · earlier period had the sale':''}`:'',cg:pnr&&(nrW>=pnr)?'good':saleBefore?'mute':'bad'})}
 ${rcard({l:'Never delivered',h:'Orders that never reached the customer — mostly cash on delivery. A separate problem with separate fixes.',frac:sc.rtoR/.2,c:'#aeaeb2',v:pct(sc.rtoR),s:'Tracked separately from returns',chg:pv?chg(pv.rtoR,sc.rtoR,1,x=>pts(x).slice(1)):'',cg:pv&&sc.rtoR<=pv.rtoR?'good':'bad'})}
 </div>
 ${focus?`<div class="card focus mt2 reveal"><div class="eyebrow blue">Fix this first</div><h2>${esc(focus.head)}</h2><p>${esc(focus.short)}</p>
 <div class="figs"><div><small>${esc(focus.costL)}</small><b class="cu">${inr(focus.cost)}</b><small>a week</small></div><div><small>Over a year</small><b class="cu">${inr(focus.cost*52)}</b></div><div><small>Owner</small><div style="margin-top:8px">${team(focus.team)}</div></div></div>
 <div class="journey">${J.map((j,i)=>`${i?`<b class="${i<stageIdx?'on':''}"></b>`:''}<span class="${i<stageIdx-1||focus.stage>=5?'on':i===stageIdx-1?'cur':''}"><i>${i<stageIdx-1||focus.stage>=5?'✓':i+1}</i>${j}</span>`).join('')}</div>
 <div class="flex"><button class="btn pri lg" data-act="openIssue|${focus.id}">${focus.stage>=3?'Continue this fix':'Start this fix'} ${ico('arrow',16)}</button><button class="btn ghost" data-act="nav|fixes">See all fixes</button></div></div>`:''}
 <div class="card mt reveal"><div class="hd"><div><h3>Where the profit goes</h3><div class="cap">${inr(tot/P)} a week · tap a part to see what's behind it</div></div></div>
 ${stackBar(leg.map(l=>({l:l[1],v:l[2],c:l[3],click:l[5]})),{h:12,fmt:v=>inr(v/P)+' a week'})}
 <div class="tiles">${leg.map(l=>`<button data-act="${l[5]}"><div class="t"><i style="background:${l[3]}"></i>${l[1]}</div><div class="a">${inr(l[2]/P)} <span>${pct(l[2]/tot,0)}</span></div><div class="d">${l[4]}</div></button>`).join('')}</div></div>
 <div class="grid g64 mt reveal"><div><div class="flex between" style="margin:8px 4px 12px"><h3 style="margin:0;font-family:var(--display);font-size:21px;letter-spacing:-.02em">Up next</h3><button class="link" data-act="nav|fixes">All ${I.length} fixes ${ico('arrow',14)}</button></div>
 <div class="list">${I.filter(d=>d!==focus).slice(0,4).map((d,i)=>fixRow(d,i+2)).join('')||'<div class="empty">Nothing else for this team.</div>'}</div></div>
 <div class="grid" style="align-content:start"><div class="card"><h3>What changed</h3><div class="cap">Last ${P} weeks vs the ${P} before</div>
 ${changes?changes.map(c=>{const d=c[2]-c[1];return `<div class="flex between" style="padding:11px 0;border-top:1px solid var(--line);flex-wrap:nowrap"><span style="font-size:14px">${c[0]}</span><span class="chg ${d<=0?'good':'bad'}" style="margin:0;white-space:nowrap">${pct(c[1])} → ${pct(c[2])}</span></div>`;}).join(''):'<div class="muted small">Choose 4 or 8 weeks to compare with the previous period.</div>'}</div>
 <div class="card"><h3>Progress</h3><div class="cap">Fixes proven by a fair test</div><div class="stats"><div class="stat"><small>Fixes started</small><b>${S.actions.length}</b></div><div class="stat"><small>Profit gained</small><b style="color:${gained?'var(--green)':'var(--ink3)'}">${gained?'+'+inr(gained):'—'}</b></div></div>
 <button class="btn mt" style="width:100%;justify-content:center" data-act="nav|progress">See progress to goals</button></div></div></div>`;}
on('goReasons',f=>{S.page='insights';S.tab.insights='reasons';S.famF=f;window.scrollTo({top:0});render();});
function fixRow(d,n){return `<div class="row ${d.stage>=5?'done':''}" tabindex="0" role="button" data-act="${d.page?`nav|${d.page}|${d.tabTo}`:'openIssue|'+d.id}"><div class="n">${d.stage>=5?ico('check',14,'#fff'):n}</div>
 <div><h4>${esc(d.title)}</h4><div class="meta">${team(d.team)}<span class="small muted">${d.status}</span>${dots(d.stage,STAGES)}</div></div>
 <div class="cost"><b>${inr(d.cost)}</b><small>${esc(d.costL)} / wk</small></div><svg class="chev" width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 2l6 6-6 6"/></svg></div>`;}
/* ---------------- FIXES ---------------- */
function pFixes(){const st=S.fixSt||'all';const all=ISS().filter(d=>S.team==='all'||d.team===S.team),I=all.filter(d=>st==='all'||(st==='new'&&d.stage<=2)||(st==='prog'&&d.stage>=3&&d.stage<5)||(st==='done'&&d.stage===5));
 return `<h1 class="ptitle">Fixes</h1><p class="psub">Every problem we found, ranked by the profit it costs each week. Open one and follow <b>four steps</b>: the problem, why it happens, the fix, and the proof.</p>
 <div class="flex between" style="margin:-6px 0 20px"><div class="seg">${[['all','All'],['new','Not started'],['prog','In progress'],['done','Proven']].map(x=>`<button class="${st===x[0]?'on':''}" data-act="fixSt|${x[0]}">${x[1]} <span class="muted">${x[0]==='all'?all.length:all.filter(d=>(x[0]==='new'&&d.stage<=2)||(x[0]==='prog'&&d.stage>=3&&d.stage<5)||(x[0]==='done'&&d.stage===5)).length}</span></button>`).join('')}</div>${fbar().replace('class="fbar"','class="fbar" style="margin:0"')}</div>
 <div class="list">${I.map((d,i)=>fixRow(d,i+1)).join('')||'<div class="empty">Nothing here yet.</div>'}</div>
 <p class="small muted" style="margin:16px 4px">A fix only counts as proven when a fair test shows it reduced returns <i>and</i> protected sales.</p>`;}
on('fixSt',s=>{S.fixSt=s;render();});
/* ---------------- FIX PAGE (4 steps) ---------------- */
on('openIssue',id=>{const d=ISS().find(x=>x.id===id);if(d&&d.page){ACT.nav(d.page,d.tabTo);return;}S.issue=id;S.seen[id]=1;S.moreQ=false;_issK='';S.page='issue';closePanel();closeModal();window.scrollTo({top:0});render();});
function segRows(c){return L.filter(r=>r.w>=E.WEEKS-(c.win||per())&&c.seg(r));}
function blk(id,n,title,body){return `<section class="block reveal" id="${id}"><div class="blabel"><span>STEP ${n}</span><h2>${title}</h2></div><div class="card">${body}</div></section>`;}
function pIssue(){const d=ISS().find(x=>x.id===S.issue)||ISS()[0],c=IC[d.id];if(!c){S.page='fixes';return pFixes();}
 const A=agg(segRows(c)),B=agg(L.filter(r=>r.w>=E.WEEKS-(c.win||per())&&c.cmp(r)));const t=d.test&&S.tests[d.test];const acts=c.acts.filter(a=>S.started[d.id+':'+a[0]]).length;
 const steps=[['s1','The problem',1],['s2','Why it happens',d.stage>=2],['s3','The fix',acts>0||!!t],['s4','The proof',t&&t.status==='done']];
 return `<button class="back" data-act="nav|fixes">${ico('back',16)} Fixes</button>
 <div class="fixhead"><div><div class="flex">${team(d.team)}<span class="pill ${d.stage>=5?'ok':d.stage>=3?'info':'mute'}">${d.status}</span></div><h1>${esc(d.head)}</h1><div class="sh">${esc(d.title)}</div></div>
 <div class="bigcost"><b class="cu">${inr(d.cost)}</b><small>${esc(d.costL)} a week<br>about ${inr(d.cost*52)} a year</small></div></div>
 <nav class="stepnav">${steps.map((s,i)=>`<button class="${s[2]?'done':''} ${i===0?'on':''}" data-act="jump|${s[0]}"><b>${s[2]?'✓':i+1}</b>${s[1]}</button>`).join('')}</nav>
 ${secProblem(d,c,A,B)}${secWhy(d,c,A,B)}${secFix(d,c)}${secProof(d)}`;}
on('jump',id=>{const el=document.getElementById(id);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});});
function secProblem(d,c,A,B){let ser,title;const o={ch:'all',sku:'all',cust:'all',pay:'all'};
 if(c.rto){title='Share of shipped orders never delivered';ser=[{n:'Cash on delivery',c:'#ff3b30',d:weekly(a=>a.rtoR*100,Object.assign({},o,{fn:c.seg}))},{n:c.cmpL,c:'#aeaeb2',dash:1,d:weekly(a=>a.rtoR*100,Object.assign({},o,{fn:c.cmp}))}];}
 else if(!c.key){title='Website returns with a clear reason';ser=[{n:'Returns with a clear reason',c:'#0a84ff',d:weekly(a=>a.clsR*100,Object.assign({},o,{fn:c.seg}))}];}
 else{title=`"${E.RL[c.key]}" returns, % of delivered orders`;ser=[{n:'This problem',c:'#ff3b30',d:weekly(a=>a.del?(a.rs[c.key]||0)/a.del*100:0,Object.assign({},o,{fn:c.seg}))},{n:c.cmpL,c:'#aeaeb2',dash:1,d:weekly(a=>a.del?(a.rs[c.key]||0)/a.del*100:0,Object.assign({},o,{fn:c.cmp}))}];
}
 const top=Object.entries(A.rs).sort((x,y)=>y[1]-x[1])[0],P=c.win||per();
 const stats=c.rto?`<div class="stat"><small>Never delivered</small><b class="cu" style="color:var(--red)">${pct(A.rtoR)}</b></div><div class="stat"><small>${esc(c.cmpL)}</small><b class="cu">${pct(B.rtoR)}</b></div><div class="stat"><small>Orders a week</small><b class="cu">${num(A.rto/P)}</b></div><div class="stat"><small>Wasted shipping each</small><b>₹${E.COST.fwd+E.COST.rtoBack}</b></div>`
  :`<div class="stat"><small>Returned</small><b class="cu" style="color:var(--red)">${pct(A.rr)}</b></div><div class="stat"><small>${esc(c.cmpL)}</small><b class="cu">${pct(B.rr)}</b></div><div class="stat"><small>Came back unused</small><b class="cu">${pct(A.aR,0)}</b></div><div class="stat"><small>Main reason</small><b style="font-size:17px;line-height:1.5">${top?E.RL[top[0]]:'—'}</b></div>`;
 let cost='';if(!c.rto){const rets=segRows(c).filter(r=>r.ret&&(!c.keys.length||c.keys.includes(r.reason)));const n=rets.length||1,p={m:0,f:0,v:0,q:0,g:0};
  rets.forEach(r=>{p.m+=E.keptMargin(r);if(r.ch==='web'){p.f+=E.COST.fwd+(r.pay==='pre'?E.COST.gateway*r.net:0);p.v+=r.rev;}else p.v+=E.COST.mktReverse;p.q+=E.COST.qc;p.g+=(r.grade==='B'?E.COST.refurb:0)+(r.grade==='C'?E.COST.markdown*r.price:0);});
  cost=`<details><summary>What one return costs us — ${rupee((p.m+p.f+p.v+p.q+p.g)/n)}</summary><div>${hbars([{l:'Profit lost on the sale',v:p.m/n,c:'#0a84ff'},{l:'Shipping to the customer',v:p.f/n,c:'#5e5ce6'},{l:'Pickup from the customer',v:p.v/n,c:'#ff9f0a'},{l:'Quality check & repack',v:p.q/n,c:'#ffcc00'},{l:'Repair or 40% discount',v:p.g/n,c:'#ff375f'}],{fmt:rupee,w:820,lw:200})}<div class="small muted">Based on ${num(rets.length/P)} returns a week. Cost inputs are sample values until Finance shares actuals.</div></div></details>`;}
 return blk('s1',1,'The problem',`<p class="inshort">${esc(d.short)}</p><div class="stats">${stats}</div><h3 class="mt2" style="font-size:16px">${title}</h3><div class="chart" style="margin-top:10px">${lines(ser,{fmt:v=>v.toFixed(0)+'%',bands:[[6,7]],shade:E.WEEKS-per(),h:240,w:920})}</div>${cost}`);}
function secWhy(d,c,A){const P=promises();let h=`<p class="inshort">${esc(c.why)}</p>`;const pr=(c.prom||[]).map(id=>P.find(p=>p.id===id)).filter(Boolean);
 if(pr.length)h+=pr.map(p=>`<div class="vs"><div class="p"><small>We promise · ${esc(p.where)}</small>${esc(p.claim)}</div><div class="t"><small>The customer gets</small>${esc(p.truth)}</div></div>`).join('');
 if(A.ret&&!c.rto&&c.keys.length)h+=`<div class="grid g2 mt2"><div><h3 style="font-size:16px;margin-bottom:12px">Why these customers return</h3>${hbars(Object.entries(A.rs).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>({l:E.RL[k],v:v/A.ret,c:E.RCOL[k]})),{fmt:v=>pct(v,0),w:460,lw:170})}</div>
  <div><h3 style="font-size:16px;margin-bottom:12px">Condition of returned bags</h3>${donut([{l:'Unused — resold as new',v:A.gA,c:'#34c759'},{l:'Needs repair',v:A.gB,c:'#ff9f0a'},{l:'Sold at 40% off',v:A.gC,c:'#ff375f'}],{center:pct(A.aR,0),sub:'unused'})}
  <p class="small muted" style="margin-top:14px">${A.aR>.7?'Most bags come back unused. That points to an expectation problem, not a quality problem.':'Mixed condition — check quality and delivery damage too.'}</p></div></div>`;
 const q=segRows(c).filter(r=>r.ret&&r.ticket>=0&&(!c.keys.length||c.keys.includes(r.reason)));const show=q.slice(-(S.moreQ?8:3)).reverse();
 if(show.length)h+=`<h3 class="mt2" style="font-size:16px">In customers' words <span class="muted small" style="font-weight:400">· ${num(q.length)} linked messages</span></h3><div style="margin-top:6px">${show.map(quote).join('')}</div>${q.length>3?`<button class="link" data-act="moreQ">${S.moreQ?'Show fewer':'Show more messages'}</button>`:''}`;
 if(['D1','D2','D3'].includes(d.id)){const k=c.key;const rows=['c1','c2','c3','c4','c8','google','infl','wa','direct'].map(s=>{const a=agg(L.filter(r=>inP(r)&&isCMTweb(r)&&r.src===s&&r.tag));return {s,a,v:a.del?(a.rs[k]||0)/a.del:0};}).filter(x=>x.a.del>=15).sort((a,b)=>b.v-a.v);
  h+=`<h3 class="mt2" style="font-size:16px">Which ads these returns come from</h3><div class="cap" style="color:var(--ink3);font-size:14px;margin:4px 0 12px">"${E.RL[k]}" returns per ad, Commuter website orders</div>${hbars(rows.map(x=>({l:srcName(x.s),v:x.v,c:x.s===c.src?'#ff3b30':'#c7c7cc',sub:`${num(x.a.del)} orders`})),{fmt:v=>pct(v),w:920,lw:200})}
  <details><summary>How sure are we?</summary><div class="small muted">Only orders we can link to an ad for certain (tracked link or discount code) are counted here — about 45% of Meta orders. The rest are estimated. Before moving budget permanently, a test with separate tracked links confirms the result.</div></details>`;}
 if(d.id==='D7')h+=`<h3 class="mt2" style="font-size:16px;margin-bottom:12px">What customers pick in today's return form</h3>${hbars(E.DROPDOWN.map((x,i)=>({l:x,v:segRows(c).filter(r=>r.ret&&r.dd===i).length,c:i===0||i===4?'#c7c7cc':'#5e5ce6'})),{fmt:num,w:920,lw:200})}`;
 if(d.id==='D8')h+=`<h3 class="mt2" style="font-size:16px;margin-bottom:12px">Never delivered, by area</h3>${hbars(E.ZONES.map(z=>{const a=agg(segRows(c).filter(r=>r.zone===z[0]));return {l:z[0],v:a.rtoR,sub:`${num(a.n)} orders`,c:'#ff3b30'};}),{fmt:v=>pct(v),w:920,lw:200})}`;
 return blk('s2',2,'Why it happens',h);}
function quote(r){return `<div class="quote"><q>${esc(E.TICKETS[r.reason][r.ticket])}</q><div class="m"><span class="pill mute">#BRZ${r.oid}</span><span class="pill mute">${r.tch}</span><span class="pill mute">${sw(r.col)}${skuName(r.sku)} · ${r.col}</span>${r.src.startsWith('c')?`<span class="pill info">From: ${esc(srcName(r.src))}</span>`:''}<span class="pill ${r.grade==='A'?'ok':'warn'}">${r.grade==='A'?'Returned unused':'Returned used/damaged'}</span></div></div>`;}
on('moreQ',()=>{S.moreQ=!S.moreQ;const y=scrollY;render();scrollTo(0,y);});
function secFix(d,c){const all=c.acts.every(a=>S.started[d.id+':'+a[0]]);
 let h=`<div class="flex between" style="margin-bottom:6px"><p class="inshort" style="margin:0">Do these ${c.acts.length} things, then prove they work.</p>${all?'<span class="pill ok">All started</span>':`<button class="btn pri" data-act="startAll|${d.id}">Start all ${c.acts.length}</button>`}</div>`;
 h+=c.acts.map(a=>{const k=d.id+':'+a[0],done=!!S.started[k];return `<div class="todo ${done?'on':''}"><div class="ck">${done?ico('check',14,'#fff'):''}</div><div><b>${esc(a[1])}</b><div class="why">${esc(a[3])}</div><div class="flex" style="margin-top:8px;gap:12px">${team(a[2])}${a[4]?`<span class="small muted">Proved by: ${esc(CFG.tests[a[4]].title)}</span>`:''}</div></div>
 <div>${done?'<span class="small" style="color:var(--green);font-weight:600">Started</span>':a[0]==='budget'?`<button class="btn sm" data-act="budget|c1|c4">Move budget</button>`:`<button class="btn sm" data-act="startAct|${d.id}|${a[0]}">${a[0]==='care'?'Send':'Start'}</button>`}</div></div>`;}).join('');
 if(d.test){const t=S.tests[d.test],x=T(d.test);h+=`<div class="callout ${t?'ok':'blue'} mt"><div class="flex between" style="flex-wrap:nowrap;align-items:flex-start;gap:16px"><div><b>Prove it: ${esc(x.title)}</b><div class="small" style="margin-top:4px;color:var(--ink2)">${esc(x.hyp)}</div></div>${t?`<button class="btn sm" data-act="jump|s4">See the test</button>`:`<button class="btn pri sm" data-act="newTest|${d.test}">Set up test</button>`}</div></div>`;}
 return blk('s3',3,'The fix',h);}
function secProof(d){if(!d.test)return blk('s4',4,'The proof','<div class="empty">This fix is tracked through its team workspace.</div>');const t=S.tests[d.test];
 return blk('s4',4,'The proof',t?testCard(d.test,true):`<div class="empty">No test yet. When it runs, you'll see returns before and after, profit, and whether sales held up.<br><br><button class="btn pri" data-act="newTest|${d.test}">Set up test</button></div>`);}
function doStart(id,k,quiet){const a=IC[id].acts.find(x=>x[0]===k);if(S.started[id+':'+k])return;
 if(k==='budget'){S.started[id+':budget']=1;addAction({title:a[1],team:a[2],issue:id,status:'todo'});return;}
 S.started[id+':'+k]=1;if(k==='care'){const l=CARE.filter(t=>t.kind==='usage'&&!S.cx[t.id]);l.forEach(t=>S.cx[t.id]='contacted');addAction({title:`Fit video sent to ${l.length} customers asking about laptop fit`,team:'cx',issue:id,status:'done'});if(!quiet)toast(`Fit video sent to ${l.length} customers · 16" owners not contacted`);}
 else{addAction({title:a[1],team:a[2],issue:id,status:'prog'});if(k==='rule')S.rules.push(a[1]);if(!quiet)toast(`Started · tracked in Teams → Tasks`);}}
on('startAct',(id,k)=>{doStart(id,k);_issK='';const y=scrollY;render();scrollTo(0,y);});
on('startAll',id=>{IC[id].acts.forEach(a=>doStart(id,a[0],true));_issK='';const y=scrollY;render();scrollTo(0,y);toast(`${IC[id].acts.length} fixes started · next, prove they work`);});
/* ---------------- floating next-step bar (fix page only) ---------------- */
function nextBarReturns(){const b=$('#nextbar');if(S.page!=='issue'){b.classList.remove('on');return;}const d=ISS().find(x=>x.id===S.issue);if(!d){b.classList.remove('on');return;}
 const c=IC[d.id],t=d.test&&S.tests[d.test],started=c.acts.some(a=>S.started[d.id+':'+a[0]]);let txt,sub,btn;
 if(!started){txt='Next: start the fixes';sub=`${c.acts.length} actions, each with an owner team`;btn=`<button class="btn" data-act="startAll|${d.id}">Start all</button>`;}
 else if(d.test&&!t){txt='Next: prove it works';sub='Set up a fair test — takes a minute';btn=`<button class="btn" data-act="newTest|${d.test}">Set up test</button>`;}
 else if(t&&t.status==='run'){txt='Test running';sub=`${t.dur} weeks · demo can skip ahead`;btn=`<button class="btn" data-act="simFromBar|${d.test}">Show results</button>`;}
 else if(t&&t.status==='ready'){txt=t.res.pass?'The fix worked':'The fix missed the rule';sub=t.res.pass?`+${inr(t.res.dW)} profit a week`:'Stop or rethink';btn=t.res.pass?`<button class="btn" data-act="adopt|${d.test}">Roll it out</button>`:`<button class="btn" data-act="stopT|${d.test}">Stop test</button>`;}
 else{const nx=ISS().find(x=>x.stage<5&&!x.page&&x.id!==d.id);txt=t&&t.status==='done'?'Fixed and proven':'Done for now';sub=nx?'Next: '+nx.head:'All fixes handled';btn=nx?`<button class="btn" data-act="openIssue|${nx.id}">Next fix</button>`:`<button class="btn" data-act="nav|progress">See progress</button>`;}
 b.innerHTML=`<div class="t">${txt}<small>${esc(sub)}</small></div>${btn}`;b.classList.add('on');}
on('simFromBar',id=>{ACT.jump('s4');setTimeout(()=>ACT.sim(id),450);});
/* ---------------- TESTS ---------------- */
on('newTest',id=>{const x=T(id);openModal('Set up a fair test',`<p style="margin:0 0 18px;color:var(--ink2)"><b style="color:var(--ink)">${esc(x.title)}.</b> Some customers see today's version, some see the fix. Everything is filled in — change anything you like.</p>
 <div class="form"><label>What we believe</label><textarea id="x_hyp" rows="3">${esc(x.hyp)}</textarea><label>Today's version</label><textarea id="x_control" rows="2">${esc(x.control)}</textarea><label>The fix</label><textarea id="x_treat" rows="2">${esc(x.treat)}</textarea>
 <label>Who's included</label><div class="ro">${esc(x.seg)}</div><label>We'll measure</label><div class="ro">${esc(x.primary)}</div><label>Safety checks</label><div class="ro">${esc(x.guard)}</div>
 <label>How long</label><select id="x_dur"><option value="2">2 weeks</option><option value="4" selected>4 weeks — returns take up to 30 days</option><option value="6">6 weeks</option></select>
 <label>Roll out if</label><textarea id="x_rule" rows="2">${esc(x.rule)}</textarea><label>Owner</label><div class="ro">${team(x.team)}</div></div>`,
 `<button class="btn" data-act="closeModal">Cancel</button><button class="btn pri" data-act="launch|${id}">Start test</button>`,true);});
on('launch',id=>{const g=k=>($('#x_'+k)||{}).value;S.tests[id]={status:'run',dur:+g('dur')||4,started:new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short'}),hyp:g('hyp'),control:g('control'),treat:g('treat'),rule:g('rule')};
 const x=T(id);addAction({title:`Run test: ${x.title}`,team:x.team,issue:x.issue,status:'prog'});logL(`Test started — ${x.title}`,'test');closeModal();_issK='';toast('Test started');rerender();});
function rerender(){const y=scrollY;render();scrollTo(0,y);if(S.panelAd)openAd(S.panelAd);}
const OKI=ico('ok',18,'#34c759'),WRN=ico('warn',18,'#ff9f0a');
function testCard(id,big){const t=S.tests[id],x=T(id),R=t.res;const st={run:['Running','info'],ready:['Results ready','warn'],done:['Rolled out','ok'],stop:['Stopped','mute']}[t.status];
 let h=`<div class="flex between" style="align-items:flex-start"><div><b style="font-size:17px;letter-spacing:-.018em">${esc(x.title)}</b> <span class="pill ${st[1]}">${st[0]}</span><div class="small muted" style="margin-top:4px">${esc(x.type)} · ${TEAMS[x.team]} · ${t.dur} weeks · started ${t.started}</div></div>
 ${t.status==='run'?`<button class="btn pri" data-act="sim|${id}" id="sim-${id}">${ico('ff',14)} Show results</button>`:''}</div>
 <div class="trow"><span>What we believe</span><span>${esc(t.hyp||x.hyp)}</span><span>Today's version</span><span>${esc(t.control||x.control)}</span><span>The fix</span><span>${esc(t.treat||x.treat)}</span><span>Roll out if</span><span>${esc(t.rule||x.rule)}</span></div>
 <div class="progress mt"><i id="pg-${id}" style="width:${t.status==='run'?0:100}%"></i></div>${t.status==='run'?'<div class="small muted" style="margin-top:8px">Demo: "Show results" skips ahead to the end of the test.</div>':''}`;
 if(R&&t.status!=='run'){const cv=(R.cvrT/R.cvrC-1)*100;let sent;
  if(x.coverage)sent=`Returns with a clear reason went from ${pct(R.covC,0)} to ${pct(R.covT,0)}, with no slowdown in the return flow.`;
  else if(x.rto)sent=`Undelivered COD orders fell from ${pct(R.cRto)} to ${pct(R.tRto)}. Profit up ${inr(R.dW)} a week; conversion ${cv.toFixed(1)}%.`;
  else sent=`Returns fell from ${pct(R.cR)} to ${pct(R.tR)} and profit rose ${inr(R.dW)} a week. Conversion moved ${cv.toFixed(1)}% — ${cv>=-5?'within the safety limit':'outside the safety limit'}.`;
  h+=`<div class="verdict ${R.pass?'':'no'}"><div class="ic2">${ico(R.pass?'check':'warn',22,'#fff')}</div><div><b>${R.pass?'The fix worked.':'The fix did not meet the rule.'}</b><div class="small" style="margin-top:3px;color:var(--ink2)">${sent}</div></div></div>`;
  if(!x.coverage)h+=`<table class="cmpT"><thead><tr><th></th><th class="r">Today's version</th><th class="r">With the fix</th><th class="r"></th></tr></thead><tbody>
  ${x.rto?`<tr><td>Never delivered</td><td class="r">${pct(R.cRto)}</td><td class="r b">${pct(R.tRto)}</td><td class="r">${R.tRto<R.cRto?OKI:WRN}</td></tr>`:`<tr><td>Return rate</td><td class="r">${pct(R.cR)}</td><td class="r b">${pct(R.tR)}</td><td class="r">${R.tR<R.cR?OKI:WRN}</td></tr>`}
  <tr><td>Profit per order</td><td class="r">${rupee(R.cC)}</td><td class="r b">${rupee(R.tC)}</td><td class="r">${R.tC>=R.cC?OKI:WRN}</td></tr>
  <tr><td>Conversion <span class="muted small">safety check</span></td><td class="r">${pct(R.cvrC,2)}</td><td class="r b">${pct(R.cvrT,2)}</td><td class="r">${cv>=-5?OKI:WRN}</td></tr>
  <tr><td>Profit per ₹1 of ads</td><td class="r">${r1(R.cRoas)}</td><td class="r b">${r1(R.tRoas)}</td><td class="r">${R.tRoas>=R.cRoas?OKI:WRN}</td></tr>
  <tr><td>Ad spend <span class="muted small">safety check</span></td><td class="r">same</td><td class="r b">same</td><td class="r">${OKI}</td></tr></tbody></table>`;
  h+=`<div class="small muted mt">Simulated from sample assumptions. In the pilot, real results replace this.</div>`;
  if(t.status==='ready')h+=`<div class="flex mt">${R.pass?`<button class="btn ok" data-act="adopt|${id}">Roll it out</button>`:''}<button class="btn" data-act="extend|${id}">Run 2 more weeks</button><button class="btn danger" data-act="stopT|${id}">Stop test</button></div>`;
  if(t.status==='done')h+=`<div class="callout ok mt"><b>Learned:</b> ${esc(x.learn)} <button class="link" data-act="nav|progress">See it in Progress</button></div>`;
  if(t.status==='stop')h+=`<div class="callout warn mt">Test stopped and logged as "not proven".</div>`;}
 return h;}
on('sim',id=>{const t=S.tests[id];if(!t||t.status!=='run')return;const b=$('#sim-'+id);if(b){b.disabled=true;b.textContent='Collecting results…';}let p=0;const bar=$('#pg-'+id);
 const iv=setInterval(()=>{p+=5;if(bar)bar.style.width=Math.min(100,p)+'%';if(p>=100){clearInterval(iv);t.status='ready';t.res=readout(id);logL(`Results ready — ${T(id).title}: ${t.res.pass?'the fix worked':'rule not met'}`,'test');toast('Results are ready');_issK='';rerender();}},45);});
on('adopt',id=>{const t=S.tests[id],x=T(id);t.status='done';logL(`Rolled out — ${x.title}. ${x.learn}`,'learn');if(id==='E1')S.rules.push('No ad or listing may claim a bigger laptop than the product fits');
 S.actions.filter(a=>a.title.includes(x.title)).forEach(a=>a.status='done');_issK='';toast(`Rolled out · +${inr(t.res.dW)} profit a week`);rerender();});
on('extend',id=>{const t=S.tests[id];t.dur+=2;t.status='run';toast('Test extended by 2 weeks');rerender();});
on('stopT',id=>{S.tests[id].status='stop';logL(`Test stopped — ${T(id).title}`,'test');_issK='';toast('Test stopped');rerender();});

