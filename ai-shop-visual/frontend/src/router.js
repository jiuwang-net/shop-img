import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  { path: '/', redirect: '/home' },
  { 
    path: '/home', 
    name: 'Home',
    component: () => import('@/pages/Home.vue'),
    meta: { showTab: true, title: '首页' }
  },
  { 
    path: '/cases', 
    name: 'Cases',
    component: () => import('@/pages/Cases.vue'),
    meta: { showTab: true, title: '案例' }
  },
  { 
    path: '/user', 
    name: 'User',
    component: () => import('@/pages/User.vue'),
    meta: { showTab: true, title: '我的' }
  },
  { 
    path: '/generate', 
    name: 'Generate',
    component: () => import('@/pages/Generate.vue'),
    meta: { title: '生成效果图' }
  },
  { 
    path: '/result', 
    name: 'Result',
    component: () => import('@/pages/Result.vue'),
    meta: { title: '生成结果' }
  },
  { 
    path: '/login', 
    name: 'Login',
    component: () => import('@/pages/Login.vue'),
    meta: { title: '登录/注册' }
  },
  { 
    path: '/recharge', 
    name: 'Recharge',
    component: () => import('@/pages/Recharge.vue'),
    meta: { title: '充值中心' }
  },
  { 
    path: '/records', 
    name: 'Records',
    component: () => import('@/pages/Records.vue'),
    meta: { title: '生成记录' }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
