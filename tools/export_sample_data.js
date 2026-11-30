// Export the sample order ledger: node tools/export_sample_data.js
const fs=require('fs'),path=require('path');const E=require('../src/engine.js');const L=E.genLedger(7);
const cols=['oid','w','ch','sku','col','src','tag','code','cust','pay','sale','net','zone','courier','vendor','rto','ret','reason','grade','cls','c'];
fs.writeFileSync(path.join(__dirname,'..','data','sample_orders.csv'),[cols.join(','),...L.map(r=>cols.map(k=>r[k]==null?'':typeof r[k]==='number'?Math.round(r[k]*100)/100:r[k]).join(','))].join('\n'));console.log('exported',L.length);
