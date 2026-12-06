import webpack from 'webpack'
import path from 'path'

export default webpack.defineConfig({
  target: 'node'
, mode: 'production'

, entry: {
    index: './lib/index.js'
  }
, output: {
    filename: '[name].js'
  , path: path.join(import.meta.dirname, 'dist')
  , module: true
  }

, externalsType: 'commonjs'
, externals: {
    'utf-8-validate': 'utf-8-validate'
  , 'bufferutil': 'bufferutil'
  , 'better-sqlite3': 'better-sqlite3'
  }
})
