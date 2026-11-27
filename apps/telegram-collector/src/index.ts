
import "dotenv/config";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { gunzipSync } from "node:zlib";
import { TelegramClient } from "@mtcute/node";

const apiId = Number(process.env.TELEGRAM_API_ID);
const apiHash = process.env.TELEGRAM_API_HASH;

if (!Number.isInteger(apiId) || apiId <= 0 || !apiHash) {
  throw new Error("Telegram API credentials are missing or invalid.");
}

const sessionDirectory = resolve(process.cwd(), "sessions");
const reportDirectory = resolve(process.cwd(), "reports");
const assetsDirectory = resolve(reportDirectory, "assets");

mkdirSync(sessionDirectory, { recursive: true });
mkdirSync(assetsDirectory, { recursive: true });

const tg = new TelegramClient({
  apiId,
  apiHash,
  storage: resolve(sessionDirectory, "ON-MTPROTO-GIFTS-01"),
  initConnectionOptions: {
    deviceModel: "Original Net MTProto Collector",
    systemVersion: "Windows 11",
    appVersion: "1.0.0",
    systemLangCode: "en",
    langPack: "",
    langCode: "en"
  }
});

console.log("[Telegram Collector] Connecting...");

const account = await tg.start({
  phone: () => tg.input("Phone number: "),
  code: () => tg.input("Telegram login code: "),
  password: () => tg.input("Two-step verification password: ")
});

if (String(account.id) !== "5149996157") {
  console.error("ERROR: Logged-in account ID does not match the operational account.");
  process.exit(1);
}

console.log("[Telegram Collector] Login successful.");
console.log("Account ID:", account.id);

console.log("\n[Telegram Collector] Fetching gift catalog...");

const gifts = await tg.getStarGiftOptions();

const report = gifts.map((gift) => {
  const sticker = gift.sticker;
  const auction = gift.auction;

  return {
    id: String(gift.id),
    title: gift.title ?? null,
    purchaseStars: String(gift.purchaseStars),
    convertStars: String(gift.convertStars),

    isLimited: gift.isLimited,
    isSoldOut: gift.isSoldOut,
    isPremiumOnly: gift.isPremiumOnly,

    availability: gift.availability
      ? {
          remains: gift.availability.remains,
          total: gift.availability.total,
          resale: String(gift.availability.resale)
        }
      : null,

    perUserAvailability: gift.perUserAvailability,

    soldOutInfo: gift.soldOutInfo
      ? {
          firstSale: gift.soldOutInfo.firstSale.toISOString(),
          lastSale: gift.soldOutInfo.lastSale.toISOString()
        }
      : null,

    upgradeStars: gift.upgradeStars
      ? String(gift.upgradeStars)
      : null,

    upgradeVariants: gift.upgradeVariants,

    lockedUntil: gift.lockedUntil?.toISOString() ?? null,

    resaleFloorPrice: gift.resaleFloorPrice
      ? String(gift.resaleFloorPrice)
      : null,

    hasPeerColor: gift.hasPeerColor,

    isAuction: auction !== null,

    auction: auction
      ? {
          slug: auction.slug,
          giftsPerRound: auction.giftsPerRound,
          startDate: auction.startDate.toISOString()
        }
      : null,

    sticker: {
      sourceType: sticker.sourceType,
      mimeType: sticker.mimeType,
      emoji: sticker.emoji,
      width: sticker.width,
      height: sticker.height,
      fileName: sticker.fileName,
      isValidSticker: sticker.isValidSticker
    },

    asset: null as string | null,
    animationData: null as unknown,
    downloadError: null as string | null
  };
});


console.log("\n[Telegram Collector] Downloading 11 normal gift animations...");

const normalGiftFiles = new Map<string, string>([
  ["5170145012310081615", "heart-gift"],
  ["5170233102089322756", "teddy-bear"],
  ["5170250947678437525", "gift-box"],
  ["5168103777563050263", "rose"],
  ["5170144170496491616", "birthday-cake"],
  ["5170314324215857265", "bouquet"],
  ["5170564780938756245", "rocket"],
  ["6028601630662853006", "champagne"],
  ["5168043875654172773", "trophy"],
  ["5170690322832818290", "ring"],
  ["5170521118301225164", "diamond"]
]);

const destinationDirectory = resolve(
  process.cwd(),
  "../miniapp/public/assets/gifts/normal"
);

mkdirSync(destinationDirectory, { recursive: true });

let downloadedCount = 0;

for (const gift of gifts) {
  const slug = normalGiftFiles.get(String(gift.id));

  if (!slug) continue;

  try {
    console.log(`[${downloadedCount + 1}/11] Downloading ${slug}...`);

    const downloaded = await tg.downloadAsBuffer(gift.sticker);
    const buffer = Buffer.from(downloaded);

    if (gift.sticker.sourceType !== "animated") {
      throw new Error("Gift sticker is not animated.");
    }

    // Validate TGS data without modifying the original file
    let jsonText: string;

    try {
      jsonText = gunzipSync(buffer).toString("utf8");
    } catch {
      jsonText = buffer.toString("utf8");
    }

    JSON.parse(jsonText);

    const fileName = `${slug}.tgs`;

    writeFileSync(
      resolve(destinationDirectory, fileName),
      buffer
    );

    downloadedCount++;

    console.log(`[SUCCESS] ${fileName}`);
  } catch (error) {
    console.error(
      `[FAILED] ${slug}:`,
      error instanceof Error ? error.message : String(error)
    );
  }
}

console.log("\n========== DOWNLOAD SUMMARY ==========");
console.log(`Downloaded: ${downloadedCount}/11`);
console.log("Destination:", destinationDirectory);

if (downloadedCount !== 11) {
  console.error("WARNING: Some animations were not downloaded.");
}


const normalGifts = report.filter((gift) => !gift.isAuction);
const auctionGifts = report.filter((gift) => gift.isAuction);

const soldOutCount = normalGifts.filter((gift) => gift.isSoldOut).length;
const availableCount = normalGifts.filter((gift) => !gift.isSoldOut).length;

console.log("\n========== CATALOG SUMMARY ==========");
console.log("Total gifts:", report.length);
console.log("Regular gifts:", normalGifts.length);
console.log("Auction gifts:", auctionGifts.length);
console.log("Sold out:", soldOutCount);
console.log("Available:", availableCount);

const safeJson = JSON.stringify(report).replace(/</g, "\\u003c");

const html = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Original Net | Telegram Gift Catalog</title>

<script src="https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js"></script>

<style>
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 24px;
  background: #10131c;
  color: #f4f5f8;
  font-family: Tahoma, Arial, sans-serif;
}

header {
  max-width: 1500px;
  margin: 0 auto 25px;
}

h1 {
  margin: 0 0 12px;
  font-size: 27px;
}

.subtitle {
  color: #9da5b5;
  font-size: 13px;
  line-height: 2;
}

.summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin: 22px 0;
}

.stat {
  padding: 16px;
  border: 1px solid #292f40;
  background: #191e2b;
  border-radius: 13px;
}

.stat strong {
  display: block;
  font-size: 23px;
  margin-bottom: 7px;
}

.stat span {
  color: #9da5b5;
  font-size: 12px;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 20px 0;
}

input, select {
  min-width: 170px;
  padding: 12px;
  color: white;
  background: #191e2b;
  border: 1px solid #343b4e;
  border-radius: 9px;
  outline: none;
}

input {
  flex: 1;
}

.grid {
  max-width: 1500px;
  margin: auto;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.card {
  min-width: 0;
  overflow: hidden;
  border: 1px solid #303749;
  border-radius: 15px;
  background: #191e2b;
}

.visual {
  height: 230px;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle at center, #30384d 0%, #202638 55%, #171c29 100%);
  position: relative;
}

.visual img,
.visual video {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.lottie {
  width: 190px;
  height: 190px;
}

.no-media {
  color: #8992a5;
  font-size: 13px;
  text-align: center;
  padding: 20px;
}

.card-body {
  padding: 15px;
}

.card-title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 10px;
  overflow-wrap: anywhere;
}

.id {
  color: #8791a5;
  font-size: 11px;
  direction: ltr;
  text-align: right;
  margin-bottom: 13px;
  overflow-wrap: anywhere;
}

.price {
  color: #f5d36a;
  font-weight: bold;
  font-size: 15px;
  margin-bottom: 12px;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 13px;
}

.tag {
  padding: 5px 8px;
  border-radius: 6px;
  background: #2a3244;
  color: #cbd3e2;
  font-size: 10px;
}

.tag.good {
  background: #164331;
  color: #8be0ad;
}

.tag.bad {
  background: #512b32;
  color: #ffadb5;
}

.details {
  border-top: 1px solid #303749;
  padding-top: 11px;
  font-size: 11px;
  line-height: 2.1;
  color: #aeb7c8;
  overflow-wrap: anywhere;
}

.details strong {
  color: #edf0f6;
}

.empty {
  display: none;
  text-align: center;
  padding: 50px;
  color: #9da5b5;
}

@media (max-width: 950px) {
  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  body {
    padding: 12px;
  }

  .grid {
    grid-template-columns: 1fr;
  }

  .summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
</head>

<body>

<header>
  <h1>Original Net — Telegram Gift Catalog</h1>
  <div class="subtitle">
    گزارش آزمایشی گیفت‌های تلگرام | اطلاعات دریافتی از MTProto
    <br>
    این صفحه فقط برای بررسی داده‌هاست و هنوز دیتابیس اصلی را تغییر نمی‌دهد.
  </div>

  <div class="summary">
    <div class="stat">
      <strong>${report.length}</strong>
      <span>مجموع گیفت‌ها</span>
    </div>
    <div class="stat">
      <strong>${normalGifts.length}</strong>
      <span>گیفت‌های معمولی</span>
    </div>
    <div class="stat">
      <strong>${auctionGifts.length}</strong>
      <span>گیفت‌های حراجی</span>
    </div>
    <div class="stat">
      <strong>${availableCount}</strong>
      <span>نامزدهای خرید عادی</span>
    </div>
  </div>

  <div class="filters">
    <input id="search" type="search" placeholder="جست‌وجو بر اساس نام یا شناسه...">

    <select id="category">
      <option value="all">همه دسته‌ها</option>
      <option value="regular">گیفت معمولی</option>
      <option value="auction">گیفت حراجی</option>
    </select>

    <select id="availability">
      <option value="all">همه وضعیت‌ها</option>
      <option value="available">موجود</option>
      <option value="soldout">تمام‌شده</option>
    </select>

    <select id="format">
      <option value="all">همه فرمت‌ها</option>
      <option value="animated">انیمیشنی</option>
      <option value="video">ویدئویی</option>
      <option value="static">ثابت</option>
    </select>
  </div>
</header>

<main>
  <div id="grid" class="grid"></div>
  <div id="empty" class="empty">گیفتی با این فیلترها پیدا نشد.</div>
</main>

<script>
const gifts = ${safeJson};

const grid = document.getElementById("grid");
const empty = document.getElementById("empty");

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function addTag(parent, text, type = "") {
  parent.appendChild(element("span", "tag " + type, text));
}

function createCard(gift, index) {
  const card = element("article", "card");
  const visual = element("div", "visual");

  if (gift.animationData) {
    const player = element("div", "lottie");
    player.id = "lottie-" + index;
    visual.appendChild(player);
  } else if (gift.asset && gift.sticker.sourceType === "video") {
    const video = element("video");
    video.src = gift.asset;
    video.autoplay = true;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    visual.appendChild(video);
  } else if (gift.asset) {
    const img = element("img");
    img.src = gift.asset;
    img.alt = gift.title || "Telegram Gift";
    visual.appendChild(img);
  } else {
    visual.appendChild(
      element(
        "div",
        "no-media",
        gift.downloadError
          ? "دریافت فایل ناموفق بود"
          : "فایل تصویری موجود نیست"
      )
    );
  }

  card.appendChild(visual);

  const body = element("div", "card-body");
  body.appendChild(
    element("div", "card-title", gift.title || "نام ناشناخته")
  );
  body.appendChild(element("div", "id", "ID: " + gift.id));

  body.appendChild(
    element("div", "price", gift.purchaseStars + " ⭐ Stars")
  );

  const tags = element("div", "tags");

  addTag(
    tags,
    gift.isAuction ? "حراجی" : "معمولی"
  );

  addTag(
    tags,
    gift.isSoldOut ? "تمام‌شده" : "موجود",
    gift.isSoldOut ? "bad" : "good"
  );

  if (gift.isLimited) addTag(tags, "محدود");
  if (gift.isPremiumOnly) addTag(tags, "فقط Premium");
  if (gift.upgradeStars) addTag(tags, "قابل ارتقا");
  addTag(tags, gift.sticker.sourceType);

  body.appendChild(tags);

  const details = element("div", "details");

  function detail(label, value) {
    const line = element("div");
    line.appendChild(element("strong", "", label + ": "));
    line.appendChild(document.createTextNode(
      value === null || value === undefined ? "—" : String(value)
    ));
    details.appendChild(line);
  }

  detail("ارزش تبدیل", gift.convertStars + " Stars");
  detail("ایموجی استیکر", gift.sticker.emoji || "—");
  detail("فرمت فایل", gift.sticker.mimeType);
  detail("ابعاد", gift.sticker.width + " × " + gift.sticker.height);

  if (gift.availability) {
    detail(
      "موجودی",
      gift.availability.remains + " از " + gift.availability.total
    );
    detail("موجودی بازار ثانویه", gift.availability.resale);
  }

  if (gift.perUserAvailability) {
    detail(
      "محدودیت هر کاربر",
      gift.perUserAvailability.remains + " از " +
      gift.perUserAvailability.total
    );
  }

  if (gift.upgradeStars) {
    detail("هزینه ارتقا", gift.upgradeStars + " Stars");
    detail("تعداد مدل‌های ارتقا", gift.upgradeVariants);
  }

  detail("کف قیمت بازار ثانویه", gift.resaleFloorPrice);

  if (gift.lockedUntil) {
    detail("قفل تا", gift.lockedUntil);
  }

  if (gift.soldOutInfo) {
    detail("اولین فروش", gift.soldOutInfo.firstSale);
    detail("آخرین فروش", gift.soldOutInfo.lastSale);
  }

  if (gift.auction) {
    detail("شناسه حراج", gift.auction.slug);
    detail("تعداد در هر دور", gift.auction.giftsPerRound);
    detail("شروع حراج", gift.auction.startDate);
  }

  detail("رنگ پروفایل", gift.hasPeerColor ? "دارد" : "ندارد");
  detail("استیکر معتبر", gift.sticker.isValidSticker ? "بله" : "خیر");

  if (gift.downloadError) {
    detail("خطای دانلود", gift.downloadError);
  }

  body.appendChild(details);
  card.appendChild(body);

  return card;
}

function render() {
  grid.replaceChildren();

  const search = document.getElementById("search").value
    .trim()
    .toLowerCase();

  const category = document.getElementById("category").value;
  const availability = document.getElementById("availability").value;
  const format = document.getElementById("format").value;

  let visible = 0;

  gifts.forEach((gift, index) => {
    if (
      search &&
      !(gift.title || "").toLowerCase().includes(search) &&
      !gift.id.includes(search)
    ) return;

    if (category === "regular" && gift.isAuction) return;
    if (category === "auction" && !gift.isAuction) return;

    if (availability === "available" && gift.isSoldOut) return;
    if (availability === "soldout" && !gift.isSoldOut) return;

    if (format !== "all" && gift.sticker.sourceType !== format) return;

    const card = createCard(gift, index);
    grid.appendChild(card);

    if (gift.animationData && window.lottie) {
      window.lottie.loadAnimation({
        container: card.querySelector(".lottie"),
        renderer: "svg",
        loop: true,
        autoplay: true,
        animationData: gift.animationData
      });
    }

    visible++;
  });

  empty.style.display = visible ? "none" : "block";
}

["search", "category", "availability", "format"].forEach((id) => {
  document.getElementById(id).addEventListener("input", render);
  document.getElementById(id).addEventListener("change", render);
});

render();
</script>

</body>
</html>`;

const reportPath = resolve(reportDirectory, "gift-catalog.html");

writeFileSync(reportPath, html, "utf8");

console.log("\n========== REPORT CREATED ==========");
console.log("HTML report:", reportPath);
console.log("Assets directory:", assetsDirectory);
console.log("[Telegram Collector] Report completed.");
