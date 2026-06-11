# web3D — 3D虚拟衣橱展示网站

## 项目概述
专属于老婆的3D虚拟衣橱展示网站。展示iPhone扫描建模的真实3D人物模型，搭配动态衣橱系统，支持实时切换服装搭配。

## 技术栈
- **框架**：Vue 3 (Composition API) + TypeScript
- **构建**：Vite
- **UI**：Naive UI（女生极简风格主题）
- **3D**：Three.js
- **模型格式**：.glb / .glTF（iPhone扫描生成）

## 关键命令
```bash
npm run dev       # 启动开发服务器 (http://localhost:5173)
npm run build     # 生产构建
npm run preview   # 预览生产构建
npm run typecheck # TypeScript 类型检查 = vue-tsc --noEmit
```

## 编码规范
- 使用 Vue 3 `<script setup lang="ts">` 组合式写法
- TypeScript 严格模式，所有 props/emit/ref 需显式类型注解
- Naive UI 组件统一通过全局安装使用
- Three.js 相关逻辑封装在 `src/composables/` 中
- 组件命名：PascalCase，目录名与主组件名一致
- 样式使用 scoped CSS，全局主题通过 Naive UI 的 `useThemeVars` 或 `configProvider` 定制
- 状态管理优先 Pinia（后续引入）
- 模型文件统一放在 `public/models/` 下

## 项目结构
```
src/
├── components/
│   ├── ModelViewer/     # 3D 模型查看器（Three.js 场景）
│   ├── Wardrobe/         # 衣橱侧边栏
│   └── Controls/         # 控制面板（旋转/缩放/动作）
├── composables/
│   ├── useThreeScene/    # Three.js 场景初始化
│   └── useModelLoader/   # 模型加载逻辑
├── store/                # Pinia 状态管理（搭配数据）
├── types/                # 全局类型定义
├── styles/               # 全局样式
├── App.vue
└── main.ts
```

## 架构说明
- **换装机制**：双模式（独立搭配 + 套装预设），切换时实时更新3D模型
- **数据持久化**：当前使用 LocalStorage，后期可升级为数据库
- **交互**：鼠标拖拽旋转 / 滚轮缩放 / 点击触发动作
- **部署**：Vercel 或 Netlify 静态托管

## 模型替换约定

扫描生成 `.glb` 后，放到对应目录即可自动加载：

```
public/models/
├── base-model/          # 基础人体模型
│   └── model.glb        # ← 放这里，自动加载
└── clothes/              # 服装模型（10 套）
    ├── outfit_01_top.glb
    ├── outfit_01_bottom.glb
    └── ...
```

**加载逻辑**：页面启动时自动尝试加载 `models/base-model/model.glb`
- 文件存在 → 渲染真实模型
- 文件不存在 → 静默回退到 placeholder 几何体模型
- 衣橱系统通过 `ModelViewer.setModel(path)` 切换模型

## 项目状态

Phase 1 已完成 ✅ — 项目已初始化，目录骨架就绪，核心依赖已安装。

### 当前目录结构
```
src/
├── components/
│   ├── ModelViewer/     # 3D 模型查看器（骨架）
│   ├── Wardrobe/        # 衣橱侧边栏（骨架）
│   └── Controls/        # 控制面板（骨架）
├── composables/
│   ├── useThreeScene/   # Three.js 场景初始化（骨架）
│   └── useModelLoader/  # 模型加载逻辑（骨架）
├── store/
│   └── wardrobe.ts      # 衣橱 Pinia store（骨架）
├── types/
│   └── index.ts         # 类型定义
├── styles/
│   └── global.css       # 全局样式
├── App.vue              # 主布局（Naive UI 主题已配置）
└── main.ts              # 入口（Pinia + Naive UI 已注册）
```

## 分步开发清单（共 8 个 Phase）

完整清单详见 `PROJECT_REQUIREMENTS.md` → **分步开发清单**。

| Phase | 内容 | 状态 |
|-------|------|------|
| 1 | 项目初始化与环境搭建 | ✅ 完成 |
| 2 | 3D 场景核心 | ✅ 完成 |
| 3 | 衣橱 UI 系统 | ✅ 完成 |
| 4 | 交互与动画 | ✅ 完成 |
| 5 | 数据持久化 | ✅ 完成 |
| 6 | iPhone 扫描建模集成 | 待开始 |
| 7 | 优化与部署 | 待开始 |
| 8 | 脸部妆造自定义系统 | ⏳ 待开始（Phase 3 完成后启动） |

每个步骤均有 **验证点**，完成一个 Phase 后再进入下一 Phase。
