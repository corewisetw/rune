@echo off
REM HTML Class 修復腳本 (Windows版本)
REM 自動將舊的 class 名稱替換為新的 BEM 命名規範

echo 🔧 開始修復 HTML class 名稱...

REM 備份原文件
copy index.html index.html.backup >nul
echo ✅ 已備份原文件為 index.html.backup

REM 使用 PowerShell 進行替換
powershell -Command "(Get-Content index.html) -replace 'class=\"modal-content\"', 'class=\"modal__content\"' | Set-Content index.html"
powershell -Command "(Get-Content index.html) -replace 'class=\"modal-close\"', 'class=\"modal__close\"' | Set-Content index.html"
powershell -Command "(Get-Content index.html) -replace 'class=\"modal-subtitle\"', 'class=\"modal__subtitle\"' | Set-Content index.html"

powershell -Command "(Get-Content index.html) -replace 'class=\"category-tabs\"', 'class=\"form-tabs\"' | Set-Content index.html"
powershell -Command "(Get-Content index.html) -replace 'class=\"tab-btn active\"', 'class=\"form-tab form-tab--active\"' | Set-Content index.html"
powershell -Command "(Get-Content index.html) -replace 'class=\"tab-btn\"', 'class=\"form-tab\"' | Set-Content index.html"

powershell -Command "(Get-Content index.html) -replace 'class=\"type-btn\"', 'class=\"type-card\"' | Set-Content index.html"
powershell -Command "(Get-Content index.html) -replace 'class=\"type-icon\"', 'class=\"type-card__icon\"' | Set-Content index.html"
powershell -Command "(Get-Content index.html) -replace 'class=\"type-name\"', 'class=\"type-card__name\"' | Set-Content index.html"
powershell -Command "(Get-Content index.html) -replace 'class=\"type-desc\"', 'class=\"type-card__desc\"' | Set-Content index.html"

powershell -Command "(Get-Content index.html) -replace 'class=\"side-menu-content\"', 'class=\"side-menu__content\"' | Set-Content index.html"
powershell -Command "(Get-Content index.html) -replace 'class=\"side-menu-close\"', 'class=\"side-menu__close\"' | Set-Content index.html"
powershell -Command "(Get-Content index.html) -replace 'class=\"side-nav\"', 'class=\"side-menu__nav\"' | Set-Content index.html"
powershell -Command "(Get-Content index.html) -replace 'class=\"nav-link active\"', 'class=\"side-menu__link side-menu__link--active\"' | Set-Content index.html"
powershell -Command "(Get-Content index.html) -replace 'class=\"nav-link\"', 'class=\"side-menu__link\"' | Set-Content index.html"
powershell -Command "(Get-Content index.html) -replace 'class=\"side-menu-overlay\"', 'class=\"side-menu__overlay\"' | Set-Content index.html"

echo ✅ HTML class 名稱修復完成！
echo 📝 請檢查 index.html 並測試網站功能
echo 🔙 如需恢復，使用備份文件：copy index.html.backup index.html

pause
