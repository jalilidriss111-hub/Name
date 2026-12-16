import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// base './' keeps the build portable (itch.io, Capacitor/Android APK, Electron)
export default defineConfig({ plugins: [react()], base: './' })
