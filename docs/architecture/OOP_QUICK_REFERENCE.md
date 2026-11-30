# 🚀 OOP 快速參考指南

## 目錄

- [檔案結構速查](#檔案結構速查)
- [常用操作](#常用操作)
- [CSS 類別速查](#css-類別速查)
- [JavaScript API 速查](#javascript-api-速查)

## 📁 檔案結構速查

### 我要修改什麼？去哪個檔案？

| 需求 | 檔案位置 |
|------|---------|
| 修改顏色 | `css/base/variables.css` |
| 修改間距 | `css/base/variables.css` |
| 修改按鈕樣式 | `css/components/button.css` |
| 修改卡片樣式 | `css/components/card.css` |
| 修改首頁樣式 | `css/pages/homepage.css` |
| 修改符石數據 | `runes-data.js` |
| 修改 AI 解讀邏輯 | `js/services/AIInterpreter.js` |
| 修改 UI 顯示邏輯 | `js/managers/UIManager.js` |
| 修改快取設置 | `cache-manager.js` |
| 添加新功能 | `js/app-main.js` |

## 🛠️ 常用操作

### 修改配色

```css
/* css/base/variables.css */
:root {
    /* 主要金色 */
    --color-accent-primary: #d4af37;
    
    /* 次要金色 */
    --color-accent-secondary: #f4d03f;
    
    /* 背景色 */
    --color-bg-primary: #0a0a0a;
    --color-bg-secondary: #1a1a1a;
    
    /* 文字色 */
    --color-text-primary: #ffffff;
    --color-text-secondary: #b0b0b0;
}
```

### 修改間距

```css
/* css/base/variables.css */
:root {
    --space-sm: 0.5rem;   /* 8px */
    --space-md: 1rem;     /* 16px */
    --space-lg: 1.5rem;   /* 24px */
    --space-xl: 2rem;     /* 32px */
}
```

### 添加新按鈕樣式

```css
/* css/components/button.css */
.btn--custom {
    background: linear-gradient(135deg, #your-color-1, #your-color-2);
    color: white;
    /* 其他樣式 */
}
```

```html
<!-- 使用 -->
<button class="btn btn--custom">自定義按鈕</button>
```

### 修改符石數據

```javascript
// runes-data.js
const RUNES_DATA = [
    {
        id: 1,
        symbol: 'ᚠ',
        name: 'Fehu',
        chineseName: '財富',  // 修改這裡
        meaning: '財富、繁榮、豐饒',
        keywords: ['財富', '成功', '豐盛', '能量'],
        upright: {
            short: '財富增長，新的機會到來',
            detailed: '詳細解釋...'
        },
        reversed: {
            short: '財務損失，需謹慎理財',
            detailed: '詳細解釋...'
        }
    },
    // 更多符石...
];
```

## 🎨 CSS 類別速查

### 佈局類別

```html
<!-- Container -->
<div class="container">內容</div>
<div class="content-wrapper">內容</div>

<!-- Flexbox -->
<div class="flex">
<div class="flex flex--column">
<div class="flex flex--center">
<div class="flex flex--between">

<!-- Grid -->
<div class="grid grid--2">兩欄</div>
<div class="grid grid--3">三欄</div>
<div class="grid grid--auto-fit">自適應</div>

<!-- Gap -->
<div class="flex gap-sm">小間距</div>
<div class="flex gap-md">中間距</div>
<div class="flex gap-lg">大間距</div>
```

### 按鈕類別

```html
<!-- 基礎按鈕 -->
<button class="btn">基礎</button>
<button class="btn btn--primary">主要</button>
<button class="btn btn--secondary">次要</button>
<button class="btn btn--ghost">幽靈</button>

<!-- 尺寸 -->
<button class="btn btn--sm">小</button>
<button class="btn btn--md">中</button>
<button class="btn btn--lg">大</button>
<button class="btn btn--full">全寬</button>

<!-- 圖標按鈕 -->
<button class="btn-icon">
    <svg>...</svg>
</button>
```

### 卡片類別

```html
<!-- 基礎卡片 -->
<div class="card">內容</div>
<div class="card card--sm">小卡片</div>
<div class="card card--lg">大卡片</div>

<!-- 變體 -->
<div class="card card--elevated">浮起</div>
<div class="card card--bordered">邊框</div>
<div class="card card--accent">強調</div>

<!-- 資訊卡片 -->
<div class="info-card">
    <h2 class="info-card__title">標題</h2>
    <div class="info-card__content">內容</div>
</div>
```

### 文字工具類

```html
<!-- 對齊 -->
<div class="text-left">左對齊</div>
<div class="text-center">居中</div>
<div class="text-right">右對齊</div>

<!-- 顏色 -->
<span class="text-primary">主要色</span>
<span class="text-secondary">次要色</span>
<span class="text-accent">強調色</span>

<!-- 大小 -->
<span class="text-xs">超小</span>
<span class="text-sm">小</span>
<span class="text-base">基礎</span>
<span class="text-lg">大</span>
<span class="text-xl">超大</span>

<!-- 粗細 -->
<span class="font-normal">普通</span>
<span class="font-bold">粗體</span>
```

### 間距工具類

```html
<!-- Margin -->
<div class="m-md">所有方向</div>
<div class="mt-lg">上</div>
<div class="mb-lg">下</div>
<div class="mx-auto">左右自動（居中）</div>

<!-- Padding -->
<div class="p-md">所有方向</div>
<div class="pt-lg">上</div>
<div class="px-lg">左右</div>
<div class="py-lg">上下</div>
```

### 顯示工具類

```html
<!-- 顯示 -->
<div class="block">塊級</div>
<div class="inline-block">行內塊</div>
<div class="flex">彈性盒</div>
<div class="hidden">隱藏</div>

<!-- 寬度 -->
<div class="w-full">100%寬</div>
<div class="max-w-lg">最大寬度</div>

<!-- 圓角 -->
<div class="rounded">圓角</div>
<div class="rounded-lg">大圓角</div>
<div class="rounded-full">全圓</div>

<!-- 陰影 -->
<div class="shadow-sm">小陰影</div>
<div class="shadow-md">中陰影</div>
<div class="shadow-lg">大陰影</div>
```

## 💻 JavaScript API 速查

### 訪問應用實例

```javascript
// 在瀏覽器控制台
window.RuneApp
```

### UIManager

```javascript
const ui = UIManager.getInstance();

// 顯示頁面
ui.showPage('homepage');
ui.showPage('drawPage');
ui.showPage('resultPage');

// 顯示/隱藏載入
ui.showLoading();
ui.hideLoading();

// 顯示提示
ui.showToast('訊息內容');

// 更新計數
ui.updateSelectedCount(3);
```

### ModalManager

```javascript
const modal = ModalManager.getInstance();

// 顯示/隱藏模態框
modal.show('typeModal');
modal.hide('typeModal');
modal.toggle('typeModal');
modal.hideAll();

// 事件監聽
modal.on('show', (e) => {
    console.log('模態框顯示:', e.detail.modalId);
});
```

### ThemeManager

```javascript
const theme = ThemeManager.getInstance();

// 切換主題
theme.toggle();

// 設置主題
theme.setTheme('dark');
theme.setTheme('light');

// 獲取當前主題
theme.getTheme();  // 'dark' 或 'light'

// 檢查主題
theme.isDark();   // true/false
theme.isLight();  // true/false

// 監聽主題變更
theme.onChange((e) => {
    console.log('主題變更為:', e.detail.theme);
});
```

### CacheManager

```javascript
const cache = new CacheManager();

// 獲取統計
cache.getStats();
// 返回: { total, valid, expired, maxSize, expiryDays }

// 獲取所有記錄
cache.getAll();

// 清理過期記錄
cache.cleanExpiredCache();

// 清除所有
cache.clearAll();

// 匯出備份
cache.export();

// 檢查容量
cache.checkCapacity();
// 返回: { current, max, percentage, isFull }
```

### RuneCard

```javascript
// 創建符石
const rune = new RuneCard(runeData);

// 設置方向
rune.setOrientation(true);  // 逆位
rune.setOrientation(false); // 正位

// 設置位置
rune.setPosition('過去');

// 獲取解釋
rune.getInterpretation();      // 完整物件
rune.getShortInterpretation(); // 簡短
rune.getDetailedInterpretation(); // 詳細

// 獲取描述
rune.getFullDescription();
// 返回: "Fehu（財富）- 正位"

// 克隆
const cloned = rune.clone();

// 序列化
const json = rune.toJSON();
const restored = RuneCard.fromJSON(json);
```

### DivinationSession

```javascript
// 創建會話
const session = new DivinationSession('three-runes', 'love');

// 設置問題
session.setQuestion('我的感情會有進展嗎？');

// 添加符石
session.addRune(runeCard);

// 檢查狀態
session.canAddRune();  // 是否可添加
session.isComplete();  // 是否完成
session.getSelectedCount(); // 已選數量

// 獲取符石
session.getRuneByPosition('過去');

// 生成提示詞
const prompt = session.generatePrompt();

// 序列化
const json = session.toJSON();
const restored = DivinationSession.fromJSON(json);
```

### AIInterpreter

```javascript
const interpreter = new AIInterpreter();

// 獲取解讀
await interpreter.interpret(session);

// 測試連接
await interpreter.testConnection();
// 返回: { success: true/false, data: {...} }

// 設置 API URL
interpreter.setApiUrl('https://your-api.com');
```

## 🔍 除錯範例

### 查看當前會話

```javascript
console.log(RuneApp.currentSession);
```

### 查看選中的符石

```javascript
RuneApp.currentSession.selectedRunes.forEach(rune => {
    console.log(rune.getFullDescription());
});
```

### 測試 AI 連接

```javascript
RuneApp.interpreter.testConnection().then(result => {
    console.log('連接測試:', result);
});
```

### 查看快取

```javascript
console.log(RuneApp.cache.getAll());
console.log(RuneApp.cache.getStats());
```

### 手動清理快取

```javascript
RuneApp.cache.cleanExpiredCache();
```

### 重置應用

```javascript
RuneApp.reset();
```

## 📝 HTML 範例

### 建立新頁面

```html
<div class="page" id="newPage" style="display: none;">
    <div class="content-wrapper">
        <h1 class="text-3xl font-bold mb-lg">頁面標題</h1>
        
        <div class="grid grid--2 gap-lg">
            <div class="card">
                <h2 class="card__title">卡片 1</h2>
                <p class="card__content text-secondary">內容</p>
            </div>
            
            <div class="card">
                <h2 class="card__title">卡片 2</h2>
                <p class="card__content text-secondary">內容</p>
            </div>
        </div>
        
        <div class="flex gap-md mt-xl">
            <button class="btn btn--primary">主要按鈕</button>
            <button class="btn btn--secondary">次要按鈕</button>
        </div>
    </div>
</div>
```

## 🎯 最佳實踐

### CSS

```css
/* ✅ 使用變數 */
.custom-card {
    padding: var(--space-lg);
    color: var(--color-text-primary);
}

/* ✅ 使用工具類（HTML） */
<div class="p-lg text-primary">

/* ❌ 避免硬編碼 */
.custom-card {
    padding: 24px;
    color: #ffffff;
}
```

### JavaScript

```javascript
// ✅ 使用管理器
const ui = UIManager.getInstance();
ui.showPage('homepage');

// ❌ 避免直接操作 DOM
document.getElementById('homepage').style.display = 'block';

// ✅ 使用類方法
rune.getInterpretation();

// ❌ 避免直接訪問屬性
rune.isReversed ? rune.reversed : rune.upright;
```

---

**需要更多幫助？** 查看 [OOP_ARCHITECTURE.md](OOP_ARCHITECTURE.md) 獲取完整架構說明！
