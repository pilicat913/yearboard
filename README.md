# Yearboard 年度桌面

[打开 Yearboard](https://yearboard-studio.sunsetlotus9.chatgpt.site/)

先调整相册排版，再点窗口里的 ＋ 添加照片。可以互换九格的位置，编辑程序坞、歌单和旅行足迹，导出整图或九宫格。

照片和草稿保存在当前浏览器。分享卡片会显示预览，模板链接只带样式配置。更换设备前请先备份草稿。

## 本地运行

在仓库根目录运行 `python3 -m http.server 8000 --directory web`，用浏览器打开 http://localhost:8000/ 。静态预览不提供访客统计，二维码默认链接到线上制作页。

## 带统计的部署

运行 `node scripts/pack.cjs` 生成 Worker 入口 `worker/index.js`，部署到支持 ES 模块的 Cloudflare Workers。创建 D1 数据库，执行 drizzle 目录中的 SQL 创建空表，绑定为 DB。若需要读取报表，请在服务端设置随机密钥 YEARBOARD_STATS_KEY。请勿把密钥写进前端或提交到仓库。

站点按北京时间汇总事件次数。首次访问通过浏览器本地标记估算，清除数据或换设备会重复计数。生成图片不代表分享成功。

地图数据来自 world-countries 与 world-atlas。第三方组件授权说明见 web 目录及各文件头。

Design by 霹雳小猫 · [Threads @imyouryeon913](https://www.threads.com/@imyouryeon913)
