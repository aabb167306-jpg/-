极限赛车｜全球匹配联机版

项目结构：
- index.html：手机/桌面浏览器赛车游戏，保留单人玩法、兰博基尼赛车和原有控制。
- server/index.js：Colyseus WebSocket 游戏服务器，使用 race 房间自动匹配，每房最多 4 人。
- server/package.json：服务器依赖和启动命令。
- render.yaml：Render Blueprint 配置，同时部署网页和多人服务器。

联机功能与限制：
- 玩家通过 Colyseus 的 joinOrCreate("race") 自动进入有空位的比赛房间。
- 服务器同步每位玩家的车道、速度和距离，客户端根据双方距离显示对手位置。
- 每个房间最多 4 人；满员后后续玩家会被放入新的房间。
- 游戏仍在浏览器本地运行；目前服务器同步位置状态，不负责权威碰撞判定、防作弊、断线重连、赛后排名或跨区域匹配。

部署服务器：
Render（推荐，一项服务同时托管网页和服务器）：
1. 将项目推送到 GitHub，并在 Render 中选择 New > Blueprint，连接该仓库。
2. Render 会读取根目录的 render.yaml。确认创建 `racing-matchmaking` Web Service。
3. Blueprint 使用 Node.js 20、`npm ci --prefix server` 构建、`npm start --prefix server` 启动，并通过 `/healthz` 检查服务状态。
4. 部署完成后访问 Render 提供的 HTTPS 域名。首页会显示赛车游戏，服务器和 Colyseus WebSocket 共用该域名。
5. 网页会自动将 HTTPS 转为 WSS 并连接同域服务器，无需手工填写 Render 地址。

本地启动服务器：
1. 使用 Node.js 20 或更高版本，在项目根目录执行 `npm ci --prefix server`。
2. 执行 `npm start --prefix server`。服务器默认监听 `PORT` 环境变量；本地未设置时使用 2567。
3. 浏览器访问 `http://localhost:2567/` 可打开游戏，健康检查地址为 `/healthz`。

配置并部署网页：
Render 单服务部署时网页会自动连接同域服务器。若将网页和服务器分开部署，可在 index.html 的 `race-server-url` meta 标签填写服务器 `wss://` 地址，或在页面加载前设置 `window.RACE_SERVER_URL`。网页必须通过 HTTPS 访问，服务器必须支持 WebSocket。
部署后点击“开始全球匹配”测试；其他玩家可加入有空位的房间。

本项目使用的 Colyseus 浏览器客户端由 esm.sh 加载，因此网页需要能够访问该 CDN。若要完全离线或自行托管客户端，应将其作为项目依赖构建到网页中。
