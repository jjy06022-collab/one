import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 빌드 결과는 상대 경로로 — GitHub Pages(…github.io/one/)처럼 하위 경로에 올려도 그대로 열림
export default defineConfig(({ command }) => ({
  base: command === 'build' ? './' : '/',
  plugins: [react()],
  server: { port: 5174 },
}))
