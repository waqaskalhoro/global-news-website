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
})();
