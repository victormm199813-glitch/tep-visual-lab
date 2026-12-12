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
 assert.equal(describe({...p,shock:true}).crisis,load==='elevada')
})
test('El shock es explícito y se mantiene al comparar reservas previas',()=>{
 assert.ok(describe(presets[3]).crisis)
 assert.ok(describe(opposite(presets[3])).crisis)
 assert.ok(describe(opposite(presets[3])).impaired)
 assert.equal(describe(opposite(presets[3])).values[4],'Muy reducido')
 assert.equal(describe(presets[3]).values[0],describe(presets[2]).values[0])
})
test('Puede haber dilatación compensada antes del shock',()=>{
 const d=describe(opposite(presets[2]))
 assert.ok(d.intermediate && !d.impaired && !d.crisis)
 assert.equal(d.values[2],'Conservado')
})
