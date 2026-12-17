const assert=require('node:assert/strict');
const detect=require('../../docs/24/filters/filters.js');
const catalogue=require('../../docs/24/filters/catalogue.json');
const read=text=>detect(text,catalogue).map(({label,relation})=>[label,relation]);
assert.deepEqual(read('application 🚫 cloud + sécurité'),read('application sans cloud avec sécurité'));
assert.deepEqual(read('🚫cloud + application'),[['Cloud','no'],['Application','yes']]);
assert.deepEqual(read('cloud 🚫 cloud'),[['Cloud','maybe']]);
assert.deepEqual(read('application ou logiciel').map(x=>x[1]),['or','or']);
for(const term of ['C++','+33','+2'])assert.deepEqual(read('sans '+term+' cloud'),[['Cloud','no']]);
for(const word of ['domicile','abri','logement']){
 const list=read('Les personnes sans '+word+' veulent créer une association sans cloud');
 assert(list.some(([label,r])=>label==='Associatif'&&r==='yes'));
 assert(list.some(([label,r])=>label==='Cloud'&&r==='no'));
}
