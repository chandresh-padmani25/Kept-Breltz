/* Kept — business logic: issues, tests, ads, customer care, stock, listings, data checks */
const CVR_BASE=.026;
const isCMTweb=r=>r.ch==='web'&&r.sku==='CMT';
/* Test logic. Effect sizes are SAMPLE assumptions used only to simulate a readout; real results replace them. */
const TL={
 E1:{f:r=>r.ch==='web'&&r.src==='c2',mult:{fit:.35,small:.85},cvr:-.04},
 E2:{f:r=>r.ch==='web'&&(r.sku==='CMT'||r.sku==='VOY'),mult:{small:.8,fit:.85},cvr:.01},
 E3:{f:r=>r.ch==='web'&&r.src==='c1',mult:{small:.55,fit:.6},cvr:-.04},
 E4:{f:r=>r.ch==='myn'&&r.sku==='CMT',mult:{fit:.55,small:.65},cvr:0},
 E5:{f:r=>isCMTweb(r)&&(r.col==='Sage Green'||r.col==='Dusty Rose'),mult:{colour:.5,multi:.8},cvr:-.02},
 E6:{f:r=>isCMTweb(r)&&r.sale&&r.pay==='pre',mult:{multi:.5},cvr:-.015,win:12},
 E7:{f:r=>isCMTweb(r)&&r.cust==='new',mult:{fit:.82},cvr:0},
 E9:{f:r=>r.ch==='web'&&r.pay==='cod',mult:{},rto:.7,cvr:-.01},
 E10:{f:r=>r.ch==='web',mult:{},cvr:0,coverage:true}};
const T=id=>Object.assign({id},CFG.tests[id],TL[id]);
function readout(id){const x=T(id),weeks=x.win||4;const seg=L.filter(r=>r.w>=E.WEEKS-weeks&&x.f(r));const A=agg(seg);
 let p0=0,p1=0;seg.forEach(r=>{if(r.rto)return;for(const k in r.comps){p0+=r.comps[k];p1+=r.comps[k]*(x.mult[k]!==undefined?x.mult[k]:1);}});
 const ratio=p0?p1/p0:1,cR=A.rr,tR=A.rr*ratio,avgD=A.ret?A.leak/A.ret:0,N=A.n/weeks,cC=A.n?A.c/A.n:0;let tC=cC+(cR-tR)*(A.del/A.n)*avgD,cRto=A.rtoR,tRto=cRto;
 if(x.rto){tRto=cRto*x.rto;const delC=(A.c+A.rtoCost)/A.del,rC=A.rto?-A.rtoCost/A.rto:0;tC+=(cRto-tRto)*(delC-rC);}
 const tN=N*(1+x.cvr),dW=tN*tC-N*cC,spendW=A.m/weeks;const webDel=agg(L.filter(r=>r.ch==='web'&&r.w>=E.WEEKS-4)).del/4;const onWeb=seg.length&&seg[0].ch==='web';
 const o={id,weeks,n:A.n,cR,tR,cRto,tRto,cC,tC,cvrC:CVR_BASE,cvrT:CVR_BASE*(1+x.cvr),dW,cRoas:spendW?cC*N/spendW:0,tRoas:spendW?tC*tN/spendW:0,webPts:onWeb?(cR-tR)*(A.del/weeks)/webDel:0};
 if(x.coverage){o.covC=agg(L.filter(r=>r.ch==='web'&&r.w>=E.WEEKS-4)).clsR;o.covT=.89;o.dW=0;}
 o.pass=x.coverage?true:(o.dW>0&&(o.cvrT/o.cvrC-1)>=-.05);return o;}
function rateRange(f,w0,w1,key){const a=agg(L.filter(r=>r.w>=w0&&r.w<=w1&&f(r)));return key?(a.del?(a.rs[key]||0)/a.del:0):a.rr;}
function metaPer1(k){let rep=0,sp=0;for(let w=E.WEEKS-per();w<E.WEEKS;w++){rep+=SPEND[w][k+'_rep']||0;sp+=SPEND[w][k]||0;}return sp?rep/sp:0;}
/* ---------- issues detected ---------- */
const STAGES=['Found','Understood','Fix started','Testing','Proven'];
function issues(){const P=per(),W0=E.WEEKS-P,inp=r=>r.w>=W0,D=[];
 {const fitLeak=L.filter(r=>inp(r)&&isCMTweb(r)&&r.ret&&r.reason==='fit').reduce((s,r)=>s+delta(r),0)/P;const now=rateRange(isCMTweb,8,11,'fit'),before=rateRange(isCMTweb,0,7,'fit');
  const c2=agg(L.filter(r=>inp(r)&&r.src==='c2'&&r.tag)),oth=agg(L.filter(r=>inp(r)&&isCMTweb(r)&&r.src!=='c2'&&r.tag));const a=c2.del?(c2.rs.fit||0)/c2.del:0,b=oth.del?(oth.rs.fit||0)/oth.del:0;
  D.push({id:'D1',flag:true,team:'growth',fam:'exp',title:'Commuter ads promise "fits 16-inch laptops" — the bag fits 15.6"',head:'Our ad promises a laptop size the bag can\'t take.',
   short:`Laptop-fit returns on the Commuter went from ${pct(before)} to ${pct(now)} of delivered orders. Orders from the "16-inch" ad come back for laptop fit ${(a/(b||1)).toFixed(1)}× as often as orders from other Commuter ads.`,cost:fitLeak,costL:'Commuter laptop-fit returns cost',test:'E1'});}
 {const f=r=>isCMTweb(r)&&(r.col==='Sage Green'||r.col==='Dusty Rose');const a=agg(L.filter(r=>inp(r)&&f(r))),o=agg(L.filter(r=>inp(r)&&isCMTweb(r)&&!f(r)));
  D.push({id:'D2',team:'growth',fam:'exp',title:'Sage Green and Dusty Rose look different in real life than in our videos',head:'Filtered videos show a colour that never arrives.',
   short:`${pct((a.rs.colour||0)/a.del)} of these orders come back because the colour looks different, against ${pct((o.rs.colour||0)/o.del)} for Black and Navy. The top Dusty Rose ad is a filtered sunset video.`,cost:L.filter(r=>inp(r)&&f(r)&&r.ret&&r.reason==='colour').reduce((s,r)=>s+delta(r),0)/P,costL:'colour returns cost',test:'E5'});}
 {const a=agg(L.filter(r=>inp(r)&&r.src==='c1'));D.push({id:'D3',team:'growth',fam:'exp',title:'Our "best" ad on Meta brings some of the most returns',head:'Meta\'s favourite ad doesn\'t pay after returns.',
   short:`Meta reports ${r1(metaPer1('c1'))} of sales for every ₹1 on the "What's in my bag" video, but ${pct(a.rr,0)} of its delivered orders come back — mostly "smaller than expected". After returns and costs it earns ${r1(a.m?a.c/a.m:0)} per ₹1.`,cost:L.filter(r=>inp(r)&&r.src==='c1'&&r.ret&&(r.reason==='small'||r.reason==='fit')).reduce((s,r)=>s+delta(r),0)/P,costL:'size returns from this ad cost',test:'E3'});}
 {const a=agg(L.filter(r=>inp(r)&&r.ch==='myn'&&r.sku==='CMT')),o=agg(L.filter(r=>inp(r)&&r.ch==='myn'&&r.sku!=='CMT'));const ex=Math.max(0,a.rr-o.rr)*a.del;
  D.push({id:'D4',team:'cat',fam:'exp',title:'Myntra still shows the old, bigger Commuter (30 litres)',head:'Myntra is selling a bag we no longer make.',
   short:`${pct(a.rr,0)} of Myntra Commuter orders come back, against ${pct(o.rr,0)} for other products on Myntra. The listing still uses Commuter 30 photos and a "30 litres" title.`,cost:ex*(a.ret?a.leak/a.ret:0)/P,costL:'extra Myntra returns cost',test:'E4'});}
 {const o=opsModel();D.push({id:'D5',team:'ops',fam:'op',title:'Commuter Black may run out while unused returns are on their way back',head:'Good stock is stuck in transit.',
   short:`${num(o.cmtA)} unused Commuter bags are in return transit. Commuter Black has ${o.blackCover} days of stock left, but returns take about 12 days to be sellable again.`,cost:o.lostW,costL:'sales at risk',page:'teams',tabTo:'stock'});}
 {const f=r=>isCMTweb(r)&&r.sale;const a=agg(L.filter(f)),m=L.filter(r=>f(r)&&r.ret&&r.reason==='multi');
  D.push({id:'D6',team:'lead',fam:'beh',title:'In the sale, customers order two colours and send one back',head:'Free returns make "order two, keep one" costless.',
   short:`${num(m.length)} Commuter returns in the last sale were "ordered two to compare" (${pct(m.length/a.ret,0)} of sale returns). The effect of free returns on profit has never been measured.`,cost:m.reduce((s,r)=>s+delta(r),0)/12,costL:'averaged over 12 weeks',test:'E6'});}
 {const a=agg(L.filter(r=>inp(r)&&r.ch==='web'));const un=L.filter(r=>inp(r)&&r.ch==='web'&&r.ret&&r.cls==='none');
  D.push({id:'D7',team:'cx',fam:'meas',title:`${pct(1-a.clsR,0)} of website returns have no clear reason`,head:'We can\'t fix what we can\'t see.',
   short:`These returns only say "Didn't like the product" or "Other", with no customer message to explain them. Every other fix depends on knowing why people return.`,cost:un.reduce((s,r)=>s+delta(r),0)/P,costL:'returns we can\'t explain',test:'E10',blind:true});}
 {const a=agg(L.filter(r=>inp(r)&&r.ch==='web'&&r.pay==='cod'));D.push({id:'D8',team:'growth',fam:'rto',title:'Cash-on-delivery orders that never get delivered',head:'A different problem: orders that never arrive.',
   short:`${pct(a.rtoR)} of shipped COD orders are refused or the customer can't be reached. This is not a return, so it is tracked and fixed separately.`,cost:a.rtoCost/P,costL:'wasted shipping',test:'E9'});}
 D.forEach(d=>{const t=d.test&&S.tests[d.test],acted=Object.keys(S.started).some(k=>k.startsWith(d.id+':'))||S.actions.some(a=>a.issue===d.id);
  d.stage=t&&t.status==='done'?5:t&&(t.status==='run'||t.status==='ready')?4:acted?3:S.seen[d.id]?2:1;
  d.status=t&&t.status==='done'?'Fixed — proven':t&&t.status==='ready'?'Results ready':t&&t.status==='run'?'Testing a fix':acted?'Fix started':S.seen[d.id]?'Looking into it':'New';});
 const rk=d=>(d.stage===5?-1e9:0)+(d.flag&&d.stage<5?1e9:0)+(d.blind?d.cost*.1:d.cost);D.sort((a,b)=>rk(b)-rk(a));return D;}
/* ---------- playbooks ---------- */
const IC={
 D1:{seg:isCMTweb,cmp:r=>r.ch==='web'&&r.sku!=='CMT',cmpL:'Other website products',key:'fit',keys:['fit','small'],src:'c2',prom:['p1','p3'],
  why:'The ad says "fits 16-inch"; the bag fits 15.6". Customers find out the first time they put their laptop in — so the bag comes back unused.',
  acts:[['claim','Change the ad to "Fits laptops up to 15.6-inch" and show a real 15.6" laptop going in','growth','Customers with 16" laptops stop buying a bag that won\'t fit them.'],
   ['pdp','Show a laptop-fit photo and the size next to the Buy button on the website','growth','Sets the right expectation whatever ad the customer saw.','E2'],
   ['care','Send a 30-second "how to fit your laptop" video to customers who asked about fit','cx','Some customers use the wrong compartment. 16" laptop owners are not contacted — the bag really doesn\'t fit them.','E7'],
   ['rule','Add a rule: no ad or listing may claim a bigger laptop than the product fits','cat','Stops the same mistake from happening again.']]},
 D2:{seg:r=>isCMTweb(r)&&(r.col==='Sage Green'||r.col==='Dusty Rose'),cmp:r=>isCMTweb(r)&&(r.col==='Black'||r.col==='Navy'),cmpL:'Commuter Black and Navy',key:'colour',keys:['colour','multi'],src:'c3',prom:['p4','p5'],
  why:'Filtered, warm-toned videos show a different colour from what arrives. Customers see the real colour in daylight and send it back unused.',
  acts:[['daylight','Add an unfiltered daylight colour video and swatch to the product page','growth','Customers buy the colour they will actually receive.'],
   ['frame','Ask creators to end colour videos with one true-colour frame','growth','Keeps the creator\'s style and fixes the colour expectation.'],
   ['swap','When a customer says the colour looks different, offer a free colour swap first','cx','Turns a refund into a kept order — the customer can still return.'],
   ['rule','Add a rule: colour videos need one unfiltered daylight shot','cat','Stops filtered colours from setting the expectation.']]},
 D3:{seg:r=>r.ch==='web'&&r.src==='c1',cmp:r=>r.ch==='web'&&r.src==='c4',cmpL:'Studio true-size demo',key:'small',keys:['small','fit'],src:'c1',prom:['p3'],
  why:'The video is filmed on a petite creator with a wide phone lens and a small laptop, so the bag looks bigger than it is.',
  acts:[['endcard','Add a 3-second true-size end card to the video','growth','Removes the "looks bigger on a petite creator" effect.'],
   ['budget','Move part of this ad\'s budget to the studio true-size demo while the test runs','growth','Same spend, more profit kept.'],
   ['pdp','Show the bag on people of different heights on the product page','growth','Corrects size expectations for every ad.','E2']]},
 D4:{seg:r=>r.ch==='myn'&&r.sku==='CMT',cmp:r=>r.ch==='myn'&&r.sku!=='CMT',cmpL:'Other products on Myntra',key:'small',keys:['small','fit'],prom:['p2'],
  why:'Myntra still shows the old Commuter 30 — a bigger bag with a different laptop sleeve. Customers receive the new 28L.',
  acts:[['myntra','Ask Myntra to replace the old photos and the "30 litres" title','cat','The listing stops promising the old, bigger bag.'],
   ['owner','Make one team own all marketplace listings, with a 5-day update deadline','lead','Old listings stop lingering after product changes.']]},
 D6:{seg:r=>isCMTweb(r)&&r.sale&&r.pay==='pre',cmp:r=>isCMTweb(r)&&!r.sale&&r.pay==='pre',cmpL:'Prepaid Commuter orders outside the sale',key:'multi',keys:['multi','mind'],prom:[],win:12,
  why:'Returns are free, so ordering two colours and returning one costs the customer nothing. Uncertain colours (Sage Green, Dusty Rose) make it more likely.',
  acts:[['colour','Fix colour confidence first (true-colour video) — fewer people need to compare','growth','Less doubt means fewer two-colour orders.','E5'],
   ['study','Check whether free returns made or lost money since they started','fin','The +18% conversion was never weighed against the cost of returns.']]},
 D7:{seg:r=>r.ch==='web',cmp:r=>r.ch==='amz',cmpL:'Amazon',key:null,keys:[],prom:[],
  why:'The return form\'s first option is "Didn\'t like the product", and the follow-up WhatsApp survey gets almost no replies. So the real reason is lost.',
  acts:[['orderid','Make the order number required on every customer-care ticket','cx','Every customer message can be linked to its order and return.'],
   ['utm','Tag every ad link so each order shows which ad it came from','growth','More orders can be traced to an ad for certain.']]},
 D8:{seg:r=>r.ch==='web'&&r.pay==='cod',cmp:r=>r.ch==='web'&&r.pay==='pre',cmpL:'Prepaid website orders',key:null,keys:[],rto:true,prom:[],
  why:'Cash-on-delivery customers can refuse at the door or be unreachable. It is highest in remote pin codes.',
  acts:[['pin','Ask remote pin codes to confirm COD orders before shipping','ops','Undelivered orders are highest in remote areas.']]}};
/* ---------- returned stock ---------- */
const COVER={'CMT~Black':4,'CMT~Sage Green':9,'CMT~Dusty Rose':12,'CMT~Navy':6,'VOY~Black':11,'VOY~Olive':16,'MET~Black':18,'MET~Grey':21,'KID~Blue':24,'KID~Pink':27};
function opsModel(){const rows=[];let tot=0,totA=0,lock=0,lostW=0,cmtA=0,blackCover=0,blackGap=0;
 for(const sku in E.SKUS)for(const [col] of E.SKUS[sku].colours){const key=sku+'~'+col;
  const kept=L.filter(r=>r.w>=E.WEEKS-4&&r.sku===sku&&r.col===col&&!r.rto&&!r.ret).length/4;
  const tr=L.filter(r=>r.sku===sku&&r.col===col&&r.ret&&(r.w===NOW_W||(r.w===NOW_W-1&&r.d>=4)));
  const units=tr.length,a=tr.filter(r=>r.grade==='A').length,daily=kept/7,cover=COVER[key];
  const fast=!!S.fast[key],arrive=fast?9:12,gap=Math.max(0,arrive-cover);const km=E.keptMargin({ch:'web',sku,net:E.SKUS[sku].price*.95,price:E.SKUS[sku].price,pay:'pre'});
  const lost=gap*daily*km/2;rows.push({key,sku,col,units,a,daily,cover,arrive,gap,lost,fast});
  tot+=units;totA+=a;lock+=units*E.SKUS[sku].price*E.SKUS[sku].cogs;lostW+=lost;if(sku==='CMT')cmtA+=a;if(key==='CMT~Black'){blackCover=cover;blackGap=gap;}}
 return {rows,tot,totA,lock,lostW,cmtA,blackCover,blackGap};}
/* ---------- customer-care queue (no personal names) ---------- */
const CARE=(function(){const r=E.rng(5),out=[];const pool=L.filter(x=>x.ch==='web'&&x.w>=NOW_W-1&&x.ret&&x.ticket>=0&&['fit','small','colour'].includes(x.reason)&&(x.sku==='CMT'||x.sku==='VOY'));
 const by={fit:[],small:[],colour:[]};pool.forEach(x=>by[x.reason].push(x));
 [...by.fit.slice(0,9),...by.small.slice(0,5),...by.colour.slice(0,5)].forEach((x,i)=>{const txt=E.TICKETS[x.reason][x.ticket],big=/16/.test(txt);let sug,kind;
  if(x.reason==='fit'&&big){kind='mismatch';sug='Their laptop is 16" — the bag really doesn\'t fit it. Don\'t try to save the sale: offer an exchange or process the return.';}
  else if(x.reason==='fit'){kind='usage';sug='Probably using the wrong compartment. Send the 30-second laptop-fit video; offer an exchange if it still doesn\'t fit.';}
  else if(x.reason==='small'){kind='size';sug='Send the true-size video. If they need more space, offer an exchange for the Voyager 40L.';}
  else{kind='colour';sug='Send the daylight colour video and offer a free colour swap (Black or Navy).';}
  out.push({id:'C-'+(58210+i*7),order:'#BRZ'+x.oid,sku:x.sku,col:x.col,src:x.src,reason:x.reason,txt,ch:x.tch||'WhatsApp',days:1+Math.floor(r()*5),risk:Math.round(60+r()*35-(kind==='usage'?0:8)),sug,kind});});
 out.sort((a,b)=>b.risk-a.risk);return out;})();
/* ---------- promises vs product ---------- */
function promises(){const A=f=>agg(L.filter(r=>inP(r)&&f(r))),sh=(a,k)=>a.del?(a.rs[k]||0)/a.del:0,done=id=>S.tests[id]&&S.tests[id].status==='done';
 const c2=A(r=>r.src==='c2'),cm=A(r=>isCMTweb(r)&&r.src!=='c2'),my=A(r=>r.ch==='myn'&&r.sku==='CMT'),myo=A(r=>r.ch==='myn'&&r.sku!=='CMT'),c1=A(r=>r.src==='c1'),c3=A(r=>r.src==='c3'),c8=A(r=>r.src==='c8'),c5=A(r=>r.src==='c5'),c4=A(r=>r.src==='c4');
 return [
 {id:'p1',where:'Meta ad',name:E.CREATIVES.c2.name,claim:'"Fits up to 16-inch laptops"',truth:'Fits laptops up to 15.6-inch. A 16" laptop only goes in with force.',lvl:done('E1')?'ok':'bad',ev:`${pct(sh(c2,'fit'))} come back for laptop fit (other Commuter ads: ${pct(sh(cm,'fit'))})`,test:'E1',issue:'D1',sku:'CMT',fixed:'"Fits laptops up to 15.6-inch" — shown with a real 15.6" laptop'},
 {id:'p2',where:'Myntra listing',name:'Commuter listing on Myntra',claim:'Old Commuter 30 photos (zip-in sleeve) and "30 litres" title',truth:'New Commuter 28L — built-in laptop compartment, 28 litres',lvl:done('E4')?'ok':'bad',ev:`${pct(my.rr,0)} returned (other Myntra products: ${pct(myo.rr,0)})`,test:'E4',issue:'D4',sku:'CMT',fixed:'New Commuter 28L photos, "28 litres", built-in laptop compartment'},
 {id:'p3',where:'Meta ad',name:E.CREATIVES.c1.name,claim:'Laptop, lunch box, bottle and jacket fit easily — shown on a petite creator with a wide lens',truth:'28 litres. Looks smaller on most people; the laptop shown looks like a 13".',lvl:done('E3')?'ok':'warn',ev:`${pct(sh(c1,'small'))} say "smaller than expected"`,test:'E3',issue:'D3',sku:'CMT',fixed:'Same video + true-size end card: average-height model, real 15.6" laptop'},
 {id:'p4',where:'Meta ad (creator)',name:E.CREATIVES.c3.name,claim:'Warm pink, sunset light and filter',truth:'Dusty Rose looks rose-brown in daylight',lvl:done('E5')?'ok':'warn',ev:`${pct(sh(c3,'colour'))} say the colour looks different`,test:'E5',issue:'D2',sku:'CMT',fixed:'Same reel + one unfiltered daylight frame'},
 {id:'p5',where:'Meta ad (creator)',name:E.CREATIVES.c8.name,claim:'Fresh sage green, warm colour grade',truth:'Sage Green looks grey-green indoors',lvl:done('E5')?'ok':'warn',ev:`${pct(sh(c8,'colour'))} say the colour looks different`,test:'E5',issue:'D2',sku:'CMT',fixed:'Same reel + one unfiltered daylight frame'},
 {id:'p6',where:'Meta ad (creator)',name:E.CREATIVES.c5.name,claim:'"Packs a full week of travel"',truth:'40 litres — 3–4 days for most people',lvl:'warn',ev:`${pct(sh(c5,'small'))} say "smaller than expected"`,test:'E2',issue:'D3',sku:'VOY'},
 {id:'p7',where:'Website product page',name:'Commuter product page',claim:'Size only in a Specifications tab and a PDF guide; no photo on a person',truth:'Customers can\'t judge real size before buying',lvl:done('E2')?'ok':'warn',ev:'Affects every website Commuter order',test:'E2',issue:'D3',sku:'CMT',fixed:'Bag shown on 3 body heights, laptop-fit photo, size next to Buy'},
 {id:'p8',where:'Amazon listing',name:'Commuter listing on Amazon',claim:'Photo of a person with the bag; 2,400 reviews with customer photos',truth:'Matches the product',lvl:'ok',ev:`${pct(A(r=>r.ch==='amz'&&r.sku==='CMT').rr,0)} returned — good example to copy`,sku:'CMT'},
 {id:'p9',where:'Meta ad',name:E.CREATIVES.c4.name,claim:'Fits 15.6-inch, average-height model',truth:'Matches the product',lvl:'ok',ev:`${pct(sh(c4,'fit'))} come back for laptop fit`,sku:'CMT'}];}
/* ---------- ads & creator codes ---------- */
function adRows(fs){const f=fs||S.f,rows=[];for(const k in E.CREATIVES){const C=E.CREATIVES[k];if(f.sku!=='all'&&C.sku!==f.sku)continue;
  const seg=L.filter(r=>r.w>=E.WEEKS-f.period&&r.src===k&&(f.cust==='all'||r.cust===f.cust)&&(f.pay==='all'||r.pay===f.pay));const a=agg(seg);
  let rep=0,sp=0;for(let w=E.WEEKS-f.period;w<E.WEEKS;w++){rep+=SPEND[w][k+'_rep']||0;sp+=SPEND[w][k]||0;}
  const share=seg.length/Math.max(1,L.filter(r=>r.w>=E.WEEKS-f.period&&r.src===k).length);rep*=share;sp*=share;
  const tag=seg.filter(r=>r.tag).length/Math.max(1,seg.length),top=Object.entries(a.rs).sort((x,y)=>y[1]-x[1])[0];
  const meta=rep/sp,kept=a.nr/sp,profit=a.c/sp;
  let v;if(C.risk==='Wrong claim')v=['Fix now','bad','The ad makes a claim the bag can\'t meet.'];else if(C.risk!=='None')v=['Fix','warn','Sells, but sets the wrong expectation — fix the ad, then judge it again.'];else if(profit>=1)v=['Grow','ok','Pays back on the first order even after returns — give it more budget.'];else if(profit>=.7)v=['Keep','mute','Accurate ad that nearly pays back on the first order — keep it and use it to replace riskier ads.'];else v=['Pause','bad','Doesn\'t pay back after returns.'];
  rows.push({k,C,a,sp,rep,meta,kept,profit,tag,sure:tag>=.6?'High':tag>=.35?'Medium':'Low',top:top?top[0]:null,v});}
 return rows;}
const adRowsAll=()=>adRows(Object.assign({},S.f,{sku:'all',cust:'all',pay:'all'}));
function codeRows(){const g={};L.filter(r=>inP(r)&&r.code&&(S.f.sku==='all'||r.sku===S.f.sku)).forEach(r=>(g[r.code]=g[r.code]||[]).push(r));
 return Object.entries(g).map(([k,v])=>{const a=agg(v),top=Object.entries(a.rs).sort((x,y)=>y[1]-x[1])[0];return {k,grp:CFG.codes[k],a,ppo:a.n?a.c/a.n:0,top:top?top[0]:null};}).sort((x,y)=>y.ppo-x.ppo);}
/* ---------- data checks: sample data vs discovery-call facts + internal reconciliation ---------- */
function checks(){const R=[],last=r=>r.w>=E.WEEKS-4,add=(g,l,v,lo,hi,src,fmt)=>R.push({g,l,v,ok:v>=lo&&v<=hi,exp:fmt?`${fmt(lo)}–${fmt(hi)}`:'',src,fmt:fmt||(x=>x)});
 const web=agg(L.filter(r=>last(r)&&r.ch==='web')),amz=agg(L.filter(r=>last(r)&&r.ch==='amz')),myn=agg(L.filter(r=>last(r)&&r.ch==='myn'));
 const webRev=L.filter(r=>last(r)&&r.ch==='web').reduce((s,r)=>s+r.net,0),cmtRev=L.filter(r=>last(r)&&isCMTweb(r)).reduce((s,r)=>s+r.net,0);
 const webO=L.filter(r=>last(r)&&r.ch==='web'),cod=webO.filter(r=>r.pay==='cod'),cmt=agg(L.filter(r=>last(r)&&isCMTweb(r))),all=agg(L.filter(last));
 const p=x=>pct(x,1);
 add('Matches the call','Website return rate',web.rr,.19,.235,'"21–22%"',p);
 add('Matches the call','Amazon return rate',amz.rr,.115,.155,'"13–14%"',p);
 add('Matches the call','Myntra return rate',myn.rr,.28,.34,'"around 31%"',p);
 add('Matches the call','Commuter share of website sales',cmtRev/webRev,.27,.33,'"about 30%"',p);
 add('Matches the call','Cash-on-delivery share of website orders',cod.length/webO.length,.32,.38,'"about 35%"',p);
 add('Matches the call','COD orders never delivered',cod.filter(r=>r.rto).length/cod.length,.16,.195,'"17–18%"',p);
 add('Matches the call','Commuter returns that come back unused',cmt.aR,.74,.82,'"75–80%"',p);
 add('Matches the call','Commuter returns damaged in delivery',cmt.ret?(cmt.rs.damage||0)/cmt.ret:0,.035,.06,'"4–5%"',p);
 add('Matches the call','Returns sold at 40% off',all.ret?all.gC/all.ret:0,.08,.15,'"about 12%"',p);
 add('Matches the call','Profit margin (all channels)',all.cm,.075,.115,'"about 9%"',p);
 let meta=0;for(let w=E.WEEKS-4;w<E.WEEKS;w++)for(const k in E.CREATIVES)meta+=SPEND[w][k]||0;add('Matches the call','Meta spend per month',meta/4*4.33,2.4e6,3.3e6,'"about ₹28 lakh"',x=>inr(x));
 const tick=(l,ok,d)=>R.push({g:'Numbers add up',l,ok,v:d,src:'',exp:'',fmt:x=>x});
 const A=agg(L);tick('Kept + returned + never delivered = all shipped orders',A.del-A.ret+A.ret+A.rto===A.n&&A.n===L.length,`${num(A.n)} orders`);
 tick('Undelivered orders are never counted as returns',!L.some(r=>r.rto&&r.ret),'0 overlaps');
 tick('Return reasons add up to 100% of returns',Math.abs(['exp','beh','op'].reduce((s,f)=>s+famShare(A,f),0)-1)<1e-9,'100%');
 let sp=0;for(const w in SPEND)for(const k in SPEND[w])if(!k.endsWith('_rep'))sp+=SPEND[w][k];tick('Ad spend given to orders equals total ad spend',Math.abs(L.reduce((s,r)=>s+r.m,0)-sp)/sp<1e-6,inr(sp)+' over 12 weeks');
 const ads=adRowsAll();tick('For every ad, profit per ₹1 ≤ sales kept per ₹1 ≤ real sales per ₹1',ads.every(r=>r.profit<=r.kept&&r.kept<=r.a.gross/r.sp+1e-9),`${ads.length} ads`);
 tick('Every test result keeps returns the same or lower',Object.keys(CFG.tests).every(id=>{const o=readout(id);return o.tR<=o.cR+1e-12&&o.tRto<=o.cRto+1e-12;}),`${Object.keys(CFG.tests).length} tests`);
 const I=issues();tick('Every problem has a cost of zero or more and an owner team',I.every(d=>d.cost>=0&&TEAMS[d.team]),`${I.length} problems`);
 return R;}

