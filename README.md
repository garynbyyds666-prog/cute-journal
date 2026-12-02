# 小确幸手帐

可爱风的 Windows 手帐应用：按日期写日记、选心情和天气、给页面贴贴纸。数据只保存在你自己的电脑上。

## 先预览（不用装任何东西）
双击 `index.html`，用浏览器打开就能看到界面（这种方式下数据存在浏览器里）。

## 运行成桌面软件
1. 安装 Node.js（选 LTS 版本）：https://nodejs.org
2. 在本文件夹的地址栏输入 `cmd` 回车，打开命令行
3. 依次运行：
   ```
   npm install
   npm start
   ```
4. 想生成安装包：`npm run build`，成品在 `dist` 文件夹里

如果 `npm install` 很慢或失败，先在命令行运行这两行再重试：
```
npm config set registry https://registry.npmmirror.com
set ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
```

## 生成 Windows 安装包（两种方法）
**方法 A：本机一键生成**
双击 `build.bat`，等它跑完，安装包会出现在 `dist` 文件夹（`CuteJournal-Setup-版本号.exe`）。需要先装好 Node.js。

**方法 B：上传 GitHub 后云端自动生成（不用装任何东西）**
把整个文件夹（包含隐藏的 `.github` 文件夹）上传到 GitHub 仓库的 main 分支后，点仓库顶部的 Actions，等绿色对勾出现，进入那次运行，页面底部 Artifacts 里下载 `CuteJournal-Windows-Installer`，解压就是安装包。以后每次更新代码都会自动重新生成。

提示：安装时 Windows 可能弹出“未知发布者”的蓝色警告，因为没有买代码签名证书，点“更多信息”再“仍要运行”即可。

## 日记数据在哪
`C:\Users\你的用户名\AppData\Roaming\小确幸手帐\journal-data.json`，备份这个文件就行。

## 上传到 GitHub
1. 在 GitHub 点 New repository，起个名字，创建
2. 点 uploading an existing file，把本文件夹里的文件拖进去（不要拖 `node_modules` 和 `dist`）
3. 点 Commit changes

## 以后想改的地方
- 想换更可爱的字体：下载免费商用字体放进项目，在 `style.css` 里用 `@font-face` 引入，再改 `--font-hand`
- 贴纸（分 5 个分类）、心情、天气列表在 `app.js` 最前面，直接改 emoji 就行
