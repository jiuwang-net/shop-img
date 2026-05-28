<template>
  <div class="page">
    <div class="chat-container">
      <div class="messages" ref="messagesRef">
        <div v-for="(msg, idx) in messages" :key="idx" 
             :class="['message', msg.role]">
          <div class="message-avatar">{{ msg.role === 'user' ? '👤' : '🤖' }}</div>
          <div class="message-content">
            <div class="message-text">{{ msg.text }}</div>
            
            <div v-if="msg.image" class="message-image-container">
              <img :src="msg.image" class="message-image" @click="previewImage(msg.image)" />
            </div>
            
            <div v-if="msg.showAnnotator && msg.annotationImage" class="annotator-wrapper">
              <ImageAnnotator 
                :image="msg.annotationImage"
                @confirm="handleAnnotationConfirm"
              />
            </div>
            
            <div v-if="msg.generatedImages" class="generated-grid">
              <div v-for="(img, idx) in msg.generatedImages" :key="idx" class="generated-item">
                <img :src="getFullUrl(img)" @click="previewImage(getFullUrl(img))" />
              </div>
            </div>
            
            <div v-if="msg.actions && currentStep !== 'confirm'" class="message-actions">
              <button v-for="action in msg.actions" :key="action.label" 
                      class="action-btn" @click="handleAction(action)">
                {{ action.label }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 确认框独立渲染 -->
      <div v-if="currentStep === 'confirm'" class="confirm-overlay">
        <div class="confirm-card">
          <div class="confirm-title">请确认生成参数</div>
          <div class="confirm-info">
            <div class="info-item">✅ 业态：{{ inputData.businessType }}</div>
            <div class="info-item">✅ 品牌：{{ inputData.brandName || '自定义' }}</div>
            <div class="info-item">✅ 风格：{{ inputData.style }}</div>
          </div>
          <button class="generate-btn" @click="startGenerate">
            ✨ 开始生成效果图
          </button>
        </div>
      </div>

      <div class="input-area">
        <div v-if="currentStep === 'upload'" class="upload-prompt">
          <div class="upload-box" @click="chooseImage">
            <div class="upload-icon">📷</div>
            <div>点击上传铺位照片</div>
            <div class="hint">支持 jpg、png、webp 格式</div>
          </div>
        </div>
        
        <div v-else-if="currentStep === 'annotate'" class="hint-text">
          👆 请在上方图片上标注设计区域
        </div>
        
        <div v-else-if="currentStep === 'type'" class="hint-text">
          👆 请点击上方的业态选项
        </div>
        
        <div v-else-if="currentStep === 'brand'" class="input-box">
          <input v-model="inputData.brandName" 
                 class="input-field" placeholder="请输入品牌名称（如：小巷咖啡）" 
                 @keyup.enter="sendInput" />
          <button class="send-btn" @click="sendInput">发送</button>
        </div>
        
        <div v-else-if="currentStep === 'style'" class="style-container">
          <div class="hint-text" style="margin-bottom:12px;">请选择装修风格：</div>
          <div class="style-options">
            <div v-for="style in styleOptions" :key="style" 
                 :class="['style-btn', { active: inputData.style === style }]"
                 @click="selectStyle(style)">
              {{ style }}
            </div>
          </div>
        </div>
        
        <div v-else-if="currentStep === 'generating'" class="hint-text">
          ⏳ 正在生成中，请稍候...
        </div>
        
        <div v-else-if="currentStep === 'result'" class="action-hint">
          <button class="restart-btn" @click="restart()">重新生成</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { generateApi, userApi } from '@/utils/api'
import ImageAnnotator from '@/components/ImageAnnotator.vue'

const router = useRouter()
const userStore = useUserStore()
const messagesRef = ref(null)

const messages = ref([
  {
    role: 'assistant',
    text: '您好！我是 AI 铺位招商视觉生成助手。请先上传一张铺位照片，我来帮您生成效果图~'
  }
])

const currentStep = ref('upload')

const businessTypes = [
  { label: '☕ 咖啡/茶饮', value: 'cafe' },
  { label: '👗 服装/配饰', value: 'fashion' },
  { label: '🍜 餐饮/小吃', value: 'food' },
  { label: '💄 美妆/护肤', value: 'beauty' },
  { label: '📚 书店/文具', value: 'bookstore' },
  { label: '🎨 文创/手作', value: 'craft' },
  { label: '💊 药房/健康', value: 'pharmacy' },
  { label: '🏋️ 健身/运动', value: 'fitness' },
  { label: '📱 数码/电器', value: 'electronics' }
]

const styleOptions = ['现代简约', '复古工业风', '清新自然', '轻奢质感', '温暖原木', '科技未来']

const inputData = reactive({
  imageFile: null,
  imagePreview: '',
  businessType: '',
  brandName: '',
  style: '',
  annotationRegion: null
})

function scrollToBottom() {
  nextTick(() => {
    if (messagesRef.value) {
      messagesRef.value.scrollTop = messagesRef.value.scrollHeight
    }
  })
}

function addMessage(message) {
  messages.value.push(message)
  scrollToBottom()
}

function updateLastMessage(updates) {
  const lastMsg = messages.value[messages.value.length - 1]
  if (lastMsg) {
    Object.assign(lastMsg, updates)
  }
  scrollToBottom()
}

function chooseImage() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/jpeg,image/png,image/webp'
  input.onchange = (e) => {
    const file = e.target.files[0]
    if (file) {
      inputData.imageFile = file
      const reader = new FileReader()
      reader.onload = (e) => {
        inputData.imagePreview = e.target.result
        addMessage({
          role: 'user',
          text: '已上传铺位照片',
          image: e.target.result
        })
        setTimeout(() => showAnnotator(e.target.result), 300)
      }
      reader.readAsDataURL(file)
    }
  }
  input.click()
}

function showAnnotator(imageData) {
  console.log('🖼️ 显示标注器，图片长度:', imageData?.length)
  currentStep.value = 'annotate'
  addMessage({
    role: 'assistant',
    text: '请在图片上标注需要设计的门头区域（红框部分），AI 将重点设计这个区域~',
    showAnnotator: true,
    annotationImage: imageData
  })
}

function handleAnnotationConfirm(region) {
  inputData.annotationRegion = region
  
  addMessage({
    role: 'user',
    text: '已确认设计区域',
    image: region.thumbnail
  })
  
  setTimeout(() => {
    showBusinessTypeSelection()
  }, 500)
}

function showBusinessTypeSelection() {
  currentStep.value = 'type'
  addMessage({
    role: 'assistant',
    text: '请问这个铺位适合做什么业态？'
  })
  
  setTimeout(() => {
    updateLastMessage({
      actions: businessTypes.map(bt => ({
        label: bt.label,
        type: 'business',
        value: bt.value
      }))
    })
  }, 300)
}

function handleAction(action) {
  if (action.type === 'business') {
    inputData.businessType = action.value
    addMessage({
      role: 'user',
      text: `选择业态：${action.label}`
    })
    setTimeout(() => {
      currentStep.value = 'brand'
      addMessage({
        role: 'assistant',
        text: '请输入品牌名称（可以跳过）'
      })
    }, 300)
  }
}

function sendInput() {
  if (currentStep.value === 'brand') {
    addMessage({
      role: 'user',
      text: `品牌名称：${inputData.brandName || '无'}`
    })
    setTimeout(() => showStyleSelection(), 300)
  }
}

function showStyleSelection() {
  currentStep.value = 'style'
  addMessage({
    role: 'assistant',
    text: '请选择装修风格：'
  })
}

function selectStyle(style) {
  inputData.style = style
  addMessage({
    role: 'user',
    text: `选择风格：${style}`
  })
  setTimeout(() => showConfirm(), 300)
}

function showConfirm() {
  currentStep.value = 'confirm'
  addMessage({
    role: 'assistant',
    text: '请确认以下信息是否正确：'
  })
}

async function startGenerate() {
  if (!inputData.imageFile || !inputData.businessType || !inputData.style) {
    alert('请填写完整信息')
    return
  }
  if (!inputData.annotationRegion) {
    alert('请先标注设计区域')
    return
  }
  
  currentStep.value = 'generating'
  
  addMessage({
    role: 'assistant',
    text: `正在生成效果图...`
  })
  
  try {
    const result = await generateApi.generate({
      image: inputData.imageFile,
      businessType: inputData.businessType,
      brandName: inputData.brandName,
      style: inputData.style,
      annotationRegion: JSON.stringify(inputData.annotationRegion)
    })
    
    addMessage({
      role: 'assistant',
      text: '✨ 效果图已生成！',
      generatedImages: result.images,
      actions: [{ label: '重新生成', type: 'regenerate' }]
    })
  } catch (e) {
    addMessage({
      role: 'assistant',
      text: `生成失败：${e.error || '请稍后重试'}`
    })
  }
  
  currentStep.value = 'result'
}

function restart() {
  window.location.reload()
}

function previewImage(url) {
  const viewer = document.createElement('div')
  viewer.style.cssText = `position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.9);z-index:9999;display:flex;align-items:center;justify-content:center;`
  viewer.innerHTML = `<img src="${url}" style="max-width:100%;max-height:100%;" />`
  viewer.onclick = () => viewer.remove()
  document.body.appendChild(viewer)
}

function getFullUrl(path) {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  const isDev = import.meta.env.DEV
  const backendUrl = isDev ? 'http://localhost:3000' : window.location.origin.replace(':8080', ':3000')
  return backendUrl + path
}

onMounted(async () => {
  if (!userStore.isLoggedIn) {
    router.push('/login')
    return
  }
  
  const credits = await userApi.getCredits()
  addMessage({
    role: 'assistant',
    text: `当前剩余次数：${credits.credits} 次`
  })
})
</script>

<style scoped>
.page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
}

.chat-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.message {
  display: flex;
  margin-bottom: 16px;
  gap: 12px;
}

.message.user {
  flex-direction: row-reverse;
}

.message-avatar {
  font-size: 32px;
  flex-shrink: 0;
}

.message-content {
  max-width: 70%;
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.message.user .message-content {
  background: #4A7BFF;
  color: #fff;
}

.message-text {
  font-size: 14px;
  line-height: 1.5;
  margin-bottom: 8px;
}

.message-image-container {
  margin-top: 8px;
}

.message-image {
  max-width: 100%;
  border-radius: 8px;
  cursor: pointer;
}

.annotator-wrapper {
  margin-top: 12px;
}

.generated-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  margin-top: 12px;
}

.generated-item img {
  width: 100%;
  border-radius: 8px;
  cursor: pointer;
}

.message-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.action-btn {
  background: #f0f0f0;
  border: none;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #e0e0e0;
}

.message.user .action-btn {
  background: rgba(255,255,255,0.2);
  color: #fff;
}

.message.user .action-btn:hover {
  background: rgba(255,255,255,0.3);
}

.input-area {
  border-top: 1px solid #e0e0e0;
  background: #fff;
  padding: 16px;
}

.upload-prompt {
  display: flex;
  justify-content: center;
}

.upload-box {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 32px 48px;
  border-radius: 12px;
  text-align: center;
  cursor: pointer;
  transition: transform 0.2s;
}

.upload-box:active {
  transform: scale(0.98);
}

.upload-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.hint {
  font-size: 12px;
  opacity: 0.8;
  margin-top: 8px;
}

.input-box {
  display: flex;
  gap: 12px;
}

.input-field {
  flex: 1;
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
}

.input-field:focus {
  border-color: #4A7BFF;
}

.send-btn {
  background: #4A7BFF;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}

.hint-text {
  text-align: center;
  color: #999;
  font-size: 14px;
  padding: 20px;
}

.style-container {
  background: #fff;
  padding: 16px;
}

.style-options {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.style-btn {
  background: #f5f5f5;
  border: 2px solid transparent;
  padding: 16px;
  border-radius: 12px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.style-btn.active {
  border-color: #4A7BFF;
  background: #e8f0ff;
}

.confirm-overlay {
  background: #fff;
  border-top: 1px solid #e0e0e0;
  padding: 16px;
}

.confirm-card {
  background: #f9f9f9;
  border: 2px solid #4A7BFF;
  border-radius: 12px;
  padding: 16px;
}

.confirm-title {
  font-size: 15px;
  font-weight: bold;
  color: #333;
  margin-bottom: 12px;
  text-align: center;
}

.confirm-info {
  background: transparent;
  border: none;
  padding: 0;
  margin-bottom: 12px;
}

.info-item {
  margin-bottom: 8px;
  font-size: 14px;
  color: #555;
}

.generate-btn {
  width: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 14px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
}

.action-hint {
  text-align: center;
}

.restart-btn {
  background: #4A7BFF;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}
</style>
