// Global News — search filter, live date, share helpers
(function () {
  var today = document.getElementById("today");
  if (today) {
    today.textContent = new Intl.DateTimeFormat("ur-PK", {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    }).format(new Date());
  }
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  var q = document.getElementById("q");
  var cards = Array.prototype.slice.call(document.querySelectorAll("[data-search]"));
  var empty = document.getElementById("empty");
  if (q && cards.length) {
    q.addEventListener("input", function () {
      var term = q.value.trim();
      var visible = 0;
      cards.forEach(function (card) {
        var show = !term || card.getAttribute("data-search").indexOf(term) !== -1;
        card.style.display = show ? "" : "none";
        if (show) visible++;
      });
      if (empty) empty.hidden = visible > 0;
    });
  }

  var copyBtn = document.getElementById("copyLink");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var url = window.location.href;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(function () {
          copyBtn.textContent = "لنک کاپی ہو گیا ✓";
        });
      }
    });
  }
  // Live strip: weather, dollar, prayer (free public APIs, client-side)
  function setText(id, txt){ var el=document.getElementById(id); if(el) el.textContent=txt; }
  if (document.getElementById("liveWeather")) {
    var cities=[["کراچی",24.86,67.00],["حیدرآباد",25.38,68.37],["سکھر",27.70,68.86],["لاہور",31.55,74.34],["فیصل آباد",31.42,73.08],["گوجرانوالہ",32.19,74.19],["سیالکوٹ",32.49,74.52],["راولپنڈی",33.60,73.04],["اسلام آباد",33.73,73.09],["ملتان",30.16,71.52],["پشاور",34.01,71.58],["کوئٹہ",30.18,66.98]];
    fetch("https://api.open-meteo.com/v1/forecast?latitude="+cities.map(function(c){return c[1];}).join(",")+"&longitude="+cities.map(function(c){return c[2];}).join(",")+"&current=temperature_2m,weather_code&timezone=Asia%2FKarachi")
      .then(function(r){return r.json();}).then(function(d){
        var arr=Array.isArray(d)?d:[d], icons={0:"☀️",1:"🌤️",2:"⛅",3:"☁️",45:"🌫️",48:"🌫️",51:"🌦️",53:"🌦️",55:"🌧️",61:"🌧️",63:"🌧️",65:"🌧️",71:"🌨️",73:"🌨️",75:"❄️",80:"🌦️",81:"🌧️",82:"⛈️",95:"⛈️"}, i=0;
        function show(){ var c=arr[i]&&arr[i].current; setText("liveWeatherLabel","🌦️ "+cities[i][0]+" موسم"); setText("liveWeather", c?((icons[c.weather_code]||"🌡️")+" "+Math.round(c.temperature_2m)+"°C"):"—"); i=(i+1)%cities.length; }
        show(); setInterval(show,3000);
      }).catch(function(){ setText("liveWeather","دستیاب نہیں"); });
    fetch("https://open.er-api.com/v6/latest/USD").then(function(r){return r.json();}).then(function(d){
      var pkr=d.rates.PKR, rates=[["💵 ڈالر","1 ڈالر = "+pkr.toFixed(2)+" روپے"],["⛽ پیٹرول","پیٹرول 306، ڈیزل 313 روپے فی لیٹر"]];
      fetch("https://api.gold-api.com/price/XAU").then(function(r){return r.json();}).then(function(g){
        var tola=g.price*pkr/31.1035*11.6638;
        rates.splice(1,0,["🥇 سونا","فی تولہ تقریباً "+Math.round(tola).toLocaleString("en-US")+" روپے"]);
      }).catch(function(){});
      var ri=0; function showRate(){ setText("liveRateLabel",rates[ri][0]); setText("liveDollar",rates[ri][1]); ri=(ri+1)%rates.length; }
      showRate(); setInterval(showRate,3000);
    }).catch(function(){ setText("liveDollar","دستیاب نہیں"); });
    fetch("https://api.aladhan.com/v1/timingsByCity?city=Karachi&country=Pakistan&method=1").then(function(r){return r.json();}).then(function(d){
      var t=d.data.timings, names={Fajr:"فجر",Dhuhr:"ظہر",Asr:"عصر",Maghrib:"مغرب",Isha:"عشاء"};
      var now=new Date(), cur=now.getHours()*60+now.getMinutes(), next=null;
      Object.keys(names).forEach(function(k){ var p=t[k].split(":"), m=+p[0]*60+ +p[1]; if(!next && m>cur) next=names[k]+" "+t[k]; });
      setText("livePrayer", next || ("فجر "+t.Fajr));
    }).catch(function(){ setText("livePrayer","دستیاب نہیں"); });
  }
  // Language switcher (Google Translate): Urdu / English / Sindhi / Arabic
  var langBtns = document.querySelectorAll(".lang-switch button");
  if (langBtns.length) {
    var m = document.cookie.match(/googtrans=\/ur\/(\w+)/);
    var cur = m ? m[1] : "ur";
    if (cur === "en") {
      document.documentElement.setAttribute("dir", "ltr");
      document.documentElement.setAttribute("lang", "en");
      setInterval(function(){ if(document.documentElement.getAttribute("dir")!=="ltr") document.documentElement.setAttribute("dir","ltr"); }, 500);
    } else {
      document.documentElement.setAttribute("dir", "rtl");
      document.documentElement.setAttribute("lang", cur);
    }
    langBtns.forEach(function (b) {
      if (b.getAttribute("data-lang") === cur) b.classList.add("active");
      b.addEventListener("click", function () {
        var lang = b.getAttribute("data-lang");
        if (lang === "ur") {
          document.cookie = "googtrans=;path=/;expires=Thu, 01 Jan 1970 00:00:00 GMT";
        } else {
          document.cookie = "googtrans=/ur/" + lang + ";path=/";
        }
        location.reload();
      });
    });
    window.googleTranslateElementInit = function () {
      new google.translate.TranslateElement({pageLanguage: "ur", includedLanguages: "ur,en,sd,ar", autoDisplay: false}, "google_translate_element");
    };
    var gt = document.createElement("script");
    gt.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    document.body.appendChild(gt);
  }
})();

(function(){try{if(localStorage.getItem("gn-theme")==="dark")document.documentElement.setAttribute("data-theme","dark");}catch(e){}
document.addEventListener("click",function(ev){if(ev.target&&ev.target.id==="darkToggle"){var d=document.documentElement.getAttribute("data-theme")==="dark";if(d){document.documentElement.removeAttribute("data-theme");}else{document.documentElement.setAttribute("data-theme","dark");}try{localStorage.setItem("gn-theme",d?"light":"dark");}catch(e){}}});})();

(function(){
var fs=100; try{fs=parseInt(localStorage.getItem("gn-font")||"100",10)||100;}catch(e){}
function applyFont(){document.body.style.fontSize=fs+"%";try{localStorage.setItem("gn-font",String(fs));}catch(e){}}
if(fs!==100)applyFont();
document.addEventListener("click",function(ev){
 if(!ev.target)return;
 if(ev.target.id==="fontPlus"){fs=Math.min(140,fs+10);applyFont();}
 if(ev.target.id==="fontMinus"){fs=Math.max(80,fs-10);applyFont();}
 if(ev.target.id==="listenBtn"){
   if(!("speechSynthesis" in window)){ev.target.textContent="آواز دستیاب نہیں";return;}
   if(speechSynthesis.speaking){speechSynthesis.cancel();ev.target.textContent="🔊 خبر سنیں";return;}
   var art=document.querySelector(".article"); if(!art)return;
   var parts=[]; var h=art.querySelector("h1"); if(h)parts.push(h.innerText);
   var lead=art.querySelector(".lead"); if(lead)parts.push(lead.innerText);
   art.querySelectorAll(":scope > p").forEach(function(p){if(!p.classList.contains("lead")&&p.innerText.indexOf("ماخذ:")!==0)parts.push(p.innerText);});
   var text=parts.join("۔ ").replace(/[#←→•|\/\\]/g," ").replace(/\s+/g," ").trim();
   var u=new SpeechSynthesisUtterance(text); u.lang="ur-PK"; u.rate=0.92; u.pitch=1;
   var voices=speechSynthesis.getVoices();
   var v=voices.find(function(x){return /^ur[-_]/i.test(x.lang);})||voices.find(function(x){return /urdu/i.test(x.name);})||voices.find(function(x){return /^hi[-_]/i.test(x.lang);});
   if(v)u.voice=v;
   u.onend=function(){ev.target.textContent="🔊 خبر سنیں";};
   speechSynthesis.cancel();
   var chunks=text.split(/۔/).map(function(x){return x.trim();}).filter(Boolean);
   chunks.forEach(function(c,i){var uu=new SpeechSynthesisUtterance(c);uu.lang="ur-PK";uu.rate=0.92;if(v)uu.voice=v;if(i===chunks.length-1)uu.onend=function(){ev.target.textContent="🔊 خبر سنیں";};speechSynthesis.speak(uu);});
   if(speechSynthesis.resume)speechSynthesis.resume();
   ev.target.textContent="⏹ روکیں";
 }
});
var amt=document.getElementById("convAmt"),cur=document.getElementById("convCur"),out=document.getElementById("convOut");
if(amt&&cur&&out){
 fetch("https://open.er-api.com/v6/latest/PKR").then(function(r){return r.json();}).then(function(d){
  function calc(){var v=parseFloat(amt.value)||0;var rate=d.rates[cur.value];out.textContent=rate?("= "+(v/rate).toLocaleString("en-US",{maximumFractionDigits:0})+" پاکستانی روپے"):"دستیاب نہیں";}
  amt.addEventListener("input",calc);cur.addEventListener("change",calc);calc();
 }).catch(function(){out.textContent="دستیاب نہیں";});
}
})();
