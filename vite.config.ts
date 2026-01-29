import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import dts from 'vite-plugin-dts'
import { resolve } from 'path'
import { viteStaticCopy } from 'vite-plugin-static-copy'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        react(),
        dts({
            insertTypesEntry: true,
            include: ['src/**/*'],
            exclude: ['src/**/*.test.ts', 'src/**/*.test.tsx']
        }),
        viteStaticCopy({
            targets: [
                {
                    src: 'node_modules/velo-data-static/maps/*.json',
                    dest: 'map'
                }
            ]
        })
    ],
    build: {
        lib: {
            entry: resolve(__dirname, 'src/index.ts'),
            name: 'VeloDataReactRenderer',
            formats: ['es', 'umd'],
            fileName: (format) => `velo-data-react-renderer.${format}.js`
        },
        rollupOptions: {
            // 外部化依赖,不打包到库中
            external: ['react', 'react-dom', 'react/jsx-runtime'],
            output: {
                globals: {
                    react: 'React',
                    'react-dom': 'ReactDOM',
                    'react/jsx-runtime': 'react/jsx-runtime'
                },
                // 保留CSS
                assetFileNames: (assetInfo) => {
                    if (assetInfo.name === 'style.css') return 'style.css'
                    return assetInfo.name || 'assets/[name].[ext]'
                }
            }
        },
        sourcemap: true,
        // 清空输出目录
        emptyOutDir: true
    },
    css: {
        preprocessorOptions: {
            less: {
                javascriptEnabled: true
            }
        }
    }
})
