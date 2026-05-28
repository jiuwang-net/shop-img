<template>
  <div class="page">
    <div class="login-container">
      <div class="tabs">
        <div class="tab" :class="{ active: isLogin }" @click="isLogin = true">登录</div>
        <div class="tab" :class="{ active: !isLogin }" @click="isLogin = false">注册</div>
      </div>

      <div class="form">
        <input v-model="form.username" class="input" placeholder="请输入用户名" />
        <input v-model="form.password" type="password" class="input" placeholder="请输入密码" />
        <input v-if="!isLogin" v-model="form.phone" type="tel" class="input" placeholder="请输入手机号（选填）" />
        
        <button class="btn-submit" @click="handleSubmit">
          {{ isLogin ? '登录' : '注册' }}
        </button>
        
        <div class="hint" v-if="!isLogin">注册即送 3 次免费生成次数</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { authApi, userApi } from '@/utils/api'

const router = useRouter()
const userStore = useUserStore()

const isLogin = ref(true)
const form = reactive({
  username: '',
  password: '',
  phone: ''
})

async function handleSubmit() {
  if (!form.username || !form.password) {
    Toast('请填写用户名和密码')
    return
  }

  try {
    const apiFunc = isLogin.value ? authApi.login : authApi.register
    const res = await apiFunc(form)
    
    userStore.setToken(res.token)
    userStore.setUserInfo(res.user)
    
    const userInfo = await userApi.getInfo()
    userStore.setCredits(userInfo.memberCredits.credits)
    
    Toast(isLogin.value ? '登录成功' : '注册成功', 'success')
    router.push('/home')
  } catch (e) {
    Toast(e.error || '操作失败')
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
  userStore.initFromStorage()
})
</script>

<style scoped>
.page {
  padding: 60px 20px;
}

.login-container {
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.tabs {
  display: flex;
  border-bottom: 1px solid #f0f0f0;
}

.tab {
  flex: 1;
  text-align: center;
  padding: 20px;
  font-size: 16px;
  color: #999;
  cursor: pointer;
}

.tab.active {
  color: #4A7BFF;
  border-bottom: 2px solid #4A7BFF;
}

.form {
  padding: 24px 20px;
}

.input {
  width: 100%;
  height: 48px;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 0 16px;
  margin-bottom: 16px;
  font-size: 14px;
}

.btn-submit {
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

.hint {
  text-align: center;
  color: #999;
  font-size: 13px;
  margin-top: 16px;
}
</style>
