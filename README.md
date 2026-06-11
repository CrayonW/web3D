# web3D

专属 3D 虚拟衣橱展示网站。项目使用 Vue 3、TypeScript、Naive UI 和 Three.js 构建，用于展示 iPhone 扫描生成的真实人物模型，并提供衣橱搭配、收藏、妆造自定义和 3D 交互预览。

## 功能

- 3D 模型查看器：支持 GLB/GLTF 模型加载、OrbitControls 旋转缩放、自动构图和 placeholder 回退。
- 衣橱系统：支持上衣、下装、鞋子、配饰独立搭配，以及套装预设一键应用。
- 收藏持久化：搭配收藏保存到 localStorage，支持加载、删除、重命名和上限控制。
- 妆造系统：支持口红、眼影、腮红、眉毛、肤色、肤质、发色、发型和面部饰品调节。
- 交互动画：支持自动旋转、视角重置、缩放、点击模型触发动作。
- 响应式布局：桌面侧边栏，小屏切换为底部工作面板。

## 技术栈

- Vue 3 + TypeScript
- Vite
- Pinia
- Naive UI
- Three.js
- lucide-vue-next

## 开发

```bash
npm install
npm run dev
```

默认开发地址：

```text
http://localhost:5173
```

## 常用命令

```bash
npm run dev       # 启动开发服务器
npm run typecheck # TypeScript 类型检查
npm run build     # 生产构建
npm run preview   # 预览生产构建
```

## 模型资产约定

真实扫描模型放在 `public/models/` 下：

```text
public/models/
├── base-model/
│   └── model.glb
└── clothes/
    ├── top_01.glb
    ├── bottom_01.glb
    └── ...
```

GLB、GLTF 和大纹理文件默认不提交到 Git。后续真实资产建议使用 Git LFS、对象存储或发布产物管理。

## 项目文档

完整开发阶段、验证点和后续规划见 [PROJECT_REQUIREMENTS.md](./PROJECT_REQUIREMENTS.md)。
