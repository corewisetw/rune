# 🏗️ OOP 架構說明文件

本專案採用完整的面向對象程式設計（OOP）和面向對象 CSS（OOCSS）架構，易於維護和擴展。

## 📋 目錄

- [專案結構](#專案結構)
- [JavaScript OOP 架構](#javascript-oop-架構)
- [CSS OOCSS 架構](#css-oocss-架構)
- [設計模式](#設計模式)
- [如何維護](#如何維護)
- [如何擴展](#如何擴展)

## 📁 專案結構

```
rune-divination/
├── css/                        # OOCSS 樣式
│   ├── base/                   # 基礎層
│   │   ├── variables.css       # CSS 變數（顏色、間距等）
│   │   └── reset.css           # CSS 重置
│   ├── layout/                 # 佈局層
│   │   └── container.css       # 容器和佈局系統
│   ├── components/             # 組件層
│   │   ├── button.css          # 按鈕組件
│   │   ├── card.css            # 卡片組件
│   │   ├── modal.css           # 模態框組件
│   │   ├── navbar.css          # 導航欄組件
│   │   └── form.css            # 表單組件
│   ├── pages/                  # 頁面層
│   │   ├── homepage.css        # 首頁專屬
│   │   ├── draw.css            # 抽卡頁面
│   │   └── result.css          # 結果頁面
│   ├── utilities/              # 工具層
│   │   ├── spacing.css         # 間距工具類
│   │   └── helpers.css         # 輔助工具類
│   └── main.css                # 主 CSS（導入所有模組）
│
├── js/                         # OOP JavaScript
│   ├── models/                 # 數據模型
│   │   ├── RuneCard.js         # 符石卡片類
│   │   └── DivinationSession.js# 占卜會話類
│   ├── managers/               # 管理器（單例模式）
│   │   ├── UIManager.js        # UI 管理器
│   │   ├── ModalManager.js     # 模態框管理器
│   │   └── ThemeManager.js     # 主題管理器
│   ├── services/               # 服務層
│   │   └── AIInterpreter.js    # AI 解讀服務
│   └── app-main.js             # 應用主入口
│
├── cache-manager.js            # 快取管理器（獨立模組）
├── runes-data.js               # 符石數據
└── index.html                  # 主 HTML
```

## 🎯 JavaScript OOP 架構

### 核心類別

#### 1. 數據模型層 (Models)

##### `RuneCard` - 符石卡片類
```javascript
class RuneCard {
    // 屬性
    id, symbol, name, chineseName, meaning, keywords
    upright, reversed, isReversed, position
    
    // 方法
    setOrientation(isReversed)      // 設置正位/逆位
    setPosition(position)            // 設置位置
    getInterpretation()              // 獲取解釋
    toJSON()                         // 序列化
    static fromJSON(json)            // 反序列化
    clone()                          // 克隆
}
```

**用途**: 代表單一盧恩符石，封裝所有符石相關的數據和行為。

##### `DivinationSession` - 占卜會話類
```javascript
class DivinationSession {
    // 屬性
    id, type, category, question
    selectedRunes, interpretation, timestamp, status
    
    // 方法
    setQuestion(question)            // 設置問題
    addRune(runeCard)                // 添加符石
    removeRune(runeId)               // 移除符石
    canAddRune()                     // 檢查是否可添加
    isComplete()                     // 檢查是否完成
    generatePrompt()                 // 生成 AI 提示詞
    toJSON()                         // 序列化
    static fromJSON(json)            // 反序列化
}
```

**用途**: 管理整個占卜會話的狀態和邏輯。

#### 2. 管理器層 (Managers) - 單例模式

##### `UIManager` - UI 管理器
```javascript
class UIManager {
    // 單例模式
    static getInstance()
    
    // 方法
    showPage(pageName)               // 顯示頁面
    showDrawPage(session)            // 顯示抽卡頁
    showResultPage(session)          // 顯示結果頁
    renderRuneOptions(runes)         // 渲染符石選項
    updateSelectedCount(count)       // 更新計數
    showLoading() / hideLoading()    // 顯示/隱藏載入
    showToast(message)               // 顯示提示
}
```

**設計模式**: 單例模式（Singleton Pattern）
**用途**: 統一管理所有 UI 相關操作，確保 UI 狀態一致。

##### `ModalManager` - 模態框管理器
```javascript
class ModalManager {
    // 單例模式
    static getInstance()
    
    // 方法
    show(modalId)                    // 顯示模態框
    hide(modalId)                    // 隱藏模態框
    toggle(modalId)                  // 切換模態框
    hideAll()                        // 隱藏所有
    on(eventType, callback)          // 事件監聽
}
```

**設計模式**: 單例模式 + 觀察者模式（Observer Pattern）
**用途**: 集中管理所有模態框的顯示/隱藏邏輯。

##### `ThemeManager` - 主題管理器
```javascript
class ThemeManager {
    // 單例模式
    static getInstance()
    
    // 方法
    setTheme(theme)                  // 設置主題
    toggle()                         // 切換主題
    getTheme()                       // 獲取當前主題
    onChange(callback)               // 監聽主題變更
}
```

**設計模式**: 單例模式 + 觀察者模式
**用途**: 管理深色/淺色主題切換和持久化。

#### 3. 服務層 (Services)

##### `AIInterpreter` - AI 解讀服務
```javascript
class AIInterpreter {
    // 方法
    interpret(session)               // 獲取解讀
    getAIInterpretation(session)     // 調用 AI API
    getBackupInterpretation(session) // 備用解讀
    testConnection()                 // 測試連接
}
```

**用途**: 負責調用 AI API 或生成備用解讀，與外部服務交互。

##### `CacheManager` - 快取管理器
```javascript
class CacheManager {
    // 方法
    save(divinationData)             // 保存記錄
    getAll()                         // 獲取所有記錄
    getById(id)                      // 獲取特定記錄
    delete(id)                       // 刪除記錄
    clearAll()                       // 清除所有
    cleanExpiredCache()              // 清理過期
    getStats()                       // 獲取統計
}
```

**用途**: 管理 localStorage 的占卜歷史記錄和自動清理。

#### 4. 應用層 (Application)

##### `RuneDivinationApp` - 主應用類
```javascript
class RuneDivinationApp {
    // 屬性
    currentSession                   // 當前會話
    ui, modal, theme, cache          // 管理器實例
    interpreter                      // 服務實例
    runesLibrary                     // 符石庫
    
    // 方法
    handleTypeSelection(type)        // 處理類型選擇
    handleRuneSelection(rune)        // 處理符石選擇
    showResult()                     // 顯示結果
    shareResult()                    // 分享結果
    reset()                          // 重置應用
}
```

**設計模式**: 外觀模式（Facade Pattern）
**用途**: 協調所有管理器和服務，作為應用的入口點。

## 🎨 CSS OOCSS 架構

### OOCSS 兩大原則

#### 1. 分離結構和皮膚 (Separate Structure and Skin)
```css
/* ✅ 好的做法 - 結構和皮膚分離 */
.btn {
    /* 結構：佈局、定位、尺寸 */
    display: inline-flex;
    padding: var(--space-md) var(--space-xl);
    border-radius: var(--radius-full);
}

.btn--primary {
    /* 皮膚：顏色、背景、邊框 */
    background: linear-gradient(135deg, var(--color-accent-primary), var(--color-accent-secondary));
    color: var(--color-bg-primary);
}

.btn--secondary {
    /* 另一種皮膚 */
    background: var(--color-bg-tertiary);
    border: 2px solid var(--color-border-light);
}
```

#### 2. 分離容器和內容 (Separate Container and Content)
```css
/* ✅ 好的做法 - 內容不依賴容器 */
.card {
    /* 容器樣式 */
    background: var(--color-bg-tertiary);
    border-radius: var(--radius-xl);
    padding: var(--space-xl);
}

.card__title {
    /* 內容樣式（可在任何地方使用）*/
    font-size: var(--font-size-2xl);
    color: var(--color-accent-primary);
}
```

### CSS 層級結構

```
┌─────────────────────────────────┐
│  Utilities (工具類)              │  最高優先級
│  .m-lg, .text-center            │
├─────────────────────────────────┤
│  Pages (頁面專屬)                │
│  .hero, .result-page            │
├─────────────────────────────────┤
│  Components (組件)               │
│  .btn, .card, .modal            │
├─────────────────────────────────┤
│  Layout (佈局)                   │
│  .container, .flex, .grid       │
├─────────────────────────────────┤
│  Base (基礎)                     │
│  variables, reset               │  最低優先級
└─────────────────────────────────┘
```

### CSS 命名規範

採用 **BEM (Block Element Modifier)** 命名：

```css
/* Block（區塊）*/
.card { }

/* Element（元素）- 用 __ 連接 */
.card__title { }
.card__content { }

/* Modifier（修飾符）- 用 -- 連接 */
.card--large { }
.card--bordered { }

/* 組合使用 */
.card.card--large .card__title { }
```

## 🎭 設計模式

### 1. 單例模式 (Singleton Pattern)

**使用場景**: 管理器類（UIManager, ModalManager, ThemeManager）

```javascript
class UIManager {
    constructor() {
        if (UIManager.instance) {
            return UIManager.instance;  // 返回已存在的實例
        }
        UIManager.instance = this;
    }
    
    static getInstance() {
        if (!UIManager.instance) {
            UIManager.instance = new UIManager();
        }
        return UIManager.instance;
    }
}
```

**好處**:
- 確保全局只有一個實例
- 避免狀態不一致
- 節省記憶體

### 2. 外觀模式 (Facade Pattern)

**使用場景**: RuneDivinationApp 類

```javascript
class RuneDivinationApp {
    constructor() {
        // 整合多個子系統
        this.ui = UIManager.getInstance();
        this.modal = ModalManager.getInstance();
        this.theme = ThemeManager.getInstance();
    }
    
    // 提供簡化的接口
    showResult() {
        this.ui.showResultPage(...);
        this.ui.showLoading();
        // ... 協調多個子系統
    }
}
```

**好處**:
- 簡化複雜子系統的使用
- 降低耦合度
- 易於維護

### 3. 觀察者模式 (Observer Pattern)

**使用場景**: ThemeManager, ModalManager 的事件系統

```javascript
class ThemeManager {
    setTheme(theme) {
        this._applyTheme(theme);
        this._triggerEvent(theme);  // 通知觀察者
    }
    
    onChange(callback) {
        document.addEventListener('theme:changed', callback);
    }
}

// 使用
themeManager.onChange((e) => {
    console.log('主題變更為:', e.detail.theme);
});
```

**好處**:
- 實現鬆耦合
- 支援多個觀察者
- 易於擴展

## 🛠️ 如何維護

### 修改樣式

#### 1. 修改顏色
```css
/* 在 css/base/variables.css 中修改 */
:root {
    --color-accent-primary: #d4af37;  /* 改成你想要的顏色 */
}
```

#### 2. 修改間距
```css
/* 在 css/base/variables.css 中修改 */
:root {
    --space-lg: 1.5rem;  /* 調整大小 */
}
```

#### 3. 新增按鈕樣式
```css
/* 在 css/components/button.css 中新增 */
.btn--custom {
    background: your-color;
    /* ... */
}
```

### 修改功能

#### 1. 修改符石數據
```javascript
// 在 runes-data.js 中修改
const RUNES_DATA = [
    {
        id: 1,
        symbol: 'ᚠ',
        name: 'Fehu',
        // ... 修改或添加新符石
    }
];
```

#### 2. 添加新的占卜類型
```javascript
// 在 runes-data.js 中添加
const DIVINATION_TYPES = {
    'three-runes': { /*...*/ },
    'single-rune': { /*...*/ },
    'new-type': {  // 新類型
        name: '新占卜',
        runeCount: 5,
        positions: ['位置1', '位置2', ...]
    }
};
```

#### 3. 修改 AI 解讀邏輯
```javascript
// 在 js/services/AIInterpreter.js 中修改
class AIInterpreter {
    _generateAdvice(session) {
        // 修改建議生成邏輯
    }
}
```

## 🚀 如何擴展

### 添加新頁面

1. **創建 CSS 文件**
```css
/* css/pages/history.css */
.history-page {
    /* 樣式 */
}
```

2. **在 main.css 中導入**
```css
@import './pages/history.css';
```

3. **添加 HTML**
```html
<div class="page" id="historyPage">
    <!-- 內容 -->
</div>
```

4. **在 UIManager 中添加**
```javascript
class UIManager {
    _cacheElements() {
        return {
            // ...
            historyPage: document.getElementById('historyPage')
        };
    }
}
```

### 添加新組件

1. **創建組件 CSS**
```css
/* css/components/accordion.css */
.accordion {
    /* 組件樣式 */
}
```

2. **創建組件類（如需要）**
```javascript
/* js/components/Accordion.js */
class Accordion {
    constructor(element) {
        this.element = element;
        this.init();
    }
    // ...
}
```

3. **在 main.css 中導入**
```css
@import './components/accordion.css';
```

### 添加新管理器

```javascript
/* js/managers/AudioManager.js */
class AudioManager {
    constructor() {
        if (AudioManager.instance) {
            return AudioManager.instance;
        }
        AudioManager.instance = this;
    }
    
    static getInstance() {
        if (!AudioManager.instance) {
            AudioManager.instance = new AudioManager();
        }
        return AudioManager.instance;
    }
    
    play(soundName) {
        // 播放音效邏輯
    }
}
```

在 app-main.js 中使用：
```javascript
class RuneDivinationApp {
    constructor() {
        this.audio = AudioManager.getInstance();
    }
}
```

## 📚 最佳實踐

### JavaScript

1. **使用類別封裝**
```javascript
// ✅ 好
class RuneCard {
    constructor(data) { /*...*/ }
    getInterpretation() { /*...*/ }
}

// ❌ 不好
function getRuneInterpretation(rune) { /*...*/ }
```

2. **使用單例模式管理全局狀態**
```javascript
// ✅ 好
const ui = UIManager.getInstance();

// ❌ 不好
let currentPage = 'home';  // 全局變數
```

3. **方法職責單一**
```javascript
// ✅ 好
showResult() { /*...*/ }
loadInterpretation() { /*...*/ }

// ❌ 不好
showResultAndLoadInterpretation() { /* 做太多事 */ }
```

### CSS

1. **使用變數**
```css
/* ✅ 好 */
.card {
    padding: var(--space-lg);
    color: var(--color-text-primary);
}

/* ❌ 不好 */
.card {
    padding: 24px;
    color: #ffffff;
}
```

2. **分離關注點**
```css
/* ✅ 好 - 佈局和外觀分離 */
.btn {
    display: flex;
    padding: 1rem;
}
.btn--primary {
    background: gold;
}

/* ❌ 不好 */
.btn {
    display: flex;
    padding: 1rem;
    background: gold;
}
```

3. **使用工具類**
```html
<!-- ✅ 好 -->
<div class="flex flex-center gap-md">

<!-- ❌ 不好 - 自定義相同效果的 class -->
<div class="custom-centered-flex">
```

## 🔍 除錯技巧

### 使用瀏覽器控制台

```javascript
// 訪問應用實例
window.RuneApp

// 查看當前會話
RuneApp.currentSession

// 查看快取統計
RuneApp.getCacheStats()

// 測試 AI 連接
RuneApp.interpreter.testConnection()

// 手動觸發主題切換
RuneApp.theme.toggle()
```

## 📖 總結

這個 OOP/OOCSS 架構提供了：

✅ **模組化** - 每個類和CSS文件職責單一  
✅ **可維護性** - 易於查找和修改  
✅ **可擴展性** - 添加新功能不影響現有代碼  
✅ **可重用性** - 組件和工具類可重複使用  
✅ **可測試性** - 類之間低耦合，易於測試  

遵循這些原則和模式，你可以輕鬆地維護和擴展這個專案！

---

**有問題？** 查看代碼註釋或聯繫開發者！
