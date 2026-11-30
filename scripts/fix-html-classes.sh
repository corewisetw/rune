#!/bin/bash
# HTML Class 修復腳本
# 自動將舊的 class 名稱替換為新的 BEM 命名規範

echo "🔧 開始修復 HTML class 名稱..."

# 備份原文件
cp index.html index.html.backup
echo "✅ 已備份原文件為 index.html.backup"

# 模態框相關
sed -i 's/class="modal-content"/class="modal__content"/g' index.html
sed -i 's/class="modal-close"/class="modal__close"/g' index.html
sed -i 's/class="modal-subtitle"/class="modal__subtitle"/g' index.html

# 表單相關
sed -i 's/class="category-tabs"/class="form-tabs"/g' index.html
sed -i 's/class="tab-btn active"/class="form-tab form-tab--active"/g' index.html
sed -i 's/class="tab-btn"/class="form-tab"/g' index.html
sed -i 's/class="checkbox-label"/class="form-checkbox"/g' index.html
sed -i 's/class="question-input-wrapper"/class="form-group"/g' index.html
sed -i 's/class="submit-btn"/class="btn btn--primary btn--full"/g' index.html

# 類型選擇卡片
sed -i 's/class="type-selection"/class="type-selection"/g' index.html
sed -i 's/class="type-btn"/class="type-card"/g' index.html
sed -i 's/class="type-icon"/class="type-card__icon"/g' index.html
sed -i 's/class="type-name"/class="type-card__name"/g' index.html
sed -i 's/class="type-desc"/class="type-card__desc"/g' index.html

# 側邊選單
sed -i 's/class="side-menu-content"/class="side-menu__content"/g' index.html
sed -i 's/class="side-menu-close"/class="side-menu__close"/g' index.html
sed -i 's/class="side-nav"/class="side-menu__nav"/g' index.html
sed -i 's/class="nav-link active"/class="side-menu__link side-menu__link--active"/g' index.html
sed -i 's/class="nav-link"/class="side-menu__link"/g' index.html
sed -i 's/class="side-menu-overlay"/class="side-menu__overlay"/g' index.html

# 添加 modal 的header 和 body（需要手動調整）
echo "⚠️  注意：模態框的 header 和 body 結構需要手動調整"
echo "   請參考 UPDATE_FIX.md 中的說明"

echo "✅ HTML class 名稱修復完成！"
echo "📝 請檢查 index.html 並測試網站功能"
echo "🔙 如需恢復，使用備份文件：mv index.html.backup index.html"
