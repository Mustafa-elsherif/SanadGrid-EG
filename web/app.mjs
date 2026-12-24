import {el,get,fmt} from './dom.mjs'
import {decode} from './state.mjs'
import {table} from './table.mjs'
import {plot} from './chart.mjs'
import {page,labels,places} from './english.mjs'
import {english,switcher} from './locale.mjs'

async function start(){
 const [arabic,bundle]=await Promise.all(['config','plans'].map(async key=>{
   const response=await fetch(key+'.json')
   if(!response.ok)throw Error(key)
   return response.json()
 }))
 const en={...arabic,...labels}
 for(const key of ['ink','accent'])document.documentElement.style.setProperty('--'+key,arabic[key])
 let m,selects,previous,grid
 function show(){
   const indices=decode(location.hash,m.controls),key=indices.join('-')
   selects.forEach((s,i)=>s.selectedIndex=indices[i])
   const item=bundle.cases[key]
   const translate=row=>row.map(x=>english && Object.hasOwn(places,x) ? places[x] : x)
   get('cards').replaceChildren(...item.kpi.map((value,i)=>{
     const card=el('article');card.append(el('span',m.labels[i]),el('b',fmt(value)));return card
   }))
   plot(get('graph'),item.plot.map(translate))
   if(previous!==key){
     grid=table(item.rows,m.repo+'-'+key,places)
     previous=key
   }
   grid(m.columns,translate)
   get('note').textContent=m.caveat
 }
 switcher(page,()=>{
   m=english ? en : arabic
   for(const key of ['intro','source','chart','method'])get(key).textContent=m[key]
   document.querySelector('h1').textContent=m.heading
   get('modelTitle').textContent=m.model
   get('metrics').replaceChildren(...m.metrics.map(([name,x])=>{
     const row=el('div');row.append(el('span',name),el('b',fmt(x)));return row
   }))
   get('legend').replaceChildren(...m.legend.map(label=>el('span',label)))
   get('filters').replaceChildren()
   selects=m.controls.map(([label,...values])=>{
     const box=el('label',label),select=el('select')
     for(const value of values)select.append(el('option',value))
     select.onchange=()=>{location.hash=selects.map(s=>s.selectedIndex).join('-')}
     box.append(select);get('filters').append(box);return select
   })
   show()
 })
 get('reset').onclick=()=>{previous=null;location.hash='';show()}
 window.addEventListener('hashchange',show)
}
start().catch(err=>{
 get('note').textContent=english?'Could not load the records. Reload this page over HTTP.':'تعذّر فتح البيانات. أعد تحميل الصفحة من خادم الويب.'
 throw err
})
