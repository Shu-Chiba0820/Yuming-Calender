let byDate = new Map();
const $ = (id) => document.getElementById(id);

// ローカル日付を YYYY-MM-DD にする（時差ズレ回避）
function toISODate(d) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// 日付文字列(YYYY-MM-DD)に±日する
function addDays(dateStr, delta) {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + delta);
  return toISODate(d);
}

function render(dateStr) {
  $("dateText").textContent = dateStr;
  $("datePicker").value = dateStr;

  const e = byDate.get(dateStr);

  if (!e) {
    $("title").textContent = "データなし";
    $("artist").textContent = "";
    $("desc").textContent = "";
    $("ytLink").href = "#";
    $("notFound").hidden = false;
    return;
  }

  $("notFound").hidden = true;
  $("title").textContent = e.title || "";
  $("artist").textContent = e.artist ? `by ${e.artist}` : "";
  $("desc").textContent = e.description || "";
  $("ytLink").href = e.youtubeUrl || "#";
}

async function init() {
  const res = await fetch("data.json", { cache: "no-store" });
  const entries = await res.json();

  // Map化（dateをキーにする）
  byDate = new Map(entries.map((e) => [e.date, e]));

  // 初期表示：今日。なければ最新の日付
  const today = toISODate(new Date());
  if (byDate.has(today)) {
    render(today);
  } else {
    const dates = [...byDate.keys()].sort();
    render(dates[dates.length - 1] || today);
  }

  // ボタン操作
  $("prevBtn").addEventListener("click", () => render(addDays($("datePicker").value, -1)));
  $("nextBtn").addEventListener("click", () => render(addDays($("datePicker").value, +1)));
  $("todayBtn").addEventListener("click", () => render(toISODate(new Date())));
  $("datePicker").addEventListener("change", (ev) => render(ev.target.value));
}

init().catch((err) => {
  console.error(err);
  $("title").textContent = "初期化エラー";
  $("desc").textContent = "data.json の形式が壊れている可能性があります。";
});
