// Online guild scoreboard client backed by Supabase PostgREST (publishable key + RLS).
const SUPABASE_URL='https://hqdklvwmgcpvadxnwjus.supabase.co'
const SUPABASE_KEY='sb_publishable_z2ZZKgJioS7gsM3aXsxRwg_S-wmmOvg'
const ENDPOINT=SUPABASE_URL+'/rest/v1/ludra_scores'

export function computeScore({survivedSec,cleared,livesLeft,bestStreak,avgJumpMs,rotationUptime,tempo}){
 let pts=Math.round(survivedSec*15)
 if(cleared)pts+=1000
 pts+=Math.max(0,livesLeft)*250
 pts+=Math.max(0,bestStreak)*30
 if(avgJumpMs!==null&&avgJumpMs!==undefined)pts+=Math.max(0,200-avgJumpMs)
 if(rotationUptime!==null&&rotationUptime!==undefined)pts+=Math.round(rotationUptime*3)
 if(tempo==='pressure')pts=Math.round(pts*1.25)
 return Math.max(0,Math.min(10000,pts))
}

export function cleanName(raw){
 return String(raw||'').replace(/\s+/g,' ').trim().slice(0,24)
}

export async function fetchScores(mode='tam-baskin',tempo='pressure',limit=25){
 const params=new URLSearchParams({
  select:'id,player_name,mode,tempo,role,cleared,survived_sec,lives_left,best_streak,avg_jump_ms,rotation_uptime,score,created_at',
  mode:'eq.'+mode,
  tempo:'eq.'+tempo,
  order:'score.desc,survived_sec.desc,created_at.asc',
  limit:String(limit)
 })
 const res=await fetch(ENDPOINT+'?'+params.toString(),{
  headers:{apikey:SUPABASE_KEY,Accept:'application/json'}
 })
 if(!res.ok)throw new Error('Skor tablosu yüklenemedi ('+res.status+')')
 return res.json()
}

export async function submitScore(entry){
 const name=cleanName(entry.player_name)
 if(name.length<2)throw new Error('Oyuncu adı en az 2 karakter olmalı.')
 const payload={
  player_name:name,
  mode:entry.mode,
  tempo:entry.tempo,
  role:entry.role,
  cleared:!!entry.cleared,
  survived_sec:Number(entry.survived_sec.toFixed(1)),
  lives_left:entry.lives_left,
  best_streak:entry.best_streak,
  avg_jump_ms:entry.avg_jump_ms??null,
  rotation_uptime:entry.rotation_uptime??null,
  score:entry.score
 }
 const res=await fetch(ENDPOINT,{
  method:'POST',
  headers:{
   apikey:SUPABASE_KEY,
   'Content-Type':'application/json',
   Prefer:'return=representation'
  },
  body:JSON.stringify(payload)
 })
 if(!res.ok){
  const msg=await res.text().catch(()=>'')
  throw new Error('Skor kaydedilemedi ('+res.status+')'+(msg?': '+msg.slice(0,80):''))
 }
 const rows=await res.json()
 return rows[0]||payload
}
