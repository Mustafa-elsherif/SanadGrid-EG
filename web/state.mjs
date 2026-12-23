export function decode(hash,controls){
  const v=hash.replace(/^#/,'').split('-')
  return controls.map(([_,...options],i)=>/^\d+$/.test(v[i])&&Number(v[i])<options.length?Number(v[i]):0)
}
export function filterRows(rows,search,index,dir){
  const matched=rows.filter(r=>r.some(x=>String(x).toLowerCase().includes(search.toLowerCase())))
  if(index<0)return matched
  return matched.sort((a,b)=>dir*String(a[index]).localeCompare(String(b[index]),'ar',{numeric:true}))
}
export function csv(rows){
  return '\ufeff'+rows.map(row=>row.map(x=>{
    let s=String(x)
    if(typeof x==='string'&&/^\s*[=+@-]/.test(s))s="'"+s
    return '"'+s.replaceAll('"','""')+'"'
  }).join(',')).join('\r\n')
}
