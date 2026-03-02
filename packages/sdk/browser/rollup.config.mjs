import resolve from '@rollup/plugin-node-resolve'
import typescript from '@rollup/plugin-typescript'
import terser from '@rollup/plugin-terser'

export default [
  // IIFE build (browser global)
  {
    input: 'src/index.ts',
    output: {
      file: 'dist/errorkit.min.js',
      format: 'iife',
      name: 'ErrorKit',
      sourcemap: false,
    },
    plugins: [
      resolve({ browser: true }),
      typescript({ tsconfig: './tsconfig.json', declaration: false }),
      terser({
        compress: {
          drop_console: false,
          passes: 2,
        },
        mangle: true,
      }),
    ],
  },
  // ESM build
  {
    input: 'src/index.ts',
    output: {
      file: 'dist/errorkit.esm.js',
      format: 'esm',
      sourcemap: true,
    },
    plugins: [
      resolve({ browser: true }),
      typescript({ tsconfig: './tsconfig.json', declaration: false }),
    ],
  },
]
