<template>
  <div class="page">
    <div class="banner">
      <h1 class="main-title">上传铺位照片<br/>30 秒生成招商效果图</h1>
      <p class="sub-title">把空铺快速变成咖啡店、便利店、美甲店等视觉方案，帮助租客更快看懂铺位潜力</p>
      <button class="btn-generate" @click="goToGenerate">立即生成招商图</button>
    </div>

    <div class="section">
      <h2 class="section-title">为什么使用 AI 招商图？</h2>
      <div class="features">
        <div class="feature-item">
          <div class="feature-icon">🎯</div>
          <div class="feature-text">降低租客想象成本</div>
        </div>
        <div class="feature-item">
          <div class="feature-icon">📈</div>
          <div class="feature-text">提高房源传播吸引力</div>
        </div>
        <div class="feature-item">
          <div class="feature-icon">⚡</div>
          <div class="feature-text">提高跟进客户效率</div>
        </div>
        <div class="feature-item">
          <div class="feature-icon">💼</div>
          <div class="feature-text">让中介显得更专业</div>
        </div>
      </div>
    </div>

    <div class="section">
      <h2 class="section-title">使用流程</h2>
      <div class="steps">
        <div class="step-item">
          <div class="step-number">1</div>
          <div class="step-text">上传铺位照片</div>
        </div>
        <div class="step-arrow">→</div>
        <div class="step-item">
          <div class="step-number">2</div>
          <div class="step-text">选择业态和品牌</div>
        </div>
        <div class="step-arrow">→</div>
        <div class="step-item">
          <div class="step-number">3</div>
          <div class="step-text">生成效果图</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

function goToGenerate() {
  if (!userStore.isLoggedIn) {
    router.push('/login')
    return
  }
  router.push('/generate')
}
</script>

<style scoped>
.page {
  padding-bottom: 20px;
}

.banner {
  background: linear-gradient(135deg, #4A7BFF 0%, #3D6BE5 100%);
  padding: 40px 20px;
  color: #fff;
  text-align: center;
}

.main-title {
  font-size: 28px;
  margin-bottom: 12px;
  line-height: 1.4;
}

.sub-title {
  font-size: 14px;
  opacity: 0.9;
  margin-bottom: 24px;
  line-height: 1.6;
}

.btn-generate {
  background: #fff;
  color: #4A7BFF;
  border: none;
  border-radius: 25px;
  padding: 12px 40px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
}

.section {
  padding: 24px 20px;
}

.section-title {
  font-size: 20px;
  margin-bottom: 16px;
  color: #333;
}

.features {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.feature-item {
  background: #fff;
  border-radius: 12px;
  padding: 20px 12px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.feature-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.feature-text {
  font-size: 13px;
  color: #666;
}

.steps {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  border-radius: 12px;
  padding: 24px 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.step-number {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #4A7BFF 0%, #3D6BE5 100%);
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 8px;
}

.step-text {
  font-size: 13px;
  color: #666;
}

.step-arrow {
  font-size: 24px;
  color: #4A7BFF;
}
</style>
