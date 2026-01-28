import { useEffect, useRef, useState } from 'react'
import type { CanvasConfig, ComponentItem } from '../types'
import RendererItem from './RendererItem'
import '../styles/index.less'

/** 编辑器导出的完整数据结构 */
export interface VeloDataSchema {
    /** 画布配置 */
    canvasConfig: CanvasConfig
    /** 组件列表 */
    components: ComponentItem[]
}

export interface VeloRendererProps {
    /** 
     * 方式1: 直接传入编辑器导出的完整JSON数据 
     * 推荐使用此方式
     */
    data?: VeloDataSchema

    /** 
     * 方式2: 分别传入画布配置和组件列表 (向后兼容)
     */
    config?: CanvasConfig
    components?: ComponentItem[]

    /** 是否自动缩放适应屏幕 */
    autoScale?: boolean
    /** 组件点击回调 */
    onComponentClick?: (id: string) => void
    /** 自定义类名 */
    className?: string
    /** 自定义样式 */
    style?: React.CSSProperties
}

/**
 * VeloData React 大屏渲染器
 * 用于渲染通过 VisualizationDashboard 编辑器创建的大屏配置
 * 
 * @example
 * // 方式1: 直接传入JSON数据(推荐)
 * import dashboardData from './dashboard.json'
 * <VeloRenderer data={dashboardData} />
 * 
 * @example
 * // 方式2: 分别传入配置
 * <VeloRenderer config={canvasConfig} components={componentList} />
 */
export function VeloRenderer(props: VeloRendererProps) {
    const {
        data,
        config: propConfig,
        components: propComponents,
        autoScale = true,
        onComponentClick,
        className = '',
        style = {}
    } = props

    // 从data或单独的config/components中提取数据
    const config = data?.canvasConfig || propConfig
    const components = data?.components || propComponents

    // 验证必需的数据
    if (!config || !components) {
        console.error('VeloRenderer: 缺少必需的数据。请传入 data 或 config+components')
        return null
    }

    const canvasRef = useRef<HTMLDivElement>(null)
    const [scale, setScale] = useState(1)

    // 自动缩放计算
    useEffect(() => {
        if (!autoScale) return

        const calculateScale = () => {
            const canvasWidth = config.width || 1920
            const canvasHeight = config.height || 1080
            const windowWidth = window.innerWidth
            const windowHeight = window.innerHeight

            // 计算缩放比例，保持宽高比
            const scaleX = windowWidth / canvasWidth
            const scaleY = windowHeight / canvasHeight
            const newScale = Math.min(scaleX, scaleY, 1) // 最大不超过1

            setScale(newScale)
        }

        calculateScale()
        window.addEventListener('resize', calculateScale)

        return () => {
            window.removeEventListener('resize', calculateScale)
        }
    }, [autoScale, config.width, config.height])

    // 生成背景样式
    const getBackgroundStyle = (): React.CSSProperties => {
        const baseStyle: React.CSSProperties = {
            backgroundColor: config.backgroundColor || '#000000',
        }

        // 只有当背景类型为图片且有背景图片时才应用背景图片样式
        if (config.backgroundType === 'image' && config.backgroundImage) {
            const opacity = config.backgroundImageOpacity ?? 1
            const mode = config.backgroundImageMode || 'cover'

            switch (mode) {
                case 'tile':
                    baseStyle.backgroundImage = `url(${config.backgroundImage})`
                    baseStyle.backgroundRepeat = 'repeat'
                    baseStyle.backgroundSize = 'auto'
                    baseStyle.backgroundPosition = 'top left'
                    baseStyle.opacity = opacity
                    break
                case 'stretch':
                    baseStyle.backgroundImage = `url(${config.backgroundImage})`
                    baseStyle.backgroundRepeat = 'no-repeat'
                    baseStyle.backgroundSize = '100% 100%'
                    baseStyle.backgroundPosition = 'center'
                    baseStyle.opacity = opacity
                    break
                case 'cover':
                    baseStyle.backgroundImage = `url(${config.backgroundImage})`
                    baseStyle.backgroundRepeat = 'no-repeat'
                    baseStyle.backgroundSize = 'cover'
                    baseStyle.backgroundPosition = 'center'
                    baseStyle.opacity = opacity
                    break
                case 'contain':
                    baseStyle.backgroundImage = `url(${config.backgroundImage})`
                    baseStyle.backgroundRepeat = 'no-repeat'
                    baseStyle.backgroundSize = 'contain'
                    baseStyle.backgroundPosition = 'center'
                    baseStyle.opacity = opacity
                    break
                case 'center':
                    baseStyle.backgroundImage = `url(${config.backgroundImage})`
                    baseStyle.backgroundRepeat = 'no-repeat'
                    baseStyle.backgroundSize = 'auto'
                    baseStyle.backgroundPosition = 'center'
                    baseStyle.opacity = opacity
                    break
            }
        }

        return baseStyle
    }

    return (
        <div
            className={`velo-renderer-container ${className}`}
            style={{
                width: '100vw',
                height: '100vh',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                ...style
            }}
        >
            <div
                ref={canvasRef}
                className="velo-renderer-canvas"
                style={{
                    width: config.width || 1920,
                    height: config.height || 1080,
                    position: 'relative',
                    transform: autoScale ? `scale(${scale})` : undefined,
                    transformOrigin: 'center center',
                    ...getBackgroundStyle(),
                }}
            >
                {/* 只渲染顶层组件，子组件由 LayoutCell 渲染 */}
                {components
                    .filter(item => item.visible !== false && !item.parentId)
                    .map((item) => (
                        <RendererItem
                            key={item.id}
                            item={item}
                            allComponents={components}
                            chartTheme={config.chartTheme}
                            onClick={onComponentClick}
                        />
                    ))}
            </div>
        </div>
    )
}

export default VeloRenderer
