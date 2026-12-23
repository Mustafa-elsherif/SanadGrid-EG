import {svg} from './dom.mjs'
export function illustrate(p){
 const line=(x1,y1,x2,y2)=>svg(p,'line',{x1,y1,x2,y2,stroke:'white',opacity:.6})
 const dot=(cx,cy,r)=>svg(p,'circle',{cx,cy,r,fill:'var(--accent)'})

 dot(130,69,50)
 for(let i=0;i<16;i++)line(45+i*13,80,5+i*13,146)
 for(let j=0;j<6;j++)line(45-j*8,80+j*13,240-j*8,80+j*13)
}
