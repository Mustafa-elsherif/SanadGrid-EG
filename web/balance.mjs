// 0 = standby, 1 = pumping, 2 = workshop. Same order as lab.wisal.PLANS.
export const plans=[]
for(let i=0;i<6;i++)for(let j=i+1;j<7;j++)for(let k=j+1;k<8;k++)
 for(let s=0;s<8;s++)if(![i,j,k].includes(s)){
   const p=Array(8).fill(0)
   p[i]=p[j]=p[k]=1
   p[s]=2
   plans.push(p)
 }
export const inflow=[5,9,7,4,3,2,1,0]
export function replay(ghi,plan,{capacity=2,panels=4,storm=inflow}={}){
 if(!Array.isArray(ghi)||ghi.length!==8||!ghi.every(x=>Number.isFinite(x)&&x>=0&&x<=2))
   throw Error('invalid irradiation series')
 let water=12,charge=.6,spill=0,baseGap=0,shopGap=0
 const frames=ghi.map((x,t)=>{
   const sun=panels*.78*x
   const need=[0,2.4,1.6][plan[t]]
   const available=sun+.92*charge
   const base=Math.min(.55,available)
   const work=Math.min(need,available-base)
   const net=sun-base-work
   charge=Math.min(capacity,Math.max(0,charge+(net>0?net*.94:net/.92)))
   baseGap+=.55-base
   if(plan[t]===2)shopGap+=1.6-work
   water+=storm[t]
   const pump=plan[t]===1?Math.min(water,5*work):0
   water-=pump
   spill+=Math.max(0,water-24)
   water=Math.min(24,water)
   return {sun,charge,water,pump,work,spill,shopGap,baseGap,loss:4*spill+water+15*baseGap+8*shopGap}
 })
 return {frames,...frames.at(-1)}
}
