const detect=require('./filters.js'),catalogue=require('./catalogue.json');
const cases=process.argv.includes('--inedits')?require('./inedits.json'):require('./cas.json');
let hits=0,total=0;
console.log('| Projet | Retrouvés | Concepts attendus non retrouvés | Autres propositions |\n|---|---|---|---|');
for(const [name,text,expected] of cases){
 const wanted=expected.split('|'),found=detect(text,catalogue).map(w=>w.label.toLowerCase());
 const missing=wanted.filter(w=>!found.includes(w)),extra=found.filter(w=>!wanted.includes(w));
 const count=wanted.length-missing.length;
 hits+=count;total+=wanted.length;
 console.log('| '+[name,count+'/'+wanted.length,missing.join(', ')||'—',extra.join(', ')||'—'].join(' | ')+' |');
}
console.log('\n'+hits+' concepts retrouvés sur '+total+'.');
