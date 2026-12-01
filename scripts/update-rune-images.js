#!/usr/bin/env node

/**
 * 自動更新符石圖片路徑到 runes-data.js
 * 
 * 使用方式：
 * 1. 把圖片放到 assets/images/runes/ 目錄
 * 2. 運行：node scripts/update-rune-images.js
 */

const fs = require('fs');
const path = require('path');

console.log('🔄 開始更新符石圖片路徑...\n');

// 路徑設定
const RUNES_DIR = path.join(__dirname, '..', 'assets', 'images', 'runes');
const RUNES_DATA_FILE = path.join(__dirname, '..', 'runes-data.js');

// 符石名稱對照表（小寫）
const runeNames = [
    'fehu', 'uruz', 'thurisaz', 'ansuz', 'raidho', 'kenaz',
    'gebo', 'wunjo', 'hagalaz', 'nauthiz', 'isa', 'jera',
    'eihwaz', 'perthro', 'algiz', 'sowilo', 'tiwaz', 'berkano',
    'ehwaz', 'mannaz', 'laguz', 'ingwaz', 'dagaz', 'othala', 'wyrd'
];

// 檢查目錄是否存在
if (!fs.existsSync(RUNES_DIR)) {
    console.error('❌ 錯誤：找不到 assets/images/runes/ 目錄');
    console.log('請先創建目錄：mkdir -p assets/images/runes\n');
    process.exit(1);
}

// 掃描圖片文件
console.log('📂 掃描圖片目錄：', RUNES_DIR);
const files = fs.readdirSync(RUNES_DIR);
const imageFiles = files.filter(f => /\.(png|jpg|jpeg|webp)$/i.test(f));

console.log(`✓ 找到 ${imageFiles.length} 個圖片文件\n`);

if (imageFiles.length === 0) {
    console.log('⚠️  警告：目錄中沒有圖片文件！');
    console.log('請把圖片放到 assets/images/runes/ 目錄\n');
    console.log('範例：');
    console.log('  assets/images/runes/rune-01-fehu.png');
    console.log('  assets/images/runes/rune-02-uruz.png');
    console.log('  ...\n');
    process.exit(1);
}

// 建立圖片對照表
const imageMap = {};
imageFiles.forEach(filename => {
    // 嘗試從檔名提取編號和名稱
    const match = filename.match(/rune-(\d+)-([a-z]+)\./i);
    if (match) {
        const id = parseInt(match[1]);
        const name = match[2].toLowerCase();
        imageMap[id] = `assets/images/runes/${filename}`;
        console.log(`✓ [${id.toString().padStart(2, '0')}] ${name.padEnd(10)} → ${filename}`);
    }
});

console.log('');

// 檢查是否有所有 25 張圖片
const missingImages = [];
for (let i = 1; i <= 25; i++) {
    if (!imageMap[i]) {
        const expectedName = `rune-${i.toString().padStart(2, '0')}-${runeNames[i - 1]}.png`;
        missingImages.push(expectedName);
    }
}

if (missingImages.length > 0) {
    console.log('⚠️  缺少以下圖片：');
    missingImages.forEach(name => console.log(`  - ${name}`));
    console.log('');
}

// 讀取 runes-data.js
console.log('📖 讀取 runes-data.js...');
let runesDataContent = fs.readFileSync(RUNES_DATA_FILE, 'utf8');

// 更新圖片路徑
let updatedCount = 0;

for (let i = 1; i <= 25; i++) {
    if (!imageMap[i]) continue;
    
    const imagePath = imageMap[i];
    
    // 使用正則表達式找到對應的符石對象並添加 image 屬性
    // 匹配 id: 1, ... 到下一個 id: 或 };
    const idPattern = new RegExp(
        `(\\{[^}]*id:\\s*${i}\\s*,[^}]*?)(image:\\s*['""][^'"]*['"][,\\s]*)?(\\s*keywords:)`,
        's'
    );
    
    const replacement = `$1image: "${imagePath}",\n    $3`;
    
    if (idPattern.test(runesDataContent)) {
        runesDataContent = runesDataContent.replace(idPattern, replacement);
        updatedCount++;
    }
}

// 寫回文件
fs.writeFileSync(RUNES_DATA_FILE, runesDataContent, 'utf8');

console.log(`✅ 成功更新 ${updatedCount} 個符石的圖片路徑\n`);

// 顯示統計
console.log('📊 統計：');
console.log(`  總符石數：25 個`);
console.log(`  已有圖片：${Object.keys(imageMap).length} 個`);
console.log(`  已更新路徑：${updatedCount} 個`);
console.log(`  缺少圖片：${missingImages.length} 個\n`);

if (missingImages.length === 0) {
    console.log('🎉 完成！所有 25 個符石圖片已設置完成！');
} else {
    console.log('⚠️  還缺少一些圖片，請補充後再次運行此腳本');
}

console.log('');
