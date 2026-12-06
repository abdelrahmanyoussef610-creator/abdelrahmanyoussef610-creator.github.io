(function(){
  'use strict';
  var root = document.documentElement;
  var btn = document.getElementById('langbtn');
  function applyLang(l){
    root.setAttribute('data-lang', l);
    root.setAttribute('lang', l);
    root.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
    if (btn) btn.textContent = l === 'ar' ? 'EN' : 'ع';
    var ttl = document.querySelector('title');
    if (ttl && ttl.dataset[l]) document.title = ttl.dataset[l];
    var md = document.querySelector('meta[name="description"]');
    if (md && md.dataset[l]) md.setAttribute('content', md.dataset[l]);
  }
  applyLang(root.getAttribute('data-lang') === 'en' ? 'en' : 'ar');
  if (btn) btn.addEventListener('click', function(){
    var next = root.getAttribute('data-lang') === 'ar' ? 'en' : 'ar';
    try { localStorage.setItem('isq_site_lang', next); } catch(e) {}
    applyLang(next);
  });

  /* ---------- stats ---------- */
  var box = document.getElementById('stats-root');
  if (!box) return;
  var L = function(){ return root.getAttribute('data-lang') === 'ar'; };
  var last = null;
  var TX = {
    uniq:['زوار مختلفين','Unique visitors'], ctry:['دولة','Countries'], today:['زوار النهارده','Visitors today'],
    loads:['عدد مرات فتح الصفحة','Page loads'], where:['الدول','Countries'], daysH:['آخر الأيام (زوار مختلفين)','Recent days (unique visitors)'],
    since:['بنعد من','Counting since'], none:['لسه مفيش زيارات متسجلة.','No visits recorded yet.'],
    hidden:['الأرقام مش متاحة دلوقتي. ارجع بعد شوية.','The numbers are not available right now. Check back soon.'],
    note:['عدد مرات فتح الصفحة بيعد كل فتحة، فالجهاز الواحد ممكن يتعد أكتر من مرة. الأرقام الأصدق هي الزوار المختلفين والدول.','Page loads count every open, so one device can be counted many times. The honest numbers are unique visitors and countries.']
  };
  function tx(k){ var v = TX[k]; return L() ? v[0] : v[1]; }
  function fmt(n){ try { return new Intl.NumberFormat('en-US').format(n); } catch(e){ return String(n); } }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
  function flag(cc){
    if (!cc || !/^[A-Za-z]{2}$/.test(cc)) return '🌍';
    var a = cc.toUpperCase();
    return String.fromCodePoint(0x1F1E6 + a.charCodeAt(0) - 65, 0x1F1E6 + a.charCodeAt(1) - 65);
  }
  function cname(cc){
    try { var n = new Intl.DisplayNames([L() ? 'ar' : 'en'], {type:'region'}).of(cc.toUpperCase()); if (n) return n; } catch(e){}
    return cc;
  }
  function num(x){ x = Number(x); return isFinite(x) && x >= 0 ? x : 0; }
  function render(d){
    last = d;
    var countries = Array.isArray(d.countries) ? d.countries : [];
    var days = Array.isArray(d.days) ? d.days.slice(0, 14).reverse() : [];
    var html = '<div class="kpis">' +
      '<div class="kpi"><b>' + fmt(num(d.unique_visitors)) + '</b><span>' + esc(tx('uniq')) + '</span></div>' +
      '<div class="kpi"><b>' + fmt(countries.length) + '</b><span>' + esc(tx('ctry')) + '</span></div>' +
      '<div class="kpi"><b>' + fmt(num(d.unique_today)) + '</b><span>' + esc(tx('today')) + '</span></div>' +
      '<div class="kpi"><b>' + fmt(num(d.visits)) + '</b><span>' + esc(tx('loads')) + '</span></div></div>';
    if (!num(d.visits) && !countries.length) { box.innerHTML = html + '<div class="stats-loading">' + esc(tx('none')) + '</div>'; return; }
    if (days.length) {
      var max = Math.max.apply(null, days.map(function(x){ return num(x.visitors); }).concat([1]));
      html += '<div class="card"><h2>' + esc(tx('daysH')) + '</h2><div class="chart" dir="ltr">';
      days.forEach(function(x){
        var v = num(x.visitors), lab = String(x.day || '').slice(5);
        html += '<div class="col" title="' + esc(lab) + ': ' + fmt(v) + '"><span style="font-size:11px;font-weight:800">' + fmt(v) + '</span><i style="height:' + Math.max(3, Math.round(v / max * 90)) + 'px"></i><em>' + esc(lab) + '</em></div>';
      });
      html += '</div></div>';
    }
    if (countries.length) {
      var key = function(c){ return num(c.visits); };
      var cmax = Math.max.apply(null, countries.map(key).concat([1]));
      html += '<div class="card"><h2>' + esc(tx('where')) + '</h2><table class="tbl"><tbody>';
      countries.slice(0, 15).forEach(function(c){
        var n = key(c);
        html += '<tr><td><span class="flag">' + flag(c.code) + '</span>' + esc(cname(String(c.code || ''))) +
          '<div class="bar"><i style="width:' + Math.round(n / cmax * 100) + '%"></i></div></td><td class="n">' + fmt(n) + '</td></tr>';
      });
      html += '</tbody></table></div>';
    }
    html += '<p class="stats-note">' + (d.first_day ? esc(tx('since')) + ': ' + esc(d.first_day) + '. ' : '') + esc(tx('note')) + '</p>';
    box.innerHTML = html;
  }
  function hide(){ box.innerHTML = '<div class="stats-loading">' + esc(tx('hidden')) + '</div>'; }
  var url = window.ISQ_STATS_URL;
  if (!url) { hide(); return; }
  var ctl = window.AbortController ? new AbortController() : null;
  var to = ctl ? setTimeout(function(){ try { ctl.abort(); } catch(e){} }, 9000) : null;
  fetch(url, { method:'GET', mode:'cors', signal: ctl ? ctl.signal : undefined })
    .then(function(r){ if (to) clearTimeout(to); if (!r.ok) throw new Error('http'); return r.json(); })
    .then(function(d){ if (!d || d.ok !== true) throw new Error('shape'); render(d); })
    .catch(function(){ if (to) clearTimeout(to); hide(); });
  if (btn) btn.addEventListener('click', function(){ if (last) setTimeout(function(){ render(last); }, 0); });
})();
