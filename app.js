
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

// 作物のデータ設定（1回の収穫で6個とれる設定）
const CROPS = {
  tomato: { name: "トマト", seedCost: 0, sellPrice: 120, harvestCount: 6, emoji: "🍅" },
  mikan:  { name: "みかん", seedCost: 200, sellPrice: 500, harvestCount: 6, emoji: "🍊" },
  ichigo: { name: "イチゴ", seedCost: 800, sellPrice: 2200, harvestCount: 6, emoji: "🍓" }
};

let currentUser = null;
let gameData = {
  displayName: "農園主",
  avatar: "👨‍🌾",
  money: 100,
  totalHarvest: 0,
  currentCrop: "tomato",
  growth: 0,
  currentCost: 0, // 今回の収穫までにかかったお金（種代＋肥料代）
  autoWaterLevel: 0
};

const loginSection = document.getElementById("login-section");
const gameSection = document.getElementById("game-section");

// ログイン・ログアウト
document.getElementById("login-btn").addEventListener("click", () => {
  signInWithPopup(auth, provider).catch((error) => alert("ログインエラー: " + error.message));
});
document.getElementById("logout-btn").addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, async (user) => {
  if (user) {
    currentUser = user;
    loginSection.style.display = "none";
    gameSection.style.display = "block";
    await loadGameData();
    await loadRanking();
  } else {
    currentUser = null;
    loginSection.style.display = "block";
    gameSection.style.display = "none";
  }
});

// データ読み込み
async function loadGameData() {
  const docRef = doc(db, "users", currentUser.uid);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    // 既存データに新しい項目がない場合も安全に読み込む
    gameData = { ...gameData, ...docSnap.data() };
  } else {
    gameData.displayName = currentUser.displayName || "農園主";
    await saveGameData();
  }
  document.getElementById("nickname-input").value = gameData.displayName;
  updateUI();
}

// データ保存
async function saveGameData() {
  if (!currentUser) return;
  const docRef = doc(db, "users", currentUser.uid);
  await setDoc(docRef, gameData);
}

// ニックネーム保存
document.getElementById("save-profile-btn").addEventListener("click", async () => {
  const newName = document.getElementById("nickname-input").value.trim();
  if (!newName) {
    alert("ニックネームを入力してね！");
    return;
  }
  gameData.displayName = newName;
  updateUI();
  await saveGameData();
  await loadRanking();
  showMessage(`ニックネームを「${newName}」に変更したよ！`);
});

// キャラ（アバター）選択
window.selectAvatar = async (emoji) => {
  gameData.avatar = emoji;
  updateUI();
  await saveGameData();
  await loadRanking();
  showMessage(`キャラクターを ${emoji} に変更したよ！`);
};

// 画面全体の更新
function updateUI() {
  const crop = CROPS[gameData.currentCrop];

  // プロフィール＆ステータス
  document.getElementById("display-nickname").textContent = gameData.displayName;
  document.getElementById("current-avatar").textContent = gameData.avatar;
  document.getElementById("farmer-on-field").textContent = gameData.avatar;
  document.getElementById("money").textContent = gameData.money;
  document.getElementById("total-harvest").textContent = gameData.totalHarvest;
  document.getElementById("auto-level").textContent = gameData.autoWaterLevel;
  document.getElementById("auto-cost").textContent = (gameData.autoWaterLevel + 1) * 150;

  // 畑のタイトル・ゲージ・費用
  document.getElementById("crop-title").textContent = `${crop.emoji} ${crop.name}畑`;
  document.getElementById("growth-text").textContent = Math.floor(gameData.growth);
  document.getElementById("growth-bar").style.width = `${gameData.growth}%`;
  document.getElementById("current-cost").textContent = gameData.currentCost || 0;

  // 6マスの畑の見た目を成長度に合わせて変える
  let cellEmoji = "🌱";
  if (gameData.growth >= 100) {
    cellEmoji = crop.emoji;
  } else if (gameData.growth >= 40) {
    cellEmoji = "🌿";
  }

  const cells = document.querySelectorAll(".soil-cell");
  cells.forEach((cell) => {
    cell.textContent = cellEmoji;
  });

  document.getElementById("harvest-btn").disabled = (gameData.growth < 100);
}

// 畑のエフェクト演出（水やり・肥料）
function animateField(effectClass) {
  const cells = document.querySelectorAll(".soil-cell");
  cells.forEach((cell) => {
    cell.classList.add(effectClass);
    setTimeout(() => cell.classList.remove(effectClass), 250);
  });
}

function showMessage(msg) {
  document.getElementById("message-text").textContent = msg;
}

// 💧 水やりボタン
document.getElementById("water-btn").addEventListener("click", () => {
  if (gameData.growth >= 100) return;
  gameData.growth = Math.min(100, gameData.growth + 10);
  animateField("watered");
  showMessage("💧 畑全体に水をまいた！すくすく育っている！");
  updateUI();
});

// ✨ 肥料ボタン
document.getElementById("fertilizer-btn").addEventListener("click", () => {
  if (gameData.growth >= 100) return;
  if (gameData.money < 50) {
    showMessage("お金が足りません！（50円必要）");
    return;
  }
  gameData.money -= 50;
  gameData.currentCost = (gameData.currentCost || 0) + 50; // かかった費用に記録
  gameData.growth = Math.min(100, gameData.growth + 30);
  animateField("fertilized");
  showMessage("✨ 栄養満点の肥料をまいた！（費用 +50円）");
  updateUI();
});

// 🧺 収穫ボタン（リザルト演出モーダルを表示！）
document.getElementById("harvest-btn").addEventListener("click", async () => {
  if (gameData.growth < 100) return;
  const crop = CROPS[gameData.currentCrop];

  const count = crop.harvestCount;
  const spent = gameData.currentCost || 0;
  const earned = crop.sellPrice;
  const profit = earned - spent;

  // データ更新
  gameData.money += earned;
  gameData.totalHarvest += count;
  gameData.growth = 0;
  gameData.currentCost = 0; // 次の育成のために費用リセット

  // モーダルに結果をセットして表示
  document.getElementById("modal-crop-emoji").textContent = crop.emoji;
  document.getElementById("modal-title").textContent = `${crop.name}を ${count}個 収穫！`;
  document.getElementById("modal-count").textContent = `${count} 個`;
  document.getElementById("modal-spent").textContent = `-${spent} 円`;
  document.getElementById("modal-earned").textContent = `+${earned} 円`;
  
  const profitEl = document.getElementById("modal-profit");
  profitEl.textContent = (profit >= 0 ? `+${profit} 円` : `${profit} 円`);
  profitEl.className = (profit >= 0 ? "plus" : "minus");

  document.getElementById("harvest-modal").style.display = "flex";

  updateUI();
  await saveGameData();
  await loadRanking();
});

// リザルト画面を閉じる
document.getElementById("close-modal-btn").addEventListener("click", () => {
  document.getElementById("harvest-modal").style.display = "none";
  showMessage("次の作物を育てよう！");
});

// 🌱 種を植える
window.plantCrop = async (cropKey) => {
  const crop = CROPS[cropKey];
  if (gameData.money < crop.seedCost) {
    showMessage(`種代が足りません！（${crop.seedCost}円必要）`);
    return;
  }
  gameData.money -= crop.seedCost;
  gameData.currentCrop = cropKey;
  gameData.growth = 0;
  gameData.currentCost = crop.seedCost; // 種代を今回の費用に記録
  showMessage(`${crop.emoji} ${crop.name}の種を6マスにまきました！（種代 ${crop.seedCost}円）`);
  updateUI();
  await saveGameData();
};

// 🚿 自動水やり機の強化
document.getElementById("buy-auto-btn").addEventListener("click", async () => {
  const cost = (gameData.autoWaterLevel + 1) * 150;
  if (gameData.money < cost) {
    showMessage(`お金が足りません！（${cost}円必要）`);
    return;
  }
  gameData.money -= cost;
  gameData.autoWaterLevel += 1;
  showMessage(`自動水やり機が Lv.${gameData.autoWaterLevel} になった！`);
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

// 🏆 ランキングの読み込み（キャラアイコンも表示！）
async function loadRanking() {
  const q = query(collection(db, "users"), orderBy("totalHarvest", "desc"), limit(5));
  const querySnapshot = await getDocs(q);
  const rankingList = document.getElementById("ranking-list");
  rankingList.innerHTML = "";

  querySnapshot.forEach((doc) => {
    const data = doc.data();
    const avatar = data.avatar || "👨‍🌾";
    const li = document.createElement("li");
    li.textContent = `${avatar} ${data.displayName} ： ${data.totalHarvest} 個`;
    rankingList.appendChild(li);
  });
}
