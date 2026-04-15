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

## 首次启动模型校准

1. 第一次打开前端时，系统会先进入“终端机校准”页。
2. 在页面中填写 `API Key`、`Base URL` 和 `模型名称`，保存后会写入 SQLite。
3. 校准成功后会自动回到首页，之后页面端不再提供修改入口。
4. 如果数据库里还没有校准信息，真实裁决流程不会启用。
5. `.env` 里的 `OPENAI_API_KEY`、`OPENAI_BASE_URL`、`OPENAI_MODEL` 仍可作为后端兜底配置使用。

## 测试

1. 后端测试：
   `npm run test:api`
2. 前端测试：
   `npm run test:web`
3. 全量测试：
   `npm run test`
4. Smoke：
   `npm run smoke`
5. Work Log 安装包：
   `npm run test:work-log`

## Work Log

本仓库通过子模块 `tools/work-log` 提供 Work Log 安装包，支持 Codex、Kiro 和 Claude Code。
默认日志会统一写入项目根目录下的 `./work-log/raw-YYYY-MM-DD.md`。

1. 初始化子模块：
   `git submodule update --init --recursive`
2. 安装 Codex hook 到当前项目：
   `node tools/work-log/install-codex-work-log.mjs --project .`
3. 安装 Kiro hook 到当前项目：
   `node tools/work-log/install-kiro-work-log.mjs --project .`
4. 安装 Claude Code hook 到当前项目：
   `node tools/work-log/install-claude-code-work-log.mjs --project .`
5. 也可以直接使用 npm script：
   `npm run install:work-log:codex`
   `npm run install:work-log:kiro`
   `npm run install:work-log:claude`
6. 安装后重启 Codex / Kiro / Claude Code，使新的 hook 配置生效。
7. 如果不希望把日志提交到仓库，请自行决定是否将 `work-log/` 加入 `.gitignore`。

## 构建

1. 全量构建：
   `npm run build`

## Docker

1. 构建：
   `docker compose build`
2. 运行：
   `docker compose up`

持久化数据位于 `./data`，其中包含 SQLite 文件和图片附件。
