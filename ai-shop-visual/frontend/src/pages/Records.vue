<template>
  <div class="page">
    <div class="records-container">
      <div v-if="records.length === 0" class="empty-state">
        <div class="empty-icon">📋</div>
        <div class="empty-text">暂无生成记录</div>
      </div>

      <div v-for="item in records" :key="item.id" class="record-card" @click="viewRecord(item)">
        <div class="record-header">
          <div class="record-info">
            <div class="record-type">{{ item.business_type }}</div>
            <div v-if="item.brand_name" class="record-brand">{{ item.brand_name }}</div>
          </div>
          <div class="record-date">{{ formatDate(item.created_at) }}</div>
        </div>

        <div class="record-images">
          <img :src="getFullUrl(item.original_image)" class="record-thumb" />
          <div class="record-arrow">→</div>
          <img :src="getFullUrl(JSON.parse(item.generated_images)[0])" class="record-thumb" />
        </div>

        <div class="record-footer">
          <div v-if="item.style" class="record-style">风格：{{ item.style }}</div>
          <div class="record-credits">-{{ item.credits_consumed }}次</div>
        </div>
      </div>

      <div v-if="hasMore" class="loading-text">加载中...</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { generateApi } from '@/utils/api'
import { useRouter } from 'vue-router'

const router = useRouter()
const records = ref([])
const page = ref(1)
const pageSize = 10
const hasMore = ref(true)
const backendUrl = import.meta.env.DEV ? 'http://localhost:3000' : ''

async function loadRecords() {
  try {
    const res = await generateApi.getRecords(page.value, pageSize)
    if (res.records.length < pageSize) {
      hasMore.value = false
    }
    records.value = [...records.value, ...res.records]
  } catch (e) {}
}

function getFullUrl(path) {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return backendUrl + path
}

function formatDate(dateStr) {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now - date
  
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
  
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${month}月${day}日`
}

function viewRecord(item) {
  const generatedImages = JSON.parse(item.generated_images)
  router.push({
    path: '/result',
    query: {
      originalImage: item.original_image,
      generatedImages: JSON.stringify(generatedImages)
    }
  })
}

onMounted(() => {
  loadRecords()
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 16px;
}

.records-container {
  padding-bottom: 60px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 14px;
  color: #999;
}

.record-card {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  cursor: pointer;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.record-type {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.record-brand {
  font-size: 13px;
  color: #4A7BFF;
}

.record-date {
  font-size: 13px;
  color: #999;
}

.record-images {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.record-thumb {
  width: 100px;
  height: 100px;
  object-fit: cover;
  border-radius: 8px;
}

.record-arrow {
  font-size: 24px;
  color: #4A7BFF;
}

.record-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.record-style {
  font-size: 13px;
  color: #666;
}

.record-credits {
  font-size: 13px;
  color: #ff5722;
  font-weight: 600;
}

.loading-text {
  text-align: center;
  padding: 16px;
  font-size: 13px;
  color: #999;
}
</style>
