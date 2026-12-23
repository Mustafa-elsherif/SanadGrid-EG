import {get,el,fmt} from './dom.mjs'
import {filterRows,csv} from './state.mjs'
export function table(columns,rows,filename){
 let page=0,index=-1,dir=1,filtered=[]
 const head=el('tr')
 columns.forEach((s,i)=>{
   const th=el('th'),button=el('button',s+' ↕')
   button.onclick=()=>{dir=index===i?-dir:1;index=i;page=0;render()}
   th.append(button);head.append(th)
 })
 document.querySelector('thead').replaceChildren(head)
 function render(){
   filtered=filterRows(rows,get('search').value,index,dir)
   const body=document.querySelector('tbody')
   body.replaceChildren()
   for(const row of filtered.slice(page*10,page*10+10)){
     const tr=el('tr')
     for(const cell of row)tr.append(el('td',fmt(cell)))
     body.append(tr)
   }
   get('page').textContent=filtered.length?(page+1)+' / '+Math.ceil(filtered.length/10):'لا توجد نتائج'
   get('prev').disabled=page===0
   get('next').disabled=(page+1)*10>=filtered.length
 }
 get('search').value=''
 get('search').oninput=()=>{page=0;render()}
 get('next').onclick=()=>{page++;render()}
 get('prev').onclick=()=>{page--;render()}
 get('export').onclick=()=>{
   const a=el('a')
   a.href=URL.createObjectURL(new Blob([csv([columns,...filtered])],{type:'text/csv;charset=utf-8'}))
   a.download=filename+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 render()
}
