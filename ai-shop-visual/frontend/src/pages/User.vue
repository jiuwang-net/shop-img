<template>
  <div class="page">
    <div class="user-header">
      <div class="avatar">👤</div>
      <div class="user-info">
        <div class="username">{{ userStore.userInfo?.username || '未登录' }}</div>
        <div class="credits-card">
          <span class="credits-label">剩余生成次数</span>
          <span class="credits-value">{{ userStore.credits }}</span>
        </div>
      </div>
    </div>

    <div class="menu-section">
      <div class="menu-item" @click="goToRecharge">
        <span class="menu-icon">💎</span>
        <span class="menu-text">充值中心</span>
        <span class="menu-arrow">></span>
      </div>
      <div class="menu-item" @click="goToRecords">
        <span class="menu-icon">📋</span>
        <span class="menu-text">生成记录</span>
        <span class="menu-arrow">></span>
      </div>
    </div>

    <div v-if="!userStore.isLoggedIn" class="login-section">
      <button class="btn-login" @click="goToLogin">登录/注册</button>
    </div>
    <div v-else class="logout-section">
      <button class="btn-logout" @click="handleLogout">退出登录</button>
    </div>
  </div>
</template>

<script setup>
import { useUserStore } from '@/stores/user'
import { userApi } from '@/utils/api'
import { useRouter } from 'vue-router'

const router = useRouter()
const userStore = useUserStore()

async function loadUserInfo() {
  if (!userStore.isLoggedIn) return
  try {
    const res = await userApi.getInfo()
    userStore.setUserInfo(res.user)
    userStore.setCredits(res.memberCredits.credits)
  } catch (e) {}
}

function goToRecharge() {
  if (!userStore.isLoggedIn) {
    router.push('/login')
    return
  }
  router.push('/recharge')
}

function goToRecords() {
  if (!userStore.isLoggedIn) {
    router.push('/login')
    return
  }
  router.push('/records')
}

function goToLogin() {
  router.push('/login')
}

function handleLogout() {
  if (confirm('确定要退出登录吗？')) {
    userStore.logout()
  }
}

loadUserInfo()
</script>

<style scoped>
.page {
  padding: 16px;
}

.user-header {
  background: linear-gradient(135deg, #4A7BFF 0%, #3D6BE5 100%);
  border-radius: 12px;
  padding: 24px;
  display: flex;
  align-items: center;
  color: #fff;
  margin-bottom: 16px;
}

.avatar {
  width: 64px;
  height: 64px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  margin-right: 16px;
}

.user-info {
  flex: 1;
}

.username {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 12px;
}

.credits-card {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  padding: 8px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.credits-label {
  font-size: 13px;
  opacity: 0.8;
}

.credits-value {
  font-size: 24px;
  font-weight: 600;
}

.menu-section {
  background: #fff;
  border-radius: 12px;
  margin-bottom: 16px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-icon {
  font-size: 24px;
  margin-right: 12px;
}

.menu-text {
  flex: 1;
  font-size: 16px;
  color: #333;
}

.menu-arrow {
  font-size: 14px;
  color: #ccc;
}

.login-section, .logout-section {
  padding: 16px;
}

.btn-login {
  width: 100%;
  height: 48px;
  background: linear-gradient(135deg, #4A7BFF 0%, #3D6BE5 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
}

.btn-logout {
  width: 100%;
  height: 48px;
  background: #f5f5f5;
  color: #999;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
}
</style>
