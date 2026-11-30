// Writes dataset templates (headers only) and realistic messy example files to data/. Usage: node tools/make_examples.js
const fs=require('fs'),path=require('path');const E=require('../src/engine.js');const P=require('../data/platform.json');const root=path.join(__dirname,'..');
const csv=rows=>rows.map(r=>r.map(c=>{c=String(c==null?'':c);return /[",\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c;}).join(',')).join('\n');
for(const k in P.datasets)fs.writeFileSync(path.join(root,'data/templates',`${k}.csv`),P.datasets[k].fields.map(f=>f[0]).join(',')+'\n');
const L=E.genLedger(7),pick=L.filter(r=>r.ch==='web'&&r.ret&&r.w>=E.WEEKS-2).slice(0,420);
const ret=[['Order No.','Return Dt','Reason (dropdown)','Customer comment','QC Grade','SKU']];
pick.forEach(r=>{const d=new Date(E.WEEK_START[r.w].getTime()+(r.d+9)*864e5);ret.push(['#BRZ'+r.oid,d.toISOString().slice(0,10),E.DROPDOWN[r.dd],r.ticket>=0?E.TICKETS[r.reason][r.ticket]:'',r.grade,r.sku+'-'+r.col.toUpperCase().replace(' ','')]);});
ret.push(['#BRZ'+pick[3].oid,'','Other','','A',pick[3].sku]);ret.push(['#BRZ'+pick[5].oid,'yesterday',"Didn't like the product",'','A',pick[5].sku]);
fs.writeFileSync(path.join(root,'data/examples/returns_sheet_week47.csv'),csv(ret));
const msg=[['Ticket ID','Created time','Subject','Description','Requester email','Source']];
pick.filter(r=>r.ticket>=0).forEach((r,i)=>msg.push([88000+i,'2026-11-'+String(10+(i%18)).padStart(2,'0')+' 10:'+String(i%60).padStart(2,'0'),'Return request'+(i%3?'':' #BRZ'+r.oid),E.TICKETS[r.reason][r.ticket],'cust'+(i*7%997)+'@mail.com',r.tch||'Email']));
fs.writeFileSync(path.join(root,'data/examples/freshdesk_export_nov.csv'),csv(msg));
const ord=[['Name','Created at','Lineitem sku','Lineitem price','Discount Amount','Payment Method','Source','utm_content','Discount Code']];
L.filter(r=>r.ch==='web'&&r.w===E.WEEKS-1).slice(0,600).forEach(r=>{const d=new Date(E.WEEK_START[r.w].getTime()+r.d*864e5);ord.push(['#BRZ'+r.oid,d.toISOString().slice(0,10)+' 11:20:00 +0530',r.sku+'-'+r.col.toUpperCase().replace(' ',''),r.price,Math.round(r.price-r.net),r.pay==='cod'?'Cash on Delivery (COD)':'Razorpay','web',r.src.startsWith('c')&&r.tag?r.src.toUpperCase()+'_AD':'',r.code||'']);});
fs.writeFileSync(path.join(root,'data/examples/shopify_orders_export.csv'),csv(ord));
console.log('templates:',Object.keys(P.datasets).length,'examples: 3');
