import {createClient} from 'next-sanity'
import {writeFile,mkdir,readFile} from 'node:fs/promises'
import {config,projectId,dataset} from '../src/lib/sanity/client'
import {buildQuery} from '../src/lib/sanity/queries'
import type {Snapshot} from '../src/lib/sanity/types'
async function snapshot(){
 let data:Snapshot={}
 if(projectId){
 const client=createClient(config)
 const path='.cms-cache/'+projectId+'-'+dataset+'-v1.json'
 await mkdir('.cms-cache',{recursive:true})
 try{
 data=await client.fetch<Snapshot>(buildQuery)
 if(!Array.isArray(data.locations))throw Error('Invalid response')
 await writeFile(path,JSON.stringify(data))
 }catch{
 console.warn('Published content unavailable. Using the previous project snapshot or bundled defaults.')
 data=JSON.parse(await readFile(path,'utf8').catch(()=>'{}'))
 }
 }
 await writeFile('src/lib/sanity/snapshot.json',JSON.stringify(data))
}
snapshot().catch(e=>{console.error(e);process.exitCode=1})
