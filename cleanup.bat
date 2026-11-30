@echo off
chcp 65001 >nul
echo ========================================
echo 🧹 盧恩占卜網站 - 資料夾清理工具
echo ========================================
echo.

echo [階段 1/4] 刪除臨時和過期文件...
echo.

REM 刪除臨時文件
if exist "pi-session-*.html" (
    del /q "pi-session-*.html"
    echo ✓ 已刪除 session 文件
)

if exist "index.html.backup-auto" (
    del /q "index.html.backup-auto"
    echo ✓ 已刪除 index.html.backup-auto
)

if exist "videos\*.backup" (
    del /q "videos\*.backup"
    echo ✓ 已刪除視頻備份文件
)

REM 刪除測試腳本
del /q "analyze-tarot-site.js" 2>nul
del /q "analyze-visual-differences.js" 2>nul
del /q "analyze-reference-rune-site.js" 2>nul
del /q "record-comparison.js" 2>nul
del /q "record-divination-flow.js" 2>nul
del /q "record-rune-only.js" 2>nul
del /q "verify-videos.js" 2>nul
del /q "inspect-modal.js" 2>nul
del /q "test-after-fix.js" 2>nul
del /q "visual-check.js" 2>nul
del /q "drawer-test.js" 2>nul
del /q "audit.js" 2>nul
del /q "scrape-runes.js" 2>nul
echo ✓ 已刪除測試腳本 (13 個)

REM 刪除舊代碼
del /q "app.js" 2>nul
del /q "cache-manager.js" 2>nul
del /q "styles.css" 2>nul
echo ✓ 已刪除舊代碼 (3 個)

REM 刪除過期文檔
del /q "CSS_FIX_REPORT.md" 2>nul
del /q "UPDATE_FIX.md" 2>nul
del /q "VIDEO_FIXED.md" 2>nul
del /q "CHANGELOG_OOP.md" 2>nul
del /q "README_OOP.md" 2>nul
del /q "OOP_MIGRATION_GUIDE.md" 2>nul
del /q "FLOW_COMPARISON_GUIDE.md" 2>nul
del /q "WATCH_NOW.md" 2>nul
echo ✓ 已刪除過期文檔 (8 個)

echo.
echo [階段 2/4] 創建新目錄結構...
echo.

REM 創建目錄
mkdir "docs" 2>nul
mkdir "docs\architecture" 2>nul
mkdir "docs\design" 2>nul
mkdir "docs\analysis" 2>nul
mkdir "docs\guides" 2>nul
mkdir "docs\reference" 2>nul
mkdir "scripts" 2>nul
mkdir "tools" 2>nul
mkdir "assets" 2>nul
mkdir "assets\images" 2>nul
mkdir "assets\fonts" 2>nul
mkdir "assets\icons" 2>nul

echo ✓ 已創建目錄結構

echo.
echo [階段 3/4] 移動文件到新目錄...
echo.

REM 移動架構文檔
move /y "OOP_ARCHITECTURE.md" "docs\architecture\" 2>nul
move /y "OOP_QUICK_REFERENCE.md" "docs\architecture\" 2>nul
echo ✓ 已移動架構文檔

REM 移動設計文檔
move /y "FOUR_RUNE_SPREAD_DESIGN.md" "docs\design\" 2>nul
move /y "VISUAL_RESOURCES_GUIDE.md" "docs\design\" 2>nul
echo ✓ 已移動設計文檔

REM 移動分析報告
move /y "BUSINESS_ANALYSIS.md" "docs\analysis\" 2>nul
move /y "BUSINESS_SUMMARY.md" "docs\analysis\" 2>nul
move /y "VISUAL_COMPARISON_REPORT.md" "docs\analysis\" 2>nul
move /y "VIDEO_ANALYSIS_REPORT.md" "docs\analysis\" 2>nul
move /y "ANALYSIS_INDEX.md" "docs\analysis\" 2>nul
echo ✓ 已移動分析報告

REM 移動操作指南
move /y "AI_INTEGRATION.md" "docs\guides\" 2>nul
move /y "DEPLOYMENT_CHECKLIST.md" "docs\guides\" 2>nul
move /y "QUICKTEST.md" "docs\guides\" 2>nul
move /y "QUICK_VISUAL_UPGRADE.md" "docs\guides\" 2>nul
echo ✓ 已移動操作指南

REM 移動參考文檔
move /y "PROJECT_SUMMARY.md" "docs\reference\" 2>nul
echo ✓ 已移動參考文檔

REM 移動腳本
move /y "fix-html-classes.sh" "scripts\" 2>nul
move /y "fix-html-classes.bat" "scripts\" 2>nul
echo ✓ 已移動腳本

REM 移動工具
move /y "divination-flow-comparison.html" "tools\" 2>nul
echo ✓ 已移動工具

REM 複製主要文檔到 docs（保留根目錄的副本）
copy /y "README.md" "docs\README.md" 2>nul
copy /y "START_HERE.md" "docs\START_HERE.md" 2>nul
copy /y "QUICKSTART.md" "docs\QUICKSTART.md" 2>nul
echo ✓ 已複製主要文檔

echo.
echo [階段 4/4] 創建索引文件...
echo.

REM 創建 docs/INDEX.md
(
echo # 📚 文檔索引
echo.
echo ## 🚀 快速開始
echo.
echo - [README.md](../README.md^) - 專案說明
echo - [START_HERE.md](../START_HERE.md^) - 從這裡開始
echo - [QUICKSTART.md](../QUICKSTART.md^) - 快速啟動指南
echo.
echo ## 🏗️ 架構文檔
echo.
echo - [OOP_ARCHITECTURE.md](architecture/OOP_ARCHITECTURE.md^) - OOP 架構說明
echo - [OOP_QUICK_REFERENCE.md](architecture/OOP_QUICK_REFERENCE.md^) - OOP 快速參考
echo.
echo ## 🎨 設計文檔
echo.
echo - [FOUR_RUNE_SPREAD_DESIGN.md](design/FOUR_RUNE_SPREAD_DESIGN.md^) ⭐ - 4 陣占卜設計
echo - [VISUAL_RESOURCES_GUIDE.md](design/VISUAL_RESOURCES_GUIDE.md^) ⭐ - 視覺資源指南
echo.
echo ## 📊 分析報告
echo.
echo - [ANALYSIS_INDEX.md](analysis/ANALYSIS_INDEX.md^) - 分析索引
echo - [BUSINESS_ANALYSIS.md](analysis/BUSINESS_ANALYSIS.md^) - 商業分析
echo - [BUSINESS_SUMMARY.md](analysis/BUSINESS_SUMMARY.md^) - 商業摘要
echo - [VISUAL_COMPARISON_REPORT.md](analysis/VISUAL_COMPARISON_REPORT.md^) - 視覺對比報告
echo - [VIDEO_ANALYSIS_REPORT.md](analysis/VIDEO_ANALYSIS_REPORT.md^) - 視頻分析報告
echo.
echo ## 📖 操作指南
echo.
echo - [AI_INTEGRATION.md](guides/AI_INTEGRATION.md^) - AI 整合指南
echo - [DEPLOYMENT_CHECKLIST.md](guides/DEPLOYMENT_CHECKLIST.md^) - 部署檢查清單
echo - [QUICKTEST.md](guides/QUICKTEST.md^) - 快速測試指南
echo - [QUICK_VISUAL_UPGRADE.md](guides/QUICK_VISUAL_UPGRADE.md^) - 快速視覺升級
echo.
echo ## 📚 參考資料
echo.
echo - [PROJECT_SUMMARY.md](reference/PROJECT_SUMMARY.md^) - 專案摘要
) > "docs\INDEX.md"

echo ✓ 已創建文檔索引

echo.
echo ========================================
echo ✅ 清理完成！
echo ========================================
echo.
echo 📊 清理統計：
echo - 已刪除臨時文件：3+ 個
echo - 已刪除測試腳本：13 個
echo - 已刪除舊代碼：3 個
echo - 已刪除過期文檔：8 個
echo - 已整理文檔：15+ 個
echo.
echo 📁 新目錄結構：
echo - docs/architecture/ (架構文檔)
echo - docs/design/ (設計文檔)
echo - docs/analysis/ (分析報告)
echo - docs/guides/ (操作指南)
echo - docs/reference/ (參考資料)
echo - scripts/ (腳本工具)
echo - tools/ (測試工具)
echo - assets/ (資源文件)
echo.
echo 📖 查看文檔索引：docs\INDEX.md
echo.
pause
