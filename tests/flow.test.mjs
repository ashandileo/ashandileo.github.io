import test from 'node:test';
import assert from 'node:assert/strict';
import { flowDepths, previewColumns } from '../src/lib/flow.ts';

const d = { nodes: [
  { id:'customer', label:'Customer app', tone:'accent', screen:'phone', caption:['a','b'] },
  { id:'api', label:'Go API', tone:'ink', screen:'icon', caption:['a','b'] },
  { id:'moka', label:'Moka POS', tone:'accent2', screen:'pos', caption:['a','b'] },
  { id:'backoffice', label:'Back office', tone:'accent3', screen:'browser', caption:['a','b'] },
  { id:'wa', label:'WhatsApp', tone:'accent3', preview:false } ],
  edges: [['customer','api'],['api','moka'],['api','backoffice'],['api','wa']] };

test('previewColumns groups by depth and hides preview:false nodes',()=>{
  const cols=previewColumns(d);
  assert.deepEqual(cols.map(c=>c.nodes.map(n=>n.id)),[['customer'],['api'],['moka','backoffice']]);
  assert.deepEqual(cols[2].links,[['api','moka'],['api','backoffice']]);
  assert.deepEqual(cols[0].links,[]);
});

test('flowDepths uses the longest path',()=>{
  const nodes=['a','b','c'].map(id=>({id,label:id,tone:'accent'}));
  const depths=flowDepths({nodes,edges:[['a','b'],['b','c'],['a','c']]});
  assert.equal(depths.get('c'),2);
});
