import {defineConfig} from '@playwright/test'
const baseURL='http://127.0.0.1:4178'
export default defineConfig({
  testDir:'tests/e2e',workers:1,timeout:180000,
  use:{baseURL,viewport:{width:1366,height:768},launchOptions:{args:['--enable-unsafe-swiftshader']}},
  webServer:{command:'node scripts/sala.mjs',url:baseURL,reuseExistingServer:false}
})
