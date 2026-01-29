import { VeloRenderer } from '../src'
import demoData from './countdown-border-demo.json'

/**
 * 倒计时和边框组件演示
 * 展示如何使用 FlipCountdown 和 BorderBox 组件
 */
export function CountdownBorderExample() {
    return (
        <div style={{ width: '100vw', height: '100vh' }}>
            <VeloRenderer data={demoData as any} autoScale={true} />
        </div>
    )
}

export default CountdownBorderExample
