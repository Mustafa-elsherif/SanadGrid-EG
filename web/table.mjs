import {get,el,fmt} from './dom.mjs'
import {filterRows,csv} from './state.mjs'
import {english} from './locale.mjs'

export function table(rows,filename,places){
 let page=0,index=-1,dir=1,filtered=[],columns,translate
 const search=get('search')
 search.value=''
 const records=rows.map(row=>row.concat(row.filter(x=>Object.hasOwn(places,x)).map(x=>places[x])))
 function render(){
   filtered=filterRows(records,search.value,-1,1).map(row=>translate(row.slice(0,columns.length)))
   if(index>=0){
     const compare=new Intl.Collator(english?'en':'ar',{numeric:true}).compare
     filtered.sort((a,b)=>dir*(typeof a[index]==='number'?a[index]-b[index]:compare(a[index],b[index])))
   }
   document.querySelectorAll('thead th').forEach((th,i)=>{
     th.setAttribute('aria-sort',index===i?(dir>0?'ascending':'descending'):'none')
   })
   const body=document.querySelector('tbody')
   body.replaceChildren()
   for(const row of filtered.slice(page*10,page*10+10)){
     const tr=el('tr')
     for(const cell of row){
       const td=el('td',fmt(cell))
       td.dir='auto'
       tr.append(td)
     }
     body.append(tr)
   }
   get('page').textContent=filtered.length?(page+1)+' / '+Math.ceil(filtered.length/10):(english?'No matching records':'لا توجد نتائج')
   get('prev').disabled=page===0
   get('next').disabled=(page+1)*10>=filtered.length
 }
 search.oninput=()=>{page=0;render()}
 get('next').onclick=()=>{page++;render()}
 get('prev').onclick=()=>{page--;render()}
 get('export').onclick=()=>{
   const a=el('a')
   a.href=URL.createObjectURL(new Blob([csv([columns,...filtered])],{type:'text/csv;charset=utf-8'}))
   a.download=filename+(english?'-en':'-ar')+'.csv'
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 return (headings,localize)=>{
   columns=headings
   translate=localize
   const head=el('tr')
   columns.forEach((s,i)=>{
     const th=el('th'),button=el('button',s+' ↕')
     button.onclick=()=>{dir=index===i?-dir:1;index=i;page=0;render()}
     th.append(button);head.append(th)
   })
   document.querySelector('thead').replaceChildren(head)
   render()
 }
}
