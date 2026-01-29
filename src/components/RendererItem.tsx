import { Suspense, lazy, useState, useMemo, useEffect } from 'react'
import { Button, Table, Switch, Progress, Tag, Badge, Avatar, Card } from 'antd'
import {
    SmileOutlined,
    HeartOutlined,
    CheckCircleOutlined,
    WarningOutlined,
    InfoCircleOutlined,
    UserOutlined,
} from '@ant-design/icons'
import * as AntdIcons from '@ant-design/icons'
import ReactECharts from 'echarts-for-react'
import type { ComponentItem, CanvasConfig } from '../types'
import { getCachedChartOption, getCalendarOption } from '../utils/chartOptions'
import { fetchChartData, dataRefreshManager } from '../utils/dataSource'
import { getCurrentThemeColors } from '../config/chartThemes'

// 懒加载组件
const MapChart = lazy(() => import('./charts/MapChart'))
const CityMapChart = lazy(() => import('./charts/CityMapChart'))
const WordCloudChart = lazy(() => import('./charts/WordCloudChart'))
const ScrollRankList = lazy(() => import('./charts/ScrollRankList'))
const CarouselList = lazy(() => import('./charts/CarouselList'))
const Carousel = lazy(() => import('./charts/Carousel'))
const FlipCountdown = lazy(() => import('./decorations/FlipCountdown'))
const BorderBox1 = lazy(() => import('./decorations/BorderBox1'))
const BorderBox2 = lazy(() => import('./decorations/BorderBox2'))
const BorderBox3 = lazy(() => import('./decorations/BorderBox3'))
const FuturisticTitle = lazy(() => import('./decorations/FuturisticTitle'))
const GradientText = lazy(() => import('./decorations/GradientText'))

// 图标映射
const iconMap: Record<string, React.ReactNode> = {
    smile: <SmileOutlined />,
    heart: <HeartOutlined />,
    check: <CheckCircleOutlined />,
    warning: <WarningOutlined />,
    info: <InfoCircleOutlined />,
    user: <UserOutlined />,
}

export interface RendererItemProps {
    item: ComponentItem
    allComponents: ComponentItem[]
    chartTheme?: CanvasConfig['chartTheme']
    onClick?: (id: string) => void
}

export function RendererItem({ item, allComponents: _allComponents, chartTheme, onClick }: RendererItemProps) {
    const [dynamicData, setDynamicData] = useState<any>(null)

    // 处理数据源获取
    useEffect(() => {
        const loadData = async () => {
            if (item.props.dataSource && item.props.dataSource.type === 'api') {
                try {
                    const data = await fetchChartData(item.props.dataSource)
                    setDynamicData(data)
                } catch (error) {
                    console.error('获取图表数据失败:', error)
                    setDynamicData(null)
                }
            } else {
                setDynamicData(null)
            }
        }

        loadData()

        // 设置自动刷新
        if (item.props.dataSource) {
            dataRefreshManager.setAutoRefresh(item.id, item.props.dataSource, (data) => {
                setDynamicData(data)
            })
        }

        return () => {
            dataRefreshManager.clearAutoRefresh(item.id)
        }
    }, [item.id, item.props.dataSource])

    // 获取最终的图表数据
    const getFinalChartData = () => {
        if (dynamicData) {
            const finalProps = { ...item.props }

            if (['singleLineChart', 'doubleLineChart', 'singleBarChart', 'doubleBarChart', 'horizontalBarChart', 'scatterChart'].includes(item.type)) {
                if (dynamicData.xAxisData) finalProps.xAxisData = dynamicData.xAxisData
                if (dynamicData.seriesData) finalProps.seriesData = dynamicData.seriesData
            } else if (['pieChart', 'halfPieChart'].includes(item.type)) {
                if (dynamicData.pieData || Array.isArray(dynamicData)) {
                    finalProps.pieData = dynamicData.pieData || dynamicData
                }
            } else if (item.type === 'funnelChart') {
                if (dynamicData.funnelData || Array.isArray(dynamicData)) {
                    finalProps.funnelData = dynamicData.funnelData || dynamicData
                }
            } else if (item.type === 'mapChart') {
                if (dynamicData.mapData || Array.isArray(dynamicData)) {
                    finalProps.mapData = dynamicData.mapData || dynamicData
                }
            } else if (item.type === 'wordCloudChart') {
                if (dynamicData.wordCloudData || Array.isArray(dynamicData)) {
                    finalProps.wordCloudData = dynamicData.wordCloudData || dynamicData
                }
            } else if (item.type === 'scrollRankList') {
                if (dynamicData.rankListData || Array.isArray(dynamicData)) {
                    finalProps.rankListData = dynamicData.rankListData || dynamicData
                }
            } else if (item.type === 'carouselList') {
                if (dynamicData.carouselListData || Array.isArray(dynamicData)) {
                    finalProps.carouselListData = dynamicData.carouselListData || dynamicData
                }
            } else if (item.type === 'table') {
                if (dynamicData.tableData || Array.isArray(dynamicData)) {
                    finalProps.tableData = dynamicData.tableData || dynamicData
                }
                if (dynamicData.tableColumns) {
                    finalProps.tableColumns = dynamicData.tableColumns
                }
            }

            return finalProps
        }

        return item.props
    }

    // 缓存的图表配置
    const chartOption = useMemo(() => {
        const chartTypes = ['singleLineChart', 'doubleLineChart', 'singleBarChart', 'doubleBarChart',
            'horizontalBarChart', 'pieChart', 'halfPieChart', 'funnelChart', 'gaugeChart', 'radarChart', 'scatterChart', 'treeChart', 'sankeyChart']
        if (chartTypes.includes(item.type)) {
            const finalProps = getFinalChartData()
            const themeColors = getCurrentThemeColors({ chartTheme } as any)
            return finalProps.chartOption || getCachedChartOption(item.type, finalProps, themeColors)
        }
        if (item.type === 'calendarChart') {
            return getCalendarOption(item.props)
        }
        return null
    }, [item.type, item.props, dynamicData, chartTheme])

    const handleClick = () => {
        if (onClick) {
            onClick(item.id)
        }
    }

    // 渲染组件内容
    const renderContent = () => {
        switch (item.type) {
            // 图表类
            case 'singleLineChart':
            case 'doubleLineChart':
            case 'singleBarChart':
            case 'doubleBarChart':
            case 'horizontalBarChart':
            case 'pieChart':
            case 'halfPieChart':
            case 'funnelChart':
            case 'gaugeChart':
            case 'radarChart':
            case 'scatterChart':
            case 'calendarChart':
            case 'treeChart':
            case 'sankeyChart':
                return (
                    <ReactECharts
                        option={chartOption!}
                        style={{ width: '100%', height: '100%' }}
                        opts={{ renderer: 'svg' }}
                    />
                )

            case 'wordCloudChart':
                const finalWordCloudProps = getFinalChartData()
                return (
                    <Suspense fallback={<div style={{ color: '#999', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>加载中...</div>}>
                        <WordCloudChart
                            data={finalWordCloudProps.wordCloudData || []}
                            width={item.style.width}
                            height={item.style.height}
                            config={finalWordCloudProps.wordCloudConfig}
                        />
                    </Suspense>
                )

            case 'mapChart':
                const finalMapProps = getFinalChartData()
                return (
                    <Suspense fallback={<div style={{ color: '#999', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>加载地图...</div>}>
                        <MapChart
                            mapRegion={finalMapProps.mapRegion || 'china'}
                            mapData={finalMapProps.mapData}
                            chartTitle={finalMapProps.chartTitle}
                        />
                    </Suspense>
                )

            case 'cityMapChart':
                const finalCityMapProps = getFinalChartData()
                return (
                    <Suspense fallback={<div style={{ color: '#4a90e2', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>加载城市地图...</div>}>
                        <CityMapChart
                            cityName={finalCityMapProps.mapRegion || 'nanjing'}
                            mapData={finalCityMapProps.mapData}
                            chartTitle={finalCityMapProps.chartTitle}
                            showBuiltinData={finalCityMapProps.showBuiltinData !== false}
                            colorScheme={finalCityMapProps.colorScheme || 'blue'}
                        />
                    </Suspense>
                )

            case 'text':
                const textShadowValue = item.props.textShadow
                    ? `${item.props.shadowOffsetX || 0}px ${item.props.shadowOffsetY || 0}px ${item.props.shadowBlur || 4}px ${item.props.shadowColor || 'rgba(0,0,0,0.5)'}`
                    : 'none'

                return (
                    <div style={{
                        color: item.props.color || '#ffffff',
                        fontSize: `${item.props.fontSize || 16}px`,
                        fontWeight: item.props.fontWeight || 'normal',
                        fontStyle: item.props.fontStyle || 'normal',
                        textDecoration: item.props.textDecoration || 'none',
                        textTransform: item.props.textTransform || 'none',
                        textAlign: item.props.textAlign || 'left',
                        letterSpacing: `${item.props.letterSpacing || 0}px`,
                        lineHeight: item.props.lineHeight || 1.5,
                        textShadow: textShadowValue,
                        backgroundColor: item.props.backgroundColor || 'transparent',
                        borderRadius: `${item.props.borderRadius || 0}px`,
                        borderWidth: `${item.props.borderWidth || 0}px`,
                        borderStyle: item.props.borderWidth ? 'solid' : 'none',
                        borderColor: item.props.borderColor || '#000000',
                        padding: `${item.props.padding || 8}px`,
                        opacity: item.props.opacity || 1,
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: item.props.textAlign === 'center' ? 'center' : 'flex-start',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        boxSizing: 'border-box',
                    }}>
                        {item.props.content || '文本内容'}
                    </div>
                )

            case 'button':
                return (
                    <Button
                        type={item.props.buttonType || 'primary'}
                        disabled={item.props.disabled || false}
                        loading={item.props.loading || false}
                        block={item.props.block || false}
                        danger={item.props.danger || false}
                        style={{
                            color: item.props.color || '#ffffff',
                            fontSize: `${item.props.fontSize || 14}px`,
                            fontWeight: item.props.fontWeight || 'normal',
                        }}
                    >
                        {item.props.content || '按钮'}
                    </Button>
                )

            case 'table':
                const finalTableProps = getFinalChartData()
                return (
                    <div style={{ width: '100%', height: '100%', overflow: 'auto' }}>
                        <Table
                            columns={finalTableProps.tableColumns || [
                                { title: '姓名', dataIndex: 'name', key: 'name' },
                                { title: '年龄', dataIndex: 'age', key: 'age' },
                            ]}
                            dataSource={finalTableProps.tableData || []}
                            pagination={false}
                            size="small"
                        />
                    </div>
                )

            case 'scrollRankList':
                const finalRankProps = getFinalChartData()
                return (
                    <Suspense fallback={<div style={{ color: '#999', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>加载中...</div>}>
                        <ScrollRankList
                            data={finalRankProps.rankListData || []}
                            config={finalRankProps.rankListConfig}
                        />
                    </Suspense>
                )

            case 'carouselList':
                const finalCarouselProps = getFinalChartData()
                return (
                    <Suspense fallback={<div style={{ color: '#999', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>加载中...</div>}>
                        <CarouselList
                            data={finalCarouselProps.carouselListData || []}
                            config={finalCarouselProps.carouselListConfig}
                        />
                    </Suspense>
                )

            case 'carousel':
                return (
                    <Suspense fallback={<div>加载中...</div>}>
                        <Carousel
                            images={item.props.carouselImages || []}
                            config={item.props.carouselConfig}
                        />
                    </Suspense>
                )

            case 'flipCountdown':
                return (
                    <Suspense fallback={<div style={{ color: '#999', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>加载中...</div>}>
                        <FlipCountdown props={item.props} />
                    </Suspense>
                )

            case 'borderBox1':
                return (
                    <Suspense fallback={<div style={{ color: '#999', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>加载中...</div>}>
                        <BorderBox1 props={item.props} />
                    </Suspense>
                )

            case 'borderBox2':
                return (
                    <Suspense fallback={<div style={{ color: '#999', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>加载中...</div>}>
                        <BorderBox2 props={item.props} />
                    </Suspense>
                )

            case 'borderBox3':
                return (
                    <Suspense fallback={<div style={{ color: '#999', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>加载中...</div>}>
                        <BorderBox3 props={item.props} />
                    </Suspense>
                )


            case 'futuristicTitle':
                return (
                    <Suspense fallback={<div style={{ color: '#999', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>加载中...</div>}>
                        <FuturisticTitle props={item.props} />
                    </Suspense>
                )

            case 'gradientText':
                return (
                    <Suspense fallback={<div style={{ color: '#999', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>加载中...</div>}>
                        <GradientText
                            props={item.props}
                            style={{
                                width: '100%',
                                height: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        />
                    </Suspense>
                )

            case 'switch':
                return (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Switch
                            checked={item.props.checked}
                            disabled={item.props.disabled}
                        />
                    </div>
                )

            case 'progress':
                return (
                    <div style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        padding: '0 10px',
                    }}>
                        <Progress
                            percent={item.props.percent || 50}
                            status={item.props.status as any}
                            strokeColor={item.props.progressStrokeColor || '#3b82f6'}
                            trailColor={item.props.trailColor || '#333333'}
                            strokeWidth={item.props.progressStrokeWidth || 12}
                            showInfo={item.props.showInfo !== false}
                            format={(percent) => (
                                <span style={{ color: '#fff', fontSize: '16px', marginLeft: '8px' }}>
                                    {percent}%
                                </span>
                            )}
                            style={{ width: '100%' }}
                        />
                    </div>
                )

            case 'tag':
                return (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Tag
                            closable={item.props.closable || false}
                            style={{
                                backgroundColor: item.props.tagColor || item.style.backgroundColor || '#1890ff',
                                color: item.props.color || item.style.color || '#ffffff',
                                fontSize: `${item.props.fontSize || 14}px`,
                                fontWeight: item.props.fontWeight || 'normal',
                                borderRadius: `${item.props.borderRadius || 4}px`,
                                borderWidth: `${item.props.borderWidth || 0}px`,
                                borderStyle: item.props.borderWidth ? 'solid' : 'none',
                                borderColor: item.props.borderColor || 'transparent',
                                padding: `${item.props.padding || 4}px 12px`,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                height: 'auto',
                                margin: 0,
                                // 强制覆盖 antd 默认边框和背景，确保 json 配置生效
                                border: (item.props.borderWidth && item.props.borderWidth > 0)
                                    ? `${item.props.borderWidth}px ${item.props.borderStyle || 'solid'} ${item.props.borderColor || 'transparent'}`
                                    : 'none'
                            }}
                        >
                            {item.props.content || '标签'}
                        </Tag>
                    </div>
                )

            case 'badge':
                return (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Badge
                            count={item.props.count === undefined ? 5 : item.props.count}
                            dot={item.props.dot}
                            status={item.props.status}
                            color={item.props.badgeColor || '#ff4d4f'}
                            offset={[0, 0]}
                        >
                            <div style={{
                                width: 40,
                                height: 40,
                                background: 'rgba(255,255,255,0.2)',
                                borderRadius: 8,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }} />
                        </Badge>
                    </div>
                )

            case 'avatar':
                return (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Avatar
                            size={item.style.width < item.style.height ? item.style.width : item.style.height}
                            icon={<UserOutlined />}
                            src={item.props.src}
                            shape={item.props.shape || 'circle'}
                        />
                    </div>
                )

            case 'card':
                return (
                    <Card
                        size="small"
                        title={item.props.chartTitle || "卡片标题"}
                        bordered={item.props.bordered !== false}
                        style={{
                            width: '100%',
                            height: '100%',
                            backgroundColor: item.props.backgroundColor || 'rgba(255,255,255,0.05)',
                            color: item.props.color || '#fff',
                            borderColor: item.props.borderColor || 'rgba(255,255,255,0.1)'
                        }}
                        headStyle={{
                            color: item.props.titleColor || '#fff',
                            borderBottom: '1px solid rgba(255,255,255,0.1)'
                        }}
                        bodyStyle={{
                            color: item.props.color || '#fff',
                            padding: item.props.padding || 12
                        }}
                    >
                        {item.props.content || '卡片内容'}
                    </Card>
                )

            case 'customImageBorder':
            case 'fullscreenButton':
                // 其他装饰组件暂时使用占位符渲染
                return (
                    <div style={{
                        width: '100%',
                        height: '100%',
                        border: '1px dashed rgba(255,255,255,0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#999',
                        fontSize: '12px'
                    }}>
                        {item.type}
                    </div>
                )

            // 布局组件
            case 'layoutTwoColumn':
            case 'layoutThreeColumn':
            case 'layoutHeader':
            case 'layoutSidebar': {
                // 获取布局配置
                const layoutConfig = item.props.layoutConfig || {}
                const direction = layoutConfig.direction || 'horizontal'
                const cells = layoutConfig.cells || []

                // 确定单元格数量
                let cellCount = 2 // 默认两列
                if (item.type === 'layoutThreeColumn') cellCount = 3
                if (item.type === 'layoutHeader' || item.type === 'layoutSidebar') cellCount = 2

                // 渲染每个单元格
                const cellElements = []
                for (let i = 0; i < cellCount; i++) {
                    const cellConfig = cells[i] || {}
                    cellElements.push(
                        <div
                            key={i}
                            style={{
                                flex: cellConfig.flex || 1,
                                position: 'relative',
                                overflow: 'hidden',
                                backgroundColor: cellConfig.backgroundColor || 'transparent'
                            }}
                        >
                            {/* 渲染该单元格的子组件 */}
                            {_allComponents
                                .filter(child => child.parentId === item.id && child.cellIndex === i)
                                .map(child => (
                                    <RendererItem
                                        key={child.id}
                                        item={child}
                                        allComponents={_allComponents}
                                        chartTheme={chartTheme}
                                        onClick={onClick}
                                    />
                                ))}
                        </div>
                    )
                }

                return (
                    <div style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        flexDirection: direction === 'vertical' ? 'column' : 'row',
                        gap: layoutConfig.gap || 0
                    }}>
                        {cellElements}
                    </div>
                )
            }

            case 'image':
                return (
                    <img
                        src={item.props.src || '/placeholder.png'}
                        alt={item.props.alt || '图片'}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                )

            // 图标 (Updated)
            case 'icon': {
                const iconType = item.props.iconType
                let IconComp: React.ComponentType | React.ReactNode = null

                // 1. Try AntdIcons by name (e.g. "SearchOutlined")
                if (iconType && (AntdIcons as any)[iconType]) {
                    const AntIcon = (AntdIcons as any)[iconType]
                    IconComp = <AntIcon />
                }
                // 2. Fallback to legacy map (e.g. "smile")
                else if (iconType && iconMap[iconType]) {
                    IconComp = iconMap[iconType]
                }
                // 3. Default
                else {
                    IconComp = <SmileOutlined />
                }

                return (
                    <div
                        className="canvas-item-icon"
                        style={{
                            fontSize: item.style.fontSize || 32,
                            color: item.style.color || '#1890ff',
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        {IconComp}
                    </div>
                )
            }

            default:
                return <div style={{ color: '#999' }}>未知组件类型: {item.type}</div>
        }
    }

    // 判断是否为嵌套组件(有parentId的组件)
    const isNested = !!item.parentId

    // 根据是否嵌套使用不同的样式策略
    const wrapperStyle: React.CSSProperties = isNested
        ? {
            // 嵌套组件:填充父容器
            position: 'relative',
            width: '100%',
            height: '100%',
            zIndex: item.style.zIndex || 1,
            pointerEvents: 'auto',
            backgroundColor: item.style.backgroundColor || 'transparent',
        }
        : {
            // 顶层组件:绝对定位
            position: 'absolute',
            left: item.style.x,
            top: item.style.y,
            width: item.style.width,
            height: item.style.height,
            zIndex: item.style.zIndex || 1,
            pointerEvents: 'auto',
            backgroundColor: item.style.backgroundColor || 'transparent',
        }

    return (
        <div
            data-component-id={item.id}
            className="renderer-item"
            style={wrapperStyle}
            onClick={handleClick}
        >
            {renderContent()}
        </div>
    )
}

export default RendererItem
