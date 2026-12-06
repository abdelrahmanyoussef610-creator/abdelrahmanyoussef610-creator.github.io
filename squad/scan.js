(function(){
  'use strict';
  var form=document.getElementById('scanform'); if(!form) return;
  var root=document.documentElement, inp=document.getElementById('scanurl'), btn=document.getElementById('scanbtn'), out=document.getElementById('scanout');
  var CFG=window.CMS_CONFIG||{};
  var SITE=CFG.siteUrl||'';
  var SCAN=CFG.scanUrl||'';
  var last=null;
  function ar(){return root.getAttribute('data-lang')==='ar'}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
  var LAT=/[A-Za-z][A-Za-z0-9._\-\/=:;()'*+]*(?: [A-Za-z0-9][A-Za-z0-9._\-\/=:;()'*+]*)*/g;
  var CODE=/<[A-Za-z][^>]*>|[A-Za-z][A-Za-z0-9-]*(?:: ?|=)[^\u0600-\u06FF\n]*[A-Za-z0-9)'";=]/g;
  function bdw(s){var o='',i=0,m;LAT.lastIndex=0;while((m=LAT.exec(s))){o+=esc(s.slice(i,m.index))+'<bdi dir="ltr">'+m[0].split(' ').map(function(t){return '<span class="nb">'+esc(t)+'</span>'}).join(' ')+'</bdi>';i=m.index+m[0].length}return o+esc(s.slice(i))}
  function bd(s){s=String(s==null?'':s);if(!ar())return esc(s);var o='',i=0,m;CODE.lastIndex=0;while((m=CODE.exec(s))){if(m[0].length<30)continue;o+=bdw(s.slice(i,m.index))+'<code class="cd" dir="ltr">'+esc(m[0])+'</code>';i=m.index+m[0].length}return o+bdw(s.slice(i))}
  var SOFT={
    csp:{fail:['مفيش هيدر Content-Security-Policy. ده طبقة حماية إضافية، مش معناه إن الموقع مخترق.','No Content-Security-Policy header. This is an extra protective layer, not a sign the site is compromised.'],
         warn:['فيه Content-Security-Policy بس بيسمح بسكريبتات داخلية، فحمايته أضعف. ده تحسين مش عيب خطير.','A Content-Security-Policy exists but allows inline scripts, so it protects less. That is an improvement to make, not a serious fault.']},
    cors:{fail:['الـ CORS بيسمح لأي موقع مع credentials. راجع الإعداد.','CORS allows any origin together with credentials. Worth reviewing.'],
          warn:['الـ CORS مفتوح لأي موقع (*). ده عادي لو الداتا عامة، ومحتاج تقييد بس لو فيه بيانات خاصة.','CORS is open to any origin (*). That is normal for public data and only needs tightening if the data is private.']}
  };
  function soft(x){var o=SOFT[x.id];if(o&&o[x.status]){var c={};for(var k in x)c[k]=x[k];c.ar=o[x.status][0];c.en=o[x.status][1];return c}return x}
  var NAMES={
    https:['شغال على HTTPS','HTTPS in use'], http_redirect:['التحويل من HTTP لـ HTTPS','HTTP redirects to HTTPS'], hsts:['هيدر HSTS','HSTS header'],
    redirects:['عدد التحويلات','Number of redirects'], status:['كود حالة HTTP','HTTP status code'], speed:['وقت الرد','Response time'],
    csp:['سياسة أمان المحتوى (CSP)','Content Security Policy'], framing:['منع فتح الموقع جوه إطار','Clickjacking protection'],
    nosniff:['منع تخمين نوع الملفات','No MIME sniffing'], referrer:['سياسة Referrer','Referrer policy'], permissions:['سياسة الصلاحيات','Permissions policy'],
    cors:['إعدادات CORS','CORS settings'], cookies:['إعدادات أمان الكوكيز','Cookie security flags'], banner:['نسخة السيرفر في الهيدرز','Server version in headers'],
    title:['عنوان الصفحة','Page title'], description:['وصف الصفحة (Meta)','Meta description'], viewport:['تاج Viewport للموبايل','Mobile viewport tag'], lang:['تاج لغة الصفحة','Page language tag'], content:['محتوى الصفحة','Page content'],
    securitytxt:['ملف security.txt','security.txt file'], legal:['لينكات الشروط والخصوصية','Terms and privacy links'], cookienotice:['إشعار الكوكيز','Cookie notice']
  };
  var SECTIONS=[
    {ar:'الاتصال والشهادة',en:'Connection and response',ids:['https','http_redirect','hsts','redirects','status','speed']},
    {ar:'هيدرز الحماية',en:'Protective headers',ids:['csp','framing','nosniff','referrer','permissions']},
    {ar:'الكوكيز والمعلومات المكشوفة',en:'Cookies and exposure',ids:['cors','cookies','banner']},
    {ar:'السيو والموبايل',en:'SEO and mobile',ids:['title','description','viewport','lang','content']},
    {ar:'السياسات والتواصل',en:'Policies and contact',ids:['securitytxt','legal','cookienotice']}
  ];
  var ERR={
    bad_url:['ده مش شكل لينك موقع. راجعه وجرّب تاني.','That does not look like a website link. Check it and try again.'],
    bad_scheme:['بنفحص روابط http و https بس.','Only http and https links can be checked.'],
    credentials:['ماينفعش لينك فيه يوزر وباسورد.','Links with a username or password are not allowed.'],
    bad_port:['بنفحص المنافذ العادية بس (80 و 443).','Only the standard ports (80 and 443) are allowed.'],
    bad_host:['اسم الموقع مش صحيح.','That site name is not valid.'],
    ip_literal:['مابنفحصش عناوين IP، حط اسم موقع.','IP addresses are not checked. Enter a site name.'],
    internal_host:['بنفحص المواقع العامة بس. العناوين الخاصة وlocalhost مش مسموحة.','We can only check public websites. Private and local addresses are not allowed.'],
    private_address:['بنفحص المواقع العامة بس. العناوين الخاصة وlocalhost مش مسموحة.','We can only check public websites. Private and local addresses are not allowed.'],
    no_dns:['الموقع مش موجود (الدومين مابيرجعش عنوان).','That site was not found (the domain does not resolve).'],
    owner_site:['مش مسموح بفحص مواقع صاحب الأداة.','The tool owner\'s own sites cannot be checked.'],
    timeout:['الموقع اتأخر في الرد فوقفنا. جرّب تاني، أو اتأكد إن الموقع شغال.','The site took too long to answer, so we stopped. Try again, or check that the site is up.'],
    fetch_failed:['ماقدرناش نوصل للموقع ده. ممكن يكون واقع، أو بيمنع الطلبات الآلية. مفيش درجة لأننا مش بنخمّن.','We could not reach this site. It may be down, or it may block automated requests. No score, because we do not guess.'],
    too_many_redirects:['الموقع بيحوّل أكتر من 5 مرات. مفيش درجة.','The site redirects more than 5 times. No score.'],
    rate_limited:['الفحوصات كتير في وقت قصير. استنى شوية وجرّب تاني.','Too many checks in a short time. Please wait a little and try again.'],
    daily_cap:['الأداة وصلت للحد اليومي. جرّب بكرة.','The tool hit its daily limit. Try tomorrow.'],
    origin:['الأداة بتشتغل من موقعها الرسمي بس.','The tool only works from its own site.'],
    network:['حصلت مشكلة من عندنا. جرّب تاني.','Something went wrong on our side. Try again.']
  };
  var ST={pass:['✓','نجح','Pass'],warn:['!','تحذير','Warning'],fail:['✕','فشل','Fail'],na:['–','مش مطبق','N/A']};
  var ORDER={fail:0,warn:1,na:2,pass:3};
  function col(p){return p>=80?'#59d98b':p>=60?'#ffc766':'#ff7a68'}
  function nm(id){var n=NAMES[id]||[id,id];return ar()?n[0]:n[1]}
  function showErr(code){var e=ERR[code]||ERR.network;out.innerHTML='<div class="sc-err">'+esc(ar()?e[0]:e[1])+'</div>'}
  function rowf(x){
    var s=ST[x.status]||ST.na;
    x=soft(x);
    return '<div class="chk '+x.status+'"><div class="ic" title="'+esc(ar()?s[1]:s[2])+'">'+s[0]+'</div><div><h3>'+esc(nm(x.id))+'</h3><p>'+bd(ar()?x.ar:x.en)+'</p>'+
      ((x.fixEn||x.fixAr)?'<div class="fix">'+bd(ar()?'الحل: '+x.fixAr:'Fix: '+x.fixEn)+'</div>':'')+'</div><div class="wt">'+(x.status==='na'?'':esc((ar()?'الوزن ':'weight ')+x.weight))+'</div></div>';
  }
  function render(d){
    last=d; var c={pass:0,warn:0,fail:0,na:0};
    d.checks.forEach(function(x){if(c[x.status]!=null)c[x.status]++});
    var byId={}; d.checks.forEach(function(x){byId[x.id]=x});
    var used={};
    var h='<div class="card"><div class="sc-top"><div class="sc-ring" style="--p:'+d.score+';--c:'+col(d.score)+'"><div><span><b>'+d.score+'%</b><small>'+esc(d.grade)+'</small></span></div></div>'+
      '<div class="sc-meta"><h2>'+esc(d.host)+'</h2><p>'+esc(ar()?'اتفحص دلوقتي، من غير أي تخمين.':'Checked just now. Nothing is guessed.')+'</p><div class="sc-counts">'+
      '<span class="pill fail">'+c.fail+' '+esc(ar()?'فشل':'fail')+'</span><span class="pill warn">'+c.warn+' '+esc(ar()?'تحذير':'warn')+'</span><span class="pill pass">'+c.pass+' '+esc(ar()?'نجح':'pass')+'</span><span class="pill na">'+c.na+' '+esc(ar()?'مش مطبق':'n/a')+'</span></div></div></div>'+
      '<p class="sc-gline">'+esc(ar()?'الحرف اختصار للدرجة من 100. بيغطي الـ21 فحص دول بس، ومش حكم على أمان الموقع.':'The letter is the score out of 100 in short form. It covers these 21 checks only, and it is not a verdict on whether the site is safe.')+'</p>'+
      '<p class="sc-scope">'+esc(ar()?'الدرجة بتتحدد بالاستضافة كمان: الاستضافات المجانية زي GitHub Pages مابتخليكش تضيف هيدرز الحماية، ودي 28 نقطة.':'The score is capped by the host too: free hosts like GitHub Pages do not let you set protective headers, and those are 28 points.')+'</p>'+
      '<p class="sc-sum">'+esc(ar()?'بنعرض اللي محتاج شغل الأول، وبعده اللي نجح.':'What needs work comes first, then what passed.')+'</p>';

    SECTIONS.forEach(function(sec){
      var rows=sec.ids.map(function(id){if(byId[id]){used[id]=1;return byId[id]}return null}).filter(Boolean);
      if(!rows.length)return;
      rows.sort(function(a,b){return ORDER[a.status]-ORDER[b.status]||b.weight-a.weight});
      h+='<h2 class="sc-sec-h">'+esc(ar()?sec.ar:sec.en)+'</h2><div class="sc-list">'+rows.map(rowf).join('')+'</div>';
    });
    var extra=d.checks.filter(function(x){return !used[x.id]});
    if(extra.length){extra.sort(function(a,b){return ORDER[a.status]-ORDER[b.status]||b.weight-a.weight});h+='<div class="sc-list">'+extra.map(rowf).join('')+'</div>'}

    h+='<p class="note">'+esc(ar()?'الدرجة = أوزان الفحوصات اللي نجحت (والتحذير بنص وزنه) ÷ أوزان الفحوصات اللي بتنطبق. الفحص اللي مش بينطبق مابيتحسبش.':'Score = the weight of the checks that passed (a warning counts half) divided by the weight of the checks that apply. A check that does not apply is left out.')+'</p>'+
      '<div class="sc-actions"><button class="btn btn-gold btn-sm" type="button" id="sh-img">'+esc(ar()?'نزّل صورة النتيجة':'Download result image')+'</button>'+
      '<button class="btn btn-ghost btn-sm" type="button" id="sh-link">'+esc(ar()?'انسخ لينك الفحص':'Copy check link')+'</button>'+
      '<button class="btn btn-ghost btn-sm" type="button" id="sh-txt">'+esc(ar()?'انسخ الملخص':'Copy summary')+'</button></div>'+
      '<div class="sc-src">'+esc(ar()?'اتفحص على Last Site Check':'Checked with Last Site Check')+' · <a href="'+(SITE||'index.html')+'">'+esc(ar()?'افحص موقع تاني':'Check another site')+'</a></div></div>';
    out.innerHTML=h;
    document.getElementById('sh-img').addEventListener('click',function(){card(d)});
    document.getElementById('sh-link').addEventListener('click',function(){copy(shareLink(d),this)});
    document.getElementById('sh-txt').addEventListener('click',function(){copy(summary(d),this)});
  }
  function shareLink(d){return SITE+'?u='+encodeURIComponent(d.host)}
  function summary(d){
    var f=d.checks.filter(function(x){return x.status==='fail'}).map(function(x){return nm(x.id)});
    return (ar()?'فحص '+d.host+': '+d.score+'% ('+d.grade+')'+(f.length?'\nنواقص: '+f.join('، '):'')+'\nافحص موقعك: '+shareLink(d)
      :'Check of '+d.host+': '+d.score+'% ('+d.grade+')'+(f.length?'\nFailed: '+f.join(', '):'')+'\nCheck your site: '+shareLink(d));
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
      x.textBaseline='alphabetic';x.direction='ltr';x.textAlign='left';x.fillStyle='#E8EAF6';x.font='800 40px Cairo,Arial,sans-serif';x.fillText('Last Site Check',176,122);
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
      x.fillStyle='#141A2E';x.font='900 40px Cairo,Arial,sans-serif';x.fillText(rtl?'افحص موقعك':'Check your site',cx,1172);
      x.fillStyle='#6E7799';x.font='600 24px Cairo,Arial,sans-serif';x.fillText((SITE||'').replace(/^https?:\/\//,'').replace(/\/$/,''),cx,1262);
      cv.toBlob(function(b){if(!b)return;var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='last-site-check-'+d.host+'.png';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)},'image/png');
    }
    var im=new Image();im.onload=function(){draw(im)};im.onerror=function(){draw(null)};im.src='mark.svg';
  }
  function run(v){
    v=(v||'').trim(); if(!v)return;
    if(!SCAN){showErr('network');return}
    btn.disabled=true;
    out.innerHTML='<div class="sc-load">'+esc(ar()?'بنجيب الصفحة ونفحصها. ممكن ياخد لحظة.':'Fetching the page and checking it. This can take a moment.')+'</div>';
    var ctl=window.AbortController?new AbortController():null, to=ctl?setTimeout(function(){try{ctl.abort()}catch(e){}},15000):null;
    fetch(SCAN+'?url='+encodeURIComponent(v),{method:'GET',mode:'cors',cache:'no-store',signal:ctl?ctl.signal:undefined})
      .then(function(r){return r.json().catch(function(){return{ok:false,error:'fetch_failed'}})})
      .then(function(d){if(to)clearTimeout(to);btn.disabled=false;if(d&&d.ok&&Array.isArray(d.checks))render(d);else showErr(d&&d.error)})
      .catch(function(){if(to)clearTimeout(to);btn.disabled=false;showErr('network')});
  }
  form.addEventListener('submit',function(e){e.preventDefault();run(inp.value)});
  var lb=document.getElementById('langbtn');if(lb)lb.addEventListener('click',function(){if(last)setTimeout(function(){render(last)},0)});
  try{var u=new URLSearchParams(location.search).get('u');if(u){inp.value=u;run(u)}}catch(e){}
})();
