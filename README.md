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

账号使用 Supabase Auth：邮箱密码、Google OAuth 和 Apple OAuth。Worker 运行环境需配置 `SUPABASE_URL` 与 `SUPABASE_ANON_KEY`，不要把密钥提交到仓库；不需要 service-role key。Supabase 中启用邮箱密码和邮箱验证（关闭 autoconfirm 以使用 PKCE），为生产环境配置 SMTP，并配置 Google、Apple 提供方。将站点回调地址 `https://<站点域名>/api/auth/callback` 加入允许的重定向 URL，站点地址也需设置为实际域名。部署时应用 `dist/drizzle` 中按序排列的迁移，并运行 `node scripts/test-account.mjs`。

Supabase 会话只保存在 HttpOnly Cookie 中；健康档案和裁切压缩后的头像、主页壁纸由 D1 保存。首次登录时在弹出的资料卡片中设置用户名，之后可在“我”页面的“资料”中修改用户名、显示名称、简介、头像和主页壁纸。游客记录保存在本机，注册后可选择导入，原始记录仍留在本机。每份健康档案请求上限 1.5 MB，冲突时需先导出再刷新。演示记录与聊天内容不参与账号同步。

此前由 ChatGPT 身份创建的云端档案仍保留在 D1，但旧身份与 Supabase 用户 ID 不同，不会自动关联。切换生产登录前，需要为已有用户安排单独的数据迁移或导出/导入。
## 训练库和数据来源

- 常见早餐按典型份量和配方估算，具体以包装与称重为准。
- 国际动作索引使用 [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) 的公共领域动作名称、主要肌群和器械字段。随包离线提供，SVG 动画按常用动作类型绘制。
- 帕梅拉和 growingannanas 使用 [2022 年公开视频索引](https://www.kaggle.com/datasets/lostinworlds/fitness-youtubers) 中的 ID 和时长信息，课程分类按标题推断。脚本为 scripts/courses.py。Jo 的背部课程来自原频道。链接可用性及地区限制由 YouTube 决定。视频库不含视频文件。
- 相机计次为实验功能，自愿开启后从 jsDelivr 和 Google 加载 MediaPipe Pose Landmarker。在浏览器中识别，不向 Soma 或 Mina 提交摄像画面。
- 独立请求使用 D1 等待队列和加密的临时数据。中转端可同时发起多个 take，每次原子领取一个请求。实际推理并行度由外部接收程序及模型端决定。
