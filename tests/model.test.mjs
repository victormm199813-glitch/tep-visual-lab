import {test} from 'node:test'
import assert from 'node:assert/strict'
import {describe,opposite,loads,reserves,labels} from '../src/model.ts'
import {presets,texts,guide} from '../src/scenes.ts'
test('Secuencia guiada y explicaciones',()=>{
 assert.deepEqual(presets.map(p=>describe(p).response),['baseline','adapted','failure','shock'])
 assert.equal(guide.length,presets.length)
})
for(const load of loads)for(const reserve of reserves)test(load+' / '+reserve,()=>{
 const p={load,reserve,shock:false},d=describe(p)
 assert.equal(d.crisis,false)
 assert.ok(texts[d.response].every(Boolean))
 assert.equal(d.values.length,labels.length)
 assert.equal(d.impaired,reserve==='reducida'&&load!=='basal')
 assert.equal(d.values[2],d.impaired?'Reducido':'Conservado')
 assert.deepEqual(opposite(opposite(p)),p)
 assert.equal(describe(opposite(p)).values[0],d.values[0])
 assert.equal(describe({...p,shock:true}).crisis,load==='elevada'&&reserve==='reducida')
})
test('El shock es explícito y no se transfiere entre reservas',()=>{
 assert.ok(describe(presets[3]).crisis)
 assert.equal(opposite(presets[3]).shock,false)
 assert.equal(describe(presets[3]).values[0],describe(presets[2]).values[0])
})
