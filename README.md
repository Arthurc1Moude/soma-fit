# soma-fit

# Soma · 序身

中文运动、饮食和身体记录工具。游客记录保存在当前浏览器的 localStorage，账号记录同步至 D1。请勿把个人导出文件、API 密钥或运行时数据提交到仓库。

## 开发与检查

使用 Node.js 24，在仓库根目录运行以下命令，无需安装依赖。

```sh
node scripts/test-food.mjs
node scripts/build.mjs
node scripts/validate-artifact.mjs
```

前端入口为 client/index.html。原有 React 客户端以打包后的模块保存在 client/assets 下。饮食界面和检索逻辑分别位于 client/meal.js 和 client/foods.js。构建脚本将前端资源和 worker 下的处理器合并到 dist/server/index.js。部署目标为 Cloudflare Worker，静态 GitHub Pages 无法运行查询和 AI 中转接口。

Soma AI 沿用原站的 BUCKET 绑定及 SOMA_RELAY_TOKEN 服务端机密。未配置时不影响本地饮食记录。

## 营养数据

- 本地基础库保留原项目的中国食物成分表、Health Canada 和示例配方。热量受做法和实际份量影响。
- [USDA FoodData Central](https://fdc.nal.usda.gov/download-datasets/) 的 SR Legacy 2018 公共领域数据，采用营养素编号 1008，每 100 克的千卡。重新生成时下载 [CSV 压缩包](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip)，执行 `python3 scripts/foods.py /path/to/archive.zip`，然后重新构建。
- 输入停顿后自动查询 USDA FoodData Central（含英文的搜索词，使用限流的 DEMO_KEY），并向 [Open Food Facts](https://world.openfoodfacts.org/data) 请求。数据使用 ODbL 许可，商品检索与本地库分开，不打包第三方商品数据库。查询不附带个人饮食记录。结果缓存最多 24 小时。若服务限流，可继续本地查询或手动填写。

部署生成的 dist/ 与站点专属的 .openai/hosting.json 不提交到公开仓库。首次构建前，在 .openai/hosting.json 填入自己的站点配置，可参考 hosting.example.json。

## 账号与存储

仅在受信任的 Sites 身份网关后运行账号接口。网关必须清除伪造的 oai-authenticated-user-id 和邮箱头并注入已验证身份。不可将 Worker 直接暴露到公网。启用 ChatGPT 登录和 DB 绑定，部署时附带 dist/drizzle 迁移。构建后运行 node scripts/test-account.mjs。

游客选择由 soma_guest Cookie 记住一年。首次注册可复制游客档案，原始记录仍在本机。云端按账号保存个人档案，每份请求上限 1.5 MB，冲突时需先导出再刷新。演示记录与聊天内容不参与账号同步。
## 训练库和数据来源

- 常见早餐按典型份量和配方估算，具体以包装与称重为准。
- 国际动作索引使用 [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) 的公共领域动作名称、主要肌群和器械字段。随包离线提供，SVG 动画按常用动作类型绘制。
- 帕梅拉和 growingannanas 使用 [2022 年公开视频索引](https://www.kaggle.com/datasets/lostinworlds/fitness-youtubers) 中的 ID 和时长信息，课程分类按标题推断。脚本为 scripts/courses.py。Jo 的背部课程来自原频道。链接可用性及地区限制由 YouTube 决定。视频库不含视频文件。
- 相机计次为实验功能，自愿开启后从 jsDelivr 和 Google 加载 MediaPipe Pose Landmarker。在浏览器中识别，不向 Soma 或 Mina 提交摄像画面。
- 独立请求使用 D1 等待队列和加密的临时数据。中转端可同时发起多个 take，每次原子领取一个请求。实际推理并行度由外部接收程序及模型端决定。
