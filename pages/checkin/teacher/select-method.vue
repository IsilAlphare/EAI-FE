<template>
  <view class="teacher-container">
    <NavBar ref="navBarRef" title="选择签到方式" :showBack="true"/>
    <view class="content-wrapper" :style="contentWrapperStyle">
      <view class="teacher-card">
        <view class="header-content">
          <text class="title">选择签到方式</text>
          <text class="subtitle">请选择一种方式来开始课堂签到</text>
        </view>
        <view class="method-selection">
          <!-- 数字签到按钮 -->
          <button class="method-button" @click="navigateTo('/pages/checkin/teacher/number-setup')">
            <view class="button-icon">🔢</view>
            <view class="button-text-content">
              <text class="method-title">数字签到（目前支持）</text>
              <text class="method-desc">学生通过输入4位数字码完成签到</text>
            </view>
          </button>
          
          <!-- 二维码签到按钮 -->
          <button class="method-button" @click="startQrCheckin">
            <view class="button-icon">📱</view>
            <view class="button-text-content">
              <text class="method-title">二维码签到（目前不支持）</text>
              <text class="method-desc">系统生成动态二维码，学生扫码签到</text>
			  <text class="method-desc">使用请修改APIfox中的接口字段</text> 
            </view>
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import NavBar from '@/pages/components/NavBar/NavBar.vue'
import { useCheckinStore } from '@/store/checkin'

// --- 以下代码无变化 ---
const navBarRef = ref(null)
const navHeight = ref(88)
const contentWrapperStyle = computed(() => ({ paddingTop: `${navHeight.value}px` }))
onMounted(() => {
  watch(() => navBarRef.value?.totalNavHeight, (val) => { if (val) navHeight.value = val }, { immediate: true })
})
const navigateTo = (url) => uni.navigateTo({ url })
// ---

const checkinStore = useCheckinStore()

const startQrCheckin = () => {
  uni.showLoading({ title: '正在创建...' })
  // 调用 store 的 action 来创建签到
  checkinStore.createCheckin('qr')
    .then(() => {
      // 创建成功后，API数据已存入store，此时再跳转到二维码展示页
      uni.redirectTo({ url: '/pages/checkin/teacher/qr-active' })
    })
    .catch(() => {
      // 创建失败，request.ts 中会自动弹窗提示，这里无需额外处理
      // 只需要隐藏 loading 即可
    })
    .finally(() => {
      uni.hideLoading()
    })
}
</script>


<style scoped>
/* 定义主题色变量，方便维护 */
:root {
  --theme-color: #7DB4D6;
  --theme-color-dark: #6fa5c6; /* 用于点击状态的深色 */
  --theme-color-shadow: rgba(125, 180, 214, 0.4);
}

.teacher-container {
  min-height: 100vh;
  background-color: #f5f5f7;
}

.content-wrapper {
  padding: 20rpx 30rpx;
  box-sizing: border-box;
}

.teacher-card {
  width: 100%;
  background-color: #fff;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
  padding: 60rpx 40rpx; /* 增加垂直内边距 */
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  border-top: 8rpx solid var(--theme-color); /* 使用主题色 */
}

.header-content {
  text-align: center;
  width: 100%;
}

.title {
  font-size: 48rpx;
  font-weight: 600;
  color: #333;
}
.subtitle {
  display: block;
  font-size: 28rpx;
  color: #999;
  margin-top: 16rpx;
}

.method-selection {
  display: flex;
  flex-direction: column;
  gap: 40rpx; /* 按钮之间的间距 */
  width: 100%;
  margin-top: 80rpx; /* 与标题的间距 */
}

/* --- 按钮美化核心区域 --- */
.method-button {
  display: flex; /* 使用 Flexbox 布局 */
  align-items: center; /* 垂直居中对齐图标和文字 */
  gap: 30rpx; /* 图标和文字之间的间距 */
  
  width: 100%; /* 按钮宽度撑满容器 */
  padding: 40rpx; /* 增大内边距，让按钮更大气 */
  border-radius: 24rpx; /* 更圆润的边角 */
  text-align: left;
  line-height: 1.5;
  
  color: #fff; /* 默认文字颜色 */
  background-color: var(--theme-color); /* 使用主题色作为背景 */
  border: none; /* 移除边框 */
  
  /* 添加精致的阴影效果 */
  box-shadow: 0 8rpx 20rpx -5rpx var(--theme-color-shadow);
  
  /* 添加过渡效果，让交互更平滑 */
  transition: all 0.2s ease-in-out;
}

/* 移除 uni-app 按钮默认样式 */
.method-button::after {
  border: none;
}

/* 按钮点击时的动态效果 */
.method-button:active {
  background-color: var(--theme-color-dark); /* 背景色变深 */
  transform: scale(0.98); /* 轻微缩小，产生按压感 */
  box-shadow: 0 4rpx 10rpx -3rpx var(--theme-color-shadow); /* 阴影变小 */
}

.button-icon {
  font-size: 52rpx; /* 图标尺寸 */
}

.button-text-content {
  display: flex;
  flex-direction: column;
}

.method-title {
  font-size: 36rpx; /* 增大标题字号 */
  font-weight: 600; /* 加粗 */
  color: #fff;
  display: block;
}

.method-desc {
  font-size: 26rpx;
  color: #ffffffb3; /* 使用带透明度的白色，更有层次感 */
  display: block;
  margin-top: 8rpx;
}
</style>
