import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, collection, query, orderBy, limit, getDocs } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const firebaseConfig = {
  apiKey: "AIzaSyANdwdHwQ5jcCgOxyTLeo09NE1gytIAbOE",
  authDomain: "my-farm-game-8eb83.firebaseapp.com",
  projectId: "my-farm-game-8eb83",
  storageBucket: "my-farm-game-8eb83.firebasestorage.app",
  messagingSenderId: "389579875303",
  appId: "1:389579875303:web:64996ad29486435c5dd342"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

// ★画像のようなうるうる瞳＆かわいい衣装の二頭身ちびキャラ（全6種類！）
const AVATARS = {
  milkBob: {
    name: "ミルクティーボブ",
    svg: `<svg viewBox="0 0 120 140" width="100%" height="100%">
      <!-- 後ろ髪 -->
      <path d="M22 55 C15 95, 25 105, 35 102 L85 102 C95 105, 105 95, 98 55 Z" fill="#f3d9c6" stroke="#8d6e63" stroke-width="2.5"/>
      <!-- 体（ゆるふわトレーナー＆プリーツスカート＆スニーカー） -->
      <rect x="44" y="114" width="10" height="16" rx="4" fill="#ffe8d6" stroke="#8d6e63" stroke-width="2"/>
      <rect x="66" y="114" width="10" height="16" rx="4" fill="#ffe8d6" stroke="#8d6e63" stroke-width="2"/>
      <rect x="41" y="125" width="15" height="9" rx="4" fill="#fff" stroke="#8d6e63" stroke-width="2"/>
      <rect x="64" y="125" width="15" height="9" rx="4" fill="#fff" stroke="#8d6e63" stroke-width="2"/>
      <path d="M38 106 L82 106 L86 118 L34 118 Z" fill="#4e4440" stroke="#3e2723" stroke-width="2"/>
      <!-- 腕ピース -->
      <path d="M38 86 L20 74 L27 67 L43 80 Z" fill="#fff" stroke="#8d6e63" stroke-width="2"/>
      <path d="M82 86 L100 74 L93 67 L77 80 Z" fill="#fff" stroke="#8d6e63" stroke-width="2"/>
      <circle cx="22" cy="69" r="6" fill="#ffe8d6" stroke="#8d6e63" stroke-width="2"/>
      <circle cx="98" cy="69" r="6" fill="#ffe8d6" stroke="#8d6e63" stroke-width="2"/>
      <!-- 胴体セーター -->
      <path d="M36 82 Q60 76 84 82 L88 108 Q60 112 32 108 Z" fill="#ffffff" stroke="#8d6e63" stroke-width="2.5"/>
      <circle cx="60" cy="94" r="3.5" fill="#4fc3f7" stroke="#0288d1" stroke-width="1.5"/>
      <!-- 大きな二頭身ヘッド -->
      <circle cx="60" cy="52" r="34" fill="#ffe8d6" stroke="#8d6e63" stroke-width="2.5"/>
      <!-- 前髪 -->
      <path d="M25 50 C25 18, 95 18, 95 50 C88 38, 78 44, 72 34 C66 46, 54 46, 48 34 C42 44, 32 38, 25 50 Z" fill="#f7e3d4" stroke="#8d6e63" stroke-width="2.5"/>
      <!-- ヘアピン -->
      <rect x="74" y="31" width="16" height="4" rx="2" transform="rotate(-20 74 31)" fill="#3e2723"/>
      <!-- うるうるの大きな青い瞳 -->
      <ellipse cx="45" cy="56" rx="8.5" ry="10" fill="#1a237e"/>
      <ellipse cx="75" cy="56" rx="8.5" ry="10" fill="#1a237e"/>
      <ellipse cx="45" cy="59" rx="6" ry="5" fill="#4fc3f7"/>
      <ellipse cx="75" cy="59" rx="6" ry="5" fill="#4fc3f7"/>
      <circle cx="42" cy="52" r="3.2" fill="#fff"/>
      <circle cx="72" cy="52" r="3.2" fill="#fff"/>
      <circle cx="48" cy="60" r="1.6" fill="#fff"/>
      <circle cx="78" cy="60" r="1.6" fill="#fff"/>
      <!-- ほっぺ＆笑顔 -->
      <ellipse cx="34" cy="65" rx="5" ry="3" fill="#ffab91" opacity="0.7"/>
      <ellipse cx="86" cy="65" rx="5" ry="3" fill="#ffab91" opacity="0.7"/>
      <path d="M54 66 Q60 75 66 66 Z" fill="#ff8a80" stroke="#8d6e63" stroke-width="2"/>
    </svg>`
  },
  berryTwin: {
    name: "いちごツインテ",
    svg: `<svg viewBox="0 0 120 140" width="100%" height="100%">
      <!-- ツインテール -->
      <path d="M26 42 C6 55, 8 92, 22 102 C28 92, 30 68, 32 52 Z" fill="#f48fb1" stroke="#ad1457" stroke-width="2.5"/>
      <path d="M94 42 C114 55, 112 92, 98 102 C92 92, 90 68, 88 52 Z" fill="#f48fb1" stroke="#ad1457" stroke-width="2.5"/>
      <!-- 体（ピンクワンピース） -->
      <rect x="45" y="114" width="9" height="16" rx="4" fill="#ffe8d6" stroke="#ad1457" stroke-width="2"/>
      <rect x="66" y="114" width="9" height="16" rx="4" fill="#ffe8d6" stroke="#ad1457" stroke-width="2"/>
      <rect x="42" y="125" width="14" height="9" rx="4" fill="#f06292" stroke="#ad1457" stroke-width="2"/>
      <rect x="64" y="125" width="14" height="9" rx="4" fill="#f06292" stroke="#ad1457" stroke-width="2"/>
      <path d="M38 82 L82 82 L90 116 L30 116 Z" fill="#f8bbd0" stroke="#ad1457" stroke-width="2.5"/>
      <path d="M52 86 L68 86 L60 96 Z" fill="#ec407a"/>
      <!-- 顔 -->
      <circle cx="60" cy="52" r="34" fill="#ffe8d6" stroke="#ad1457" stroke-width="2.5"/>
      <path d="M25 50 C25 18, 95 18, 95 50 C85 38, 72 44, 60 35 C48 44, 35 38, 25 50 Z" fill="#f48fb1" stroke="#ad1457" stroke-width="2.5"/>
      <!-- リボン -->
      <circle cx="28" cy="40" r="6" fill="#ff4081"/>
      <circle cx="92" cy="40" r="6" fill="#ff4081"/>
      <!-- キラキラ瞳 -->
      <ellipse cx="45" cy="56" rx="8.5" ry="10" fill="#880e4f"/>
      <ellipse cx="75" cy="56" rx="8.5" ry="10" fill="#880e4f"/>
      <ellipse cx="45" cy="59" rx="6" ry="5" fill="#ff80ab"/>
      <ellipse cx="75" cy="59" rx="6" ry="5" fill="#ff80ab"/>
      <circle cx="42" cy="52" r="3.2" fill="#fff"/>
      <circle cx="72" cy="52" r="3.2" fill="#fff"/>
      <ellipse cx="34" cy="65" rx="5" ry="3" fill="#ff80ab" opacity="0.7"/>
      <ellipse cx="86" cy="65" rx="5" ry="3" fill="#ff80ab" opacity="0.7"/>
      <path d="M54 66 Q60 74 66 66" stroke="#ad1457" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    </svg>`
  },
  mintShort: {
    name: "ミントショート",
    svg: `<svg viewBox="0 0 120 140" width="100%" height="100%">
      <!-- 体（オーバーオール農家スタイル） -->
      <rect x="45" y="114" width="9" height="16" rx="4" fill="#ffe8d6" stroke="#00695c" stroke-width="2"/>
      <rect x="66" y="114" width="9" height="16" rx="4" fill="#ffe8d6" stroke="#00695c" stroke-width="2"/>
      <rect x="42" y="125" width="14" height="9" rx="4" fill="#fdd835" stroke="#00695c" stroke-width="2"/>
      <rect x="64" y="125" width="14" height="9" rx="4" fill="#fdd835" stroke="#00695c" stroke-width="2"/>
      <path d="M36 82 L84 82 L86 116 L34 116 Z" fill="#fff9c4" stroke="#00695c" stroke-width="2"/>
      <rect x="42" y="88" width="36" height="28" rx="4" fill="#4db6ac" stroke="#00695c" stroke-width="2"/>
      <!-- 顔 -->
      <circle cx="60" cy="52" r="34" fill="#ffe8d6" stroke="#00695c" stroke-width="2.5"/>
      <path d="M24 54 C22 16, 98 16, 96 54 C90 42, 76 44, 60 36 C44 44, 30 42, 24 54 Z" fill="#80cbc4" stroke="#00695c" stroke-width="2.5"/>
      <!-- 葉っぱピン -->
      <ellipse cx="60" cy="20" rx="8" ry="4" transform="rotate(-20 60 20)" fill="#76ff03" stroke="#33691e" stroke-width="1.5"/>
      <!-- 瞳 -->
      <ellipse cx="45" cy="56" rx="8.5" ry="10" fill="#004d40"/>
      <ellipse cx="75" cy="56" rx="8.5" ry="10" fill="#004d40"/>
      <ellipse cx="45" cy="59" rx="6" ry="5" fill="#64ffda"/>
      <ellipse cx="75" cy="59" rx="6" ry="5" fill="#64ffda"/>
      <circle cx="42" cy="52" r="3.2" fill="#fff"/>
      <circle cx="72" cy="52" r="3.2" fill="#fff"/>
      <ellipse cx="34" cy="65" rx="5" ry="3" fill="#ffab91" opacity="0.7"/>
      <ellipse cx="86" cy="65" rx="5" ry="3" fill="#ffab91" opacity="0.7"/>
      <path d="M54 66 Q60 75 66 66 Z" fill="#ff8a80" stroke="#00695c" stroke-width="2"/>
    </svg>`
  },
  chocoBun: {
    name: "チョコおだんご",
    svg: `<svg viewBox="0 0 120 140" width="100%" height="100%">
      <!-- おだんごヘア -->
      <circle cx="28" cy="28" r="13" fill="#6d4c41" stroke="#3e2723" stroke-width="2.5"/>
      <circle cx="92" cy="28" r="13" fill="#6d4c41" stroke="#3e2723" stroke-width="2.5"/>
      <!-- カフェエプロン服 -->
      <rect x="45" y="114" width="9" height="16" rx="4" fill="#ffe8d6" stroke="#3e2723" stroke-width="2"/>
      <rect x="66" y="114" width="9" height="16" rx="4" fill="#ffe8d6" stroke="#3e2723" stroke-width="2"/>
      <rect x="42" y="125" width="14" height="9" rx="4" fill="#5d4037" stroke="#3e2723" stroke-width="2"/>
      <rect x="64" y="125" width="14" height="9" rx="4" fill="#5d4037" stroke="#3e2723" stroke-width="2"/>
      <path d="M36 82 L84 82 L88 116 L32 116 Z" fill="#fff" stroke="#3e2723" stroke-width="2"/>
      <path d="M40 90 L80 90 L83 116 L37 116 Z" fill="#8d6e63" stroke="#3e2723" stroke-width="2"/>
      <!-- 顔 -->
      <circle cx="60" cy="52" r="34" fill="#ffe8d6" stroke="#3e2723" stroke-width="2.5"/>
      <path d="M25 50 C25 18, 95 18, 95 50 C85 38, 72 44, 60 35 C48 44, 35 38, 25 50 Z" fill="#6d4c41" stroke="#3e2723" stroke-width="2.5"/>
      <!-- 瞳 -->
      <ellipse cx="45" cy="56" rx="8.5" ry="10" fill="#3e2723"/>
      <ellipse cx="75" cy="56" rx="8.5" ry="10" fill="#3e2723"/>
      <ellipse cx="45" cy="59" rx="6" ry="5" fill="#ffca28"/>
      <ellipse cx="75" cy="59" rx="6" ry="5" fill="#ffca28"/>
      <circle cx="42" cy="52" r="3.2" fill="#fff"/>
      <circle cx="72" cy="52" r="3.2" fill="#fff"/>
      <ellipse cx="34" cy="65" rx="5" ry="3" fill="#ffab91" opacity="0.7"/>
      <ellipse cx="86" cy="65" rx="5" ry="3" fill="#ffab91" opacity="0.7"/>
      <path d="M55 67 Q60 72 65 67" stroke="#3e2723" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    </svg>`
  },
  lavenderLong: {
    name: "ラベンダー姫",
    svg: `<svg viewBox="0 0 120 140" width="100%" height="100%">
      <!-- ロングヘア -->
      <path d="M22 45 C14 95, 18 118, 30 120 L90 120 C102 118, 106 95, 98 45 Z" fill="#ce93d8" stroke="#6a1b9a" stroke-width="2.5"/>
      <!-- ドレス -->
      <rect x="45" y="116" width="9" height="14" rx="4" fill="#ffe8d6" stroke="#6a1b9a" stroke-width="2"/>
      <rect x="66" y="116" width="9" height="14" rx="4" fill="#ffe8d6" stroke="#6a1b9a" stroke-width="2"/>
      <path d="M38 82 L82 82 L92 118 L28 118 Z" fill="#f3e5f5" stroke="#6a1b9a" stroke-width="2.5"/>
      <!-- 顔 -->
      <circle cx="60" cy="52" r="34" fill="#ffe8d6" stroke="#6a1b9a" stroke-width="2.5"/>
      <path d="M25 50 C25 18, 95 18, 95 50 C85 38, 72 44, 60 35 C48 44, 35 38, 25 50 Z" fill="#ce93d8" stroke="#6a1b9a" stroke-width="2.5"/>
      <!-- ティアラ風星飾り -->
      <polygon points="60,16 63,23 70,23 64,27 66,34 60,30 54,34 56,27 50,23 57,23" fill="#ffee58" stroke="#f57f17" stroke-width="1.5"/>
      <!-- 瞳 -->
      <ellipse cx="45" cy="56" rx="8.5" ry="10" fill="#4a148c"/>
      <ellipse cx="75" cy="56" rx="8.5" ry="10" fill="#4a148c"/>
      <ellipse cx="45" cy="59" rx="6" ry="5" fill="#ea80fc"/>
      <ellipse cx="75" cy="59" rx="6" ry="5" fill="#ea80fc"/>
      <circle cx="42" cy="52" r="3.2" fill="#fff"/>
      <circle cx="72" cy="52" r="3.2" fill="#fff"/>
      <ellipse cx="34" cy="65" rx="5" ry="3" fill="#f48fb1" opacity="0.7"/>
      <ellipse cx="86" cy="65" rx="5" ry="3" fill="#f48fb1" opacity="0.7"/>
      <path d="M54 66 Q60 74 66 66 Z" fill="#ff8a80" stroke="#6a1b9a" stroke-width="2"/>
    </svg>`
  },
  honeyBoy: {
    name: "ハニーボーイ",
    svg: `<svg viewBox="0 0 120 140" width="100%" height="100%">
      <!-- 体（パーカー＆ハーフパンツ） -->
      <rect x="44" y="114" width="10" height="16" rx="4" fill="#ffe8d6" stroke="#e65100" stroke-width="2"/>
      <rect x="66" y="114" width="10" height="16" rx="4" fill="#ffe8d6" stroke="#e65100" stroke-width="2"/>
      <rect x="41" y="125" width="15" height="9" rx="4" fill="#42a5f5" stroke="#1565c0" stroke-width="2"/>
      <rect x="64" y="125" width="15" height="9" rx="4" fill="#42a5f5" stroke="#1565c0" stroke-width="2"/>
      <rect x="38" y="104" width="44" height="13" rx="3" fill="#455a64" stroke="#263238" stroke-width="2"/>
      <path d="M35 82 L85 82 L87 106 L33 106 Z" fill="#ffca28" stroke="#e65100" stroke-width="2.5"/>
      <!-- 顔 -->
      <circle cx="60" cy="52" r="34" fill="#ffe8d6" stroke="#e65100" stroke-width="2.5"/>
      <path d="M24 52 C22 16, 98 16, 96 52 C88 40, 75 45, 60 35 C45 45, 32 40, 24 52 Z" fill="#ffb74d" stroke="#e65100" stroke-width="2.5"/>
      <!-- 瞳 -->
      <ellipse cx="45" cy="56" rx="8.5" ry="10" fill="#1b5e20"/>
      <ellipse cx="75" cy="56" rx="8.5" ry="10" fill="#1b5e20"/>
      <ellipse cx="45" cy="59" rx="6" ry="5" fill="#76ff03"/>
      <ellipse cx="75" cy="59" rx="6" ry="5" fill="#76ff03"/>
      <circle cx="42" cy="52" r="3.2" fill="#fff"/>
      <circle cx="72" cy="52" r="3.2" fill="#fff"/>
      <ellipse cx="34" cy="65" rx="5" ry="3" fill="#ffab91" opacity="0.7"/>
      <ellipse cx="86" cy="65" rx="5" ry="3" fill="#ffab91" opacity="0.7"/>
      <path d="M53 65 Q60 75 67 65 Z" fill="#ff8a80" stroke="#e65100" stroke-width="2"/>
    </svg>`
  }
};

// ★全16種類の野菜＆果物リスト
const CROPS = {
  tomato:      { name: "トマト",       unlockLv: 1, seedUnitCost: 0,   sellUnitPrice: 25,   expPerUnit: 5,   emoji: "🍅" },
  carrot:      { name: "にんじん",     unlockLv: 1, seedUnitCost: 8,   sellUnitPrice: 40,   expPerUnit: 7,   emoji: "🥕" },
  potato:      { name: "じゃがいも",   unlockLv: 2, seedUnitCost: 15,  sellUnitPrice: 60,   expPerUnit: 10,  emoji: "🥔" },
  onion:       { name: "たまねぎ",     unlockLv: 2, seedUnitCost: 22,  sellUnitPrice: 80,   expPerUnit: 12,  emoji: "🧅" },
  corn:        { name: "とうもろこし", unlockLv: 3, seedUnitCost: 35,  sellUnitPrice: 115,  expPerUnit: 15,  emoji: "🌽" },
  eggplant:    { name: "なす",         unlockLv: 3, seedUnitCost: 45,  sellUnitPrice: 145,  expPerUnit: 18,  emoji: "🍆" },
  cucumber:    { name: "きゅうり",     unlockLv: 4, seedUnitCost: 60,  sellUnitPrice: 185,  expPerUnit: 22,  emoji: "🥒" },
  broccoli:    { name: "ブロッコリー", unlockLv: 4, seedUnitCost: 80,  sellUnitPrice: 240,  expPerUnit: 26,  emoji: "🥦" },
  pepper:      { name: "ピーマン",     unlockLv: 5, seedUnitCost: 100, sellUnitPrice: 290,  expPerUnit: 30,  emoji: "🫑" },
  garlic:      { name: "にんにく",     unlockLv: 5, seedUnitCost: 130, sellUnitPrice: 370,  expPerUnit: 35,  emoji: "🧄" },
  sweetpotato: { name: "さつまいも",   unlockLv: 6, seedUnitCost: 160, sellUnitPrice: 450,  expPerUnit: 42,  emoji: "🍠" },
  pumpkin:     { name: "かぼちゃ",     unlockLv: 6, seedUnitCost: 200, sellUnitPrice: 550,  expPerUnit: 50,  emoji: "🎃" },
  mikan:       { name: "みかん",       unlockLv: 7, seedUnitCost: 250, sellUnitPrice: 680,  expPerUnit: 60,  emoji: "🍊" },
  ichigo:      { name: "イチゴ",       unlockLv: 7, seedUnitCost: 320, sellUnitPrice: 860,  expPerUnit: 75,  emoji: "🍓" },
  watermelon:  { name: "大玉すいか",   unlockLv: 8, seedUnitCost: 450, sellUnitPrice: 1200, expPerUnit: 95,  emoji: "🍉" },
  melon:       { name: "高級メロン",   unlockLv: 8, seedUnitCost: 650, sellUnitPrice: 1750, expPerUnit: 120, emoji: "🍈" }
};

// ★カフェの注文レシピ（畑の野菜を使う！そのまま売るより高く売れる！）
const CAFE_RECIPES = [
  { id: "caprese",   name: "🍅 トマトカプレーゼ",   req: { tomato: 2 },             price: 90,   exp: 15 },
  { id: "carrotJuice",name: "🥕 濃厚キャロットスムージー", req: { carrot: 2 },       price: 130,  exp: 20 },
  { id: "curry",     name: "🍛 ほくほく農園カレー", req: { potato: 2, carrot: 1 },  price: 240,  exp: 35 },
  { id: "onionSoup", name: "🧅 とろとろオニオンスープ", req: { onion: 2 },          price: 250,  exp: 35 },
  { id: "cornPizza", name: "🌽 採れたてコーンピザ", req: { corn: 2, tomato: 1 },    price: 380,  exp: 50 },
  { id: "gratin",    name: "🍆 なすとブロッコリーのグラタン", req: { eggplant: 1, broccoli: 1 }, price: 560, exp: 70 },
  { id: "sweetTart", name: "🍠 おいもとかぼちゃのタルト", req: { sweetpotato: 1, pumpkin: 1 }, price: 1450, exp: 130 },
  { id: "fruitParfait", name: "🍓 贅沢イチゴ＆メロンパフェ", req: { ichigo: 1, melon: 1 }, price: 3800, exp: 260 }
];

let currentUser = null;
let selectedPlantCount = 6;
let pendingHarvest = null; // 収穫直後の一時データ

let gameData = {
  displayName: "農園主",
  avatarKey: "milkBob",
  level: 1,
  exp: 0,
  money: 150,
  totalHarvest: 0,
  currentCrop: "tomato",
  plantedCount: 6,
  growth: 0,
  currentCost: 0,
  autoWaterLevel: 0,
  cafeOpened: false,
  inventory: {}, // 収穫した野菜の倉庫 { tomato: 6, carrot: 3 ... }
  activeOrders: [] // 今来ているお客さんの注文IDリスト
};

// ログイン・ログアウト
document.getElementById("login-btn").addEventListener("click", () => {
  signInWithPopup(auth, provider).catch((e) => alert("ログインエラー: " + e.message));
});
document.getElementById("logout-btn").addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, async (user) => {
  if (user) {
    currentUser = user;
    document.getElementById("login-section").style.display = "none";
    document.getElementById("game-section").style.display = "flex";
    initFarmGrid();
    renderAvatarButtons();
    await loadGameData();
    await loadRanking();
  } else {
    currentUser = null;
    document.getElementById("login-section").style.display = "flex";
    document.getElementById("game-section").style.display = "none";
  }
});

// 9マスの畑HTML生成
function initFarmGrid() {
  const grid = document.getElementById("farm-grid");
  grid.innerHTML = "";
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("div");
    cell.className = "soil-cell";
    cell.textContent = "🌱";
    grid.appendChild(cell);
  }
}

// 6種類の二頭身キャラボタン生成
function renderAvatarButtons() {
  const container = document.getElementById("avatar-selector");
  container.innerHTML = "";
  Object.keys(AVATARS).forEach((key) => {
    const btn = document.createElement("button");
    btn.className = "avatar-choice";
    btn.innerHTML = `<div style="width:52px;height:60px;">${AVATARS[key].svg}</div><span>${AVATARS[key].name}</span>`;
    btn.onclick = async () => {
      gameData.avatarKey = key;
      updateUI();
      await saveGameData();
      say(`${AVATARS[key].name}に交代したよ！よろしくね♪`);
    };
    container.appendChild(btn);
  });
}

// データ読み込み＆保存
async function loadGameData() {
  const docRef = doc(db, "users", currentUser.uid);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    gameData = { ...gameData, ...docSnap.data() };
    if (!CROPS[gameData.currentCrop]) gameData.currentCrop = "tomato";
    if (!AVATARS[gameData.avatarKey]) gameData.avatarKey = "milkBob";
    if (!gameData.inventory) gameData.inventory = {};
    if (!gameData.activeOrders) gameData.activeOrders = [];
  } else {
    gameData.displayName = currentUser.displayName || "農園主";
    await saveGameData();
  }

  // カフェオープン済みで注文が空なら生成
  if (gameData.cafeOpened && gameData.activeOrders.length === 0) {
    generateNewOrders();
  }

  document.getElementById("nickname-input").value = gameData.displayName;
  updateUI();
}

async function saveGameData() {
  if (!currentUser) return;
  await setDoc(doc(db, "users", currentUser.uid), gameData);
}

// ニックネーム保存
document.getElementById("save-profile-btn").addEventListener("click", async () => {
  const name = document.getElementById("nickname-input").value.trim();
  if (!name) return;
  gameData.displayName = name;
  updateUI();
  await saveGameData();
  await loadRanking();
  say(`名前を「${name}」に変更したよ！`);
});

// 植える個数スライダー
document.getElementById("plant-count-range").addEventListener("input", (e) => {
  selectedPlantCount = Number(e.target.value);
  document.getElementById("plant-count-label").textContent = selectedPlantCount;
  renderSeedList();
});

// 16種類の種リスト描画
function renderSeedList() {
  const list = document.getElementById("seed-list");
  list.innerHTML = "";

  Object.keys(CROPS).forEach((key) => {
    const crop = CROPS[key];
    const isUnlocked = gameData.level >= crop.unlockLv;
    const totalSeedCost = crop.seedUnitCost * selectedPlantCount;
    const totalSell = crop.sellUnitPrice * selectedPlantCount;

    const div = document.createElement("div");
    div.className = "seed-item" + (isUnlocked ? "" : " locked-seed");

    if (isUnlocked) {
      div.innerHTML = `
        <div>
          <strong>${crop.emoji} ${crop.name}</strong>（${selectedPlantCount}個）<br>
          <small>種代: ${totalSeedCost}円 ／ 直売価格: ${totalSell}円</small>
        </div>
        <button class="btn small primary">植える</button>
      `;
      div.querySelector("button").onclick = () => plantCrop(key);
    } else {
      div.innerHTML = `
        <div>
          <strong>🔒 ${crop.name}（${crop.emoji}）</strong><br>
          <small>農園レベル <strong>Lv.${crop.unlockLv}</strong> で解放！</small>
        </div>
        <button class="btn small" disabled>未解放</button>
      `;
    }
    list.appendChild(div);
  });
}

// 収穫倉庫（在庫一覧＆個別売却）の描画
function renderInventory() {
  const list = document.getElementById("inventory-list");
  list.innerHTML = "";

  const keys = Object.keys(gameData.inventory).filter((k) => gameData.inventory[k] > 0 && CROPS[k]);
  if (keys.length === 0) {
    list.innerHTML = `<div class="empty-inv">倉庫は空っぽです（収穫時に「倉庫にしまう」で貯められるよ！）</div>`;
    return;
  }

  keys.forEach((key) => {
    const count = gameData.inventory[key];
    const crop = CROPS[key];
    const row = document.createElement("div");
    row.className = "inv-item";
    row.innerHTML = `
      <span><strong>${crop.emoji} ${crop.name}</strong> × ${count}個（単価 ${crop.sellUnitPrice}円）</span>
      <div class="inv-btns">
        <button class="btn small primary">1個売る</button>
        <button class="btn small fertilizer">全部売る (${crop.sellUnitPrice * count}円)</button>
      </div>
    `;
    const btns = row.querySelectorAll("button");
    btns[0].onclick = () => sellInventoryItem(key, 1);
    btns[1].onclick = () => sellInventoryItem(key, count);
    list.appendChild(row);
  });
}

// 倉庫の野菜を売る処理
async function sellInventoryItem(cropKey, amount) {
  const current = gameData.inventory[cropKey] || 0;
  if (current < amount) return;
  const crop = CROPS[cropKey];
  const earned = crop.sellUnitPrice * amount;

  gameData.inventory[cropKey] -= amount;
  gameData.money += earned;

  say(`💰 ${crop.emoji} ${crop.name}を ${amount}個 売って +${earned}円 ゲット！`);
  updateUI();
  await saveGameData();
}

// カフェの注文リストを生成（現在のレベルで作れるレシピから3つ選ぶ）
function generateNewOrders() {
  const available = CAFE_RECIPES.filter((r) => {
    return Object.keys(r.req).every((cropKey) => CROPS[cropKey].unlockLv <= gameData.level);
  });
  const pool = available.length > 0 ? available : [CAFE_RECIPES[0]];
  const orders = [];
  for (let i = 0; i < 3; i++) {
    const randomRecipe = pool[Math.floor(Math.random() * pool.length)];
    orders.push(randomRecipe.id);
  }
  gameData.activeOrders = orders;
}

// カフェの注文カードの描画
function renderCafeOrders() {
  const orderList = document.getElementById("order-list");
  orderList.innerHTML = "";

  gameData.activeOrders.forEach((recipeId, index) => {
    const recipe = CAFE_RECIPES.find((r) => r.id === recipeId) || CAFE_RECIPES[0];
    
    // 必要な材料テキストと、足りない分の買い足し費用を計算
    let reqTextParts = [];
    let missingBuyCost = 0;
    let hasAllIngredients = true;

    Object.keys(recipe.req).forEach((cropKey) => {
      const need = recipe.req[cropKey];
      const have = gameData.inventory[cropKey] || 0;
      const crop = CROPS[cropKey];
      reqTextParts.push(`${crop.emoji}${crop.name}×${need} (所持:${have})`);

      if (have < need) {
        hasAllIngredients = false;
        const shortage = need - have;
        // 足りない分は市場価格（直売価格の1.2倍）で買って補う
        missingBuyCost += Math.ceil(crop.sellUnitPrice * 1.2) * shortage;
      }
    });

    const card = document.createElement("div");
    card.className = "order-card";

    const btnLabel = hasAllIngredients
      ? `🍳 ${recipe.name.split(" ")[1]}を作る！`
      : `🛒 足りない分を買って作る (-${missingBuyCost}円)`;

    const btnClass = hasAllIngredients ? "btn small primary" : "btn small fertilizer";

    card.innerHTML = `
      <div class="order-info">
        <strong>${recipe.name}</strong>
        <div class="order-req">必要材料: ${reqTextParts.join(" / ")}</div>
        <div class="order-price">売上: +${recipe.price}円 ／ +${recipe.exp} EXP</div>
      </div>
      <button class="${btnClass}">${btnLabel}</button>
    `;

    card.querySelector("button").onclick = () => cookOrder(index, recipe, missingBuyCost);
    orderList.appendChild(card);
  });
}

// カフェ注文を調理する処理
async function cookOrder(orderIndex, recipe, missingBuyCost) {
  if (missingBuyCost > 0 && gameData.money < missingBuyCost) {
    say(`💦 足りない野菜を買うお金が足りないよ！（${missingBuyCost}円必要）`);
    return;
  }

  // 足りない分のお金を支払い、倉庫の野菜を消費
  gameData.money -= missingBuyCost;
  Object.keys(recipe.req).forEach((cropKey) => {
    const need = recipe.req[cropKey];
    const have = gameData.inventory[cropKey] || 0;
    gameData.inventory[cropKey] = Math.max(0, have - need);
  });

  // 売上と経験値を獲得！
  gameData.money += recipe.price;
  addExp(recipe.exp);

  // この注文を新しい注文に入れ替え
  const available = CAFE_RECIPES.filter((r) =>
    Object.keys(r.req).every((k) => CROPS[k].unlockLv <= gameData.level)
  );
  const nextRecipe = available[Math.floor(Math.random() * available.length)] || CAFE_RECIPES[0];
  gameData.activeOrders[orderIndex] = nextRecipe.id;

  say(`☕ 「${recipe.name}」を作って提供したよ！ +${recipe.price}円ゲット！`);
  updateUI();
  await saveGameData();
}

// 経験値加算＆レベルアップ共通処理
function addExp(amount) {
  gameData.exp += amount;
  let leveledUp = false;
  while (gameData.exp >= gameData.level * 100) {
    gameData.exp -= gameData.level * 100;
    gameData.level += 1;
    leveledUp = true;
  }
  return leveledUp;
}

// 画面全体の更新
function updateUI() {
  const crop = CROPS[gameData.currentCrop] || CROPS.tomato;
  const avatarObj = AVATARS[gameData.avatarKey] || AVATARS.milkBob;
  const nextLvExp = gameData.level * 100;

  document.getElementById("display-nickname").textContent = gameData.displayName;
  document.getElementById("farm-level").textContent = gameData.level;
  document.getElementById("exp-bar").style.width = `${Math.min(100, (gameData.exp / nextLvExp) * 100)}%`;
  document.getElementById("header-avatar").innerHTML = avatarObj.svg;
  document.getElementById("stage-avatar").innerHTML = avatarObj.svg;

  document.getElementById("money").textContent = Math.floor(gameData.money);
  document.getElementById("total-harvest").textContent = gameData.totalHarvest;
  document.getElementById("auto-level").textContent = gameData.autoWaterLevel;
  document.getElementById("auto-cost").textContent = (gameData.autoWaterLevel + 1) * 150;

  document.getElementById("crop-title").textContent = `${crop.emoji} ${crop.name}を育成中（${gameData.plantedCount}個）`;
  document.getElementById("growth-text").textContent = Math.floor(gameData.growth);
  document.getElementById("growth-bar").style.width = `${gameData.growth}%`;
  document.getElementById("current-cost").textContent = gameData.currentCost;

  let stageEmoji = "🌱";
  if (gameData.growth >= 100) stageEmoji = crop.emoji;
  else if (gameData.growth >= 45) stageEmoji = "🌿";

  const cells = document.querySelectorAll(".soil-cell");
  cells.forEach((cell, index) => {
    if (index < gameData.plantedCount) {
      cell.classList.remove("empty");
      cell.textContent = stageEmoji;
    } else {
      cell.classList.add("empty");
      cell.textContent = "";
    }
  });

  document.getElementById("harvest-btn").disabled = (gameData.growth < 100);

  // カフェエリアの表示切り替え
  const cafeCard = document.getElementById("cafe-section");
  const cafeBadge = document.getElementById("cafe-status-badge");
  if (gameData.level >= 3) {
    cafeCard.classList.remove("locked");
    document.getElementById("cafe-locked-msg").style.display = "none";
    document.getElementById("cafe-unlocked-area").style.display = "block";

    if (gameData.cafeOpened) {
      cafeBadge.className = "badge open";
      cafeBadge.textContent = "✨ 営業中！";
      document.getElementById("cafe-closed-box").style.display = "none";
      document.getElementById("cafe-orders-box").style.display = "block";
      renderCafeOrders();
    } else {
      cafeBadge.className = "badge open";
      cafeBadge.textContent = "🔓 開店可能！";
      document.getElementById("cafe-closed-box").style.display = "block";
      document.getElementById("cafe-orders-box").style.display = "none";
    }
  }

  renderInventory();
  renderSeedList();
}

function say(text) {
  document.getElementById("speech-bubble").textContent = text;
}

function animateSoil(className) {
  const cells = document.querySelectorAll(".soil-cell:not(.empty)");
  cells.forEach((c) => {
    c.classList.add(className);
    setTimeout(() => c.classList.remove(className), 350);
  });
}

// 💧 水やり
document.getElementById("water-btn").addEventListener("click", () => {
  if (gameData.growth >= 100) return;
  gameData.growth = Math.min(100, gameData.growth + 10);
  animateSoil("wet");
  say("💧 お水をたっぷりあげたよ！");
  updateUI();
});

// ✨ 肥料
document.getElementById("fertilizer-btn").addEventListener("click", () => {
  if (gameData.growth >= 100) return;
  if (gameData.money < 50) {
    say("💦 お金が足りないよ！（50円必要）");
    return;
  }
  gameData.money -= 50;
  gameData.currentCost += 50;
  gameData.growth = Math.min(100, gameData.growth + 30);
  animateSoil("sparkle");
  say("✨ 栄養満点の肥料をまいたよ！");
  updateUI();
});

// 🧺 収穫ボタンを押したとき（リザルトモーダルを開いて「売る」か「倉庫」か選ばせる）
document.getElementById("harvest-btn").addEventListener("click", () => {
  if (gameData.growth < 100) return;
  const cropKey = gameData.currentCrop;
  const crop = CROPS[cropKey];
  const count = gameData.plantedCount;
  const spent = gameData.currentCost;
  const earned = crop.sellUnitPrice * count;
  const profit = earned - spent;
  const gainedExp = crop.expPerUnit * count;

  pendingHarvest = { cropKey, crop, count, earned, gainedExp };

  document.getElementById("modal-crop-emoji").textContent = crop.emoji;
  document.getElementById("modal-title").textContent = `${crop.name}を ${count}個 収穫！`;
  document.getElementById("modal-count").textContent = `${count} 個`;
  document.getElementById("modal-spent").textContent = `-${spent} 円`;
  document.getElementById("modal-earned").textContent = `+${earned} 円`;
  document.getElementById("modal-exp").textContent = `+${gainedExp} EXP`;

  const profitEl = document.getElementById("modal-profit");
  profitEl.textContent = (profit >= 0 ? `+${profit} 円` : `${profit} 円`);
  profitEl.className = (profit >= 0 ? "plus" : "minus");

  // カフェ未開放なら「そのまま売る」を目立たせる
  document.getElementById("harvest-modal").style.display = "flex";
});

// モーダル選択①：そのまま全部売る
document.getElementById("harvest-sell-btn").addEventListener("click", async () => {
  if (!pendingHarvest) return;
  const { crop, count, earned, gainedExp } = pendingHarvest;

  gameData.money += earned;
  gameData.totalHarvest += count;
  gameData.growth = 0;
  gameData.currentCost = 0;
  const leveledUp = addExp(gainedExp);

  pendingHarvest = null;
  document.getElementById("harvest-modal").style.display = "none";
  say(`💰 ${crop.name}を全部売って +${earned}円 ゲット！` + (leveledUp ? ` 🎉Lv.${gameData.level}にアップ！` : ""));

  updateUI();
  await saveGameData();
  await loadRanking();
});

// モーダル選択②：倉庫にしまう（カフェ用）
document.getElementById("harvest-store-btn").addEventListener("click", async () => {
  if (!pendingHarvest) return;
  const { cropKey, crop, count, gainedExp } = pendingHarvest;

  gameData.inventory[cropKey] = (gameData.inventory[cropKey] || 0) + count;
  gameData.totalHarvest += count;
  gameData.growth = 0;
  gameData.currentCost = 0;
  const leveledUp = addExp(gainedExp);

  pendingHarvest = null;
  document.getElementById("harvest-modal").style.display = "none";
  say(`🧺 ${crop.name}を ${count}個 倉庫にしまったよ！` + (leveledUp ? ` 🎉Lv.${gameData.level}にアップ！` : ""));

  updateUI();
  await saveGameData();
  await loadRanking();
});

// 🌱 種を植える
async function plantCrop(cropKey) {
  const crop = CROPS[cropKey];
  const totalCost = crop.seedUnitCost * selectedPlantCount;

  if (gameData.money < totalCost) {
    say(`💦 種代が足りないよ！（${totalCost}円必要）`);
    return;
  }

  gameData.money -= totalCost;
  gameData.currentCrop = cropKey;
  gameData.plantedCount = selectedPlantCount;
  gameData.growth = 0;
  gameData.currentCost = totalCost;

  say(`${crop.emoji} ${crop.name}の種を ${selectedPlantCount}個 まいたよ！`);
  updateUI();
  await saveGameData();
}

// 🚿 自動水やり機強化
document.getElementById("buy-auto-btn").addEventListener("click", async () => {
  const cost = (gameData.autoWaterLevel + 1) * 150;
  if (gameData.money < cost) {
    say(`💦 お金が足りないよ！（${cost}円必要）`);
    return;
  }
  gameData.money -= cost;
  gameData.autoWaterLevel += 1;
  say(`🚿 スプリンクラーが Lv.${gameData.autoWaterLevel} になった！`);
  updateUI();
  await saveGameData();
});

// ☕ カフェをオープンする（Lv.3で解放後）
document.getElementById("open-cafe-btn").addEventListener("click", async () => {
  if (gameData.money < 300) {
    say("💦 カフェの開店費用（300円）が足りないよ！");
    return;
  }
  gameData.money -= 300;
  gameData.cafeOpened = true;
  generateNewOrders();
  say("🎉 祝・マイ農園カフェオープン！お客さんの注文を作ろう！");
  updateUI();
  await saveGameData();
});

// 🔄 カフェの注文リストを更新
document.getElementById("refresh-orders-btn").addEventListener("click", async () => {
  generateNewOrders();
  say("🔄 新しいお客さんが来店したよ！");
  updateUI();
  await saveGameData();
});

// ⏱️ 1秒ごとの自動成長
setInterval(() => {
  if (currentUser && gameData.autoWaterLevel > 0 && gameData.growth < 100) {
    gameData.growth = Math.min(100, gameData.growth + gameData.autoWaterLevel);
    updateUI();
  }
}, 1000);

// 🏆 ランキング読み込み
async function loadRanking() {
  const q = query(collection(db, "users"), orderBy("totalHarvest", "desc"), limit(5));
  const snap = await getDocs(q);
  const list = document.getElementById("ranking-list");
  list.innerHTML = "";

  snap.forEach((doc) => {
    const d = doc.data();
    const li = document.createElement("li");
    li.textContent = `[Lv.${d.level || 1}] ${d.displayName} ： ${d.totalHarvest} 個`;
    list.appendChild(li);
  });
}
