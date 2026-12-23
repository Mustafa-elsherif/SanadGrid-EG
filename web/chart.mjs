import {svg} from './dom.mjs'
export function plot(node,data){
 node.replaceChildren()
 const root=svg(node,'svg',{viewBox:'0 0 660 265',direction:'ltr',role:'img','aria-label':document.getElementById('chart').textContent})
 const max=Math.max(1,...data.flatMap(r=>r.slice(1)))
 const step=600/data.length,y=v=>225-v/max*200
 for(let j=0;j<=4;j++){
    const v=j*max/4
    svg(root,'line',{x1:44,x2:655,y1:y(v),y2:y(v),stroke:'#dae1e5'})
    svg(root,'text',{x:38,y:y(v)+4,'text-anchor':'end',fill:'#536479','font-size':13},Number(v.toFixed(1)))
 }
 data.forEach(([label,a,b],j)=>{
   const x=45+(j+.5)*step
   if(j%Math.ceil(data.length/12)===0)svg(root,'text',{x,y:248,'text-anchor':'middle','font-size':12,fill:'var(--ink)'},label)
   ;[a,b].forEach((v,k)=>{
      const rect=svg(root,'rect',{x:x+(k-.99)*step*.37,y:y(v),width:step*.34,height:225-y(v),rx:Math.min(step/10,4),fill:k?'var(--ink)':'var(--accent)'})
      svg(rect,'title',{},label+' · '+v)
   })
 })
}
