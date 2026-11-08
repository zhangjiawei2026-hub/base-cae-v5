import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {SCHEMAS,defaultsFor,validateValues} from '../src/ledger/schemas.js';
import {engineeringPaths} from '../src/ledger/icons.js';
import {sampleValue,resultUnit} from '../src/model.js';
const catalog=JSON.parse(fs.readFileSync(new URL('../src/ledger/catalog.json',import.meta.url)));
test('MIDAS rows: baseline commands and five October 15 additions remain discoverable',()=>{
 assert.equal(catalog.filter(c=>c.id.startsWith('m-')).length,100);
 assert.equal(new Set(catalog.map(c=>c.id)).size,catalog.length);
 assert.equal(catalog.filter(c=>c.tab==='截面设计'&&c.id.startsWith('m-')).length,13);
 assert.equal(catalog.filter(c=>c.tab==='预应力').length,12);
 assert.equal(catalog.filter(c=>c.tab==='等温线').length,4);
 assert.ok(catalog.every(c=>c.source&&c.label));
});
test('every catalog command has a drawable icon and either direct behavior or an explicit parameter schema',()=>{
 const source=fs.readFileSync(new URL('../src/CommandIcon.jsx',import.meta.url),'utf8');
 for(const c of catalog){assert.ok(c.icon==='ai'||c.icon in engineeringPaths||source.includes(c.icon+':'),`Missing icon ${c.id}`);assert.ok(c.action||SCHEMAS[c.profile],`Missing interaction ${c.id}`);}
});
test('all parameter defaults pass validation; invalid ranges and disconnected element inputs are rejected',()=>{
 for(const c of catalog.filter(c=>SCHEMAS[c.profile]))assert.equal(validateValues(c,defaultsFor(c)),'',c.id);
 assert.notEqual(validateValues({profile:'selection'},{first:101,last:102}),'');
 assert.notEqual(validateValues({profile:'measure'},{first:30,last:2}),'');
 assert.notEqual(validateValues({profile:'element'},{id:1,type:'梁单元',start:2,end:2,section:'箱梁 01'}),'');
 const c=catalog.find(c=>c.profile==='lane');assert.notEqual(validateValues(c,{...defaultsFor(c),start:100,end:50}),'');
});
test('strain preview has a distinct unit and finite sample values',()=>{
 assert.equal(resultUnit('应变'),'με');assert.ok(Number.isFinite(sampleValue(.5,'应变','恒载')));assert.notEqual(sampleValue(.5,'应变','恒载'),sampleValue(.5,'内力','恒载'));
});
