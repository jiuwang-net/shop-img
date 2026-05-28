<template>
  <div class="annotator">
    <div class="canvas-box">
      <canvas ref="canvasRef"></canvas>
      <div v-if="loading" class="loading">加载中...</div>
    </div>
    <div class="tips">📌 拖动红框调整位置和大小</div>
    <div class="buttons">
      <button @click="confirm">确认区域</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'

const props = defineProps({
  image: String
})

const emit = defineEmits(['confirm'])

const canvasRef = ref(null)
const ctx = ref(null)
const loading = ref(false)
const imageObj = ref(null)
const box = ref({ x: 50, y: 50, width: 200, height: 100 })

let isDragging = false
let lastX = 0
let lastY = 0

onMounted(() => {
  console.log('组件已挂载')
  if (props.image) {
    loadImage()
  }
})

watch(() => props.image, (newVal) => {
  console.log('图片变化:', !!newVal)
  if (newVal) {
    loadImage()
  }
}, { immediate: true })

function loadImage() {
  console.log('加载图片...')
  loading.value = true
  const img = new Image()
  img.onload = () => {
    console.log('图片加载成功！')
    imageObj.value = img
    setupCanvas()
  }
  img.onerror = (e) => {
    console.error('加载失败:', e)
    loading.value = false
  }
  img.src = props.image
}

function setupCanvas() {
  const canvas = canvasRef.value
  if (!canvas || !imageObj.value) {
    console.error('Canvas 或图片对象不存在')
    return
  }
  
  console.log('图片尺寸:', imageObj.value.width, 'x', imageObj.value.height)
  
  const maxWidth = 500
  const scale = Math.min(maxWidth / imageObj.value.width, 1)
  canvas.width = imageObj.value.width * scale
  canvas.height = imageObj.value.height * scale
  
  console.log('Canvas 尺寸:', canvas.width, 'x', canvas.height)
  
  ctx.value = canvas.getContext('2d')
  if (!ctx.value) {
    console.error('无法获取 2D 上下文')
    return
  }
  
  box.value = {
    x: canvas.width * 0.1,
    y: canvas.height * 0.15,
    width: canvas.width * 0.8,
    height: canvas.height * 0.25
  }
  
  console.log('标注框位置:', box.value)
  
  addEvents()
  draw()
  loading.value = false
  console.log('Canvas 设置完成')
}

function draw() {
  if (!ctx.value || !imageObj.value || !canvasRef.value) {
    console.log('draw 跳过：缺少上下文/图片/Canvas')
    return
  }
  
  console.log('开始绘制 Canvas...')
  
  ctx.value.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height)
  
  console.log('绘制图片...')
  ctx.value.drawImage(imageObj.value, 0, 0, canvasRef.value.width, canvasRef.value.height)
  
  console.log('绘制遮罩层...')
  ctx.value.fillStyle = 'rgba(0,0,0,0.5)'
  ctx.value.fillRect(0, 0, canvasRef.value.width, canvasRef.value.height)
  
  console.log('清除标注区域...')
  ctx.value.clearRect(box.value.x, box.value.y, box.value.width, box.value.height)
  
  console.log('绘制红框...')
  ctx.value.strokeStyle = 'red'
  ctx.value.lineWidth = 3
  ctx.value.strokeRect(box.value.x, box.value.y, box.value.width, box.value.height)
  
  console.log('绘制完成')
}

function addEvents() {
  const canvas = canvasRef.value
  canvas.addEventListener('mousedown', handleDown)
  canvas.addEventListener('mousemove', handleMove)
  canvas.addEventListener('mouseup', handleUp)
  canvas.addEventListener('touchstart', handleTouch, {passive: false})
  canvas.addEventListener('touchmove', handleTouch, {passive: false})
  canvas.addEventListener('touchend', handleUp)
}

function handleDown(e) {
  isDragging = true
  lastX = e.clientX
  lastY = e.clientY
}

function handleMove(e) {
  if (!isDragging) return
  e.preventDefault()
  const dx = e.clientX - lastX
  const dy = e.clientY - lastY
  box.value.x += dx
  box.value.y += dy
  lastX = e.clientX
  lastY = e.clientY
  draw()
}

function handleTouch(e) {
  if (!isDragging && e.type === 'touchmove') {
    isDragging = true
  }
  if (e.type === 'touchend') {
    handleUp()
    return
  }
  e.preventDefault()
  const touch = e.touches[0]
  const dx = touch.clientX - lastX
  const dy = touch.clientY - lastY
  box.value.x += dx
  box.value.y += dy
  lastX = touch.clientX
  lastY = touch.clientY
  draw()
}

function handleUp() {
  isDragging = false
}

function confirm() {
  const canvas = canvasRef.value
  const thumbCanvas = document.createElement('canvas')
  thumbCanvas.width = box.value.width
  thumbCanvas.height = box.value.height
  const tctx = thumbCanvas.getContext('2d')
  tctx.drawImage(
    canvas,
    box.value.x, box.value.y, box.value.width, box.value.height,
    0, 0, box.value.width, box.value.height
  )
  
  const scaleX = imageObj.value.width / canvas.width
  const scaleY = imageObj.value.height / canvas.height
  
  emit('confirm', {
    x: Math.round(box.value.x * scaleX),
    y: Math.round(box.value.y * scaleY),
    width: Math.round(box.value.width * scaleX),
    height: Math.round(box.value.height * scaleY),
    thumbnail: thumbCanvas.toDataURL('image/jpeg', 0.8)
  })
}
</script>

<style scoped>
.annotator {
  background: white;
  border-radius: 12px;
  padding: 16px;
  margin: 12px 0;
}

.canvas-box {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
  background: #f5f5f5;
  border-radius: 8px;
}

canvas {
  max-width: 100%;
  height: auto;
  border: 1px solid #ddd;
  border-radius: 8px;
  cursor: move;
  display: block;
  background: #fff;
}

.loading {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0,0,0,0.7);
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
}

.tips {
  text-align: center;
  color: #666;
  font-size: 13px;
  margin: 12px 0;
}

.buttons {
  text-align: center;
}

.buttons button {
  background: #4A7BFF;
  color: white;
  border: none;
  padding: 10px 24px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}
</style>
