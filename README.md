# Gemini AI Client

一个基于 Gemini 2.5 API 的聊天客户端，支持流式响应和多模型选择。

## 功能特性

- 🤖 支持 Gemini 2.5 Flash 和 Pro 模型
- 💬 实时流式对话
- 🌗 深色模式支持
- 📝 Markdown 渲染
- 💾 本地对话历史记录
- 🔄 上下文记忆（可选）
- 📊 Token 使用统计

## 技术栈

- **后端**: Cloudflare Workers / Vercel Edge Functions
- **前端**: 原生 HTML + JavaScript + Tailwind CSS
- **API**: Gemini 2.5

## 快速开始

### 1. 克隆仓库

```bash
git clone https://github.com/your-username/ai-client.git
cd ai-client
```

### 2. 配置 API 密钥

创建 `wrangler.toml` 文件并添加你的 Gemini API 密钥：

```toml
name = "gemini-client"
main = "api/chat.js"
compatibility_date = "2025-10-27"

[vars]
GEMINI_API_KEY = "你的API密钥"
```

### 3. 部署

#### Cloudflare Workers

```bash
npm install -g wrangler
wrangler publish
```

#### Vercel

```bash
vercel deploy
```

## 环境变量

- `GEMINI_API_KEY`: Gemini API 密钥（必需）

## 使用说明

1. 打开应用后，从下拉菜单选择模型
2. 输入问题并按 Enter 发送
3. 使用 Shift+Enter 换行
4. 点击"上下文记忆"启用对话上下文
5. 点击"清空"清除所有对话记录

## 注意事项

⚠️ **请勿将包含真实 API 密钥的 `wrangler.toml` 文件提交到公开仓库**

建议使用 Cloudflare Workers 的环境变量功能来存储密钥。

## License

ISC

