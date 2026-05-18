import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  "appId": "com.curatech.app",
  "appName": "CuraTech",
  "webDir": "dist",  // <--- Asegúrate de que diga "dist"
  "server": {
    "androidScheme": "https"
  }
}

export default config;
