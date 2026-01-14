let timer = null;
let bestSnr = 0;
let mute = false;

function start() {
  clearInterval(timer);
  bestSnr = 0;
  getSignal();
  timer = setInterval(getSignal, 1000);
}

function toggleMute() {
  mute = !mute;
  document.getElementById("muteBtn").textContent = mute
    ? "🔇 صامت"
    : "🔊 صوت";
}

async function getSignal() {
  const ip = document.getElementById("ip").value.trim();
  if (!ip) return;

  try {
    const res = await fetch(`http://${ip}/web/signal`);
    const xml = await res.text();

    const snrDb = getVal(xml, "e2snrdb");
    const snrPct = getVal(xml, "e2snr");
    const ber = getVal(xml, "e2ber");

    let agc = getVal(xml, "e2agc");
    if (agc === "--") agc = getVal(xml, "e2acg");

    // SNR value للعرض
    const snrText = snrDb !== "--" ? snrDb : snrPct;
    setVal("snr", snrText);
    setVal("agc", agc);
    setVal("ber", ber);

    // استخراج رقم SNR
    const snrValue = extractNumber(snrDb !== "--" ? snrDb : snrPct);
    updateBar(snrValue);

    // صوت تنبيه عند التحسن
    if (snrValue > bestSnr) {
      bestSnr = snrValue;
      if (!mute) document.getElementById("beep").play();
    }

    document.getElementById("status").textContent = "✔ متصل";
  } catch {
    document.getElementById("status").textContent = "❌ فشل الاتصال";
    reset();
  }
}

function extractNumber(text) {
  if (!text) return 0;
  const n = parseFloat(text);
  return isNaN(n) ? 0 : n;
}

function updateBar(value) {
  const bar = document.getElementById("snrBar");
  const percent = Math.min((value / 15) * 100, 100); // 15dB سقف ممتاز
  bar.style.width = percent + "%";

  bar.style.background =
    percent > 70 ? "#00ff88" :
    percent > 40 ? "#ffaa00" :
    "#ff4444";
}

function reset() {
  setVal("snr", "--");
  setVal("agc", "--");
  setVal("ber", "--");
  updateBar(0);
}

function getVal(xml, tag) {
  const m = xml.match(new RegExp(`<${tag}>(.*?)</${tag}>`, "i"));
  return m ? m[1] : "--";
}

function setVal(id, value) {
  document.getElementById(id).textContent = value;
}
