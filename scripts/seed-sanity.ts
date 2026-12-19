import {createClient,type IdentifiedSanityDocumentStub} from '@sanity/client'
import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {config,projectId,dataset} from '../src/lib/sanity/client'
import {en} from '../src/locales/en'
import {ha} from '../src/locales/ha'
import {site,services,availability,gallery} from '../src/config/site'
import {coverage} from '../src/config/coverage'

const localized=(en:string,ha:string,kind='localizedString')=>({_type:kind,en,ha})
const rich=(s:string)=>[{_type:'block',_key:'p',style:'normal',markDefs:[],children:[{_type:'span',_key:'s',text:s,marks:[]}]}]
const entry=(key:'flow'|'steps')=>en[key].map(([title,body],i)=>({_key:key+i,_type:'entry',title:localized(title,ha[key][i][0]),description:localized(body,ha[key][i][1],'localizedText')}))
const home:IdentifiedSanityDocumentStub={_id:'homepage',_type:'homepage',primaryUrl:'#coverage',secondaryUrl:'#network',headline:localized(en.headline[0],ha.headline[0]),accent:localized(en.headline[1],ha.headline[1]),flow:entry('flow'),steps:entry('steps'),values:en.values.map((v,i)=>({_key:'v'+i,...localized(v,ha.values[i])}))}
for(const key of ['tag','explore','discover','solutions','flowTitle','stepsTitle','aboutTitle','why','partner','expand','fieldTitle','questions','mapTitle'] as const)home[key]=localized(en[key],ha[key])
for(const key of ['intro','serviceNote','flowNote','aboutCopy','partnerText','expandCopy','mapNote'] as const)home[key]=localized(en[key],ha[key],'localizedText')
const social=Object.entries(site.social).map(([label,url],i)=>({_key:'s'+i,_type:'socialLink',label,url}))
const docs:IdentifiedSanityDocumentStub[]=[
 home,{_id:'generalSettings',_type:'generalSettings',companyName:site.name,tagline:localized(en.title,ha.title),defaultLanguage:'en',website:site.url||undefined,social},
 {_id:'contactSettings',_type:'contactSettings',...Object.fromEntries(Object.entries(site.contact).filter(([,v])=>!!v))},
 {_id:'seoSettings',_type:'seoSettings',title:localized(en.title+' | '+site.name,ha.title+' | '+site.name),description:localized(en.description,ha.description,'localizedText'),organization:site.name,indexable:!!site.url},
 {_id:'mobileShowcase',_type:'mobileShowcase',title:localized(en.appTitle,ha.appTitle),description:localized(en.appCopy,ha.appCopy,'localizedText'),visible:true,androidStatus:'soon',iosStatus:'soon',androidUrl:site.stores['Google Play']||undefined,iosUrl:site.stores['App Store']||undefined},
 ...services.map((category,i)=>({_id:'service-'+category,_type:'connectivityService',title:localized(en.services[i][0],ha.services[i][0]),summary:localized(en.services[i][1],ha.services[i][1],'localizedText'),slug:{_type:'slug',current:category},category,icon:category,status:availability[category]||'unconfirmed',order:i,visible:true,featured:false})),
 ...en.faq.map(([q,a],i)=>({_id:'faq-'+i,_type:'faq',question:localized(q,ha.faq[i][0]),answer:{_type:'localizedRich',en:rich(a),ha:rich(ha.faq[i][1])},visible:true,order:i,featured:false}))]
// The bundled directory and gallery are empty. Only migrate explicitly reviewed entries by ID.
const approved=new Set(process.argv.filter(a=>a.startsWith('--approve=')).map(s=>s.slice(10)))
for(const p of coverage.filter(p=>approved.has(p.id))){
 if(!p.lga||!p.updated||!p.name.en||!Number.isFinite(p.latitude+p.longitude)||Math.abs(p.latitude)>90||Math.abs(p.longitude)>180)throw Error('Review public location '+p.id)
 docs.push({_id:'location-'+p.id,_type:'coverageLocation',slug:{_type:'slug',current:p.id},title:localized(p.name.en,p.name.ha),state:p.state,lga:p.lga,city:p.city,area:p.area,summary:localized(p.description.en,p.description.ha,'localizedText'),coordinates:{_type:'geopoint',lat:p.latitude,lng:p.longitude},status:p.status,verified:p.updated,radiusMetres:p.radiusMetres,showOnMap:false,services:p.services.map(k=>({_key:k,_type:'reference',_ref:'service-'+k}))})
}
const images=new Map<string,{src:string;alt:{en:string;ha:string};caption?:{en:string;ha:string}}>()
images.set('mobileShowcase',{src:site.screen,alt:{en:en.screen,ha:ha.screen}})
for(const [i,p] of gallery.entries()){
 const id='gallery-'+i
 if(!approved.has(id))continue
 docs.push({_id:id,_type:'infrastructureGallery',visible:false,title:localized(p.caption.en,p.caption.ha),order:i})
 images.set(id,p)
}
async function main(){
 const apply=process.argv.includes('--apply')
 console.log(apply?'Create missing records only':'DRY RUN · no remote reads or writes',docs.map(d=>d._id),[...images.values()].map(p=>p.src))
 if(!apply)return
 const token=process.env.SANITY_SEED_TOKEN
 if(!token||!projectId||!process.argv.includes('--target='+projectId+'/'+dataset))throw Error('Provide a server-only seed token and confirm the dedicated --target=project/dataset')
 const client=createClient({...config,useCdn:false,token,perspective:'raw'})
 const ids=docs.flatMap(d=>[d._id,'drafts.'+d._id])
 const existing=new Set(await client.fetch<string[]>('*[_id in $ids]._id',{ids}))
 for(const doc of docs){
 const id=String(doc._id)
 if(existing.has(id)||existing.has('drafts.'+id)){console.log('Skipped',id);continue}
 const item=images.get(id)
 if(item){
 const file=resolve('public','.'+item.src)
 if(!file.startsWith(resolve('public')+'/')||!item.alt.en)throw Error('Invalid image')
 const asset=await client.assets.upload('image',await readFile(file),{filename:file.split('/').pop(),extract:[]})
 const photo={_type:'publicPhoto',asset:{_type:'reference',_ref:asset._id},alt:localized(item.alt.en,item.alt.ha),caption:item.caption?localized(item.caption.en,item.caption.ha):undefined}
 if(id==='mobileShowcase')doc.screenshots=[{...photo,_key:'welcome'}]
 else doc.image=photo
 }
 await client.createIfNotExists(doc)
 }
}
main().catch(err=>{console.error(err.message);process.exitCode=1})
