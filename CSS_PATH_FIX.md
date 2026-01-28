# CSS 导入路径修正

## 问题
用户报错CSS文件找不到: `velo-data-react-renderer/dist/style.css`

## 原因
构建生成的CSS文件名是: `velo-data-react-renderer.css`
但文档中写的是: `style.css`

## 修复
已将所有文档和示例中的CSS导入路径修改为:
```tsx
import 'velo-data-react-renderer/dist/velo-data-react-renderer.css'
```

## 正确用法

```tsx
import { VeloRenderer } from 'velo-data-react-renderer'
import 'velo-data-react-renderer/dist/velo-data-react-renderer.css'
import dashboardData from './dashboard.json'

function App() {
  return <VeloRenderer data={dashboardData} />
}
```
