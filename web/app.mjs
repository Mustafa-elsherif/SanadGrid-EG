import {el,get,fmt} from './dom.mjs'
import {illustrate} from './art.mjs'
import {decode} from './state.mjs'
import {table} from './table.mjs'
import {plot} from './chart.mjs'

async function start(){
 const [m,bundle]=await Promise.all(['config','plans'].map(async key=>(await fetch(key+'.json')).json()))
 for(const key of ['ink','accent'])document.documentElement.style.setProperty('--'+key,m[key])
 illustrate(get('art'))
 for(const key of ['intro','source','chart','method'])get(key).textContent=m[key]
 document.querySelector('h1').textContent=m.heading
 get('modelTitle').textContent=m.model
 for(const [name,x] of m.metrics){
   const row=el('div');row.append(el('span',name),el('b',fmt(x)));get('metrics').append(row)
 }
 for(const label of m.legend)get('legend').append(el('span',label))
 const selects=m.controls.map(([label,...values])=>{
   const box=el('label',label),select=el('select')
   for(const value of values)select.append(el('option',value))
   select.onchange=()=>{location.hash=selects.map(s=>s.selectedIndex).join('-')}
   box.append(select);get('filters').append(box);return select
 })

 function show(){
   const indices=decode(location.hash,m.controls),key=indices.join('-')
   selects.forEach((s,i)=>s.selectedIndex=indices[i])
   const item=bundle.cases[key]
   get('cards').replaceChildren(...item.kpi.map((value,i)=>{
     const card=el('article');card.append(el('span',m.labels[i]),el('b',fmt(value)));return card
   }))
   plot(get('graph'),item.plot)
   table(m.columns,item.rows,m.repo+'-'+key)

   get('note').textContent=m.caveat
 }
 get('reset').onclick=()=>{location.hash='';show()}
 window.addEventListener('hashchange',show);show()
}
start().catch(err=>{get('note').textContent='تعذّر فتح البيانات. أعد تحميل الصفحة من خادم الويب.';throw err})
