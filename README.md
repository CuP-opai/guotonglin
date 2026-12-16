# AI 工具集市 · MySQL 版

在 D:\Codex\ai-tools 使用 Node.js 22.19 运行 npm.cmd run dev，或双击 start.cmd。按终端地址访问。修改 .env.local 后要重启。Vite 开发和预览都加载本机 API，单独打开 dist/index.html 没有后端。

## 数据

本机 MySQL 8.0 程序位于 C:/Program Files/MySQL/MySQL Server 8.0/bin。database.mjs 连接 127.0.0.1:33617 的 ai_tools 数据库，未启动时自动拉起独立实例。数据在 runtime/mysql，连接配置在 runtime/db.json。独立实例会在网站退出后继续运行。请勿分享 runtime、.env.local 或将其提交到仓库。

旧 SQLite 已一次性导入。runtime/market.sqlite 和 runtime/before-mysql.sqlite 为切换前数据，后续不会同步。旧用户重新登录即可。迁移核对 1 个用户、25 款工具、5 个分类、2 条收藏或订阅。开发副本依赖这台电脑已初始化的 MySQL 数据目录，不适合直接拷贝到其他机器。

## 服务配置

在 .env.local 中填写服务商提供的值，不加 VITE_ 前缀。不要将密钥发送到聊天中。

- AI_URL 填完整的 OpenAI 兼容聊天补全接口地址，结尾一般是 /v1/chat/completions。AI_MODEL 填服务商的模型标识，AI_KEY 填 API 密钥。配置后助手向该服务发送最近 8 条消息和已上架工具名称、描述、价格。未配置或请求失败时使用本地关键词推荐。
- SMTP_HOST 填邮件服务器域名，SMTP_PORT 填 465 或 587，SMTP_USER 填发信邮箱，SMTP_PASS 填服务商的 SMTP 授权码。启用后新注册需要验证邮箱。旧用户先登录，在我的工具箱绑定邮箱，之后才能用忘记密码。验证码 10 分钟有效，重启后失效。未配置仍可用用户名注册。
- 登录后在我的工具箱投稿，在详情页评价。管理员从后台的内容审核进入。投稿通过即上架，评价通过后才公开。管理员授权命令为 npm.cmd run promote -- "已注册用户名"。

## 素材与检查

public/media 按原工具 ID 命名。SVG 来自 @lobehub/icons-static-svg，ICO 来自官网。JPG 为公开官网页面截图，原址见各工具详情。无图片时使用文字标识。初始价格及评分仅为样例。

npm.cmd test 检查上架列表、推荐和数据库事务回滚。npm.cmd run build 构建前端。仅供本地使用。

## 星图版

- 首页按 / 聚焦搜索框。切换「规划任务」后输入目标，即可使用本地工作流。点轨道上的图标看工具详情，点日轮进入星图。星图关系来自同类、共同标签和预设工作流的相邻步骤。
- 工作流内置六个主题及通用模板。可调整顺序、改写提示词、替换工具和标记完成。只生成计划，第三方工具的实际操作由使用者完成。勾选 AI 规划才会向已配置的模型发送任务及候选目录，模型返回无效时使用模板。
- 推荐使用类别、标签和功能词的余弦相似度，结合收藏、订阅、最近浏览、选型偏好和编辑评分。可在「帮我选工具」中清空浏览偏好。排行榜按当前站内记录计算，七天评价热度统计最近七天提交并获批的当前评价。
- 工作流（最近 20 份）、提示词收藏、选型偏好、最近浏览、支出与竞技场摘要按账号保存在当前浏览器的本地存储，访客数据独立。更换浏览器、访问端口或清除站点数据后不能从服务器恢复。工具收藏、订阅和评价仍在 MySQL 中。
- 在 .env.local 中配置 AI_URL、AI_KEY 和默认 AI_MODEL。竞技场还需要 AI_MODELS 填写同一接口可以调用的其他模型标识，用英文逗号分隔。修改后重启服务。两款不同模型同时收到题目，可能产生两次计费。竞技场的耗时包含网络等待，token 数仅在服务商报告时展示。

## 维护指南

日常开发用 npm.cmd run dev，修改后端模块后重启服务。npm.cmd run format 统一排版，npm.cmd run build 生成 dist。Vue 模板事件尽量只调用一个有名字的函数，多个赋值和分支写进 script setup，避免格式化后改变表达式含义。

| 想修改什么 | 先看这里 |
| --- | --- |
| 首页、分类页的搜索字段 | src/domain/search.js |
| 兴趣、收藏、订阅和浏览的推荐权重 | src/domain/recommendation.js |
| 工作流模板、提示词和星图协同关系 | src/recipes.js，步骤引用数据库工具 ID |
| 方案恢复、排序和本地存储 | src/composables/useWorkflow.js、useShelf.js |
| 请求、页面状态、路由 | src/api/index.js、src/store/index.js、src/router/index.js |
| 工具和分类增删改、投稿审核 | server/catalog.mjs、server.mjs 中的 moderate |
| 统一返回的页面数据、事务 | server/snapshot.mjs、server/storage.mjs |
| 规划模型、竞技场 | atlas-server.mjs |

分类接口返回名称字符串数组，后台表格在页面中转换为行对象。分类改名同时更新工具和待审投稿，已处理的投稿保留历史记录。界面中的管理员判断用 isAdmin，登录用户由 name 标识。

运行中的工具目录以 MySQL 为准。src/data/tools.js 是历史样例，修改它不会改变在架工具。页面数据从 POST /api/market 返回，普通操作更新整个页面状态，chat、plan 和 duel 单独返回结果。
