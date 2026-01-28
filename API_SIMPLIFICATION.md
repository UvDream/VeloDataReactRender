# API简化实现完成

## 新功能

成功实现了更简洁的API使用方式!现在可以直接传入编辑器导出的JSON数据。

### 使用示例

```tsx
import { VeloRenderer } from 'velo-data-react-renderer'
import MockData from './mock.json'

function App() {
  return <VeloRenderer data={MockData} />
}
```

### 数据结构

JSON文件需要包含以下结构:
```typescript
{
  "canvasConfig": {
    "width": 1920,
    "height": 1080,
    "backgroundColor": "#0a0e27",
    "name": "我的大屏"
  },
  "components": [
    // 组件列表
  ]
}
```

### 兼容性

同时保持向后兼容,仍然支持原有方式:
```tsx
<VeloRenderer 
  config={canvasConfig} 
  components={components} 
/>
```

### 文件

- ✅ 修改了 `VeloRenderer.tsx` - 支持 `data` 属性
- ✅ 新增 `VeloDataSchema` 类型定义
- ✅ 创建 `examples/mock.json` - 示例数据文件
- ✅ 创建 `examples/SimpleExample.tsx` - 简单示例
- ✅ 更新 `README.md` - 文档更新
- ✅ 构建成功 ✓

### 导出的类型

```typescript
import { VeloRenderer, type VeloDataSchema } from 'velo-data-react-renderer'
```
