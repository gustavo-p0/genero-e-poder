import {defineConfig} from 'vite'
import {existsSync} from 'node:fs'
export default defineConfig({
  build:{rollupOptions:{input:['index.html','apresentador.html','checagem.html','privado/roteiro-impressao.html'].filter(f=>existsSync(f))}},
})
