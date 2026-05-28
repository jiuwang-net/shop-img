<template>
  <div class="page">
    <div class="section" v-if="originalImage">
      <h3 class="section-title">原图</h3>
      <img :src="originalImage" class="original-image" />
    </div>

    <div class="section">
      <h3 class="section-title">生成效果</h3>
      <div class="generated-grid">
        <div v-for="(img, index) in generatedImages" :key="index"
             class="generated-item" @click="previewImage(index)">
          <img :src="getFullUrl(img)" class="generated-image" />
          <div class="image-index">{{ index + 1 }}</div>
        </div>
      </div>
    </div>

    <div class="section" v-if="originalImage && generatedImages.length > 0">
      <h3 class="section-title">前后对比</h3>
      <div class="compare-container">
        <div class="compare-item">
          <img :src="originalImage" class="compare-image" />
          <div class="compare-label">原图</div>
        </div>
        <div class="compare-divider">VS</div>
        <div class="compare-item">
          <img :src="getFullUrl(generatedImages[0])" class="compare-image" />
          <div class="compare-label">效果</div>
        </div>
      </div>
    </div>

    <div class="action-bar">
      <button class="btn-secondary" @click="goBack">重新生成</button>
      <button class="btn-primary" @click="downloadImage">保存图片</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const originalImage = ref('')
const generatedImages = ref([])
const isDev = import.meta.env.DEV
const backendUrl = isDev ? 'http://localhost:3000' : ''

onMounted(() => {
  if (route.query.originalImage) {
    originalImage.value = getFullUrl(route.query.originalImage)
  }
  if (route.query.generatedImages) {
    generatedImages.value = JSON.parse(decodeURIComponent(route.query.generatedImages))
  }
})

function getFullUrl(path) {
  if (!path) return ''
  // 如果是完整 URL 直接返回
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  // 如果是上传的 OSS 路径，直接返回
  if (path.startsWith('/uploads/')) {
    const isDev = import.meta.env.DEV
    const backendUrl = isDev ? 'http://localhost:3000' : window.location.origin.replace(':8080', ':3000')
    return backendUrl + path
  }
  return path
}

function previewImage(index) {
  const urls = generatedImages.value.map(img => getFullUrl(img))
  const current = urls[index]
  const viewer = document.createElement('div')
  viewer.style.cssText = `position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.9);z-index:9999;display:flex;align-items:center;justify-content:center;`
  viewer.innerHTML = `<img src="${current}" style="max-width:100%;max-height:100%;" />`
  viewer.onclick = () => viewer.remove()
  document.body.appendChild(viewer)
}

function goBack() {
  window.history.back()
}

function downloadImage() {
  if (generatedImages.value.length === 0) {
    Toast('没有可保存的图片')
    return
  }
  const img = generatedImages.value[0]
  const link = document.createElement('a')
  link.href = getFullUrl(img)
  link.download = 'generated.jpg'
  link.click()
  Toast('开始下载')
}

function Toast(msg) {
  const toast = document.createElement('div')
  toast.style.cssText = `position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,0.7);color:#fff;padding:12px 20px;border-radius:8px;z-index:9999;font-size:14px;`
  toast.textContent = msg
  document.body.appendChild(toast)
  setTimeout(() => toast.remove(), 1500)
}
</script>

<style scoped>
.page {
  padding: 16px;
  padding-bottom: 80px;
}

.section {
  margin-bottom: 20px;
}

.section-title {
  font-size: 16px;
  margin-bottom: 12px;
  color: #333;
}

.original-image {
  width: 100%;
  border-radius: 8px;
}

.generated-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.generated-item {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  cursor: pointer;
}

.generated-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.image-index {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 28px;
  height: 28px;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

.compare-container {
  display: flex;
  align-items: center;
  gap: 12px;
}

.compare-item {
  flex: 1;
  position: relative;
}

.compare-image {
  width: 100%;
  border-radius: 8px;
}

.compare-label {
  position: absolute;
  bottom: 8px;
  left: 8px;
  right: 8px;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  text-align: center;
  padding: 4px;
  font-size: 12px;
  border-radius: 4px;
}

.compare-divider {
  font-size: 18px;
  font-weight: 600;
  color: #4A7BFF;
}

.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  padding: 12px 20px;
  display: flex;
  gap: 12px;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.05);
}

.btn-secondary {
  flex: 1;
  background: #f5f5f5;
  color: #666;
  border: none;
  border-radius: 8px;
  height: 44px;
  font-size: 16px;
  cursor: pointer;
}

.btn-primary {
  flex: 2;
  background: linear-gradient(135deg, #4A7BFF 0%, #3D6BE5 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  height: 44px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
}
</style>
