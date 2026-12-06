(function(){
  'use strict';
  var form=document.getElementById('scanform'); if(!form) return;
  var root=document.documentElement, inp=document.getElementById('scanurl'), btn=document.getElementById('scanbtn'), out=document.getElementById('scanout');
  var GAME='https://abdelrahmanyoussef610-creator.github.io/Imposter_Squad/';
  var SITE='https://abdelrahmanyoussef610-creator.github.io/squad/';
  var last=null;
  function ar(){return root.getAttribute('data-lang')==='ar'}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
  var LAT=/[A-Za-z][A-Za-z0-9._\-\/=:;()'*+]*(?: [A-Za-z0-9][A-Za-z0-9._\-\/=:;()'*+]*)*/g;
  var CODE=/<[A-Za-z][^>]*>|[A-Za-z][A-Za-z0-9-]*(?:: ?|=)[^\u0600-\u06FF\n]*[A-Za-z0-9)'";=]/g;
  function bdw(s){var o='',i=0,m;LAT.lastIndex=0;while((m=LAT.exec(s))){o+=esc(s.slice(i,m.index))+'<bdi dir=\"ltr\">'+m[0].split(' ').map(function(t){return '<span class=\"nb\">'+esc(t)+'</span>'}).join(' ')+'</bdi>';i=m.index+m[0].length}return o+esc(s.slice(i))}
  function bd(s){s=String(s==null?'':s);if(!ar())return esc(s);var o='',i=0,m;CODE.lastIndex=0;while((m=CODE.exec(s))){if(m[0].length<30)continue;o+=bdw(s.slice(i,m.index))+'<code class=\"cd\" dir=\"ltr\">'+esc(m[0])+'</code>';i=m.index+m[0].length}return o+bdw(s.slice(i))}
  var HARD=['csp','framing','nosniff','referrer','permissions'];
  var SOFT={
    csp:{fail:['مفيش هيدر Content-Security-Policy. ده طبقة حماية إضافية، مش معناه إن الموقع مخترق.','No Content-Security-Policy header. This is an extra protective layer, not a sign the site is compromised.'],
         warn:['فيه Content-Security-Policy بس بيسمح بسكريبتات داخلية، فحمايته أضعف. ده تحسين مش عيب خطير.','A Content-Security-Policy exists but allows inline scripts, so it protects less. That is an improvement to make, not a serious fault.']},
    cors:{fail:['الـ CORS بيسمح لأي موقع مع credentials. راجع الإعداد.','CORS allows any origin together with credentials. Worth reviewing.'],
          warn:['الـ CORS مفتوح لأي موقع (*). ده عادي لو الداتا عامة، ومحتاج تقييد بس لو فيه بيانات خاصة.','CORS is open to any origin (*). That is normal for public data and only needs tightening if the data is private.']}
  };
  function soft(x){var o=SOFT[x.id];if(o&&o[x.status]){var c={};for(var k in x)c[k]=x[k];c.ar=o[x.status][0];c.en=o[x.status][1];return c}return x}
  var NAMES={https:['HTTPS والشهادة','HTTPS and certificate'],http_redirect:['تحويل http إلى https','http to https redirect'],hsts:['HSTS','HSTS'],csp:['Content-Security-Policy','Content-Security-Policy'],framing:['الحماية من الـ clickjacking','Clickjacking protection'],nosniff:['X-Content-Type-Options','X-Content-Type-Options'],referrer:['Referrer-Policy','Referrer-Policy'],permissions:['Permissions-Policy','Permissions-Policy'],cors:['CORS','CORS'],securitytxt:['security.txt','security.txt'],cookies:['أمان الكوكيز','Cookie flags'],banner:['إخفاء نسخة السيرفر','Server version hidden'],redirects:['عدد التحويلات','Redirect count'],status:['حالة الصفحة','Page status'],speed:['سرعة الرد','Response time'],title:['عنوان الصفحة','Page title'],description:['وصف الميتا','Meta description'],viewport:['الموبايل (viewport)','Mobile viewport'],lang:['لغة الصفحة','Page language'],legal:['الشروط والخصوصية','Terms and privacy links'],cookienotice:['إشعار الكوكيز','Cookie notice'],content:['محتوى الصفحة','Page content']};
  var ERR={bad_url:['اللينك مش صحيح.','That link is not valid.'],bad_scheme:['بنفحص روابط http و https بس.','Only http and https links can be checked.'],credentials:['ماينفعش لينك فيه يوزر وباسورد.','Links with a username or password are not allowed.'],bad_port:['بنفحص المنافذ العادية بس (80 و 443).','Only the standard ports (80 and 443) are allowed.'],bad_host:['اسم الموقع مش صحيح.','That site name is not valid.'],ip_literal:['مابنفحصش عناوين IP، حط اسم موقع.','IP addresses are not checked. Enter a site name.'],internal_host:['العنوان ده داخلي ومش مسموح بفحصه.','That address is internal and cannot be checked.'],private_address:['الموقع ده بيشاور على شبكة خاصة ومش مسموح بفحصه.','That site points to a private network and cannot be checked.'],no_dns:['الموقع مش موجود (الدومين مابيرجعش عنوان).','That site was not found (the domain does not resolve).'],owner_site:['مش مسموح بفحص مواقع صاحب الأداة.','The tool owner\'s own sites cannot be scanned.'],timeout:['الموقع اتأخر أكتر من ٨ ثواني. ماتحسبش كنتيجة، جرّب تاني.','The site took longer than 8 seconds. No score was given, try again.'],fetch_failed:['ماقدرتش أفتح الموقع (ممكن يكون واقف، أو الشهادة غلط، أو بيمنع الفاحص). مفيش نسبة لأننا مش بنخمّن.','Could not open the site (it may be down, have an invalid certificate, or block the checker). No score is given because we do not guess.'],too_many_redirects:['الموقع بيحوّل أكتر من ٥ مرات. مفيش نسبة.','The site redirects more than 5 times. No score is given.'],rate_limited:['فحصت كتير. استنى شوية (الحد ١٥ كل ١٠ دقايق).','Too many scans. Wait a bit (limit is 15 per 10 minutes).'],daily_cap:['الأداة وصلت للحد اليومي. جرّب بكرة.','The tool hit its daily limit. Try tomorrow.'],origin:['الأداة بتشتغل من الموقع الرسمي بس.','The tool only works from the official site.'],network:['مقدرتش أوصل لخدمة الفحص دلوقتي. جرّب بعد شوية.','Could not reach the scan service right now. Try again shortly.']};
  var ST={pass:['✓','نجح','Pass'],warn:['!','تحذير','Warning'],fail:['✕','فشل','Fail'],na:['–','مش مطبق','N/A']};
  function col(p){return p>=80?'#59d98b':p>=60?'#ffc766':'#ff7a68'}
  function nm(id){var n=NAMES[id]||[id,id];return ar()?n[0]:n[1]}
  function showErr(code){var e=ERR[code]||ERR.fetch_failed;out.innerHTML='<div class="sc-err">'+esc(ar()?e[0]:e[1])+'</div>'}
  function render(d){
    last=d; var c={pass:0,warn:0,fail:0,na:0};
    d.checks.forEach(function(x){c[x.status]++});
    var order={fail:0,warn:1,pass:2,na:3};
    var list=d.checks.slice().sort(function(a,b){return order[a.status]-order[b.status]||b.weight-a.weight});
    var h='<div class="card"><div class="sc-top"><div class="sc-ring" style="--p:'+d.score+';--c:'+col(d.score)+'"><div><span><b>'+d.score+'%</b><small>'+esc(d.grade)+'</small></span></div></div>'+
      '<div class="sc-meta"><h2>'+esc(d.host)+'</h2><p>'+esc(ar()?'اتفحص دلوقتي، من غير أي تخمين.':'Scanned just now. Nothing is guessed.')+'</p><div class="sc-counts">'+
      '<span class="pill pass">'+c.pass+' '+esc(ar()?'نجح':'pass')+'</span><span class="pill warn">'+c.warn+' '+esc(ar()?'تحذير':'warn')+'</span><span class="pill fail">'+c.fail+' '+esc(ar()?'فشل':'fail')+'</span><span class="pill na">'+c.na+' '+esc(ar()?'مش مطبق':'n/a')+'</span></div></div></div>'+
      '<div class="sc-list">';
    function rowf(x){
      var s=ST[x.status];
      x=soft(x);
      return '<div class="chk '+x.status+'"><div class="ic" title="'+esc(ar()?s[1]:s[2])+'">'+s[0]+'</div><div><h3>'+esc(nm(x.id))+'</h3><p>'+bd(ar()?x.ar:x.en)+'</p>'+
        ((x.fixEn||x.fixAr)?'<div class="fix">'+bd(ar()?'الحل: '+x.fixAr:'Fix: '+x.fixEn)+'</div>':'')+'</div><div class="wt">'+(x.status==='na'?'':esc((ar()?'الوزن ':'weight ')+x.weight))+'</div></div>';
    }
    var hard=list.filter(function(x){return HARD.indexOf(x.id)>=0}), rest=list.filter(function(x){return HARD.indexOf(x.id)<0});
    rest.forEach(function(x){h+=rowf(x)});
    if(hard.length){
      var hw=0,tw=0;d.checks.forEach(function(x){if(x.status!=='na'){tw+=x.weight;if(HARD.indexOf(x.id)>=0)hw+=x.weight}});
      h+='</div><h2 class="sec-h" style="margin:22px 0 6px;font-size:18px">'+esc(ar()?'هيدرز التقوية (إضافية)':'Hardening headers')+'</h2>'+
        '<p class="stats-note" style="margin:0 0 8px">'+esc(ar()?('دي طبقات حماية اختيارية بيضيفها السيرفر. قيمتها '+hw+' من '+tw+' نقطة. الاستضافة المجانية زي GitHub Pages مابتسمحش تضيفها، فالنسبة بتتحدد بالاستضافة مش بشغلك.'):('These are optional protective layers the server adds. They are worth '+hw+' of '+tw+' points. Free hosts like GitHub Pages do not let you set them, so the score is capped by the host, not by your work.'))+'</p><div class="sc-list">';
      hard.forEach(function(x){h+=rowf(x)});
    }
    h+='</div><p class="stats-note">'+esc(ar()?'النسبة = مجموع أوزان الفحوصات اللي نجحت (والتحذير بنص وزن) ÷ مجموع أوزان الفحوصات المطبقة. الفحوصات "مش مطبق" مابتتحسبش.':'Score = weights of passed checks (a warning counts half) ÷ total weight of applicable checks. "N/A" checks are left out.')+'</p>'+
      '<div class="sc-actions"><button class="btn btn-gold btn-sm" type="button" id="sh-img">'+esc(ar()?'نزّل صورة النتيجة':'Download result image')+'</button>'+
      '<button class="btn btn-ghost btn-sm" type="button" id="sh-link">'+esc(ar()?'انسخ لينك الفحص':'Copy scan link')+'</button>'+
      '<button class="btn btn-ghost btn-sm" type="button" id="sh-txt">'+esc(ar()?'انسخ الملخص':'Copy summary')+'</button></div>'+
      '<div class="sc-ad">'+esc(ar()?'الفحص ده من موقع لعبة Imposter Squad، لعبة الجاسوس المجانية للشلة. ':'This check comes from the Imposter Squad site, the free spy game for your crew. ')+'<a href="'+GAME+'" target="_blank" rel="noopener">'+esc(ar()?'العب دلوقتي':'Play now')+' ←</a></div></div>';
    out.innerHTML=h;
    document.getElementById('sh-img').addEventListener('click',function(){card(d)});
    document.getElementById('sh-link').addEventListener('click',function(){copy(shareLink(d),this)});
    document.getElementById('sh-txt').addEventListener('click',function(){copy(summary(d),this)});
  }
  function shareLink(d){return SITE+'scan.html?u='+encodeURIComponent(d.host)}
  function summary(d){
    var f=d.checks.filter(function(x){return x.status==='fail'}).map(function(x){return nm(x.id)});
    return (ar()?'فحص '+d.host+': '+d.score+'% ('+d.grade+')'+(f.length?'\nنواقص: '+f.join('، '):'')+'\nافحص موقعك: '+shareLink(d)+'\nمن لعبة Imposter Squad: '+GAME
      :'Check of '+d.host+': '+d.score+'% ('+d.grade+')'+(f.length?'\nFailed: '+f.join(', '):'')+'\nCheck your site: '+shareLink(d)+'\nFrom the game Imposter Squad: '+GAME);
  }
  function copy(t,b){
    function done(){var o=b.textContent;b.textContent=ar()?'اتنسخ ✓':'Copied ✓';setTimeout(function(){b.textContent=o},1600)}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,function(){fb()})}else fb();
    function fb(){var a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy');done()}catch(e){}a.remove()}
  }
  function card(d){
    var W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
    var rtl=ar();
    var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1B2240');g.addColorStop(1,'#12172B');x.fillStyle=g;x.fillRect(0,0,W,H);
    function draw(img){
      if(img){x.save();x.beginPath();x.roundRect?x.roundRect(60,60,96,96,24):x.rect(60,60,96,96);x.clip();x.drawImage(img,60,60,96,96);x.restore()}
      x.textBaseline='alphabetic';x.direction='ltr';x.textAlign='left';x.fillStyle='#E8EAF6';x.font='800 40px Cairo,Arial,sans-serif';x.fillText('Imposter Squad',176,122);
      x.font='600 26px Cairo,Arial,sans-serif';x.fillStyle='#98A0C4';x.fillText(rtl?'فاحص المواقع':'Website checker',176,156);
      var cx=W/2,cy=520,r=230,p=d.score/100;
      x.lineWidth=40;x.strokeStyle='rgba(255,255,255,.1)';x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.stroke();
      x.strokeStyle=col(d.score);x.lineCap='round';x.beginPath();x.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+Math.PI*2*p);x.stroke();
      x.textAlign='center';x.fillStyle='#fff';x.font='900 150px Cairo,Arial,sans-serif';x.fillText(d.score+'%',cx,cy+30);
      x.fillStyle='#98A0C4';x.font='800 48px Cairo,Arial,sans-serif';x.fillText(d.grade,cx,cy+100);
      x.fillStyle='#E8EAF6';x.font='800 46px Cairo,Arial,sans-serif';x.fillText(d.host.slice(0,34),cx,880);
      var c={pass:0,warn:0,fail:0};d.checks.forEach(function(k){if(c[k.status]!=null)c[k.status]++});
      x.font='700 32px Cairo,Arial,sans-serif';
      var items=[['#59d98b',c.pass,rtl?'نجح':'pass'],['#ffc766',c.warn,rtl?'تحذير':'warn'],['#ff7a68',c.fail,rtl?'فشل':'fail']];
      items.forEach(function(it,i){x.fillStyle=it[0];x.fillText(it[1]+' '+it[2],W/2+(i-1)*260,950)});
      var fails=d.checks.filter(function(k){return k.status==='fail'}).slice(0,4).map(nm);
      x.fillStyle='#c3cbe6';x.font='600 30px Cairo,Arial,sans-serif';
      if(fails.length){x.fillText((rtl?'نواقص: ':'Missing: ')+fails.join(rtl?'، ':', ').slice(0,60),cx,1030)}
      x.fillStyle='#FFD54A';x.beginPath();x.roundRect?x.roundRect(240,1110,600,96,28):x.rect(240,1110,600,96);x.fill();
      x.fillStyle='#141A2E';x.font='900 40px Cairo,Arial,sans-serif';x.fillText(rtl?'العب Imposter Squad مجاناً':'Play Imposter Squad free',cx,1172);
      x.fillStyle='#6E7799';x.font='600 24px Cairo,Arial,sans-serif';x.fillText('abdelrahmanyoussef610-creator.github.io/Imposter_Squad',cx,1262);
      cv.toBlob(function(b){if(!b)return;var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='imposter-squad-check-'+d.host+'.png';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)},'image/png');
    }
    var im=new Image();im.onload=function(){draw(im)};im.onerror=function(){draw(null)};im.src='assets/icon.png';
  }
  function run(v){
    v=(v||'').trim(); if(!v)return;
    var base=window.ISQ_SCAN_URL; if(!base){showErr('network');return}
    btn.disabled=true; out.innerHTML='<div class="sc-load">'+esc(ar()?'بنفحص الموقع… ممكن ياخد لحد ١٠ ثواني.':'Scanning… this can take up to 10 seconds.')+'</div>';
    var ctl=window.AbortController?new AbortController():null, to=ctl?setTimeout(function(){try{ctl.abort()}catch(e){}},15000):null;
    fetch(base+'?url='+encodeURIComponent(v),{method:'GET',mode:'cors',cache:'no-store',signal:ctl?ctl.signal:undefined})
      .then(function(r){return r.json().catch(function(){return{ok:false,error:'fetch_failed'}})})
      .then(function(d){if(to)clearTimeout(to);btn.disabled=false;if(d&&d.ok&&Array.isArray(d.checks))render(d);else showErr(d&&d.error)})
      .catch(function(){if(to)clearTimeout(to);btn.disabled=false;showErr('network')});
  }
  form.addEventListener('submit',function(e){e.preventDefault();run(inp.value)});
  document.getElementById('langbtn')&&document.getElementById('langbtn').addEventListener('click',function(){if(last)setTimeout(function(){render(last)},0)});
  try{var u=new URLSearchParams(location.search).get('u');if(u){inp.value=u;run(u)}}catch(e){}
})();
