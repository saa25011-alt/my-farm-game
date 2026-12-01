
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

// かわいいSVGキャラクター定義（4種類）
const AVATARS = {
  girl: {
    name: "麦わらガール",
    svg: `<svg viewBox="0 0 100 100" width="100%" height="100%">
      <circle cx="50" cy="55" r="32" fill="#ffe0b2"/>
      <path d="M15 42 Q50 10 85 42 Z" fill="#fdd835" stroke="#f57f17" stroke-width="3"/>
      <rect x="25" y="36" width="50" height="7" rx="3" fill="#e53935"/>
      <circle cx="39" cy="54" r="4" fill="#3e2723"/>
      <circle cx="61" cy="54" r="4" fill="#3e2723"/>
      <circle cx="33" cy="61" r="4" fill="#ff8a80" opacity="0.7"/>
      <circle cx="67" cy="61" r="4" fill="#ff8a80" opacity="0.7"/>
      <path d="M44 64 Q50 70 56 64" stroke="#3e2723" stroke-width="3" fill="none" stroke-linecap="round"/>
    </svg>`
  },
  boy: {
    name: "元気ボーイ",
    svg: `<svg viewBox="0 0 100 100" width="100%" height="100%">
      <circle cx="50" cy="55" r="32" fill="#ffe0b2"/>
      <path d="M20 42 C20 18, 80 18, 80 42 Z" fill="#43a047"/>
      <rect x="20" y="38" width="65" height="6" rx="3" fill="#2e7d32"/>
      <circle cx="39" cy="54" r="4.5" fill="#212121"/>
      <circle cx="61" cy="54" r="4.5" fill="#212121"/>
      <path d="M42 63 Q50 72 58 63" stroke="#212121" stroke-width="3" fill="none" stroke-linecap="round"/>
    </svg>`
  },
  bear: {
    name: "くまさん農家",
    svg: `<svg viewBox="0 0 100 100" width="100%" height="100%">
      <circle cx="26" cy="28" r="12" fill="#8d6e63"/>
      <circle cx="74" cy="28" r="12" fill="#8d6e63"/>
      <circle cx="50" cy="55" r="34" fill="#8d6e63"/>
      <ellipse cx="50" cy="63" rx="14" ry="10" fill="#d7ccc8"/>
      <circle cx="50" cy="59" r="4" fill="#3e2723"/>
      <circle cx="37" cy="48" r="4" fill="#212121"/>
      <circle cx="63" cy="48" r="4" fill="#212121"/>
      <path d="M45 66 Q50 71 55 66" stroke="#3e2723" stroke-width="2.5" fill="none"/>
    </svg>`
  },
  bunny: {
    name: "うさぎパティシエ",
    svg: `<svg viewBox="0 0 100 100" width="100%" height="100%">
      <ellipse cx="36" cy="24" rx="8" ry="20" fill="#fff" stroke="#f48fb1" stroke-width="3"/>
      <ellipse cx="64" cy="24" rx="8" ry="20" fill="#fff" stroke="#f48fb1" stroke-width="3"/>
      <circle cx="50" cy="58" r="32" fill="#fff" stroke="#f8bbd0" stroke-width="3"/>
      <circle cx="38" cy="55" r="4" fill="#ad1457"/>
      <circle cx="62" cy="55" r="4" fill="#ad1457"/>
      <circle cx="32" cy="62" r="4.5" fill="#f48fb1"/>
      <circle cx="68" cy="62" r="4.5" fill="#f48fb1"/>
      <path d="M46 65 Q50 69 54 65" stroke="#ad1457" stroke-width="2.5" fill="none"/>
    </svg>`
  }
};

// ★全16種類の野菜＆果物リスト（レベルごとに2種類ずつ解放！）
const CROPS = {
  // Lv.1 初期から植えられる基本野菜
  tomato:   { name: "トマト",       unlockLv: 1, seedUnitCost: 0,   sellUnitPrice: 25,   expPerUnit: 5,   emoji: "🍅" },
  carrot:   { name: "にんじん",     unlockLv: 1, seedUnitCost: 8,   sellUnitPrice: 40,   expPerUnit: 7,   emoji: "🥕" },
  
  // Lv.2 解放
  potato:   { name: "じゃがいも",   unlockLv: 2, seedUnitCost: 15,  sellUnitPrice: 60,   expPerUnit: 10,  emoji: "🥔" },
  onion:    { name: "たまねぎ",     unlockLv: 2, seedUnitCost: 22,  sellUnitPrice: 80,   expPerUnit: 12,  emoji: "🧅" },

  // Lv.3 解放
  corn:     { name: "とうもろこし", unlockLv: 3, seedUnitCost: 35,  sellUnitPrice: 115,  expPerUnit: 15,  emoji: "🌽" },
  eggplant: { name: "なす",         unlockLv: 3, seedUnitCost: 45,  sellUnitPrice: 145,  expPerUnit: 18,  emoji: "🍆" },

  // Lv.4 解放
  cucumber: { name: "きゅうり",     unlockLv: 4, seedUnitCost: 60,  sellUnitPrice: 185,  expPerUnit: 22,  emoji: "🥒" },
  broccoli: { name: "ブロッコリー", unlockLv: 4, seedUnitCost: 80,  sellUnitPrice: 240,  expPerUnit: 26,  emoji: "🥦" },

  // Lv.5 解放
  pepper:   { name: "ピーマン",     unlockLv: 5, seedUnitCost: 100, sellUnitPrice: 290,  expPerUnit: 30,  emoji: "🫑" },
  garlic:   { name: "にんにく",     unlockLv: 5, seedUnitCost: 130, sellUnitPrice: 370,  expPerUnit: 35,  emoji: "🧄" },

  // Lv.6 解放
  sweetpotato: { name: "さつまいも", unlockLv: 6, seedUnitCost: 160, sellUnitPrice: 450, expPerUnit: 42,  emoji: "🍠" },
  pumpkin:  { name: "かぼちゃ",     unlockLv: 6, seedUnitCost: 200, sellUnitPrice: 550,  expPerUnit: 50,  emoji: "🎃" },

  // Lv.7 解放（高級フルーツ野菜）
  mikan:    { name: "みかん",       unlockLv: 7, seedUnitCost: 250, sellUnitPrice: 680,  expPerUnit: 60,  emoji: "🍊" },
  ichigo:   { name: "イチゴ",       unlockLv: 7, seedUnitCost: 320, sellUnitPrice: 860,  expPerUnit: 75,  emoji: "🍓" },

  // Lv.8 解放（最高級ブランド作物）
  watermelon: { name: "大玉すいか", unlockLv: 8, seedUnitCost: 450, sellUnitPrice: 1200, expPerUnit: 95,  emoji: "🍉" },
  melon:    { name: "高級メロン",   unlockLv: 8, seedUnitCost: 650, sellUnitPrice: 1750, expPerUnit: 120, emoji: "🍈" }
};

let currentUser = null;
let selectedPlantCount = 6;

let gameData = {
  displayName: "農園主",
  avatarKey: "girl",
  level: 1,
  exp: 0,
  money: 150,
  totalHarvest: 0,
  currentCrop: "tomato",
  plantedCount: 6,
  growth: 0,
  currentCost: 0,
  autoWaterLevel: 0,
  cafeLevel: 0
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

// 9マスの畑HTMLを生成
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

// キャラ選択ボタンを生成
function renderAvatarButtons() {
  const container = document.getElementById("avatar-selector");
  container.innerHTML = "";
  Object.keys(AVATARS).forEach((key) => {
    const btn = document.createElement("button");
    btn.className = "avatar-choice";
    btn.innerHTML = `<div style="width:40px;height:40px;">${AVATARS[key].svg}</div><span>${AVATARS[key].name}</span>`;
    btn.onclick = async () => {
      gameData.avatarKey = key;
      updateUI();
      await saveGameData();
      say(`${AVATARS[key].name}に交代したよ！`);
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
    // 万が一存在しない作物キーが保存されていた場合の安全対策
    if (!CROPS[gameData.currentCrop]) {
      gameData.currentCrop = "tomato";
    }
  } else {
    gameData.displayName = currentUser.displayName || "農園主";
    await saveGameData();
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
  say(`名前を「${name}」にしたよ！`);
});

// 植える個数スライダー
const countRange = document.getElementById("plant-count-range");
countRange.addEventListener("input", (e) => {
  selectedPlantCount = Number(e.target.value);
  document.getElementById("plant-count-label").textContent = selectedPlantCount;
  renderSeedList();
});

// 全16種類の種リスト描画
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
          <small>種代: ${totalSeedCost}円 ／ 売上: ${totalSell}円</small>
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

// 画面全体の更新
function updateUI() {
  const crop = CROPS[gameData.currentCrop] || CROPS.tomato;
  const avatarObj = AVATARS[gameData.avatarKey] || AVATARS.girl;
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

  // 農園カフェの解放状態（Lv.3以上）
  const cafeCard = document.getElementById("cafe-section");
  const cafeBadge = document.getElementById("cafe-status-badge");
  if (gameData.level >= 3) {
    cafeCard.classList.remove("locked");
    cafeBadge.className = "badge open";
    cafeBadge.textContent = "✨ OPEN可能";
    document.getElementById("cafe-locked-msg").style.display = "none";
    document.getElementById("cafe-unlocked-area").style.display = "block";
    document.getElementById("cafe-level").textContent = gameData.cafeLevel;
    document.getElementById("cafe-income").textContent = gameData.cafeLevel * 15;
    document.getElementById("cafe-cost").textContent = (gameData.cafeLevel + 1) * 500;
  }

  renderSeedList();
}

function say(text) {
  document.getElementById("speech-bubble").textContent = text;
}

// 畑エフェクト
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

// 🧺 収穫＆レベルアップ判定
document.getElementById("harvest-btn").addEventListener("click", async () => {
  if (gameData.growth < 100) return;
  const crop = CROPS[gameData.currentCrop];
  const count = gameData.plantedCount;
  const spent = gameData.currentCost;
  const earned = crop.sellUnitPrice * count;
  const profit = earned - spent;
  const gainedExp = crop.expPerUnit * count;

  gameData.money += earned;
  gameData.totalHarvest += count;
  gameData.exp += gainedExp;
  gameData.growth = 0;
  gameData.currentCost = 0;

  let leveledUp = false;
  while (gameData.exp >= gameData.level * 100) {
    gameData.exp -= gameData.level * 100;
    gameData.level += 1;
    leveledUp = true;
  }

  document.getElementById("modal-crop-emoji").textContent = crop.emoji;
  document.getElementById("modal-title").textContent =
    `${crop.name}を ${count}個 収穫！` + (leveledUp ? ` 🎉Lv.${gameData.level}にアップ！` : "");
  document.getElementById("modal-count").textContent = `${count} 個`;
  document.getElementById("modal-spent").textContent = `-${spent} 円`;
  document.getElementById("modal-earned").textContent = `+${earned} 円`;
  document.getElementById("modal-exp").textContent = `+${gainedExp} EXP`;

  const profitEl = document.getElementById("modal-profit");
  profitEl.textContent = (profit >= 0 ? `+${profit} 円` : `${profit} 円`);
  profitEl.className = (profit >= 0 ? "plus" : "minus");

  document.getElementById("harvest-modal").style.display = "flex";

  updateUI();
  await saveGameData();
  await loadRanking();
});

document.getElementById("close-modal-btn").addEventListener("click", () => {
  document.getElementById("harvest-modal").style.display = "none";
  say("次の種をまこう！");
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

// ☕ カフェ開店・改装
document.getElementById("upgrade-cafe-btn").addEventListener("click", async () => {
  const cost = (gameData.cafeLevel + 1) * 500;
  if (gameData.money < cost) {
    say(`💦 カフェの改装費が足りないよ！（${cost}円必要）`);
    return;
  }
  gameData.money -= cost;
  gameData.cafeLevel += 1;
  say(`☕ 農園カフェが Lv.${gameData.cafeLevel} にパワーアップ！`);
  updateUI();
  await saveGameData();
});

// ⏱️ 1秒ごとの自動処理
setInterval(() => {
  if (!currentUser) return;
  let changed = false;

  if (gameData.autoWaterLevel > 0 && gameData.growth < 100) {
    gameData.growth = Math.min(100, gameData.growth + gameData.autoWaterLevel);
    changed = true;
  }

  if (gameData.cafeLevel > 0) {
    gameData.money += gameData.cafeLevel * 15;
    changed = true;
  }

  if (changed) updateUI();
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
