<template>
  <div class="layout">
    <div class="content">
      <router-view />
    </div>
    <div class="tab-bar" v-if="showTab">
      <div class="tab-item" :class="{ active: currentRoute === '/home' }" @click="goTo('/home')">
        <div class="tab-icon">🏠</div>
        <div class="tab-label">首页</div>
      </div>
      <div class="tab-item" :class="{ active: currentRoute === '/cases' }" @click="goTo('/cases')">
        <div class="tab-icon">📋</div>
        <div class="tab-label">案例</div>
      </div>
      <div class="tab-item" :class="{ active: currentRoute === '/user' }" @click="goTo('/user')">
        <div class="tab-icon">👤</div>
        <div class="tab-label">我的</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const currentRoute = computed(() => route.path)
const showTab = route.meta.showTab

function goTo(path) {
  if (path !== currentRoute.value) {
    router.push(path)
  }
}
</script>

<style scoped>
.layout {
  min-height: 100vh;
  padding-bottom: 60px;
}

.content {
  min-height: calc(100vh - 60px);
}

.tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: #fff;
  display: flex;
  border-top: 1px solid #f0f0f0;
  z-index: 100;
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
  cursor: pointer;
}

.tab-item.active {
  color: #4A7BFF;
}

.tab-icon {
  font-size: 24px;
  margin-bottom: 2px;
}

.tab-label {
  font-size: 12px;
}
</style>
