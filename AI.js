let aktifSekme = "matematik";
let queryInput, askBtn;
let durumMesaji = "Matematik işlemi veya denklem yaz.";
let sonucMetni = "";
let mesgul = false;

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont("sans-serif");

  queryInput = createInput("");
  queryInput.attribute("placeholder", "Örn: (3/4 + 2/5) * 10, 2x + 7 = 19, sqrt(144)");

  askBtn = createButton("Çöz");
  askBtn.mousePressed(yanitla);

  elemanlariKonumlandir();
  stilleriUygula();
}

function draw() {
  background(15, 23, 42);

  noStroke();
  fill(9, 13, 24);
  rect(0, 0, width, 48);

  sekmeCiz("Matematik", 16, 8, 145, 40, aktifSekme === "matematik");
  sekmeCiz("Tanım", 167, 8, 145, 40, aktifSekme === "tanim");

  textSize(12);
  textStyle(NORMAL);
  textAlign(LEFT, CENTER);
  fill(148, 163, 184);
  text(durumMesaji, 20, 122);

  fill(30, 41, 59);
  stroke(51, 65, 85);
  strokeWeight(1);
  rect(20, 138, width - 40, height - 158, 12);

  noStroke();
  fill(241, 245, 249);
  textSize(15);
  textAlign(LEFT, TOP);
  text(sonucMetni, 36, 154, width - 72, height - 188);
}

function sekmeCiz(etiket, x, y, w, h, aktifMi) {
  noStroke();
  if (aktifMi) {
    fill(15, 23, 42);
    rect(x, y, w, h, 10, 10, 0, 0);

    fill(aktifSekme === "matematik" ? color(34, 197, 94) : color(99, 102, 241));
    rect(x + 12, y + 2, w - 24, 3, 2);

    fill(255);
    textStyle(BOLD);
  } else {
    fill(22, 30, 48);
    rect(x, y + 3, w, h - 3, 8, 8, 0, 0);

    fill(148, 163, 184);
    textStyle(NORMAL);
  }

  textSize(13);
  textAlign(CENTER, CENTER);
  text(etiket, x + w / 2, y + h / 2 + 1);
}

function mousePressed() {
  if (mouseY >= 8 && mouseY <= 48) {
    if (mouseX >= 16 && mouseX <= 161) {
      sekmeDegistir("matematik");
    } else if (mouseX >= 167 && mouseX <= 312) {
      sekmeDegistir("tanim");
    }
  }
}

function sekmeDegistir(yeniSekme) {
  if (aktifSekme === yeniSekme) return;
  aktifSekme = yeniSekme;
  queryInput.value("");
  sonucMetni = "";

  if (aktifSekme === "matematik") {
    queryInput.attribute("placeholder", "Örn: (3/4 + 2/5) * 10, 2x + 7 = 19, sqrt(144)");
    askBtn.html("Çöz");
    askBtn.elt.style.background = "#16a34a";
    durumMesaji = "Matematik işlemi veya denklem yaz.";
  } else {
    queryInput.attribute("placeholder", "Tanımını öğrenmek istediğin herhangi bir kavramı yaz...");
    askBtn.html("Bul");
    askBtn.elt.style.background = "#4f46e5";
    durumMesaji = "Canlı Vikipedi verisinden tanım arar.";
  }
}

function elemanlariKonumlandir() {
  let genislik = width - 40;

  queryInput.position(20, 64);
  queryInput.size(genislik - 85, 38);

  askBtn.position(width - 95, 64);
  askBtn.size(75, 40);
}

function stilleriUygula() {
  queryInput.elt.style.cssText += [
    "background:#020617",
    "color:#f8fafc",
    "border:1px solid #334155",
    "border-radius:8px",
    "padding:0 12px",
    "font-size:14px",
    "box-sizing:border-box"
  ].join(";");

  askBtn.elt.style.cssText += [
    "background:#16a34a",
    "color:#ffffff",
    "border:none",
    "border-radius:8px",
    "font-weight:bold",
    "font-size:14px",
    "cursor:pointer"
  ].join(";");
}

function keyPressed() {
  if (keyCode === ENTER) {
    yanitla();
  }
}

async function yanitla() {
  if (mesgul) return;
  let girdi = queryInput.value().trim();

  if (!girdi) {
    durumMesaji = aktifSekme === "matematik"
      ? "Lütfen bir matematik işlemi yaz."
      : "Lütfen bir kavram yaz.";
    sonucMetni = "";
    return;
  }

  if (aktifSekme === "matematik") {
    sonucMetni = matematikCoz(girdi);
    durumMesaji = "Matematik çözümü hazır.";
  } else {
    await canliTanimGetir(girdi);
  }
}

async function canliTanimGetir(soru) {
  mesgul = true;
  durumMesaji = "Canlı veri çekiliyor...";
  sonucMetni = "Aranıyor: " + soru;

  let temizKonu = soru
    .replace(/\b(nedir|ne demek|ne demektir|tanımı|tanimi|nedir ki|açıkla|acikla|kimdir)\b/gi, "")
    .replace(/[?？!]+$/g, "")
    .trim();

  if (!temizKonu) temizKonu = soru;

  try {
    let trOzet = await wikiOzetSorgula("tr", temizKonu);
    if (!trOzet) {
      let trArama = await wikiIlkBaslikBul("tr", temizKonu);
      if (trArama) {
        trOzet = await wikiOzetSorgula("tr", trArama);
      }
    }

    if (trOzet && trOzet.extract) {
      sonucMetni = [trOzet.title, "", trOzet.extract].join("\n");
      durumMesaji = "Kaynak: Türkçe Vikipedi (Canlı)";
      return;
    }

    let enOzet = await wikiOzetSorgula("en", temizKonu);
    if (!enOzet) {
      let enArama = await wikiIlkBaslikBul("en", temizKonu);
      if (enArama) {
        enOzet = await wikiOzetSorgula("en", enArama);
      }
    }

    if (enOzet && enOzet.extract) {
      sonucMetni = [enOzet.title + " (EN)", "", enOzet.extract].join("\n");
      durumMesaji = "Kaynak: İngilizce Vikipedi (Canlı)";
      return;
    }

    sonucMetni = '"' + temizKonu + '" için canlı kaynakta tanım bulunamadı.';
    durumMesaji = "Sonuç bulunamadı.";
  } catch (err) {
    sonucMetni = "Bağlantı hatası:\n" + err.message;
    durumMesaji = "Bağlantı hatası.";
  } finally {
    mesgul = false;
  }
}

async function wikiOzetSorgula(lang, baslik) {
  let url =
    "https://" +
    lang +
    ".wikipedia.org/api/rest_v1/page/summary/" +
    encodeURIComponent(baslik.replace(/\s+/g, "_"));

  let res = await fetch(url);
  if (!res.ok) return null;

  let data = await res.json();
  if (data.type === "disambiguation" || !data.extract) {
    return null;
  }
  return data;
}

async function wikiIlkBaslikBul(lang, aramaMetni) {
  let url =
    "https://" +
    lang +
    ".wikipedia.org/w/api.php?action=opensearch&search=" +
    encodeURIComponent(aramaMetni) +
    "&limit=1&namespace=0&format=json&origin=*";

  let res = await fetch(url);
  if (!res.ok) return null;

  let data = await res.json();
  if (Array.isArray(data) && Array.isArray(data[1]) && data[1].length > 0) {
    return data[1][0];
  }
  return null;
}

function matematikCoz(ifade) {
  let temiz = ifade
    .toLowerCase()
    .replace(/denklemini\s*çöz|işlemini\s*çöz|çöz|nedir|kaçtır|\?/gi, "")
    .replace(/,/g, ".")
    .replace(/\s+/g, " ")
    .trim();

  let denklemEslesme = temiz.match(/^([+-]?\d*(?:\.\d+)?)x\s*([+-]\s*\d+(?:\.\d+)?)?\s*=\s*([+-]?\d+(?:\.\d+)?)$/);
  if (denklemEslesme) {
    let aStr = denklemEslesme[1];
    let a = (aStr === "" || aStr === "+") ? 1 : (aStr === "-" ? -1 : parseFloat(aStr));
    let b = denklemEslesme[2] ? parseFloat(denklemEslesme[2].replace(/\s+/g, "")) : 0;
    let c = parseFloat(denklemEslesme[3]);

    if (a === 0) return "Geçersiz denklem: x katsayısı 0 olamaz.";

    let sagTaraf = c - b;
    let xDegeri = sagTaraf / a;

    return [
      "Denklem: " + ifade.replace(/denklemini\s*çöz|çöz/gi, "").trim(),
      "1. Adım: Sabit terim diğer tarafa aktarılır -> " + a + "x = " + sagTaraf,
      "2. Adım: Her iki taraf " + a + " sayısına bölünür.",
      "Net Sonuç: x = " + Number(xDegeri.toFixed(6))
    ].join("\n");
  }

  let jsIfade = temiz
    .replace(/\^/g, "**")
    .replace(/\bsqrt\s*\(/g, "Math.sqrt(")
    .replace(/\bsin\s*\(/g, "Math.sin(")
    .replace(/\bcos\s*\(/g, "Math.cos(")
    .replace(/\btan\s*\(/g, "Math.tan(")
    .replace(/\blog\s*\(/g, "Math.log10(")
    .replace(/\bln\s*\(/g, "Math.log(")
    .replace(/\babs\s*\(/g, "Math.abs(")
    .replace(/\bpi\b/g, "Math.PI")
    .replace(/\be\b/g, "Math.E")
    .replace(/(\d)\(/g, "$1*(")
    .replace(/\)(\d)/g, ")*$1");

  let guvenliKontrol = jsIfade.replace(/Math\.(sqrt|sin|cos|tan|log10|log|abs|PI|E)/g, "");
  if (/[^0-9+\-*/().** %]/.test(guvenliKontrol) || !jsIfade) {
    return "İfade anlaşılamadı. Örnek: (3/4 + 2/5) * 10, sqrt(144) veya 2x + 7 = 19 yazabilirsin.";
  }

  try {
    let sonuc = Function('"use strict"; return (' + jsIfade + ')')();
    if (typeof sonuc !== "number" || !isFinite(sonuc)) {
      return "Tanımsız veya sonlu olmayan matematiksel sonuç.";
    }
    let yuvarlanmis = Number(sonuc.toFixed(8));
    return [
      "İşlem: " + ifade.replace(/işlemini\s*çöz|çöz/gi, "").trim(),
      "Net Sonuç: " + yuvarlanmis
    ].join("\n");
  } catch (e) {
    return "İşlem çözülemedi. Yazımı kontrol et.";
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  elemanlariKonumlandir();
}
