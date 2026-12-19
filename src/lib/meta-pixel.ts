/** Shared head bootstrap. No form data, matching, or mortgage conversion events. */
export const META_PIXEL_ID = '2037981083409977';
export const META_PIXEL_SCRIPT = `(function(w,d){
  if(w.__previseMetaPixel)return;w.__previseMetaPixel=true;
  var started=false,last=null;
  function allowed(){
    if(w.location.protocol!=='https:'||!/^www\\.previsemortgage\\.com$|^previsemortgage\\.com$/.test(w.location.hostname)||w.location.search||w.location.hash)return false;
    if(/thank-you|calculator|sign-in|login|password|portal|application|account/.test(w.location.pathname))return false;
    if(/^\\/(admin|auth|account|portal|application|apply|reset-password|thank-you|pre-qualify|get-in-touch|schedule|mortgage-calculator|loan-finder)(\\/|-|$)/.test(w.location.pathname))return false;
    if(w.navigator.globalPrivacyControl===true)return false;
    try{var c=JSON.parse(w.localStorage.getItem('cookie_consent_advertising')||'null');return c&&c.choice==='granted'&&typeof c.at==='number'&&Date.now()-c.at<365*86400000;}catch(e){return false;}
  }
  function refresh(){
    if(!allowed()){if(started&&w.fbq)w.fbq('consent','revoke');return;}
    if(!started){
      if(w.fbq)return; // Do not duplicate another installer.
      var n=w.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!w._fbq)w._fbq=n;n.push=n;n.loaded=true;n.version='2.0';n.queue=[];
      n('set','autoConfig',false,'${META_PIXEL_ID}');
      n('init','${META_PIXEL_ID}',{}, {agent:'lovable'});
      started=true;
      var t=d.createElement('script');t.async=true;t.src='https://connect.facebook.net/en_US/fbevents.js';d.head.appendChild(t);
    }
    w.fbq('consent','grant');
    if(last!==w.location.pathname){last=w.location.pathname;w.fbq('track','PageView');}
  }
  w.addEventListener('consent-change',refresh);w.addEventListener('storage',refresh);w.addEventListener('popstate',refresh);
  // Recheck before and after SPA navigation and when privacy signals change.
  w.setInterval(refresh,250);
  if(d.readyState==='complete')refresh();else w.addEventListener('load',refresh,{once:true});
})(window,document);`;
