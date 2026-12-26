const sampleNews = [
  { cat: "تازہ خبر", icon: "📰", grad: "linear-gradient(135deg,#0b3d91,#3a86ff)", title: "یہاں تازہ خبر کی سرخی آئے گی", text: "یہ نمونہ متن ہے۔ اصل خبر شائع کرتے وقت یہاں مختصر تفصیل لکھیں۔" },
  { cat: "پاکستان", icon: "🇵🇰", grad: "linear-gradient(135deg,#046a38,#14a44a)", title: "یہاں پاکستان کی خبر کی سرخی آئے گی", text: "یہ نمونہ متن ہے۔ خبر کا ذریعہ اور تصدیق ضرور شامل کریں۔" },
  { cat: "دنیا", icon: "🌍", grad: "linear-gradient(135deg,#5a189a,#9d4edd)", title: "یہاں دنیا کی خبر کی سرخی آئے گی", text: "یہ نمونہ متن ہے۔ عالمی خبر کی تفصیل یہاں آئے گی۔" },
  { cat: "کھیل", icon: "🏏", grad: "linear-gradient(135deg,#087f5b,#20c997)", title: "یہاں کھیل کی خبر کی سرخی آئے گی", text: "یہ نمونہ متن ہے۔ میچ کا نتیجہ اور اسکور یہاں لکھیں۔" },
  { cat: "موسم", icon: "🌦️", grad: "linear-gradient(135deg,#e8590c,#fab005)", title: "یہاں موسم کی صورتحال آئے گی", text: "یہ نمونہ متن ہے۔ شہر کا درجہ حرارت اور پیش گوئی یہاں آئے گی۔" },
  { cat: "خاص رپورٹ", icon: "🎙️", grad: "linear-gradient(135deg,#c1121f,#e63946)", title: "یہاں خاص رپورٹ کی سرخی آئے گی", text: "یہ نمونہ متن ہے۔ تفصیلی رپورٹ یہاں شائع کریں۔" }
];
const grid = document.getElementById("grid");
const empty = document.getElementById("empty");
function render(list) {
  grid.innerHTML = list.map(n => `
    <article class="card">
      <div class="thumb" style="background:${n.grad}">${n.icon}</div>
      <div class="body"><span class="tag">${n.cat}</span><h3>${n.title}</h3><p>${n.text}</p></div>
    </article>`).join("");
  empty.hidden = list.length > 0;
}
render(sampleNews);
document.getElementById("q").addEventListener("input", e => {
  const q = e.target.value.trim();
  render(sampleNews.filter(n => !q || (n.cat + n.title + n.text).includes(q)));
});
document.getElementById("today").textContent =
  new Intl.DateTimeFormat("ur-PK", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
document.getElementById("year").textContent = new Date().getFullYear();
