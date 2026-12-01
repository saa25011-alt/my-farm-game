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

// Firebase初期化
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

// 作物のデータ設定
const CROPS = {
  tomato: { name: "トマト", seedCost: 0, sellPrice: 100, emoji: "🍅" },
  mikan:  { name: "みかん", seedCost: 200, sellPrice: 450, emoji: "🍊" },
  ichigo: { name: "イチゴ", seedCost: 800, sellPrice: 2000, emoji: "🍓" }
};

// ゲームの現在データ
let currentUser = null;
let gameData = {
  displayName: "名無しの農園主",
  money: 100,
  totalHarvest: 0,
  currentCrop: "tomato",
  growth: 0,
  autoWaterLevel: 0
};

// 画面要素の取得
const loginSection = document.getElementById("login-section");
const gameSection = document.getElementById("game-section");

// ログインボタン
document.getElementById("login-btn").addEventListener("click", () => {
  signInWithPopup(auth, provider).catch((error) => {
    alert("ログインエラー: " + error.message);
  });
});

// ログアウトボタン
document.getElementById("logout-btn").addEventListener("click", () => {
  signOut(auth);
});

// ログイン状態の監視
onAuthStateChanged(auth, async (user) => {
  if (user) {
    currentUser = user;
    loginSection.style.display = "none";
    gameSection.style.display = "block";
    document.getElementById("user-name").textContent = user.displayName + " の農園";
    
    // Firestoreからデータを読み込む
    await loadGameData();
    await loadRanking();
  } else {
    currentUser = null;
    loginSection.style.display = "block";
    gameSection.style.display = "none";
  }
});

// データの読み込み
async function loadGameData() {
  const docRef = doc(db, "users", currentUser.uid);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    gameData = docSnap.data();
  } else {
    // 初回ログイン時は初期データを作成して保存
    gameData.displayName = currentUser.displayName || "農園主";
    await saveGameData();
  }
  updateUI();
}

// データの保存
async function saveGameData() {
  if (!currentUser) return;
  const docRef = doc(db, "users", currentUser.uid);
  await setDoc(docRef, gameData);
}

// 画面の更新
function updateUI() {
  const crop = CROPS[gameData.currentCrop];
  document.getElementById("money").textContent = gameData.money;
  document.getElementById("total-harvest").textContent = gameData.totalHarvest;
  document.getElementById("auto-level").textContent = gameData.autoWaterLevel;
  document.getElementById("auto-cost").textContent = (gameData.autoWaterLevel + 1) * 150;

  document.getElementById("crop-title").textContent = `${crop.name}を育成中`;
  document.getElementById("growth-text").textContent = Math.floor(gameData.growth);
  document.getElementById("growth-bar").style.width = `${gameData.growth}%`;

  // 成長度に合わせて絵文字を変化させる
  const emojiEl = document.getElementById("crop-emoji");
  if (gameData.growth < 40) {
    emojiEl.textContent = "🌱";
  } else if (gameData.growth < 100) {
    emojiEl.textContent = "🌿";
  } else {
    emojiEl.textContent = crop.emoji;
  }

  // 100%になったら収穫ボタンを有効化
  document.getElementById("harvest-btn").disabled = (gameData.growth < 100);
}

// メッセージ表示
function showMessage(msg) {
  document.getElementById("message-text").textContent = msg;
}

// 💧 水やりボタン
document.getElementById("water-btn").addEventListener("click", () => {
  if (gameData.growth >= 100) return;
  gameData.growth = Math.min(100, gameData.growth + 10);
  showMessage("水をあげた！すくすく育っている！");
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
  gameData.growth = Math.min(100, gameData.growth + 30);
  showMessage("栄養満点の肥料をあげた！");
  updateUI();
});

// 🧺 収穫ボタン（ここでFirestoreに保存！）
document.getElementById("harvest-btn").addEventListener("click", async () => {
  if (gameData.growth < 100) return;
  const crop = CROPS[gameData.currentCrop];
  
  gameData.money += crop.sellPrice;
  gameData.totalHarvest += 1;
  gameData.growth = 0;

  showMessage(`${crop.name}を収穫！ +${crop.sellPrice}円ゲット！`);
  updateUI();
  await saveGameData();
  await loadRanking();
});

// 🌱 種を植える（HTMLのonclickから呼ぶためにwindowに登録）
window.plantCrop = async (cropKey) => {
  const crop = CROPS[cropKey];
  if (gameData.money < crop.seedCost) {
    showMessage(`種代が足りません！（${crop.seedCost}円必要）`);
    return;
  }
  gameData.money -= crop.seedCost;
  gameData.currentCrop = cropKey;
  gameData.growth = 0;
  showMessage(`${crop.name}の種をまきました！`);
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

// ⏱️ 1秒ごとの自動成長タイマー
setInterval(() => {
  if (currentUser && gameData.autoWaterLevel > 0 && gameData.growth < 100) {
    gameData.growth = Math.min(100, gameData.growth + gameData.autoWaterLevel);
    updateUI();
  }
}, 1000);

// 🏆 ランキングの読み込み
async function loadRanking() {
  const q = query(collection(db, "users"), orderBy("totalHarvest", "desc"), limit(5));
  const querySnapshot = await getDocs(q);
  const rankingList = document.getElementById("ranking-list");
  rankingList.innerHTML = "";

  querySnapshot.forEach((doc) => {
    const data = doc.data();
    const li = document.createElement("li");
    li.textContent = `${data.displayName} ： ${data.totalHarvest} 個`;
    rankingList.appendChild(li);
  });
}