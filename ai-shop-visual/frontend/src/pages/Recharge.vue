<template>
  <div class="page">
    <div class="card">
      <h3 class="card-title">激活码充值</h3>
      <p class="card-desc">输入激活码，立即获得生成次数</p>
      <div class="balance-info">
        <span class="balance-label">当前剩余次数</span>
        <span class="balance-value">{{ credits }}</span>
      </div>
    </div>

    <div class="card">
      <div class="input-container">
        <input v-model="activationCode" class="activation-input" placeholder="请输入激活码" />
      </div>
      <button class="btn-recharge" @click="handleRecharge" :disabled="isRecharging">
        {{ isRecharging ? '充值中...' : '立即充值' }}
      </button>
    </div>

    <div class="section">
      <h3 class="section-title">充值套餐</h3>
      <div class="package-grid">
        <div class="package-item">
          <div class="package-credits">10 次</div>
          <div class="package-price">¥9.9</div>
          <div class="package-desc">适合体验</div>
        </div>
        <div class="package-item hot">
          <div class="hot-tag">热销</div>
          <div class="package-credits">50 次</div>
          <div class="package-price">¥39.9</div>
          <div class="package-desc">高性价比</div>
        </div>
        <div class="package-item">
          <div class="package-credits">150 次</div>
          <div class="package-price">¥99</div>
          <div class="package-desc">专业用户</div>
        </div>
      </div>
      <div class="contact-tip">
        <p>联系管理员购买激活码：400-XXX-XXXX</p>
      </div>
    </div>

    <div class="card tips-card">
      <h3 class="tips-title">使用说明</h3>
      <p class="tips-text">1. 激活码为一次性使用，充值后次数立即到账</p>
      <p class="tips-text">2. 每次生成消耗 1 次次数，生成 4 张效果图</p>
      <p class="tips-text">3. 激活码请联系客服或管理员购买</p>
      <p class="tips-text">4. 次数无有效期限制，可长期有效</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { userApi } from '@/utils/api'
import { useRouter } from 'vue-router'

const router = useRouter()
const userStore = useUserStore()

const activationCode = ref('')
const isRecharging = ref(false)
const credits = ref(0)

async function loadCredits() {
  if (!userStore.isLoggedIn) {
    router.push('/login')
    return
  }
  try {
    const res = await userApi.getCredits()
    credits.value = res.credits
  } catch (e) {}
}

async function handleRecharge() {
  if (!activationCode.value.trim()) {
    Toast('请输入激活码')
    return
  }

  isRecharging.value = true
  try {
    const res = await userApi.recharge({ activationCode: activationCode.value.trim() })
    userStore.setCredits(res.credits)
    credits.value = res.credits
    activationCode.value = ''
    alert(`充值成功\n${res.message}`)
  } catch (e) {
    Toast(e.error || '充值失败')
  } finally {
    isRecharging.value = false
  }
}

function Toast(msg) {
  const toast = document.createElement('div')
  toast.style.cssText = `position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,0.7);color:#fff;padding:12px 20px;border-radius:8px;z-index:9999;font-size:14px;`
  toast.textContent = msg
  document.body.appendChild(toast)
  setTimeout(() => toast.remove(), 1500)
}

onMounted(() => {
  loadCredits()
})
</script>

<style scoped>
.page {
  padding: 16px;
}

.card {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.card-title {
  font-size: 16px;
  margin-bottom: 8px;
  color: #333;
}

.card-desc {
  font-size: 13px;
  color: #999;
  margin-bottom: 16px;
}

.balance-info {
  background: linear-gradient(135deg, rgba(74, 123, 255, 0.1) 0%, rgba(61, 107, 229, 0.1) 100%);
  border-radius: 8px;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.balance-label {
  font-size: 14px;
  color: #666;
}

.balance-value {
  font-size: 28px;
  color: #4A7BFF;
  font-weight: 600;
}

.input-container {
  margin-bottom: 16px;
}

.activation-input {
  width: 100%;
  height: 48px;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 0 16px;
  font-size: 14px;
}

.btn-recharge {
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

.btn-recharge:disabled {
  opacity: 0.6;
}

.section {
  margin-bottom: 12px;
}

.section-title {
  font-size: 16px;
  margin-bottom: 12px;
  color: #333;
}

.package-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.package-item {
  background: #fff;
  border-radius: 12px;
  padding: 16px 12px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  position: relative;
}

.package-item.hot {
  border: 1px solid #4A7BFF;
  background: rgba(74, 123, 255, 0.05);
}

.hot-tag {
  position: absolute;
  top: 0;
  right: 0;
  background: linear-gradient(135deg, #ff6b6b 0%, #ff5252 100%);
  color: #fff;
  font-size: 12px;
  padding: 4px 8px;
  border-bottom-left-radius: 8px;
}

.package-credits {
  font-size: 20px;
  color: #4A7BFF;
  font-weight: 600;
  margin-bottom: 4px;
}

.package-price {
  font-size: 16px;
  color: #333;
  margin-bottom: 4px;
}

.package-desc {
  font-size: 12px;
  color: #999;
}

.contact-tip {
  background: #fff9e6;
  border-radius: 8px;
  padding: 12px;
  text-align: center;
  margin-top: 12px;
}

.contact-tip p {
  font-size: 13px;
  color: #ff9800;
}

.tips-card {
  margin-bottom: 24px;
}

.tips-title {
  font-size: 15px;
  margin-bottom: 12px;
  color: #333;
}

.tips-text {
  font-size: 13px;
  color: #666;
  line-height: 1.8;
  margin-bottom: 4px;
}
</style>
