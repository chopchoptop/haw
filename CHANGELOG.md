# Changelog

## 2.1.1

- 构建前清理 `dist`，避免将已删除源码的旧产物打入 npm 包。
- 发布前检查 Git 工作区，并随 npm 包提供版本变更记录。

## 2.1.0 - 2026-12-01

- 在原生 Node.js ESM 中修复 ICP 账户标识派生，覆盖匿名账户与非零 subaccount。
- 升级锁文件到 ICP Core 6 和 Canisters 4，继续支持 Core 5 与 Canisters 3 的配对安装。
- 新增独立的模块入口，保留现有 `dist` 导入路径。
- 修复十进制格式化、未来时间显示、深比较和 UTF-8 解码，改善 Webhook 错误处理。
- `deploy_canister` 返回罐子 ID。安装和升级支持分块 Wasm，匿名状态查询支持本地 replica。
- Cloudflare 账户校验检查 CRC32，`failed` 可指定 HTTP 状态。
