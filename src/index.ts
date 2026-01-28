// 主渲染器组件
export { VeloRenderer, type VeloDataSchema } from './components/VeloRenderer'
export { default } from './components/VeloRenderer'

// 类型导出
export type {
    // 核心类型
    ComponentType,
    ComponentCategory,
    ComponentItem,
    ComponentStyle,
    ComponentProps,
    CanvasConfig,
    DataSourceConfig,
    // 图表配置类型
    ChartAxisConfig,
    ChartSymbolConfig,
    ChartLegendConfig,
} from './types'

// 样式
import './styles/index.less'
