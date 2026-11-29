# DSH Budget View

<p align="center">
  <img src="icon.svg" width="72" height="72" alt="dsh-budget-view icon">
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/dsh-budget-view"><img alt="npm version" src="https://img.shields.io/npm/v/dsh-budget-view"></a>
  <a href="https://github.com/SuShuheng/dsh-budget-view/releases"><img alt="GitHub release" src="https://img.shields.io/github/v/release/SuShuheng/dsh-budget-view"></a>
  <a href="LICENSE"><img alt="license" src="https://img.shields.io/badge/license-MIT-blue.svg"></a>
  <a href="https://github.com/SuShuheng/dsh-budget-view"><img alt="DSH plugin" src="https://img.shields.io/badge/DSH-plugin-5B8DEF"></a>
</p>

**DSH Budget View** 是一个 DeepSeek Harness 插件，在输入框下方和新会话页展示：

- **Codex** 5 小时 / 7 天剩余额度
- **OpenCode Go** 5 小时 / 7 天剩余额度（读取 `OPENCODE_API_KEY` 环境变量）
- **DeepSeek API** 账户余额
- DeepSeek **波峰 / 波谷** 状态
- 按 DeepSeek 官方人民币峰谷价估算的**本次会话费用**

`0.5.2` 修复**手动创建 Magpie API 提供商后额度不显示**的问题：现在识别任意名称含 `magpie` 的提供商（例如 `magpie-api`），也识别模型 ID 带 `opencode-go/`、`codex/`、`deepseek-ai/` 上游前缀的自定义路由；网关凭据既可填引用，也可直接粘贴密钥；保留默认值时自动读取所选提供商的 `apiKeyEnv`。反向代理域名（`http` / `https`）与 `?key=` 参数均可直接使用。受限网关密钥（`403 gateway_key_held`）改读 `/v1/magpie/limit` 显示密钥自身额度，不再误报认证失败。

`0.5.1` 新增 **远程 Magpie 自动发现**：直接复用 DSH 中 `magpie` / `magpie-responses` / `magpie-anthropic` 提供商的 `baseURL`，非本机地址（例如局域网或 Tailscale 上的 Magpie）不再回退到 `127.0.0.1`。同时修复 Magpie 未提供 DeepSeek 余额卡片时余额显示 `—` 的问题。

`0.5.0` 新增 **Magpie App** 接入：通过 Magpie 网关读取 OpenCode Go 5 小时 / 7 天额度、DeepSeek 余额与 Codex 5 小时 / 7 天额度，同时保留原生查询方式。

`0.5.2` 沿用面向 DSH Desktop `0.2.1-rc.2` 的原生 Slot、Projection、主题变量和 RPC 接口。启动 Magpie 或配置原生服务凭据后即可显示额度或余额；启用 `dsh-context` 后可按请求精确计算 token 与费用。

## 功能

### 输入框下方

最左侧显示 DeepSeek 波峰 / 波谷徽标，随后是余额与本次费用：

```text
● 波峰   余额 ¥6.45 · 本次 ≈¥6.10
```

- 波峰为琥珀色，波谷为绿色；每 30 秒自动刷新
- 悬停可查看北京时间峰谷规则
- 仅 DeepSeek 官方模型显示峰谷徽标
- Codex 模型显示 5h / 7d 剩余额度
- `opencode-go` 提供商的模型显示 `OpenCode Go · 5h 69% · 7d 95%`，悬停查看重置时间

### 新会话页

在工作区、预设模式同一行的右侧显示紧凑胶囊：

- **Codex**：星标 + `5h 69%` + `7d 95%`
- **OpenCode Go**：`OpenCode Go` + `5h 69%` + `7d 95%`
- **DeepSeek**：钱包 + `余额 ¥6.45` + `波峰 / 波谷` 徽标
- 支持胶囊 / 纯文本两种样式，紧凑 / 标准两种密度
- 窄窗口自动换行

### 插件详情设置

打开 **设置 → 插件 → dsh-budget-view**，在插件详情页调整并自动保存：

| 设置 | 可选值 | 默认 |
| --- | --- | --- |
| 费用货币 | 自动 / USD / CNY | 自动 |
| 汇率模式 | 自动（ECB）/ 手动 | 自动 |
| 备用 USD → CNY 汇率 | 0.01–100 | 7.1 |
| 显示本次费用 | 开 / 关 | 开 |
| 显示 DeepSeek 余额 | 开 / 关 | 开 |
| 区分波峰 / 波谷计价 | 开 / 关 | 开 |
| 刷新间隔 | 15 / 30 / 60 / 120 / 300 秒 | 60 秒 |
| 新会话页显示 | 全部（Codex / DeepSeek / OpenCode Go）/ 跟随当前模型 / 仅 Codex / 仅 DeepSeek / 仅 OpenCode Go | 全部 |
| 新会话页样式 | 胶囊 / 徽标、纯文本 | 胶囊 |
| 胶囊密度 | 紧凑 / 标准 | 紧凑 |
| 显示图标 | 开 / 关 | 开 |
| 新会话页波峰 / 波谷 | 开 / 关 | 开 |
| 输入栏左侧波峰 / 波谷 | 开 / 关 | 开 |
| 余额与额度来源 | 自动 / 原生 / Magpie | 自动 |
| Magpie 网关地址 | URL；留空自动发现 | 当前提供商（含手动创建的自定义模型 API）的 `baseURL` → DSH 中 `magpie*` 提供商的 `baseURL` → `MAGPIE_ADDR` → 本机 Magpie 端口 → `http://127.0.0.1:3425` |
| Magpie 网关凭据引用或密钥 | 凭据键名 / 环境变量名 / 直接粘贴密钥 | 当前提供商的 `apiKeyEnv` → `MAGPIE_GATEWAY_KEY` → `MAGPIE_API_KEY` |
| Codex auth.json 路径 | 路径文本 | `~/.codex/auth.json` |
| DeepSeek 凭据引用 | 凭据键名 | `DEEPSEEK_API_KEY` |
| DeepSeek API 基址 | URL | `https://api.deepseek.com` |

设置保存在 `$DSH_HOME/storages/dsh-budget-view.json`。

### Magpie App

支持 [yetone/magpie](https://github.com/yetone/magpie) 的公开只读用量接口 `GET /v1/magpie/quotas`，响应结构与 `magpie quota --json` 对应，见 [Magpie 源码中的接口与额度定义](https://github.com/yetone/magpie/blob/main/internal/provider/quotas.go)。受限网关密钥改读 `GET /v1/magpie/limit`（见下文“受限网关密钥”）。无需复制 Magpie 内的厂商 API Key 或 Codex OAuth token。

1. 启动 Magpie，确认其用量页能读取对应服务。
2. 在 DSH 中配置好 Magpie 提供商（自带的 `magpie*` 路由，或手动填写的 `magpie-api` 等自定义模型 API），或在插件设置中选择“自动”/“Magpie”。
3. 输入框与新会话页即可展示额度 / 余额；悬停查看 Magpie 来源、读取时间、缓存标记及重置时间。

来源选择：

- **自动**：优先使用 Magpie 对应服务的卡片；网关不可用或没有该服务时，原生提供商与新会话页汇总回退原生查询。卡片本身报错时保留错误，避免显示另一个账户的数据。
- **原生**：仅使用原生凭据和接口；Magpie 模型的额度显示不可用。
- **Magpie**：额度只读取 Magpie；网关明确没有 DeepSeek 余额卡片时回退 DSH 已配置的官方余额（见下文“余额回退”）。
- 选中 Magpie 模型时，自动模式只读取 Magpie，不会回退成无关的原生账户。

支持 DSH 自带的 `magpie`、`magpie-responses`、`magpie-anthropic`，也支持手动创建的自定义模型 API 提供商：提供商 ID 含 `magpie`（如 `magpie-api`）即按 Magpie 处理；即使 ID 不含 `magpie`，模型 ID 的上游前缀也会被识别。按模型 ID 的上游前缀识别：

| 模型 ID 示例 | 展示信息 |
| --- | --- |
| `opencode-go/deepseek-v4-pro` | OpenCode Go 5h / 7d 剩余额度 |
| `deepseek/deepseek-v4-pro`、`deepseek-ai/deepseek-v4-pro` | DeepSeek 余额与会话费用估算 |
| `codex/gpt-5` | Codex 5h / 7d 剩余额度 |

Go 下的 DeepSeek 模型不会显示 DeepSeek 官方账户余额或按官方单价计费；无法确定上游的 `group/...` 路由不显示输入栏预算。

#### 网关地址

插件按以下顺序解析 Magpie 网关，**通常不需要手工填写地址**：

1. 插件设置中的 **Magpie 网关地址**（显式配置优先，可填反向代理域名，`http` / `https` 均可）。
2. 当前所选提供商的 `baseURL`（含手动创建的自定义模型 API，例如 `https://magpie.example.com/v1`）。
3. DSH 当前配置中 `magpie*` 提供商的 `baseURL`（支持局域网 / Tailscale 远程地址）。
4. 环境变量 `MAGPIE_ADDR`。
5. 本机 `$XDG_CONFIG_HOME/magpie/settings.json` 的端口，默认 `http://127.0.0.1:3425`。

因此，当 DSH 的模型路由指向 `http://100.66.1.5:3425/v1` 这类非本机 Magpie 时，插件会直接复用该地址；即使 Magpie 没装在本机、本机也没有 3425 端口，Codex 和 OpenCode Go 额度仍能显示。地址中的查询参数（例如 Magpie 支持的 `?key=`）会保留。

远程网关若启用了局域网共享并需要认证，可填写网关 Key。**Magpie 网关凭据引用或密钥** 字段接受三种写法：

- DSH 凭据键名或环境变量名（如 `MAGPIE_API_API_KEY`、`MAGPIE_GATEWAY_KEY`）；
- 直接粘贴的网关密钥（如 `sk-magpie-...`）；
- 保留默认值（`MAGPIE_GATEWAY_KEY`）：自动使用所选提供商的 `apiKeyEnv`（DSH 手动创建提供商时写入的引用），再回退 `MAGPIE_GATEWAY_KEY`、`MAGPIE_API_KEY`。

只读 Key 可以读取 `/v1/magpie/quotas`，不能调用模型。

#### 受限网关密钥

Magpie 的网关密钥可以被限制到额度、部分模型或部分账号。此时按设计 `GET /v1/magpie/quotas` 会返回 `403 gateway_key_held`，不再返回各厂商卡片。插件会改读 `GET /v1/magpie/limit`，在输入栏和新会话页显示该密钥自身的剩余额度（例如 `密钥 5h 62% · 7d 80%`）与重置时间，而不是误报“认证失败”。

若还想看到 Codex / OpenCode Go / DeepSeek 的模型额度，请在 Magpie 的 **Gateway keys** 中为该密钥打开 **Quotas**（`magpie gateway-key quotas <id> on`），插件会照常读取它被允许的卡片。

#### 远程网关的汇总

汇总（新会话页“全部”）会合并 DSH 中所有 Magpie 路由的额度卡片；`magpie` 和 `magpie-responses` 指向同一网关时只请求一次。某一网关不可达时保留其他网关的卡片，不会因为一个地址失败而全部显示 `—`。

#### 多账号选择

Magpie 有多个同类账户 / Key 时，选择该服务**最近一次经网关服务请求**的卡片；都未使用时取接口中的第一张。不会将多个账户的百分比相加，也不代表路由下一次必定使用该账户。DeepSeek 同时有人民币与美元余额时优先人民币，并在接口提供时显示赠送 / 充值明细。

#### 余额回退

远程 Magpie 可能按用量页设置隐藏 DeepSeek 余额卡片，此时接口只返回 Codex / OpenCode Go。插件会在 Magpie 明确没有 DeepSeek 余额卡片时，回退读取 DSH 中已配置的 DeepSeek 官方凭据，并在悬停说明“Magpie 未提供 DeepSeek 余额”；不会把 Magpie 的额度或余额混入其他账户。若 Magpie 卡片本身报错，则保留错误，不切换到原生账户。

Host 缓存成功响应与受限密钥额度最多 30 秒，按网关地址和凭据隔离。本机访问通常无需认证；远程访问须在 Magpie 启用共享，并通过 DSH credentials 服务、环境变量或直接粘贴提供网关 Key。通过凭据引用读取的密钥与原始账户详情不会返回浏览器；直接粘贴到插件设置字段的密钥会保存在插件设置 JSON 中（仅本机）。上游错误正文不会透传。

### OpenCode Go 凭据

原生查询优先从 DSH credentials 服务解析 `OPENCODE_API_KEY`，再回退进程环境变量。也可以在运行 DSH 的环境中设置 `OPENCODE_API_KEY`，然后完全退出并重新启动 DSH，让 Host 进程读取新的环境变量。Windows PowerShell 可持久化为用户环境变量：

```powershell
[Environment]::SetEnvironmentVariable('OPENCODE_API_KEY', '你的 OpenCode API Key', 'User')
```

额度由 Host 使用 Bearer 认证查询 `https://opencode.ai/zen/go/v1/usage`。接口来源见 [OpenCode 官方用量接口 PR](https://github.com/anomalyco/opencode/pull/16513)。当前响应的 `usage.rolling` / `usage.weekly` 对应 5 小时 / 7 天窗口，`percent` 是已用百分比；插件显示 `100 - percent`，并兼容旧版 `rollingUsage` / `weeklyUsage` 响应。

- Key 只在 Host 从凭据服务或进程环境读取，不写入插件设置，也不会返回浏览器。
- 使用既有刷新间隔，Host 对成功结果缓存最多 30 秒；更换 Key 会使用独立缓存。
- `rate-limited` 窗口显示 `0%` 剩余；缺少 Key、认证失败或查询失败时显示 `—`，悬停查看原因。
- `opencode-go` 下的 DeepSeek 模型显示 Go 订阅额度，不展示 DeepSeek 官方账户余额或会话费用。

## 计价规则

费用按 [DeepSeek 官方价格页](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/) 的人民币价计算（元 / 百万 tokens）：

| 模型 | 时段 | 输入未命中 | 输入命中 | 输出 |
| --- | --- | ---: | ---: | ---: |
| `deepseek-flash` | 波峰 | 2.00 | 0.04 | 8.00 |
| `deepseek-flash` | 波谷 | 1.00 | 0.02 | 4.00 |
| `deepseek-v4-pro` | 波峰 | 9.00 | 0.30 | 27.00 |
| `deepseek-v4-pro` | 波谷 | 4.50 | 0.15 | 13.50 |

- **波峰**：北京时间周一至周五 `9:00–12:00`、`14:00–18:00`
- **波谷**：其余时间、周末、中国法定节假日全天
- 调休上班的周六 / 周日仍按官方“周末全天”规则计为波谷
- 内置国务院 [2025 年放假通知](https://www.gov.cn/zhengce/zhengceku/202411/content_6986383.htm) 与 [2026 年放假通知](https://www.gov.cn/zhengce/content/202511/content_7047090.htm) 的完整放假日期
- 可通过设置 JSON 的 `cnHolidays` 追加日期：

```json
{
  "cnHolidays": ["2027-01-01"]
}
```

### Token 来源

优先读取 **dsh-context** 的按日 `contextActivity` 账本，并把节假日工作日的 `peak` token 重新按波谷价计价；普通工作日继续使用 `contextTimeline` 的 `peak` / `off` 分桶。

如果 dsh-context 不可用：

1. 回退到 `contextTimeline.cost`（不能重新归类历史节假日）
2. 再回退到 DSH `tokenUsage`，按当前模型和当前时段估算

费用是估算值，不等同于 DeepSeek 账单。

## 汇率

仅支持 **USD → CNY**。`fxMode: "auto"` 时 Host 从 ECB 参考汇率（[Frankfurter](https://api.frankfurter.app/latest?from=USD&to=CNY)）获取，缓存 6 小时；失败时回退到手动备用汇率。设置页显示当前汇率、日期和刷新按钮。

DeepSeek 价格本身为人民币；美元显示按 `CNY 成本 ÷ USD→CNY 汇率` 计算。

## 安装

### 通过插件页面

1. 打开 DSH Desktop 的“插件”页面，添加插件。
2. 输入 npm 包名：

   ```text
   dsh-budget-view@0.5.2
   ```

3. 安装后完全退出并重新打开 DSH。
4. 在输入框下方和新会话页查看预算信息。

安装源可选择 npm 官方源或镜像源。镜像同步可能延迟，固定版本可使用 `dsh-budget-view@0.5.2`。

### 使用 dsh 命令

先启动一次 DSH Desktop 完成初始化，再完全退出，在终端运行：

```powershell
dsh plugin --profile desktop add dsh-budget-view@0.5.2
```

安装后重新打开 DSH。

### 从 Release 或本地包安装

从 [v0.5.2 Release](https://github.com/SuShuheng/dsh-budget-view/releases/tag/v0.5.2) 下载 [dsh-budget-view-0.5.2.tgz](https://github.com/SuShuheng/dsh-budget-view/releases/download/v0.5.2/dsh-budget-view-0.5.2.tgz)，在插件页面选择本地安装。也可以使用版本标签：

```text
github:SuShuheng/dsh-budget-view#v0.5.2
```

本地开发目录可直接添加；安装后同样需要重启 DSH。

### 从 0.5.1 或更早版本升级

更新到 `dsh-budget-view@0.5.2` 后完全重启 DSH。既有设置会保留。手动创建的自定义模型 API 提供商（如 `magpie-api`）无需改名：提供商 ID 含 `magpie` 即可；网关地址留空时会自动复用当前提供商或 DSH 中 `magpie*` 提供商的 `baseURL`；凭据留空时会自动使用该提供商的 `apiKeyEnv`。如果之前把网关密钥直接粘贴在“Magpie 网关凭据引用”里，0.5.2 会把它当作密钥使用，不会再忽略。受限网关密钥会显示密钥自身额度；要在 Magpie 中开启该密钥的 **Quotas** 后才会显示各模型额度。使用 Magpie 时无需复制厂商密钥；要保持原生直连，可在插件设置中选择“原生”。原生 OpenCode Go 支持 DSH credentials 服务或 `OPENCODE_API_KEY` 环境变量。

从 `0.3.1` 升级时，新会话页原来的“Codex 与 DeepSeek”（`heroMode: "both"`）显示全部三项，也可选择“跟随当前模型”或“仅 OpenCode Go”。

## 兼容性与依赖

- **DSH Desktop**：`0.2.1-rc.2`（使用公开 Slot、Projection、主题 token 与 Host RPC）
- **dsh-context**：可选，建议启用，用于精确 token 与按日峰谷重算
- **dsh-codex-auth**：可选，用于读取 Codex 凭据；未安装时回退 `~/.codex/auth.json`
- 不需要额外 npm 依赖

网络接口：

- Codex：`https://chatgpt.com/backend-api/wham/usage`
- OpenCode Go：`https://opencode.ai/zen/go/v1/usage`
- DeepSeek：`https://api.deepseek.com/user/balance`
- 汇率：`https://api.frankfurter.app/latest?from=USD&to=CNY`
- Magpie：`/v1/magpie/quotas`（额度卡片）与 `/v1/magpie/limit`（受限网关密钥自身额度），自动复用当前提供商或 DSH `magpie*` 提供商的 `baseURL`（可为反向代理 / 远程地址）

原生模式下，DeepSeek 与 OpenCode Go API Key 通过 DSH credentials 服务或环境变量读取，Codex 凭据通过 `codexAuth` 服务或本地 `auth.json` 读取，**不会返回给浏览器**。Magpie 模式直接读取网关的额度 / 余额报告。

## 开发与验证

```powershell
npm run check
npm test
```

`npm test` 覆盖：

- 2025 / 2026 国务院节假日与调休上班日
- 波峰 / 波谷边界（9:00、12:00、14:00、18:00）
- 节假日按波谷重算、普通工作日按波峰计算
- `cnHolidays` 追加日期
- `contextActivity` / `contextTimeline` / `tokenUsage` 三级回退
- CNY / USD 显示
- OpenCode Go 的 Host RPC、Bearer 认证、剩余额度换算、新旧响应、缓存与换 Key
- OpenCode Go 的缺失凭据、认证失败、超时、无效响应及汇总查询隔离
- OpenCode Go 的输入栏、新会话页显示模式、胶囊 / 纯文本及中英文文案
- Magpie 三条路由与手动创建提供商（`magpie-api`、任意名称 + 上游前缀）的上游识别、额度 / 余额解析、多账号选择、来源与缓存提示
- Magpie 汇总查询、网关认证、超时、无效响应、凭据切换及原生回退隔离
- Magpie 网关地址自动发现（当前提供商、DSH Config 服务与 profile patch 三种来源）、反向代理域名 / `?key=` 与多网关汇总
- 网关凭据引用、提供商 `apiKeyEnv` 自动发现、直接粘贴密钥与缓存隔离
- 受限网关密钥的 `403 gateway_key_held` → `/v1/magpie/limit` 密钥额度回退与缓存
- Magpie 缺少 DeepSeek 余额卡片时的原生余额回退与错误隔离
- Magpie DeepSeek 会话计价及 OpenCode Go token 的计价排除

发布前会执行 `prepublishOnly` 的语法检查与测试。

## 版本记录

| 版本 | 内容 |
| --- | --- |
| **0.5.2** | 修复手动创建的 `magpie-api` 等 Magpie 提供商不显示额度：识别任意 `magpie*` 路由与上游前缀；网关凭据可直接粘贴或自动读取 `apiKeyEnv`；保留反向代理 URL 的查询参数；受限密钥改读 `/v1/magpie/limit` 显示密钥额度。 |
| **0.5.1** | 自动复用 DSH 中远程 Magpie 提供商的 `baseURL`，修复非本机 Magpie 的 Codex / OpenCode Go 额度显示 `—`；合并多路由额度；Magpie 缺少 DeepSeek 余额卡片时回退官方凭据。 |
| **0.5.0** | 支持 Magpie 的 OpenCode Go / Codex 额度与 DeepSeek 余额；新增来源选择与网关配置；原生 Go 支持凭据服务；修复换账号后的缓存隔离。 |
| **0.4.0** | 新增 OpenCode Go 5 小时 / 7 天剩余额度；读取 `OPENCODE_API_KEY`；支持输入栏与新会话页显示。 |
| **0.3.1** | 按国务院 2025–2026 节假日将法定节假日计为波谷；使用 `contextActivity` 按日重算；新增 `cnHolidays`。 |
| **0.3.0** | 输入栏新增波峰 / 波谷徽标；新会话页改为可配置胶囊；新增样式、密度、图标与徽标设置。 |
| **0.2.0** | 插件详情设置；新会话页 Codex / DeepSeek 信息；ECB 实时汇率；DeepSeek 人民币峰谷价。 |
| **0.1.0** | 初版输入栏预算胶囊与 DeepSeek 余额。 |

## License

[MIT](LICENSE) © 2026 SuShuheng
