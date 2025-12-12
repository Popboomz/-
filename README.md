# 产后恢复打卡 (Postpartum Recovery Tracker)

## 快速开始

1. **环境准备**: 确保已安装 Node.js 18+。
2. **安装依赖**:
   ```bash
   npm install
   ```
3. **Firebase 配置**:
   - 在 `lib/firebase.ts` 中填入你的 Firebase Config。
   - 或者创建 `.env.local` 文件填入环境变量。
4. **运行开发服务器**:
   ```bash
   npm run dev
   ```
5. **部署**:
   ```bash
   npm run build
   # 使用 Firebase CLI
   npm install -g firebase-tools
   firebase login
   firebase init hosting
   # 选择 "build" 文件夹作为 public 目录
   firebase deploy
   ```

## 功能特性
- **冲突检测**: 自动计算补铁与咖啡/奶的 2 小时避让规则。
- **智能建议**: 喝咖啡后自动计算下一个安全的补铁时间。
- **离线支持**: 基于 Firestore 缓存。
