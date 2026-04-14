# Dispute Terminal

一个给创业团队使用的“分歧终端机”MVP。大家把分歧丢进来，`马文` 常态裁决，`深思` 低概率降临。

## 本地开发

1. 复制环境变量：
   `cp .env.example .env`
2. 安装依赖：
   `npm install`
3. 启动后端：
   `npm run dev:api`
4. 启动前端：
   `npm run dev:web`

## 测试

1. 后端测试：
   `npm run test:api`
2. 前端测试：
   `npm run test:web`
3. 全量测试：
   `npm run test`
4. Smoke：
   `npm run smoke`

## 构建

1. 全量构建：
   `npm run build`

## Docker

1. 构建：
   `docker compose build`
2. 运行：
   `docker compose up`

持久化数据位于 `./data`，其中包含 SQLite 文件和图片附件。
