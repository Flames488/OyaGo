import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS'};
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors});
 if(req.method!=='POST')return new Response('Method not allowed',{status:405,headers:cors});
 try{
  const body=await req.json();
  const allowed=['page_view','click','heartbeat','session_end','location_consent'];if(!allowed.includes(body.event_type))throw new Error('Invalid event');
  const clean=(v:string|null|undefined,max=160)=>typeof v==='string'?v.slice(0,max):null;
  const num=(v:any)=>typeof v==='number'&&Number.isFinite(v)?v:null;
  const sb=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const {error}=await sb.from('oyago_analytics_events').insert({event_type:body.event_type,session_id:clean(body.session_id,80),visitor_id:clean(body.visitor_id,80),page_path:clean(body.page_path,300),page_title:clean(body.page_title,200),referrer:clean(body.referrer,500),click_label:clean(body.click_label,160),click_target:clean(body.click_target,500),active_seconds:num(body.active_seconds),screen_width:num(body.screen_width),screen_height:num(body.screen_height),user_agent:clean(body.user_agent,500),latitude:body.event_type==='location_consent'?num(body.latitude):null,longitude:body.event_type==='location_consent'?num(body.longitude):null,accuracy_m:body.event_type==='location_consent'?num(body.accuracy_m):null});
  if(error)throw error;return new Response(JSON.stringify({ok:true}),{status:200,headers:{...cors,'Content-Type':'application/json'}});
 }catch(e){return new Response(JSON.stringify({ok:false}),{status:400,headers:{...cors,'Content-Type':'application/json'}})}
});
