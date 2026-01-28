import { Suspense } from 'react'
import type { ComponentItem } from '../../types'
import RendererItem from '../RendererItem'

export interface LayoutCellProps {
    layoutId: string
    cellIndex: number
    allComponents: ComponentItem[]
    cellConfig: {
        flex?: number
        width?: string
        height?: string
        backgroundColor?: string
        layoutMode?: 'fill' | 'free'
    }
}

/**
 * 布局单元格组件 - 渲染器版本
 * 负责渲染布局组件内的子组件
 */
export function LayoutCell({
    layoutId,
    cellIndex,
    allComponents,
    cellConfig,
}: LayoutCellProps) {
    // 获取当前单元格的子组件
    const cellChildren = allComponents.filter(
        comp => comp.parentId === layoutId && comp.cellIndex === cellIndex
    )

    // 单元格样式
    const cellStyle: React.CSSProperties = {
        position: 'relative',
        flex: cellConfig.flex || 1,
        width: cellConfig.width,
        height: cellConfig.height,
        backgroundColor: cellConfig.backgroundColor || 'transparent',
        overflow: 'hidden',
        boxSizing: 'border-box',
    }

    // fill模式下的容器样式
    const containerStyle: React.CSSProperties = cellConfig.layoutMode === 'fill'
        ? {
            width: '100%',
            height: '100%',
            position: 'relative',
        }
        : {
            width: '100%',
            height: '100%',
            position: 'relative',
        }

    return (
        <div className="layout-cell" style={cellStyle}>
            <div className="layout-cell-container" style={containerStyle}>
                {cellChildren.map((child) => (
                    <Suspense
                        key={child.id}
                        fallback={<div style={{ color: '#999' }}>加载中...</div>}
                    >
                        <RendererItem
                            item={child}
                            allComponents={allComponents}
                        />
                    </Suspense>
                ))}
            </div>
        </div>
    )
}

export default LayoutCell
