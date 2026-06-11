# web3D

AI 3D 穿搭预览网站。项目使用 Vue 3、TypeScript、Naive UI 和 Three.js 构建，用户上传自己的照片并填写淘宝上衣、裤子等商品链接后，由 AI 生成对应的 3D 穿搭预览；妆容、发型、皮肤和面部装饰仍可实时调整并反映在左侧 3D 预览中。

## 功能

- 3D 模型查看器：支持 GLB/GLTF 模型加载、OrbitControls 旋转缩放、自动构图和 placeholder 回退。
- AI 试穿输入：支持上传多张本人照片，填写淘宝上衣、裤子必填链接，以及鞋子、配饰可选链接。
- 生成状态管理：支持 AI 生成进度、错误状态、生成记录保存和历史预览加载。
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

## AI 接入约定

当前前端已预留 `callTryOnAPI` 占位函数，位置在 `src/store/tryOn.ts`。接入真实 AI 服务时，建议接口形态为：

```text
POST /api/try-on-3d
Body: { photos, products }
Response: { modelUrl }
```

返回的 `modelUrl` 应为可被 Three.js GLTFLoader 加载的 `.glb` / `.gltf` 地址。

## 模型资产约定

真实扫描模型放在 `public/models/` 下：

```text
public/models/
├── base-model/
│   └── model.glb
└── generated/
    └── tryon_xxx.glb
```

GLB、GLTF 和大纹理文件默认不提交到 Git。后续真实资产建议使用 Git LFS、对象存储或发布产物管理。

## 项目文档

完整开发阶段、验证点和后续规划见 [PROJECT_REQUIREMENTS.md](./PROJECT_REQUIREMENTS.md)。
