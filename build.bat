@echo off
chcp 65001 >nul
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
  echo 还没有安装 Node.js，请先到 https://nodejs.org 下载安装 LTS 版本，然后重新双击本文件。
  pause
  exit /b 1
)
echo 正在安装依赖，第一次会比较久，请耐心等待...
set ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
set ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/
call npm install --registry=https://registry.npmmirror.com
if errorlevel 1 goto fail
echo 正在生成安装包...
call npm run build
if errorlevel 1 goto fail
echo.
echo 完成！安装包在 dist 文件夹里，文件名是 CuteJournal-Setup-版本号.exe
start "" dist
pause
exit /b 0
:fail
echo.
echo 出错了，请把上面的报错文字发给我。
pause
exit /b 1
