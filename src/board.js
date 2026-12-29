// Online guild scoreboard client backed by Supabase PostgREST (publishable key + RLS).
const SUPABASE_URL='https://hqdklvwmgcpvadxnwjus.supabase.co'
const SUPABASE_KEY='sb_publishable_z2ZZKgJioS7gsM3aXsxRwg_S-wmmOvg'
const ENDPOINT=SUPABASE_URL+'/rest/v1/ludra_scores'

// One list per difficulty. The runs of v2.2 were a different, much shorter fight and stay on their own lists.
export const boardOf=mode=>'tam-dovus-'+mode

// At most 10000: progress 4000, kill 2000, two revives 1000, clean play 1500, streak 1000, jumps 200, rotation 300.
export function fightScore({bossHp,cleared,revives,hits,bestStreak,avgJumpMs,rotationUptime}){
 const progress=Math.max(0,Math.min(1,1-bossHp/100))
 let pts=4000*progress+1500*progress*Math.max(0,1-hits/10)+Math.min(1000,20*bestStreak)
 if(cleared)pts+=2000+500*(Number.isFinite(revives)?Math.min(2,revives):0)
 if(avgJumpMs!=null)pts+=progress*Math.max(0,200-avgJumpMs)
 if(rotationUptime!=null)pts+=3*progress*rotationUptime
 return Math.max(0,Math.min(10000,Math.round(pts)))
}

async function call(url,options,failed){
 let res
 try{res=await fetch(url,{...options,signal:AbortSignal.timeout(9000)})}
 catch{throw new Error('Skor sunucusuna ulaşılamıyor. Biraz sonra yeniden dene.')}
 if(!res.ok)throw new Error(failed+' ('+res.status+')')
 return res.json()
}

export function cleanName(raw){
 return String(raw||'').replace(/\s+/g,' ').trim().slice(0,24)
}

export async function fetchScores(mode,tempo='pressure',limit=30){
 const params=new URLSearchParams({
  select:'id,player_name,mode,tempo,role,cleared,survived_sec,lives_left,best_streak,avg_jump_ms,rotation_uptime,score,created_at',
  mode:'eq.'+mode,
  tempo:'eq.'+tempo,
  order:'score.desc,survived_sec.desc,created_at.asc',
  limit:String(limit)
 })
 return call(ENDPOINT+'?'+params,{headers:{apikey:SUPABASE_KEY,Accept:'application/json'}},'Skor tablosu yüklenemedi')
}

export async function submitScore(entry){
 const name=cleanName(entry.player_name)
 if(name.length<2)throw new Error('En az 2 karakterlik ad gir.')
 const rows=await call(ENDPOINT,{
  method:'POST',
  headers:{apikey:SUPABASE_KEY,'Content-Type':'application/json',Prefer:'return=representation'},
  body:JSON.stringify({...entry,player_name:name,tempo:'pressure',survived_sec:Number(entry.survived_sec.toFixed(1))})
 },'Skor kaydedilemedi')
 return rows[0]
}
