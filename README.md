# Glass Notes

一个基于 Next.js 14 和 Supabase 的 iOS 毛玻璃风格记事本应用，支持笔记管理、日历视图和 AI 智能助手功能。

## ✨ 功能特性

- 📝 **笔记管理** - 创建、编辑和管理您的笔记
- 📅 **日历视图** - 按日期查看和组织您的笔记
- 🤖 **AI 助手** - 使用 OpenAI 智能生成结构化笔记
- 🔐 **用户认证** - 基于 Supabase 的安全登录和注册
- 🎨 **iOS 风格 UI** - 精美的毛玻璃效果设计
- 📱 **响应式设计** - 完美适配各种设备

## 🛠️ 技术栈

- **框架**: Next.js 14 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **后端**: Supabase (认证和数据库)
- **AI**: OpenAI API
- **UI 组件**: Lucide React Icons
- **构建工具**: PostCSS, Autoprefixer

## 📋 环境要求

- Node.js 20.19.5+ (推荐使用 Volta 管理版本)
- npm 或 pnpm
- Supabase 账户和项目
- OpenAI API Key (可选，用于 AI 功能)

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/nicks6666/AI-notepad.git
cd AI-notepad
```

### 2. 安装依赖

```bash
npm install
# 或
pnpm install
```

### 3. 配置环境变量

创建 `.env.local` 文件并添加以下环境变量：

```env
# Supabase 配置
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# OpenAI 配置 (可选，用于 AI 功能)
OPENAI_API_KEY=your_openai_api_key
```

### 4. 运行开发服务器

```bash
npm run dev
# 或
pnpm dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看应用。

## 📜 可用脚本

- `npm run dev` - 启动开发服务器
- `npm run build` - 构建生产版本
- `npm run start` - 启动生产服务器
- `npm run lint` - 运行 ESLint 检查

## 📁 项目结构

```
.
├── src/
│   ├── app/              # Next.js App Router 页面
│   │   ├── ai/           # AI 助手页面
│   │   ├── calendar/     # 日历视图页面
│   │   ├── notes/        # 笔记页面
│   │   ├── login/        # 登录页面
│   │   └── signup/       # 注册页面
│   ├── components/       # React 组件
│   │   ├── ai/           # AI 相关组件
│   │   ├── auth/         # 认证组件
│   │   ├── calendar/     # 日历组件
│   │   ├── layout/       # 布局组件
│   │   ├── notes/        # 笔记组件
│   │   └── ui/           # UI 基础组件
│   ├── lib/              # 工具函数和配置
│   │   ├── supabase.ts   # Supabase 客户端
│   │   └── utils.ts      # 工具函数
│   └── types/            # TypeScript 类型定义
├── public/               # 静态资源
├── .gitignore           # Git 忽略文件
└── package.json         # 项目配置
```

## 🔧 配置说明

### Supabase 设置

1. 在 [Supabase](https://supabase.com) 创建新项目
2. 获取项目 URL 和匿名密钥
3. 在 Supabase 控制台创建必要的数据库表
4. 配置认证策略

### OpenAI 配置

AI 功能需要 OpenAI API Key。如果没有配置，AI 功能将不可用。

## 🎨 UI 特性

- **毛玻璃效果**: 使用 Tailwind CSS 实现的 iOS 风格毛玻璃卡片
- **渐变背景**: 优雅的蓝紫色渐变背景
- **响应式布局**: 完美适配桌面、平板和移动设备
- **流畅动画**: 使用 Tailwind Animate 实现的过渡效果

## 📝 开发说明

### 添加新功能

1. 在 `src/app/` 下创建新的路由页面
2. 在 `src/components/` 下创建相关组件
3. 在 `src/lib/` 下添加工具函数或 API 调用
4. 更新类型定义（如需要）

### 代码规范

- 使用 TypeScript 进行类型检查
- 遵循 Next.js 14 App Router 最佳实践
- 使用 ESLint 进行代码检查

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

本项目为私有项目。

## 📞 联系方式

如有问题或建议，请通过 GitHub Issues 联系。

---

Made with ❤️ using Next.js and Supabase

