<template>
  <div class="page">
    <div class="category-section">
      <div class="category-title">业态分类</div>
      <div class="category-scroll">
        <div class="category-list">
          <div v-for="item in categories" :key="item.value"
               :class="['category-item', { active: currentCategory === item.value }]"
               @click="currentCategory = item.value">
            {{ item.label }}
          </div>
        </div>
      </div>
    </div>

    <div class="cases-section">
      <div class="cases-grid">
        <div v-for="(item, index) in filteredCases" :key="index" class="case-card" @click="viewCase(item)">
          <div class="case-image-container">
            <img :src="item.after" class="case-image" />
            <div class="case-overlay">
              <span class="case-overlay-text">效果</span>
            </div>
          </div>
          <div class="case-brand">{{ item.brandName }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const currentCategory = ref('all')

const categories = [
  { value: 'all', label: '全部' },
  { value: 'coffee', label: '咖啡茶饮' },
  { value: 'food', label: '餐饮小吃' },
  { value: 'retail', label: '便利零售' },
  { value: 'beauty', label: '美业美甲' },
  { value: 'pet', label: '宠物服务' },
  { value: 'education', label: '教育培训' },
  { value: 'medical', label: '诊所药房' }
]

const cases = [
  { category: 'coffee', brandName: '小巷咖啡', before: 'https://via.placeholder.com/300x400?text=before', after: 'https://via.placeholder.com/300x400?text=after' },
  { category: 'coffee', brandName: '时光咖啡店', before: 'https://via.placeholder.com/300x400?text=before2', after: 'https://via.placeholder.com/300x400?text=after2' },
  { category: 'food', brandName: '轻食尚', before: 'https://via.placeholder.com/300x400?text=before', after: 'https://via.placeholder.com/300x400?text=after' },
  { category: 'food', brandName: '味来小吃', before: 'https://via.placeholder.com/300x400?text=before2', after: 'https://via.placeholder.com/300x400?text=after2' },
  { category: 'retail', brandName: '便利店', before: 'https://via.placeholder.com/300x400?text=before', after: 'https://via.placeholder.com/300x400?text=after' },
  { category: 'beauty', brandName: '美甲工坊', before: 'https://via.placeholder.com/300x400?text=before', after: 'https://via.placeholder.com/300x400?text=after' },
  { category: 'pet', brandName: '萌宠之家', before: 'https://via.placeholder.com/300x400?text=before', after: 'https://via.placeholder.com/300x400?text=after' },
  { category: 'education', brandName: '童学教育', before: 'https://via.placeholder.com/300x400?text=before', after: 'https://via.placeholder.com/300x400?text=after' },
  { category: 'medical', brandName: '安康药房', before: 'https://via.placeholder.com/300x400?text=before', after: 'https://via.placeholder.com/300x400?text=after' }
]

const filteredCases = computed(() => {
  if (currentCategory.value === 'all') {
    return cases
  }
  return cases.filter(item => item.category === currentCategory.value)
})

function viewCase(item) {
  router.push({
    path: '/result',
    query: {
      type: 'case',
      before: item.before,
      after: item.after
    }
  })
}
</script>

<style scoped>
.page {
  padding: 16px;
}

.category-section {
  margin-bottom: 16px;
}

.category-title {
  font-size: 16px;
  margin-bottom: 12px;
  color: #333;
}

.category-scroll {
  overflow-x: auto;
  white-space: nowrap;
  -webkit-overflow-scrolling: touch;
}

.category-scroll::-webkit-scrollbar {
  display: none;
}

.category-list {
  display: inline-flex;
  gap: 12px;
}

.category-item {
  display: inline-block;
  padding: 8px 16px;
  background: #fff;
  border-radius: 20px;
  font-size: 14px;
  color: #666;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  cursor: pointer;
}

.category-item.active {
  background: linear-gradient(135deg, #4A7BFF 0%, #3D6BE5 100%);
  color: #fff;
}

.cases-section {
  padding-bottom: 20px;
}

.cases-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.case-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  cursor: pointer;
}

.case-image-container {
  position: relative;
  height: 160px;
}

.case-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.case-overlay {
  position: absolute;
  top: 8px;
  right: 8px;
  background: rgba(74, 123, 255, 0.9);
  padding: 4px 12px;
  border-radius: 12px;
}

.case-overlay-text {
  color: #fff;
  font-size: 12px;
}

.case-brand {
  display: block;
  padding: 12px;
  font-size: 14px;
  color: #333;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
