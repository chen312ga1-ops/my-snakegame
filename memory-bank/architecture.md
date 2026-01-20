# Architecture

## 文件结构与职责

- `MyProject/index.html`: 入口 HTML，挂载 `#app` 并加载 `src/main.ts`。
- `MyProject/package.json`: 项目脚本与依赖清单（Vite/TypeScript）。
- `MyProject/tsconfig.json`: TypeScript 编译与检查配置。
- `MyProject/vite.config.ts`: Vite 开发服务器与构建配置。
- `MyProject/.gitignore`: 忽略构建产物与依赖目录。
- `MyProject/README.md`: 玩法与运行方式的简要说明。

- `MyProject/src/main.ts`: 游戏主逻辑与状态中心，负责数据模型、游戏循环、输入处理、碰撞判定与渲染调度，含分数管理与渲染配色配置，结束状态覆盖 Game Over 提示。
- `MyProject/src/style.css`: 页面与画布的基础样式。

- `MyProject/memory-bank/implementation-plan.md`: 实施步骤与验收标准。
- `MyProject/memory-bank/progress.md`: 记录已完成步骤与关键进度。
- `MyProject/memory-bank/tech-stack.md`: 技术栈约定。
- `MyProject/memory-bank/game-design-document.md`: 游戏设计与规则说明。
- `MyProject/memory-bank/architecture.md`: 架构说明与文件职责。
