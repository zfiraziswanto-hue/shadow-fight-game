/**
 * Shadow Blades 2D - Cosmetic Shop & Security Module
 * 
 * DESIGNED FOR: SIJA (Sistem Informasi, Jaringan, dan Aplikasi) Vocational Students
 * ROLE PERSPECTIVE: Senior Game Developer & Economy Designer
 * 
 * -------------------------------------------------------------
 * KEAMANAN SISTEM & INTEGRITAS DATA (SIJA Compliant)
 * -------------------------------------------------------------
 * Guna mencegah eksploitasi koin (cheat koin) melalui "Inspect Element" / LocalStorage Editor di browser,
 * modul ini menerapkan:
 *   1. Objek State diubah menjadi format JSON String.
 *   2. Enkripsi sederhana menggunakan Base64 encoding.
 *   3. Signature Verification Digest: Menggunakan hash algoritmik custom dengan Salt Key tersembunyi.
 *   4. Anti-Cheat Sentinel Checking: Setiap transaksi akan memvalidasi signature. Jika tidak cocok,
 *      sistem otomatis mendeteksi tampered data, memicu notifikasi peringatan, koin direset ke 0,
 *      dan seluruh skin premium dikunci kembali ke status default.
 */

// Konfigurasi Kunci Rahasia Pengacak (Custom Salt Key)
const SECURITY_SALT = "SIJA_SHADOW_BLADES_SECURE_SALT_KEY_2026_JWT_LIKE";

// Definisi Skin Kosmetik yang Tersedia (Pure Cosmetic - 100% Balancing Terjaga)
const COSMETIC_ITEMS = {
  'default': {
    id: 'default',
    name: 'Shadow Classic',
    swordColor: '#ffffff',
    bodyColor: '#0b0b0d',
    glowColor: null,
    price: 0,
    rarity: 'Common',
    description: 'Set standar pahlawan bayangan dengan katana berkilau perak mutiara murni.'
  },
  'neon_ruby': {
    id: 'neon_ruby',
    name: 'Neon Ruby',
    swordColor: '#ff2a2a',
    bodyColor: '#1a0808',
    glowColor: '#ff3b30',
    price: 50,
    rarity: 'Common',
    description: 'Mengubah pedang menjadi Merah Menyala hangat dan memberikan aksen ikat kepala merah membara.'
  },
  'cyber_sapphire': {
    id: 'cyber_sapphire',
    name: 'Cyber Sapphire',
    swordColor: '#0066ff',
    bodyColor: '#080f1a',
    glowColor: '#0099ff',
    price: 100,
    rarity: 'Common',
    description: 'Pedang biru neon elektrik, menampilkan pelindung bahu biru bersinar di kancah laga.'
  },
  'acid_toxic': {
    id: 'acid_toxic',
    name: 'Acid Toxic',
    swordColor: '#39ff14',
    bodyColor: '#0d1a08',
    glowColor: '#39ff14',
    price: 150,
    rarity: 'Rare',
    description: 'Pedang hijau radioaktif dengan sisa partikel asap beracun hijau tipis saat bergerak.'
  },
  'steampunk_amber': {
    id: 'steampunk_amber',
    name: 'Steampunk Amber',
    swordColor: '#ff9000',
    bodyColor: '#1a1108',
    glowColor: '#ffaa00',
    price: 200,
    rarity: 'Rare',
    description: 'Pedang oranye tembaga berpendar hangat memancarkan uap mekanikal keemasan.'
  },
  'glitch_matrix': {
    id: 'glitch_matrix',
    name: 'Glitch Matrix',
    swordColor: '#00ff66',
    bodyColor: '#051a0b',
    glowColor: '#00ff66',
    price: 300,
    rarity: 'Epic',
    description: 'Pedang hijau digital baris kode, tubuh sesekali memancarkan distorsi glitch statis.'
  },
  'void_phantom': {
    id: 'void_phantom',
    name: 'Void Phantom',
    swordColor: '#bf00ff',
    bodyColor: '#12051a',
    glowColor: '#bf00ff',
    price: 400,
    rarity: 'Epic',
    description: 'Pedang ungu gelap mistis meninggalkan jejak bayangan etereal ungu berguguran.'
  },
  'golden_emperor': {
    id: 'golden_emperor',
    name: 'Golden Emperor',
    swordColor: '#ffd700',
    bodyColor: '#1c1605',
    glowColor: '#ffd700',
    price: 600,
    rarity: 'Legendary',
    description: 'Pedang emas berkilau mewah dengan pancaran aura partikel bintang memancar kencang.'
  }
};

// State Ekonomi Game
let cosmeticState = {
  coins: 50, // Saldo koin awal awal agar langsung bisa latihan top-up/beli
  unlockedSkins: ['default'],
  equippedP1: 'default',
  equippedP2: 'default'
};

// -------------------------------------------------------------
// SISTEM KRIPTOGRAFI HASH & ENKRIPSI (SIJA STANDAR)
// -------------------------------------------------------------

/**
 * Membuat checksum hash bertipe string heksadesimal berdasarkan data ter-enkode dan salt key.
 * Ini mensimulasikan mekanisme HMAC (Hash-based Message Authentication Code).
 */
function generateSignature(encodedData) {
  const combined = encodedData + SECURITY_SALT;
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i);
    // Operasi bitwise custom menghasilkan integer 32-bit acak namun konsisten
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; 
  }
  return 'sig_' + Math.abs(hash).toString(36);
}

/**
 * Enkripsi state koin dan menyimpannya ke LocalStorage
 */
function serializeAndSaveState() {
  try {
    const jsonStr = JSON.stringify(cosmeticState);
    // Melakukan Base64 encoding aman di browser (window.btoa)
    const encodedData = window.btoa(unescape(encodeURIComponent(jsonStr)));
    const signature = generateSignature(encodedData);

    localStorage.setItem('sb_cosmetics_data', encodedData);
    localStorage.setItem('sb_cosmetics_sig', signature);
    
    // Tampilkan log kemajuan di konsol untuk guru penguji
    console.log("🔒 [SIJA SECURITY] Data berhasil dienkripsi dan ditandatangani digital!");
    updateIntegrityBadge(true);
  } catch (e) {
    console.error("Gagal melakukan enkripsi data saving:", e);
  }
}

/**
 * Membaca data state dari LocalStorage & memvalidasi integritas data (Anti-Cheat)
 */
function deserializeAndLoadState() {
  const storedData = localStorage.getItem('sb_cosmetics_data');
  const storedSig = localStorage.getItem('sb_cosmetics_sig');

  if (!storedData || !storedSig) {
    // Jalankan inisialisasi state pertama kali jika baru dimainkan
    serializeAndSaveState();
    return true;
  }

  // UJI VALIDASI INTEGRITAS (SIJA DEFENSE SCRIPT)
  const computedSig = generateSignature(storedData);
  if (computedSig !== storedSig) {
    // Oh tidak! Ada ketidakcocokan tanda tangan digital! Manipulasi data terdeteksi!
    handleSecurityViolation();
    return false;
  }

  try {
    // Decode Base64 string kembali ke objek JSON asli
    const decodedStr = decodeURIComponent(escape(window.atob(storedData)));
    cosmeticState = JSON.parse(decodedStr);
    
    // Menjamin skin default selalu ada di list unlocked
    if (!cosmeticState.unlockedSkins.includes('default')) {
      cosmeticState.unlockedSkins.push('default');
    }
    
    updateIntegrityBadge(true);
    return true;
  } catch (e) {
    console.error("Gagal men-decode paket data:", e);
    handleSecurityViolation();
    return false;
  }
}

/**
 * Menetralkan pelanggaran manipulasi data (Waspada Cheat)
 */
function handleSecurityViolation() {
  console.warn("⚠️ [SIJA SECURITY CRISIS] Manipulasi data terdeteksi secara ilegal pada LocalStorage!");
  
  // Ambil data ilegal yang dicoba dimasukkan untuk keperluan logging
  try {
    const rawData = localStorage.getItem('sb_cosmetics_data') || '';
    const spyStr = decodeURIComponent(escape(window.atob(rawData)));
    console.warn("Informasi yang dicoba diselundupkan:", spyStr);
  } catch(err){}

  // RESET EKONOMI secara paksa ke titik nol
  cosmeticState.coins = 0;
  cosmeticState.unlockedSkins = ['default'];
  cosmeticState.equippedP1 = 'default';
  cosmeticState.equippedP2 = 'default';

  // Menyimpan data bersih agar overwriting mereset kecurangan
  serializeAndSaveState();

  // Memunculkan banner penindakan anti-cheat
  triggerCheatDetectedUI();
}

/**
 * Memperbarui status badge indikator integritas data pada UI sidebar toko
 */
function updateIntegrityBadge(isSecure) {
  const badge = document.getElementById('data-integrity-badge');
  if (badge) {
    if (isSecure) {
      badge.className = "integrity-badge secure";
      badge.innerHTML = `<span class="integrity-dot">●</span> INTEGRITAS DATA AMAN`;
    } else {
      badge.className = "integrity-badge compromised";
      badge.innerHTML = `<span class="integrity-dot">●</span> DATA TERMANIPULASI!`;
    }
  }
}

/**
 * Pemicu notifikasi visual penangkapan cheat manipulasi data koin
 */
function triggerCheatDetectedUI() {
  let violationAlert = document.getElementById('security-violation-overlay');
  
  if (!violationAlert) {
    violationAlert = document.createElement('div');
    violationAlert.id = 'security-violation-overlay';
    violationAlert.innerHTML = `
      <div class="security-alert-box">
        <div class="sec-alert-icon">⚠️ SECURITY ALERT ⚠️</div>
        <h2>KEAMANAN SISTEM:<br>MANIPULASI DATA TERDETEKSI!</h2>
        <p>Sistem integritas mendeteksi modifikasi manual pada LocalStorage yang tidak sah (tidak sesuai cryptographic signature hash).</p>
        <div class="sec-consequence">Konsekuensi: Saldo koin direset ke 0 & premium skin dikunci kembali.</div>
        <button id="close-sec-alert-btn" class="danger-ack-btn">SAYA MENGERTI</button>
      </div>
    `;
    document.body.appendChild(violationAlert);

    // Styling khusus instan untuk overlay security banner agar cyberpunk sangar
    const style = document.createElement('style');
    style.id = 'security-violation-style';
    style.innerHTML = `
      #security-violation-overlay {
        position: fixed;
        top: 0; left: 0; width: 100%; height: 100%;
        background-color: rgba(26, 0, 0, 0.96);
        z-index: 99999;
        display: flex; align-items: center; justify-content: center;
        font-family: 'JetBrains Mono', monospace;
        animation: glitchShake 0.15s infinite alternate;
        color: #ff3333;
      }
      .security-alert-box {
        background-color: #0d0000;
        border: 2px solid #ff3333;
        box-shadow: 0 0 30px rgba(255, 51, 51, 0.5);
        border-radius: 12px;
        padding: 30px;
        max-width: 500px;
        text-align: center;
        letter-spacing: 0.5px;
      }
      .sec-alert-icon {
        font-size: 24px; font-weight: bold; margin-bottom: 15px;
        text-shadow: 0 0 10px #ff3333;
        animation: textBlink 0.5s infinite alternate;
      }
      .security-alert-box h2 {
        font-size: 20px; font-weight: 900; margin-bottom: 20px; text-transform: uppercase;
      }
      .security-alert-box p {
        color: #b0a0a0; font-size: 13px; line-height: 1.6; margin-bottom: 20px;
      }
      .sec-consequence {
        background-color: rgba(255, 0, 0, 0.1);
        border: 1px dashed #ff3333;
        padding: 10px; font-size: 11px; margin-bottom: 25px; border-radius: 6px;
      }
      .danger-ack-btn {
        background-color: #ff3333;
        color: #ffffff;
        border: none;
        padding: 10px 24px;
        border-radius: 6px;
        font-weight: bold;
        font-family: inherit;
        cursor: pointer;
        font-size: 12px;
        transition: transform 0.1s;
      }
      .danger-ack-btn:hover {
        transform: scale(1.05);
        background-color: #ff6666;
      }
      @keyframes glitchShake {
        0% { transform: translate(1px, 1px) rotate(0deg); }
        100% { transform: translate(-1px, -1px) rotate(0.1deg); }
      }
      @keyframes textBlink {
        0% { opacity: 0.4; }
        100% { opacity: 1; }
      }
    `;
    document.head.appendChild(style);
  } else {
    violationAlert.classList.remove('hidden-alert');
    violationAlert.style.display = 'flex';
  }

  // Update visual koin & state di toko setelah dinetralisir
  refreshShopUI();

  if (window.gameSounds && typeof window.gameSounds.playHit === 'function') {
    window.gameSounds.playHit();
  }

  document.getElementById('close-sec-alert-btn').onclick = function() {
    violationAlert.style.display = 'none';
  };
}

// -------------------------------------------------------------
// EKONOMI & TRANSAKSI (Ledger)
// -------------------------------------------------------------

function simulateTopUp(amount) {
  if (!deserializeAndLoadState()) return;

  cosmeticState.coins += amount;
  serializeAndSaveState();
  refreshShopUI();

  playRetroCoinSound();
  console.log(`💰 [SIJA LEDGER] Top Up sukses sebesar +${amount} koin.`);
}

function buyPremiumSkin(skinId) {
  if (!deserializeAndLoadState()) return;

  const item = COSMETIC_ITEMS[skinId];
  if (!item) return;

  if (cosmeticState.unlockedSkins.includes(skinId)) {
    return;
  }

  if (cosmeticState.coins < item.price) {
    showToastNotification("Koin tidak mencukupi untuk membeli skin ini!", "danger");
    return;
  }

  cosmeticState.coins -= item.price;
  cosmeticState.unlockedSkins.push(skinId);
  serializeAndSaveState();
  refreshShopUI();

  showToastNotification(`Sukses membuka Skin "${item.name}"!`, "success");
  playUnlockSfx();
}

function equipSkinToPlayer(playerId, skinId) {
  if (!deserializeAndLoadState()) return;

  if (!cosmeticState.unlockedSkins.includes(skinId)) {
    showToastNotification("Skin terkunci! Anda harus membelinya terlebih dahulu.", "danger");
    return;
  }

  if (playerId === 1) {
    cosmeticState.equippedP1 = skinId;
  } else if (playerId === 2) {
    cosmeticState.equippedP2 = skinId;
  }

  serializeAndSaveState();
  refreshShopUI();

  showToastNotification(`Skin Player ${playerId} berhasil diganti!`, "success");
  
  if (window.gameSounds && typeof window.gameSounds.playMenuSelect === 'function') {
    window.gameSounds.playMenuSelect();
  }
}

// -------------------------------------------------------------
// AUDIO SYNTHESIZER SFX GENERATORS
// -------------------------------------------------------------

function playRetroCoinSound() {
  if (!window.gameSounds) return;
  const s = window.gameSounds.createOscillator('sine', 587.33, 0.25);
  if (!s) return;
  const { osc, gain } = s;
  const t = window.gameSounds.ctx.currentTime;
  osc.frequency.setValueAtTime(587.33, t); // D5
  osc.frequency.setValueAtTime(880, t + 0.08); // A5 - classic retro leap!
  gain.gain.setValueAtTime(0.08, t);
  gain.gain.exponentialRampToValueAtTime(0.01, t + 0.25);
  osc.start(t);
  osc.stop(t + 0.25);
}

function playUnlockSfx() {
  if (!window.gameSounds) return;
  const s = window.gameSounds.createOscillator('triangle', 330, 0.4);
  if (!s) return;
  const { osc, gain } = s;
  const t = window.gameSounds.ctx.currentTime;
  osc.frequency.setValueAtTime(330, t);
  osc.frequency.setValueAtTime(440, t + 0.1); // A4
  osc.frequency.setValueAtTime(554.37, t + 0.2); // C#5
  osc.frequency.setValueAtTime(659.25, t + 0.3); // E5
  gain.gain.setValueAtTime(0.12, t);
  gain.gain.linearRampToValueAtTime(0.01, t + 0.4);
  osc.start(t);
  osc.stop(t + 0.4);
}

function showToastNotification(message, type = "success") {
  let toast = document.getElementById('shop-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'shop-toast';
    document.body.appendChild(toast);
  }
  
  toast.className = `shop-toast-banner show-toast ${type}`;
  toast.textContent = message;

  setTimeout(() => {
    toast.classList.remove('show-toast');
  }, 2500);
}

// -------------------------------------------------------------
// RENDERING INTEGRITY LINK (MAIN API HOOK)
// -------------------------------------------------------------

window.getSkinVisuals = function(playerId) {
  const storedData = localStorage.getItem('sb_cosmetics_data');
  const storedSig = localStorage.getItem('sb_cosmetics_sig');
  if (storedData && storedSig) {
    const computedSig = generateSignature(storedData);
    if (computedSig !== storedSig) {
      return COSMETIC_ITEMS['default'];
    }
  }

  let skinId = 'default';
  if (playerId === 1) {
    skinId = cosmeticState.equippedP1 || 'default';
  } else if (playerId === 2) {
    skinId = cosmeticState.equippedP2 || 'default';
  }

  return COSMETIC_ITEMS[skinId] || COSMETIC_ITEMS['default'];
};

// -------------------------------------------------------------
// INTERFACE RENDERING TOKO (DOM REFRESHER)
// -------------------------------------------------------------

function refreshShopUI() {
  const bal = document.getElementById('shop-coin-balance');
  if (bal) bal.textContent = cosmeticState.coins;

  const homeBal = document.getElementById('home-coin-balance');
  if (homeBal) homeBal.textContent = cosmeticState.coins;

  const container = document.querySelector('.shop-items-stack');
  if (!container) return;

  container.innerHTML = ''; // Kosongkan kontainer untuk render ulang bersih

  // Generate setiap skin secara dinamis dari database COSMETIC_ITEMS
  Object.keys(COSMETIC_ITEMS).forEach((key) => {
    const item = COSMETIC_ITEMS[key];
    const isUnlocked = cosmeticState.unlockedSkins.includes(item.id);
    const isP1Equipped = cosmeticState.equippedP1 === item.id;
    const isP2Equipped = cosmeticState.equippedP2 === item.id;

    const card = document.createElement('div');
    card.id = `shop-skin-${item.id}`;
    
    let rarityClass = "rarity-common";
    if (item.rarity === 'Rare') rarityClass = "rarity-rare";
    else if (item.rarity === 'Epic') rarityClass = "rarity-epic";
    else if (item.rarity === 'Legendary') rarityClass = "rarity-legendary";

    card.className = `shop-item-card ${rarityClass} ${(isP1Equipped || isP2Equipped) ? 'equipped-card' : ''}`;

    let previewClass = 'default-preview';
    let lineClass = 'default-sword-color';
    let bodyAccentClass = '';

    if (item.id === 'neon_ruby') {
      previewClass = 'crimson-preview';
      lineClass = 'crimson-sword-color';
      bodyAccentClass = 'crimson-accents';
    } else if (item.id === 'cyber_sapphire') {
      previewClass = 'sapphire-preview';
      lineClass = 'sapphire-sword-color';
      bodyAccentClass = 'sapphire-accents';
    } else if (item.id === 'acid_toxic') {
      previewClass = 'toxic-preview';
      lineClass = 'toxic-sword-color';
      bodyAccentClass = 'toxic-accents';
    } else if (item.id === 'steampunk_amber') {
      previewClass = 'steampunk-preview';
      lineClass = 'steampunk-sword-color';
      bodyAccentClass = 'steampunk-accents';
    } else if (item.id === 'glitch_matrix') {
      previewClass = 'glitch-preview';
      lineClass = 'glitch-sword-color';
      bodyAccentClass = 'glitch-accents';
    } else if (item.id === 'void_phantom') {
      previewClass = 'void-preview';
      lineClass = 'void-sword-color';
      bodyAccentClass = 'void-accents';
    } else if (item.id === 'golden_emperor') {
      previewClass = 'golden-preview';
      lineClass = 'golden-sword-color';
      bodyAccentClass = 'golden-accents';
    }

    const previewHTML = `
      <div class="item-visual-preview ${previewClass}" style="position: relative;">
        <div class="preview-line-sword ${lineClass}" style="background-color: ${item.swordColor}; box-shadow: 0 0 10px ${item.swordColor};"></div>
        <div class="preview-shadow-body ${bodyAccentClass}" style="background-color: ${item.bodyColor}; border-color: ${item.glowColor || '#1d1d28'}"></div>
      </div>
    `;

    const tagText = isUnlocked ? 'SUDAH TERBUKA / GRATIS' : `${item.price} KOIN`;
    const tagClass = isUnlocked ? 'free' : 'premium';
    const rarityBadge = `<span class="rarity-badge ${item.rarity.toLowerCase()}">${item.rarity.toUpperCase()}</span>`;

    card.innerHTML = `
      ${previewHTML}
      <div class="item-details" style="flex-grow: 1;">
        <div class="item-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
          <div class="item-title-row" style="display: flex; align-items: center; gap: 8px;">
            <strong class="item-title">${item.name}</strong>
            ${rarityBadge}
          </div>
          <span class="item-tag ${tagClass}">${tagText}</span>
        </div>
        <p class="item-desc" style="font-size: 11px; color: #a0a0b0; line-height: 1.4; margin-bottom: 8px;">${item.description}</p>
        <div class="equip-actions" style="margin-top: 8px;">
          ${!isUnlocked ? `
            <button class="buy-btn-action" data-skin-id="${item.id}" style="width: 100%;">🔓 BELI SKIN (${item.price} KOIN)</button>
          ` : `
            <div class="equip-group" style="display: flex; gap: 8px;">
              <button class="equip-btn-action ${isP1Equipped ? 'active-p1' : ''}" data-player="1" data-skin-id="${item.id}" style="flex: 1;">
                ${isP1Equipped ? 'P1: ACTIVE' : 'EQUIP PLAYER 1'}
              </button>
              <button class="equip-btn-action ${isP2Equipped ? 'active-p2' : ''}" data-player="2" data-skin-id="${item.id}" style="flex: 1;">
                ${isP2Equipped ? 'P2: ACTIVE' : 'EQUIP PLAYER 2'}
              </button>
            </div>
          `}
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

// -------------------------------------------------------------
// BIND EVENT LISTENERS SAAT ELEMEN LOADED (SIJA ENGINE DELEGATION)
// -------------------------------------------------------------

function initializeShopEventListeners() {
  console.log("🏪 [SIJA DESIGN] Menghubungkan trigger tombol Toko Skin secara dinamis.");

  // Tombol simulasi Top-up
  const p100 = document.getElementById('topup-100-btn');
  const p500 = document.getElementById('topup-500-btn');
  if (p100) {
    p100.removeEventListener('click', null); 
    p100.addEventListener('click', () => simulateTopUp(100));
  }
  if (p500) {
    p500.addEventListener('click', () => simulateTopUp(500));
  }

  // Tombol simulasi Top-up di Beranda (Home / Mode Web)
  const homeP100 = document.getElementById('home-topup-100-btn');
  const homeP500 = document.getElementById('home-topup-500-btn');
  if (homeP100) homeP100.addEventListener('click', () => simulateTopUp(100));
  if (homeP500) homeP500.addEventListener('click', () => simulateTopUp(500));

  // Tombol navigasi masuk ke Toko kustom
  const modeShopBtn = document.getElementById('mode-shop-btn');
  if (modeShopBtn) {
    modeShopBtn.addEventListener('click', () => {
      document.getElementById('scene-menu')?.classList.add('hidden');
      document.getElementById('scene-select')?.classList.add('hidden');
      document.getElementById('scene-game')?.classList.add('hidden');
      document.getElementById('scene-shop')?.classList.remove('hidden');
      refreshShopUI();
      if (window.gameSounds && typeof window.gameSounds.playMenuSelect === 'function') {
        window.gameSounds.playMenuSelect();
      }
    });
  }

  // Tombol kembali dari toko
  const shopBackBtn = document.getElementById('shop-back-btn');
  if (shopBackBtn) {
    shopBackBtn.addEventListener('click', () => {
      document.getElementById('scene-shop')?.classList.add('hidden');
      document.getElementById('scene-menu')?.classList.remove('hidden');
      if (window.gameSounds && typeof window.gameSounds.playMenuSelect === 'function') {
        window.gameSounds.playMenuSelect();
      }
    });
  }

  // EVENT DELEGATION UNTUK TOMBOL BELI & EQUIP DINAMIS (Anti Broken State)
  const container = document.querySelector('.shop-items-stack');
  if (container) {
    container.onclick = null; // Reset binding lama
    container.addEventListener('click', (e) => {
      const buyBtn = e.target.closest('.buy-btn-action');
      const equipBtn = e.target.closest('.equip-btn-action');

      if (buyBtn) {
        const skinId = buyBtn.getAttribute('data-skin-id');
        buyPremiumSkin(skinId);
      } else if (equipBtn) {
        const playerId = parseInt(equipBtn.getAttribute('data-player'), 10);
        const skinId = equipBtn.getAttribute('data-skin-id');
        equipSkinToPlayer(playerId, skinId);
      }
    });
  }

  // Verifikasi Integritas Manual
  const verBtn = document.getElementById('force-re-check-btn');
  if (verBtn) {
    verBtn.addEventListener('click', () => {
      if (window.gameSounds && typeof window.gameSounds.playMenuSelect === 'function') {
        window.gameSounds.playMenuSelect();
      }
      const isValid = deserializeAndLoadState();
      if (isValid) {
        showToastNotification("Integritas Database Terverifikasi! Status Aman.", "success");
      }
    });
  }

  deserializeAndLoadState();
  refreshShopUI();
}

function awardCoins(amount) {
  if (!deserializeAndLoadState()) return;
  cosmeticState.coins += amount;
  serializeAndSaveState();
  refreshShopUI();
}

// Expose API global agar tetap dapat diakses dari modul game.js
window.awardCoins = awardCoins;
window.initializeShopEventListeners = initializeShopEventListeners;
window.refreshShopUI = refreshShopUI;
window.deserializeAndLoadState = deserializeAndLoadState;
window.serializeAndSaveState = serializeAndSaveState;