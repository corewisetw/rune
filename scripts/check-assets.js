#!/usr/bin/env node

/**
 * 檢查資源目錄中的文件
 */

const fs = require('fs');
const path = require('path');

console.log('╔═══════════════════════════════════════════════════╗');
console.log('║          📦 資源檢查工具                           ║');
console.log('╚═══════════════════════════════════════════════════╝');
console.log('');

// 路徑設定
const ASSETS_DIR = path.join(__dirname, '..', 'assets');
const RUNES_DIR = path.join(ASSETS_DIR, 'images', 'runes');
const BG_DIR = path.join(ASSETS_DIR, 'images', 'backgrounds');
const UI_DIR = path.join(ASSETS_DIR, 'images', 'ui');
const ICONS_DIR = path.join(ASSETS_DIR, 'icons');

// 符石名稱清單
const runeNames = [
    'fehu', 'uruz', 'thurisaz', 'ansuz', 'raidho', 'kenaz',
    'gebo', 'wunjo', 'hagalaz', 'nauthiz', 'isa', 'jera',
    'eihwaz', 'perthro', 'algiz', 'sowilo', 'tiwaz', 'berkano',
    'ehwaz', 'mannaz', 'laguz', 'ingwaz', 'dagaz', 'othala', 'wyrd'
];

/**
 * 檢查目錄並列出文件
 */
function checkDirectory(dir, label) {
    console.log(`${label}`);
    console.log('─'.repeat(50));
    
    if (!fs.existsSync(dir)) {
        console.log('❌ 目錄不存在');
        console.log('');
        return { exists: false, files: [] };
    }
    
    const files = fs.readdirSync(dir).filter(f => !f.startsWith('.'));
    
    if (files.length === 0) {
        console.log('⚠️  目錄為空');
        console.log('');
        return { exists: true, files: [] };
    }
    
    files.forEach(file => {
        const filePath = path.join(dir, file);
        const stats = fs.statSync(filePath);
        const size = formatBytes(stats.size);
        console.log(`  ✓ ${file.padEnd(30)} ${size}`);
    });
    
    console.log(`  總計：${files.length} 個文件`);
    console.log('');
    
    return { exists: true, files };
}

/**
 * 檢查符石圖片完整性
 */
function checkRuneImages() {
    console.log('⭐ 符石卡片圖片 (assets/images/runes/)');
    console.log('─'.repeat(50));
    
    if (!fs.existsSync(RUNES_DIR)) {
        console.log('❌ 目錄不存在');
        console.log('');
        return { total: 0, missing: 25 };
    }
    
    const files = fs.readdirSync(RUNES_DIR).filter(f => /\.(png|jpg|jpeg|webp)$/i.test(f));
    
    const foundRunes = new Set();
    const foundFiles = {};
    
    files.forEach(file => {
        const match = file.match(/rune-(\d+)-([a-z]+)\./i);
        if (match) {
            const id = parseInt(match[1]);
            foundRunes.add(id);
            foundFiles[id] = file;
        }
    });
    
    // 顯示已有的圖片
    if (foundRunes.size > 0) {
        console.log('已有的圖片：');
        for (let i = 1; i <= 25; i++) {
            if (foundRunes.has(i)) {
                const name = runeNames[i - 1];
                const file = foundFiles[i];
                const stats = fs.statSync(path.join(RUNES_DIR, file));
                const size = formatBytes(stats.size);
                console.log(`  ✓ [${i.toString().padStart(2, '0')}] ${name.padEnd(10)} ${file.padEnd(25)} ${size}`);
            }
        }
    }
    
    // 顯示缺少的圖片
    const missingRunes = [];
    for (let i = 1; i <= 25; i++) {
        if (!foundRunes.has(i)) {
            missingRunes.push(i);
        }
    }
    
    if (missingRunes.length > 0) {
        console.log('');
        console.log('缺少的圖片：');
        missingRunes.forEach(id => {
            const name = runeNames[id - 1];
            const expectedFile = `rune-${id.toString().padStart(2, '0')}-${name}.png`;
            console.log(`  ✗ [${id.toString().padStart(2, '0')}] ${name.padEnd(10)} ${expectedFile}`);
        });
    }
    
    console.log('');
    console.log(`總計：${foundRunes.size}/25 個符石圖片`);
    console.log('');
    
    return { total: foundRunes.size, missing: missingRunes.length };
}

/**
 * 格式化文件大小
 */
function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

// 執行檢查
const runeCheck = checkRuneImages();
const bgCheck = checkDirectory(BG_DIR, '🌌 背景圖片 (assets/images/backgrounds/)');
const uiCheck = checkDirectory(UI_DIR, '🎨 UI 元素 (assets/images/ui/)');
const iconCheck = checkDirectory(ICONS_DIR, '🔮 圖示 (assets/icons/)');

// 總結
console.log('═'.repeat(50));
console.log('📊 總結');
console.log('═'.repeat(50));

const runeStatus = runeCheck.total === 25 ? '✅' : runeCheck.total === 0 ? '❌' : '⚠️';
const bgStatus = bgCheck.files.length > 0 ? '✅' : '⚠️';
const uiStatus = uiCheck.files.length > 0 ? '✅' : '⚠️';
const iconStatus = iconCheck.files.length > 0 ? '✅' : '⚠️';

console.log(`${runeStatus} 符石卡片：${runeCheck.total}/25 個`);
console.log(`${bgStatus} 背景圖片：${bgCheck.files.length} 個`);
console.log(`${uiStatus} UI 元素：${uiCheck.files.length} 個`);
console.log(`${iconStatus} 圖示：${iconCheck.files.length} 個`);
console.log('');

// 建議
if (runeCheck.total === 0) {
    console.log('💡 建議：');
    console.log('1. 閱讀 docs/design/VISUAL_RESOURCES_GUIDE.md 獲取 Gemini Prompts');
    console.log('2. 使用 Gemini 生成 25 張符石圖片');
    console.log('3. 將圖片命名為 rune-01-fehu.png ~ rune-25-wyrd.png');
    console.log('4. 放置到 assets/images/runes/ 目錄');
    console.log('5. 運行 node scripts/update-rune-images.js 更新路徑');
    console.log('');
} else if (runeCheck.total < 25) {
    console.log('💡 建議：');
    console.log(`還缺少 ${runeCheck.missing} 張符石圖片`);
    console.log('請繼續生成並放置到正確位置');
    console.log('');
} else {
    console.log('🎉 完成！所有必要資源已準備完成！');
    console.log('');
    console.log('下一步：');
    console.log('  node scripts/update-rune-images.js  # 更新圖片路徑');
    console.log('');
}
