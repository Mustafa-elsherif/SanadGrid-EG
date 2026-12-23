export const get=id=>document.getElementById(id)
export function el(name,text){
  const node=document.createElement(name)
  if(text!==undefined)node.textContent=text
  return node
}
export const fmt=x=>typeof x==='number'?x.toLocaleString('en-US',{maximumFractionDigits:6}):x
export function svg(parent,name,attributes,text){
  const node=document.createElementNS('http://www.w3.org/2000/svg',name)
  for(const [key,value] of Object.entries(attributes))node.setAttribute(key,value)
  if(text!==undefined)node.textContent=text
  parent.append(node)
  return node
}
