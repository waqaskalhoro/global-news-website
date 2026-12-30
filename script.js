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
    fetch("https://wttr.in/Karachi?format=j1").then(function(r){return r.json();}).then(function(d){
      var c=d.current_condition[0];
      setText("liveWeather", c.temp_C + "°C، نمی " + c.humidity + "٪");
    }).catch(function(){ setText("liveWeather","دستیاب نہیں"); });
    fetch("https://open.er-api.com/v6/latest/USD").then(function(r){return r.json();}).then(function(d){
      setText("liveDollar", "1 ڈالر = " + d.rates.PKR.toFixed(2) + " روپے");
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
