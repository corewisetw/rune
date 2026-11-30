#!/bin/bash

echo "========================================"
echo "🧹 盧恩占卜網站 - 資料夾清理工具"
echo "========================================"
echo ""

echo "[階段 1/4] 刪除臨時和過期文件..."
echo ""

# 刪除臨時文件
rm -f pi-session-*.html 2>/dev/null && echo "✓ 已刪除 session 文件"
rm -f index.html.backup-auto 2>/dev/null && echo "✓ 已刪除 index.html.backup-auto"
rm -f videos/*.backup 2>/dev/null && echo "✓ 已刪除視頻備份文件"

# 刪除測試腳本
rm -f analyze-tarot-site.js \
      analyze-visual-differences.js \
      analyze-reference-rune-site.js \
      record-comparison.js \
      record-divination-flow.js \
      record-rune-only.js \
      verify-videos.js \
      inspect-modal.js \
      test-after-fix.js \
      visual-check.js \
      drawer-test.js \
      audit.js \
      scrape-runes.js 2>/dev/null
echo "✓ 已刪除測試腳本 (13 個)"

# 刪除舊代碼
rm -f app.js cache-manager.js styles.css 2>/dev/null
echo "✓ 已刪除舊代碼 (3 個)"

# 刪除過期文檔
rm -f CSS_FIX_REPORT.md \
      UPDATE_FIX.md \
      VIDEO_FIXED.md \
      CHANGELOG_OOP.md \
      README_OOP.md \
      OOP_MIGRATION_GUIDE.md \
      FLOW_COMPARISON_GUIDE.md \
      WATCH_NOW.md 2>/dev/null
echo "✓ 已刪除過期文檔 (8 個)"

echo ""
echo "[階段 2/4] 創建新目錄結構..."
echo ""

# 創建目錄
mkdir -p docs/architecture
mkdir -p docs/design
mkdir -p docs/analysis
mkdir -p docs/guides
mkdir -p docs/reference
mkdir -p scripts
mkdir -p tools
mkdir -p assets/images
mkdir -p assets/fonts
mkdir -p assets/icons

echo "✓ 已創建目錄結構"

echo ""
echo "[階段 3/4] 移動文件到新目錄..."
echo ""

# 移動架構文檔
mv -f OOP_ARCHITECTURE.md docs/architecture/ 2>/dev/null
mv -f OOP_QUICK_REFERENCE.md docs/architecture/ 2>/dev/null
echo "✓ 已移動架構文檔"

# 移動設計文檔
mv -f FOUR_RUNE_SPREAD_DESIGN.md docs/design/ 2>/dev/null
mv -f VISUAL_RESOURCES_GUIDE.md docs/design/ 2>/dev/null
echo "✓ 已移動設計文檔"

# 移動分析報告
mv -f BUSINESS_ANALYSIS.md docs/analysis/ 2>/dev/null
mv -f BUSINESS_SUMMARY.md docs/analysis/ 2>/dev/null
mv -f VISUAL_COMPARISON_REPORT.md docs/analysis/ 2>/dev/null
mv -f VIDEO_ANALYSIS_REPORT.md docs/analysis/ 2>/dev/null
mv -f ANALYSIS_INDEX.md docs/analysis/ 2>/dev/null
echo "✓ 已移動分析報告"

# 移動操作指南
mv -f AI_INTEGRATION.md docs/guides/ 2>/dev/null
mv -f DEPLOYMENT_CHECKLIST.md docs/guides/ 2>/dev/null
mv -f QUICKTEST.md docs/guides/ 2>/dev/null
mv -f QUICK_VISUAL_UPGRADE.md docs/guides/ 2>/dev/null
echo "✓ 已移動操作指南"

# 移動參考文檔
mv -f PROJECT_SUMMARY.md docs/reference/ 2>/dev/null
echo "✓ 已移動參考文檔"

# 移動腳本
mv -f fix-html-classes.sh scripts/ 2>/dev/null
mv -f fix-html-classes.bat scripts/ 2>/dev/null
echo "✓ 已移動腳本"

# 移動工具
mv -f divination-flow-comparison.html tools/ 2>/dev/null
echo "✓ 已移動工具"

# 複製主要文檔到 docs（保留根目錄的副本）
cp -f README.md docs/README.md 2>/dev/null
cp -f START_HERE.md docs/START_HERE.md 2>/dev/null
cp -f QUICKSTART.md docs/QUICKSTART.md 2>/dev/null
echo "✓ 已複製主要文檔"

echo ""
echo "[階段 4/4] 創建索引文件..."
echo ""

# 創建 docs/INDEX.md
cat > docs/INDEX.md << 'EOF'
# 📚 文檔索引

## 🚀 快速開始

- [README.md](../README.md) - 專案說明
- [START_HERE.md](../START_HERE.md) - 從這裡開始
- [QUICKSTART.md](../QUICKSTART.md) - 快速啟動指南

## 🏗️ 架構文檔

- [OOP_ARCHITECTURE.md](architecture/OOP_ARCHITECTURE.md) - OOP 架構說明
- [OOP_QUICK_REFERENCE.md](architecture/OOP_QUICK_REFERENCE.md) - OOP 快速參考

## 🎨 設計文檔

- [FOUR_RUNE_SPREAD_DESIGN.md](design/FOUR_RUNE_SPREAD_DESIGN.md) ⭐ - 4 陣占卜設計
- [VISUAL_RESOURCES_GUIDE.md](design/VISUAL_RESOURCES_GUIDE.md) ⭐ - 視覺資源指南

## 📊 分析報告

- [ANALYSIS_INDEX.md](analysis/ANALYSIS_INDEX.md) - 分析索引
- [BUSINESS_ANALYSIS.md](analysis/BUSINESS_ANALYSIS.md) - 商業分析
- [BUSINESS_SUMMARY.md](analysis/BUSINESS_SUMMARY.md) - 商業摘要
- [VISUAL_COMPARISON_REPORT.md](analysis/VISUAL_COMPARISON_REPORT.md) - 視覺對比報告
- [VIDEO_ANALYSIS_REPORT.md](analysis/VIDEO_ANALYSIS_REPORT.md) - 視頻分析報告

## 📖 操作指南

- [AI_INTEGRATION.md](guides/AI_INTEGRATION.md) - AI 整合指南
- [DEPLOYMENT_CHECKLIST.md](guides/DEPLOYMENT_CHECKLIST.md) - 部署檢查清單
- [QUICKTEST.md](guides/QUICKTEST.md) - 快速測試指南
- [QUICK_VISUAL_UPGRADE.md](guides/QUICK_VISUAL_UPGRADE.md) - 快速視覺升級

## 📚 參考資料

- [PROJECT_SUMMARY.md](reference/PROJECT_SUMMARY.md) - 專案摘要
EOF

echo "✓ 已創建文檔索引"

echo ""
echo "========================================"
echo "✅ 清理完成！"
echo "========================================"
echo ""
echo "📊 清理統計："
echo "- 已刪除臨時文件：3+ 個"
echo "- 已刪除測試腳本：13 個"
echo "- 已刪除舊代碼：3 個"
echo "- 已刪除過期文檔：8 個"
echo "- 已整理文檔：15+ 個"
echo ""
echo "📁 新目錄結構："
echo "- docs/architecture/ (架構文檔)"
echo "- docs/design/ (設計文檔)"
echo "- docs/analysis/ (分析報告)"
echo "- docs/guides/ (操作指南)"
echo "- docs/reference/ (參考資料)"
echo "- scripts/ (腳本工具)"
echo "- tools/ (測試工具)"
echo "- assets/ (資源文件)"
echo ""
echo "📖 查看文檔索引：docs/INDEX.md"
echo ""
