import { useEffect, useState, useRef } from 'react'
import ReactECharts from 'echarts-for-react'
import * as echarts from 'echarts'
import { getMapRegionByName, getMapJsonPath } from '../../utils/mapData'

interface MapChartProps {
    mapRegion: string
    mapData?: Array<{ name: string; value: number }>
    chartTitle?: string
    mapBaseUrl?: string
}

export default function MapChart({ mapRegion = 'china', mapData, chartTitle, mapBaseUrl }: MapChartProps) {
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [mapReady, setMapReady] = useState(false)
    const loadedMapsRef = useRef<Set<string>>(new Set())

    useEffect(() => {
        let cancelled = false

        const loadMap = async () => {
            setLoading(true)
            setError(null)
            setMapReady(false)

            const regionConfig = getMapRegionByName(mapRegion)
            if (!regionConfig) {
                console.error(`MapChart: Region config for "${mapRegion}" not found`)
                setError(`未找到地图区域配置: ${mapRegion}`)
                setLoading(false)
                return
            }

            try {
                // 添加时间戳防止缓存，这在本地开发环境下非常有用
                const timestamp = new Date().getTime()
                const url = `${getMapJsonPath(mapRegion, mapBaseUrl)}?t=${timestamp}`

                console.log(`MapChart: Loading map from ${url}`)

                const response = await fetch(url, {
                    cache: 'no-cache',
                    headers: {
                        'Cache-Control': 'no-cache',
                        'Pragma': 'no-cache'
                    }
                })

                if (!response.ok) {
                    throw new Error(`HTTP 错误! 状态码: ${response.status} (路径: ${url})`)
                }

                const geoJson = await response.json()

                if (cancelled) return

                // 验证数据是否包含基本 GeoJSON 结构
                if (!geoJson || !geoJson.type || !geoJson.features) {
                    throw new Error(`无效的 GeoJSON 数据格式 (路径: ${url})`)
                }

                console.log(`MapChart: Successfully registered map "${mapRegion}"`, {
                    features: geoJson.features.length
                })

                // 注册并重新加载地图
                echarts.registerMap(mapRegion, geoJson)
                loadedMapsRef.current.add(mapRegion)

                setMapReady(true)
                setLoading(false)
            } catch (err: any) {
                if (cancelled) return
                console.error('地图加载失败:', err)
                setError(`地图数据加载失败: ${err.message || '未知错误'}`)
                setLoading(false)
            }
        }

        loadMap()

        return () => {
            cancelled = true
        }
    }, [mapRegion])

    const getOption = () => {
        const regionConfig = getMapRegionByName(mapRegion)

        return {
            backgroundColor: 'transparent',
            title: chartTitle ? {
                text: chartTitle,
                left: 'center',
                textStyle: { color: '#fff', fontSize: 16 }
            } : undefined,
            tooltip: {
                trigger: 'item',
                formatter: '{b}: {c}'
            },
            visualMap: {
                min: 0,
                max: 100,
                left: 'left',
                top: 'bottom',
                text: ['高', '低'],
                calculable: true,
                inRange: {
                    color: ['#50a3ba', '#eac736', '#d94e5d']
                },
                textStyle: { color: '#fff' }
            },
            series: [{
                name: regionConfig?.label || '数据',
                type: 'map',
                map: mapRegion,
                roam: true,
                label: {
                    show: true,
                    color: '#fff',
                    fontSize: 10
                },
                itemStyle: {
                    areaColor: '#323c48',
                    borderColor: '#111'
                },
                emphasis: {
                    label: { color: '#fff' },
                    itemStyle: { areaColor: '#2a333d' }
                },
                data: mapData || []
            }]
        }
    }

    if (loading) {
        return (
            <div style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4a90e2'
            }}>
                加载地图数据...
            </div>
        )
    }

    if (error) {
        return (
            <div style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ff4d4f',
                padding: '10px',
                textAlign: 'center'
            }}>
                <div style={{ fontSize: '24px', marginBottom: '8px' }}>❌</div>
                <div style={{ wordBreak: 'break-all' }}>{error}</div>
            </div>
        )
    }

    if (!mapReady) {
        return null
    }

    return (
        <ReactECharts
            key={mapRegion}
            option={getOption()}
            style={{ width: '100%', height: '100%' }}
            opts={{ renderer: 'canvas' }} // 切换到 canvas 渲染器提高复杂地图兼容性
        />
    )
}
