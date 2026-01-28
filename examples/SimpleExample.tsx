import { VeloRenderer } from 'velo-data-react-renderer'
import MockData from './mock.json'

/**
 * 简单示例 - 直接传入JSON数据
 * 这是最简单和推荐的使用方式
 */
function SimpleExample() {
    return (
        <VeloRenderer
            data={MockData}
            autoScale={true}
        />
    )
}

export default SimpleExample
