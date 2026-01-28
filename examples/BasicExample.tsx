import { VeloRenderer } from 'velo-data-react-renderer'
import type { CanvasConfig, ComponentItem } from 'velo-data-react-renderer'

/**
 * 基础示例 - 展示如何使用VeloRenderer渲染简单的大屏
 */
function BasicExample() {
    // 画布配置
    const config: CanvasConfig = {
        width: 1920,
        height: 1080,
        backgroundColor: '#0a0e27',
        name: '销售数据大屏',
        backgroundType: 'color',
    }

    // 组件列表
    const components: ComponentItem[] = [
        // 标题
        {
            id: 'title-1',
            type: 'text',
            name: '主标题',
            props: {
                content: '销售数据大屏',
                fontSize: 48,
                color: '#ffffff',
                fontWeight: 'bold',
                textAlign: 'center',
            },
            style: {
                x: 660,
                y: 30,
                width: 600,
                height: 80,
            },
            visible: true,
            locked: false,
        },
        // 折线图
        {
            id: 'line-chart-1',
            type: 'singleLineChart',
            name: '销售趋势',
            props: {
                chartTitle: '月度销售趋势',
                xAxisData: ['1月', '2月', '3月', '4月', '5月', '6月'],
                seriesData: [
                    {
                        name: '销售额(万元)',
                        data: [120, 200, 150, 280, 240, 310],
                    },
                ],
            },
            style: {
                x: 50,
                y: 150,
                width: 600,
                height: 400,
            },
            visible: true,
            locked: false,
        },
        // 饼图
        {
            id: 'pie-chart-1',
            type: 'pieChart',
            name: '产品占比',
            props: {
                chartTitle: '产品销售占比',
                pieData: [
                    { name: '产品A', value: 335 },
                    { name: '产品B', value: 310 },
                    { name: '产品C', value: 234 },
                    { name: '产品D', value: 135 },
                    { name: '产品E', value: 148 },
                ],
            },
            style: {
                x: 700,
                y: 150,
                width: 520,
                height: 400,
            },
            visible: true,
            locked: false,
        },
        // 柱状图
        {
            id: 'bar-chart-1',
            type: 'singleBarChart',
            name: '区域销售',
            props: {
                chartTitle: '各区域销售额',
                xAxisData: ['华东', '华南', '华北', '西南', '东北'],
                seriesData: [
                    {
                        name: '销售额(万元)',
                        data: [320, 280, 410, 190, 150],
                    },
                ],
            },
            style: {
                x: 1270,
                y: 150,
                width: 600,
                height: 400,
            },
            visible: true,
            locked: false,
        },
        // 数据卡片
        {
            id: 'card-1',
            type: 'card',
            name: '总销售额',
            props: {
                content: '¥ 1,234,567',
                subContent: '总销售额',
                fontSize: 32,
                color: '#1890ff',
                backgroundColor: 'rgba(24, 144, 255, 0.1)',
            },
            style: {
                x: 50,
                y: 600,
                width: 400,
                height: 180,
            },
            visible: true,
            locked: false,
        },
        {
            id: 'card-2',
            type: 'card',
            name: '订单数量',
            props: {
                content: '8,456',
                subContent: '订单数量',
                fontSize: 32,
                color: '#52c41a',
                backgroundColor: 'rgba(82, 196, 26, 0.1)',
            },
            style: {
                x: 490,
                y: 600,
                width: 400,
                height: 180,
            },
            visible: true,
            locked: false,
        },
        {
            id: 'card-3',
            type: 'card',
            name: '客户数',
            props: {
                content: '2,389',
                subContent: '客户数',
                fontSize: 32,
                color: '#fa8c16',
                backgroundColor: 'rgba(250, 140, 22, 0.1)',
            },
            style: {
                x: 930,
                y: 600,
                width: 400,
                height: 180,
            },
            visible: true,
            locked: false,
        },
        {
            id: 'card-4',
            type: 'card',
            name: '增长率',
            props: {
                content: '+23.5%',
                subContent: '同比增长',
                fontSize: 32,
                color: '#eb2f96',
                backgroundColor: 'rgba(235, 47, 150, 0.1)',
            },
            style: {
                x: 1370,
                y: 600,
                width: 500,
                height: 180,
            },
            visible: true,
            locked: false,
        },
        // 装饰边框
        {
            id: 'border-1',
            type: 'borderBox1',
            name: '装饰边框',
            props: {
                borderStyle: 1,
            },
            style: {
                x: 40,
                y: 140,
                width: 620,
                height: 420,
            },
            visible: true,
            locked: false,
        },
    ]

    return (
        <VeloRenderer
            config={config}
            components={components}
            autoScale={true}
            onComponentClick={(id) => {
                console.log('点击了组件:', id)
            }}
        />
    )
}

export default BasicExample
