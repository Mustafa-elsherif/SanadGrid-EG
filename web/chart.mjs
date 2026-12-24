import {el,fmt} from './dom.mjs'
export function plot(node,data){
 const max=Math.max(1,...data.flatMap(row=>row.slice(1)))
 node.tabIndex=0
 node.setAttribute('aria-labelledby','chart')
 node.replaceChildren(...data.map(([label,...values])=>{
   const line=el('div'), bars=el('div')
   line.className='line'
   line.append(el('strong',label),bars)
   values.forEach((v,j)=>{
     const mark=el('i')
     mark.style.width=100*v/max+'%'
     const text=el('span',fmt(v))
     text.setAttribute('aria-label',document.querySelectorAll('#legend span')[j].textContent+' '+fmt(v))
     bars.append(mark,text)
   })
   return line
 }))
}
