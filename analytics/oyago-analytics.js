/* OyaGo privacy-conscious analytics. Configure OYAGO_ANALYTICS before loading. */
(function(){
  if(window.__OYAGO_ANALYTICS_LOADED__)return;window.__OYAGO_ANALYTICS_LOADED__=true;
  const cfg=window.OYAGO_ANALYTICS||{};if(!cfg.endpoint||!cfg.publicKey)return;
  const sessionKey='oyago_analytics_session_v1',visitorKey='oyago_analytics_visitor_v1';
  let visitor=sessionStorage.getItem(sessionKey),sessionStart=Date.now();
  if(!visitor){visitor=crypto.randomUUID();sessionStorage.setItem(sessionKey,visitor)}
  let anon=sessionStorage.getItem(visitorKey)||localStorage.getItem(visitorKey);
  if(!anon){anon=crypto.randomUUID();localStorage.setItem(visitorKey,anon)}
  const common={session_id:visitor,visitor_id:anon,page_path:location.pathname,page_title:document.title,referrer:document.referrer||null,screen_width:screen.width,screen_height:screen.height,user_agent:navigator.userAgent};
  async function send(type,extra={}){try{await fetch(cfg.endpoint,{method:'POST',headers:{'Content-Type':'application/json','apikey':cfg.publicKey,'Authorization':'Bearer '+cfg.publicKey},body:JSON.stringify({...common,event_type:type,...extra}),keepalive:true})}catch(_){}}
  send('page_view');
  let lastActivity=Date.now();['mousemove','keydown','scroll','touchstart','click'].forEach(e=>window.addEventListener(e,()=>lastActivity=Date.now(),{passive:true}));
  document.addEventListener('click',e=>{const el=e.target.closest('a,button,[role="button"],[data-analytics]');if(!el)return;const label=(el.getAttribute('data-analytics')||el.innerText||el.getAttribute('aria-label')||el.href||el.id||'click').trim().slice(0,160);send('click',{click_label:label,click_target:el.href||el.getAttribute('data-view')||null})});
  setInterval(()=>{if(Date.now()-lastActivity<120000)send('heartbeat',{active_seconds:Math.round((Date.now()-sessionStart)/1000)})},30000);
  window.addEventListener('pagehide',()=>send('session_end',{duration_seconds:Math.max(0,Math.round((Date.now()-sessionStart)/1000))}));
  window.OYAGOAnalytics={allowLocation:function(){if(!navigator.geolocation)return; navigator.geolocation.getCurrentPosition(p=>send('location_consent',{latitude:p.coords.latitude,longitude:p.coords.longitude,accuracy_m:p.coords.accuracy}),()=>{}, {timeout:10000,maximumAge:60000})}};
  const consent=document.createElement('div');consent.id='oyago-location-consent';consent.style.cssText='position:fixed;bottom:14px;right:14px;z-index:99999;max-width:300px;padding:12px;background:#111;color:#fff;border:1px solid #333;border-radius:12px;font:13px sans-serif;display:none';
  consent.innerHTML='<div style="margin-bottom:8px">Share your location to help us understand where OyaGo visitors are coming from? This is optional.</div><button id="oyago-location-yes" style="padding:7px 10px;margin-right:6px">Allow</button><button id="oyago-location-no" style="padding:7px 10px">No thanks</button>';document.body.appendChild(consent);
  if(!localStorage.getItem('oyago_location_choice'))consent.style.display='block';document.getElementById('oyago-location-yes').onclick=()=>{localStorage.setItem('oyago_location_choice','yes');consent.remove();window.OYAGOAnalytics.allowLocation()};document.getElementById('oyago-location-no').onclick=()=>{localStorage.setItem('oyago_location_choice','no');consent.remove()};
})();
