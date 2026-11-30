/* Kept — sample-data engine. Generates a 12-week, order-level ledger (SAMPLE DATA) shaped on the discovery call. Fixed seed → identical numbers every load. */
const ENG=(function(){
const CFG=(typeof KEPT_CONFIG!=='undefined')?KEPT_CONFIG:require('../data/config.json');
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const WEEKS=12,WEEK_LABELS=[],WEEK_START=[];
(function(){const end=new Date(2026,10,23);for(let i=0;i<WEEKS;i++){const d=new Date(end);d.setDate(end.getDate()-7*(WEEKS-1-i));WEEK_START.push(d);WEEK_LABELS.push(d.toLocaleDateString('en-GB',{day:'numeric',month:'short'}));}})();
const SALE_WEEKS=[6,7];
const SKUS=CFG.products,CREATIVES=CFG.ads,COLOURS=CFG.colourHex;
const REASONS=['fit','small','colour','multi','mind','gift','quality','damage','wrong'];
const RL={fit:"Laptop doesn't fit",small:'Smaller than expected',colour:'Colour looks different',multi:'Ordered two to compare',mind:'Changed mind',gift:'Gift return',quality:'Defect / quality',damage:'Damaged in delivery',wrong:'Wrong item sent'};
const RCOL={fit:'#0a84ff',small:'#5e5ce6',colour:'#ff375f',multi:'#ff9f0a',mind:'#ffcc00',gift:'#ffd60a',quality:'#30b0c7',damage:'#64d2ff',wrong:'#8ad4e3'};
const SRC_LABEL={google:'Google search',infl:'Creator discount code',wa:'WhatsApp / repeat customers',direct:'Direct / other',mkt:'Marketplace'};
const BASE={CMT:{small:.025,fit:.02,colour:.008,mind:.035,gift:.006,quality:.012,damage:.0078,wrong:.004},VOY:{small:.05,colour:.006,mind:.04,gift:.006,quality:.014,damage:.01,wrong:.004},MET:{small:.02,fit:.012,colour:.006,mind:.035,gift:.005,quality:.012,damage:.009,wrong:.004},KID:{small:.005,colour:.003,mind:.012,quality:.008,damage:.006,wrong:.003}};
const SRC_ADD={c1:{small:.11,fit:.06},c2:{fit:.19,small:.03},c3:{colour:.15,small:.02},c4:{small:-.012,fit:-.008},c5:{small:.08},c8:{colour:.09},infl:{small:.04,colour:.02},wa:{mind:-.015,small:-.01}};
const COL_ADD={'Sage Green':{colour:.05},'Dusty Rose':{colour:.06}};
const MKT={amz:{CMT:{small:.03,fit:.03,colour:.01,mind:.03,gift:.004,quality:.012,damage:.01,wrong:.004},other:{small:.025,fit:.01,colour:.006,mind:.035,gift:.004,quality:.011,damage:.009,wrong:.004}},
 myn:{CMT:{small:.11,fit:.10,colour:.03,mind:.10,gift:.004,quality:.015,damage:.01,wrong:.005},other:{small:.06,fit:.02,colour:.02,mind:.12,gift:.004,quality:.014,damage:.01,wrong:.005}}};
const COURIERS=[['Delhivery',.4,1],['Xpressbees',.3,1],['Ekart',.2,1.7],['Blue Dart',.1,.7]];
const ZONES=[['Metro cities',.55,140,.13],['Tier 2 cities',.30,160,.19],['Tier 3 / remote',.15,180,.28]];
const COST={fwd:85,rtoBack:85,qc:45,refurb:120,markdown:.40,gateway:.02,codFee:35,amzFee:.20,mynFee:.28,mktReverse:110};
const TICKETS={
 fit:["Ad said fits up to 16-inch. My 16\" MacBook Pro goes in only if I force it and the zip strains.","Laptop compartment is too tight for my 15.6\" Dell with its sleeve. Expected more room.","I saw the creator put her laptop, lunch box and bottle in — mine doesn't fit like that.","16 inch laptop not fitting properly, zip is under stress. Want to return.","Bought for my 16\" laptop as advertised. It's a struggle to close."],
 small:["It's smaller than I expected. Looked much bigger in the video.","Looked roomy in the reel, but in person it's quite compact for daily office use.","Size is not what I imagined from the ad. Can't fit my jacket.","Much smaller than the old Commuter my friend has.","Bag looks small on me — in the video it looked huge."],
 colour:["Colour looks different from the pictures — Sage is more grey than green.","Dusty Rose looks brownish in daylight, not the pink in the reel.","The shade in the Instagram video was warmer. This looks dull.","Expected pastel pink, received a muddy rose-brown.","Green looks grey indoors. Not what I saw."],
 multi:["Ordered black and sage to compare, keeping the black.","Bought two colours during the sale, returning one as planned.","Ordered both colours to decide — returning the rose one."],
 mind:["Don't need it anymore.","Found another bag I prefer.","Changed my mind after ordering in the sale."],
 gift:["Received as a gift, already have a backpack.","Gift — recipient wants a different style."],
 quality:["Stitching on the strap came loose after a week.","Zip puller broke on day 3.","Small tear near the bottom seam."],
 damage:["Box was crushed and the bag has a scuff mark.","Received with a torn poly bag and dirt marks."],
 wrong:["Ordered Navy, received Black.","Received Metro instead of Commuter."]};
const DROPDOWN=["Didn't like the product","Size issue","Received damaged","Wrong item received","Other"];
function pick(r,arr){let x=r(),s=0;for(const a of arr){s+=a[1];if(x<s)return a;}return arr[arr.length-1];}
function addComps(t,a,m){if(!a)return;for(const k in a)t[k]=(t[k]||0)+a[k]*(m||1);}
function genLedger(seed){
 const r=rng(seed||7),L=[];let oid=410000;const webRev=4000000,amzRev=1830000,mynRev=880000;
 for(let w=0;w<WEEKS;w++){const sale=SALE_WEEKS.includes(w),g=Math.pow(1.012,w)*(sale?1.55:1),c2share=.05+.038*w;
  for(const sku in SKUS){const S=SKUS[sku];
   let n=Math.round(webRev*S.share/S.price*g*(0.96+0.08*r()));
   for(let i=0;i<n;i++){const rec=mk(r,w,sale,'web',sku,S,++oid);let src;const x=r();
    const meta={CMT:.58,VOY:.5,MET:.45,KID:.2}[sku],gg={CMT:.14,VOY:.2,MET:.22,KID:.1}[sku],inf={CMT:.12,VOY:.1,MET:.08,KID:.02}[sku],wa={CMT:.08,VOY:.1,MET:.12,KID:.6}[sku];
    if(x<meta){if(sku==='CMT'){src=pick(r,[['c1',.30],['c2',c2share],['c3',.13],['c4',.16],['c8',.10]].map(a=>[a[0],a[1]/(.69+c2share)]))[0];}else src={VOY:'c5',MET:'c6',KID:'c7'}[sku];}
    else if(x<meta+gg)src='google';else if(x<meta+gg+inf)src='infl';else if(x<meta+gg+inf+wa)src='wa';else src='direct';
    rec.src=src;rec.tag=src.startsWith('c')?r()<.45:(src==='infl'||src==='google'?true:src==='wa'?false:r()<.3);
    if(src==='c3'&&r()<.85)rec.col='Dusty Rose';if(src==='c8'&&r()<.85)rec.col='Sage Green';
    rec.cust=(src==='wa'?r()<.9:r()<.15)?'rep':'new';rec.pay=r()<(src==='wa'?.45:.34)?'cod':'pre';
    rec.code=src==='infl'?(sku==='CMT'?pick(r,[['WORK15',.35],['ROSE15',.25],['SAGE15',.2],['TRAVEL15',.2]])[0]:'TRAVEL15'):(src==='c1'&&r()<.3?'WORK15':(src==='c3'&&r()<.3?'ROSE15':null));
    rec.disc=rec.code?(sale?.20:.15):(sale?.10:0);outcome(r,rec,S,sale);L.push(rec);
    if(sale&&sku==='CMT'&&rec.pay==='pre'&&r()<.09){const r2=Object.assign({},rec);r2.id=++oid;r2.multi=true;const other=S.colours.filter(c=>c[0]!==rec.col);r2.col=pick(r,other.map(c=>[c[0],1/other.length]))[0];outcome(r,r2,S,sale,true);L.push(r2);}}
   for(const ch of ['amz','myn']){const rev=ch==='amz'?amzRev:mynRev;let m=Math.round(rev*S.share/S.price*g*(0.95+0.1*r()));
    for(let i=0;i<m;i++){const rec=mk(r,w,sale,ch,sku,S,++oid);rec.src='mkt';rec.tag=false;rec.code=null;rec.cust=r()<.12?'rep':'new';rec.pay=r()<.25?'cod':'pre';rec.disc=sale?.10:0;outcome(r,rec,S,sale);L.push(rec);}}}}
 return L;}
function mk(r,w,sale,ch,sku,S,oid){const col=pick(r,S.colours)[0],z=pick(r,ZONES),c=pick(r,COURIERS);
 return {id:oid,oid,w,d:Math.floor(r()*7),ch,sku,col,sale,multi:false,price:S.price,zone:z[0],rev:z[2],zRto:z[3],courier:c[0],cMul:c[2],vendor:sku==='CMT'?(r()<.45?'Ludhiana':'Delhi'):'Delhi'};}
function outcome(r,rec,S,sale,isMulti){
 rec.net=Math.round(rec.price*(1-rec.disc));
 const pRto=rec.ch==='web'?(rec.pay==='cod'?rec.zRto*(.175/.172):.015):.02;rec.rto=r()<pRto;
 const comps={};
 if(rec.ch==='web'){addComps(comps,BASE[rec.sku],rec.sku==='KID'?1:1.9);addComps(comps,SRC_ADD[rec.src]);addComps(comps,COL_ADD[rec.col]);
  if(rec.cust==='rep')addComps(comps,{mind:-.01,small:-.01,fit:-.01});addComps(comps,rec.pay==='pre'?{mind:.015}:{mind:-.015});
  if(sale)addComps(comps,{mind:.02,gift:.01});if(isMulti)addComps(comps,{multi:.55});}
 else{const M=MKT[rec.ch];addComps(comps,rec.sku==='CMT'?M.CMT:M.other,rec.ch==='amz'?1.35:1.27);if(rec.sku==='KID')for(const k in comps)comps[k]*=.4;if(sale)addComps(comps,{mind:.015});}
 comps.damage=(comps.damage||0)*rec.cMul;if(rec.vendor==='Ludhiana')comps.quality=(comps.quality||0)*1.08;
 for(const k in comps)if(comps[k]<0)comps[k]=0;rec.comps=comps;rec.ret=false;rec.reason=null;
 if(!rec.rto){let tot=0;for(const k in comps)tot+=comps[k];if(r()<tot){rec.ret=true;let x=r()*tot,s=0;for(const k of REASONS){s+=comps[k]||0;if(x<s){rec.reason=k;break;}}if(!rec.reason)rec.reason='mind';}}
 if(rec.ret){const k=rec.reason;
  rec.grade=(k==='quality')?pick(r,[['B',.5],['C',.5]])[0]:(k==='damage')?pick(r,[['B',.5],['C',.5]])[0]:pick(r,[['A',.87],['B',.08],['C',.05]])[0];
  const pt={fit:.6,small:.45,colour:.55,multi:.2,mind:.15,gift:.1,quality:.7,damage:.8,wrong:.8}[k];
  rec.ticket=rec.ch==='web'&&r()<pt?Math.floor(r()*TICKETS[k].length):-1;rec.tch=rec.ticket>=0?pick(r,[['WhatsApp',.55],['Email',.3],['Call note',.15]])[0]:null;
  let dd;if(k==='damage')dd=r()<.9?2:0;else if(k==='wrong')dd=r()<.9?3:0;else if(k==='fit'||k==='small')dd=r()<.35?1:(r()<.85?0:4);else dd=r()<.65?0:4;rec.dd=dd;
  if(rec.ch!=='web'){rec.cls='mkt';rec.conf=rec.ch==='amz'?.72:.5;}else if(rec.ticket>=0){rec.cls='ticket';rec.conf=+(.78+r()*.18).toFixed(2);}
  else if(dd===2||dd===3){rec.cls='form';rec.conf=.9;}else if(dd===1&&(k==='fit'||k==='small')){rec.cls='size';rec.conf=.55;}else{rec.cls='none';rec.conf=0;}}
 rec.c=contrib(rec);}
/* Profit (before ads) if the order is kept */
function keptMargin(rec){const S=SKUS[rec.sku];if(rec.ch==='web')return rec.net-S.cogs*rec.price-COST.fwd-(rec.pay==='pre'?COST.gateway*rec.net:COST.codFee);return rec.net*(1-(rec.ch==='amz'?COST.amzFee:COST.mynFee))-S.cogs*rec.price;}
/* Cash cost of a return: forward shipping + gateway fee (not refunded) + pickup + QC (+ refurb or 40% markdown) */
function returnCost(rec,grade){const g=grade||rec.grade||'A';const base=rec.ch==='web'?COST.fwd+(rec.pay==='pre'?COST.gateway*rec.net:0)+rec.rev+COST.qc:COST.mktReverse+COST.qc;return base+(g==='B'?COST.refurb:0)+(g==='C'?COST.markdown*rec.price:0);}
function contrib(rec){if(rec.rto)return rec.ch==='web'?-(COST.fwd+COST.rtoBack):-60;if(rec.ret)return -returnCost(rec);return keptMargin(rec);}
return {CFG,rng,WEEKS,WEEK_LABELS,WEEK_START,SALE_WEEKS,SKUS,COLOURS,REASONS,RL,RCOL,CREATIVES,SRC_LABEL,COURIERS,ZONES,COST,TICKETS,DROPDOWN,genLedger,keptMargin,returnCost,contrib};
})();
if(typeof module!=='undefined')module.exports=ENG;

