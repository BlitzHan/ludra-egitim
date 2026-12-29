// Finds the closest spot that would have survived the hit by replaying it from nearby positions.
const step=1/60
function copy(s){
 const {lesson,failKey,...state}=s
 const c=Object.assign(Object.create(Object.getPrototypeOf(s)),structuredClone({...state,hazards:[],log:[],escape:null,guide:null}))
 c.lesson=lesson
 return Object.assign(c,{done:false,reason:'',failKey:null,life:9,immune:-1,block:false,level:0,jump:-10,dash:-10,queuedJump:-10,queuedDash:-10})
}
export function nearestSafe(s,span=.7){
 // Rings are a matter of timing, so there is no better place to stand.
 if(!s.reason||s.failKey?.startsWith('wave'))return null
 const half=s.fenced&&!s.board?10.6:11.6,list=[]
 for(let x=-half;x<=half;x+=.4)for(let z=-half;z<=half;z+=.4){
  const d=Math.hypot(x-s.p.x,z-s.p.z)
  if(d>.2)list.push({x,z,d})
 }
 list.sort((a,b)=>a.d-b.d)
 const base=copy(s)
 base.checks.delete(s.failKey)
 if(s.board&&s.failTile!=null)base.tiles=base.tiles.slice(0,s.failTile)
 if(s.id==='nefes')span=1.6
 let fallback=null
 for(const q of list){
  const c=copy(base);c.lesson=s.lesson
  c.p={x:q.x,z:q.z}
  let u=0
  while(u<span&&!c.done&&c.life===9){c.step(step);u+=step}
  const failed=c.done&&c.reason||c.life<9
  if(!failed||c.failKey?.startsWith('wave')&&u>.05)return {x:c.p.x,z:c.p.z}
  if(u>.28&&!fallback)fallback={x:q.x,z:q.z}
 }
 return fallback
}
