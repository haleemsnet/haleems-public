import {test} from 'node:test'
import assert from 'node:assert/strict'
import {evaluate,parse} from 'groq-js'
import {buildQuery,refreshQuery} from '../src/lib/sanity/queries'
import {active,content,places,tr,url} from '../src/lib/sanity/content'
import {config} from '../src/lib/sanity/client'
import {ha} from '../src/locales/ha'
import type {Snapshot} from '../src/lib/sanity/types'
const title={en:'Fixture'}
const service={_type:'connectivityService',_id:'public',visible:true,category:'wifi',title,status:'planned'}
const spot={_type:'coverageLocation',_id:'place',showOnMap:true,coordinates:{lat:12,lng:8},title,address:{en:'Test Road'},status:'planned',services:[{_type:'reference',_ref:'public'}],internal:'never expose'}
const notice={_type:'announcement',_id:'news',published:'2020-01-01T00:00:00Z',homepage:true,title}
const records=[service,spot,{...spot,_id:'drafts.secret'},{...spot,_id:'versions.preview.place'},{...spot,_id:'hidden',showOnMap:false},{...spot,_id:'missing',coordinates:null},notice,{...notice,_id:'old',expires:'2021-01-01T00:00:00Z'},{_type:'partner',visible:true,approved:false},{_type:'legalPage',approved:false},{_type:'contactSettings',_id:'contactSettings',email:'fixture@example.invalid',secret:'never expose'}]
for(const [name,query] of Object.entries({buildQuery,refreshQuery}))test(name+' only returns projected public records',async()=>{
 const data:Snapshot=await (await evaluate(parse(query),{dataset:records})).get()
 assert.equal(data.locations?.length,1)
 assert.deepEqual(data.locations?.[0].services,['wifi'])
 assert.equal(data.announcements?.length,1)
 assert.equal(data.contact?.email,'fixture@example.invalid')
 assert.equal(data.services?.[0].status,'planned')
 assert.ok(!JSON.stringify(data).includes('never expose'))
 assert.ok(!data.partners?.length&&!data.legal?.length)
 const [p]=places(data.locations!)
 assert.equal(p.address?.ha,'Test Road')
 assert.equal(places([{...data.locations![0],coordinates:{lat:120,lng:10}}]).length,0)
})
test('language, expiry and restricted links',()=>{
 assert.equal(content({home:{intro:title}},'ha',ha).t.intro,'Fixture')
 assert.equal(tr({en:'Hello',ha:'  '},'ha'),'Hello')
 assert.equal(active({...notice,expires:'2024-01-01'},Date.parse('2025-01-01')),false)
 assert.equal(url('https://apps.apple.com.example.invalid/id','apps.apple.com'),'')
 assert.equal(url('javascript:alert(1)'),'')
 assert.equal(config.perspective,'published')
 assert.equal(config.useCdn,true)
 assert.ok(!('token' in config))
})
