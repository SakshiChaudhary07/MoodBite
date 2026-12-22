import test from 'node:test';
import assert from 'node:assert/strict';
import {recipes,moods} from '../recipes.js';
test('recipes have unique slugs and complete fields',()=>{
  assert.equal(new Set(recipes.map(r=>r.slug)).size,recipes.length);
  for(const r of recipes){
    assert.ok(r.name && r.description && r.ingredients.length && r.steps.length);
    assert.ok(r.price>0 && r.time>0);
    assert.ok(r.moods.every(m=>moods.some(x=>x.name===m)));
  }
});
test('all moods have recommendations',()=>{
  for(const m of moods) assert.ok(recipes.some(r=>r.moods.includes(m.name)));
});
