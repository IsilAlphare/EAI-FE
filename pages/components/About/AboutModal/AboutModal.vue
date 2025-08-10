<template>
  <view 
    v-if="visible" 
    class="modal-overlay" 
    :class="{ 'modal-overlay-show': showModal }"
    @tap="closeModal"
  >
    <view 
      class="modal-content" 
      :class="{ 'modal-content-show': showModal }"
      @tap.stop
    >
      <!-- 顶部拖拽指示器和导航栏保持不变... -->
      <view class="modal-handle"></view>
      
      <view class="modal-header">
        <text class="modal-title">About Us ...</text>
        <view class="close-btn" @tap="closeModal">×</view>
      </view>
      
      <!-- 内容区域 -->
      <scroll-view class="modal-body" scroll-y>
        <!-- 平台介绍 -->
        <view class="intro-section">
          <view class="intro-card">
			  😎<br>
            <text class="intro-text">
              我们是南京大学软件学院刘钦老师SEECODER实验室的EAI小组，
			  负责EAI智能英语教学平台的开发和维护。
            </text>
          </view>
        </view>
        
        <!-- 发展历程 -->
        <view class="section">
          <view class="section-header">
            <view class="section-icon">📅</view>
            <text class="section-title">发展历程</text>
          </view>
          
          <!-- 时间线 -->
          <view class="timeline">
            <view class="timeline-item">
              <view class="timeline-dot"></view>
              <view class="timeline-content">
                <view class="timeline-date">2024年6月</view>
                <text class="timeline-text">2022级研究生朱睿开发了初版后端</text>
              </view>
            </view>
            
            <view class="timeline-item">
              <view class="timeline-dot"></view>
              <view class="timeline-content">
                <view class="timeline-date">2024年7月</view>
                <text class="timeline-text">由2024级柏琪、肖羽进行初版实现，并于8月部署上线</text>
              </view>
            </view>
            
            <view class="timeline-item">
              <view class="timeline-dot"></view>
              <view class="timeline-content">
                <view class="timeline-date">2025年4月</view>
                <text class="timeline-text">由2025级研究生刘璐霖开发的口语模块并入平台</text>
              </view>
            </view>
            
            <view class="timeline-item">
              <view class="timeline-dot"></view>
              <view class="timeline-content">
                <view class="timeline-date">2025年6月</view>
                <text class="timeline-text">EAI平台正式接入SEECODER门户系统</text>
              </view>
            </view>
			
			<view class="timeline-item">
			  <view class="timeline-dot"></view>
			  <view class="timeline-content">
			    <view class="timeline-date">2025年7~8月</view>
			    <text class="timeline-text">2024级研究生肖羽 & 2025级研究生刘璐霖开发了初版小程序</text>
			  </view>
			</view>
          </view>
          
          <!-- 当前状态 -->
          <view class="current-status">
            <view class="status-icon">👥</view>
            <text class="status-text">目前，本平台由EAI组2024级和2025级全体成员共同开发维护</text>
          </view>
		  
		  <view class="current-status">
		    <view class="status-icon">💻</view>
		  	<text class="status-text">小程序由 肖羽（前端）、刘璐霖（后端）进行开发和维护</text>
		  </view>
        </view>
        
        <!-- 教师介绍 -->
        <view class="section">
          <view class="section-header">
            <view class="section-icon">👨‍🏫</view>
            <text class="section-title">教师介绍</text>
          </view>
          <view class="teacher-card" @tap="copyTeacherLink">
            <view class="teacher-info">
              <text class="teacher-name">刘钦</text>
              <text class="teacher-link">https://software.nju.edu.cn//qinliu/index.html</text>
            </view>
            <view class="link-icon">🔗</view>
          </view>
        </view>
        
        <!-- 成员名单 -->
        <view class="section">
          <view class="section-header">
            <view class="section-icon">👨‍💻</view>
            <text class="section-title">团队成员</text>
          </view>
          
          <view class="members-grid">
            <view class="grade-card">
              <view class="grade-header">
                <text class="grade-title">2022级研究生</text>
              </view>
              <view class="member-list">
                <text class="member-item">朱睿</text>
              </view>
            </view>
            
            <view class="grade-card">
              <view class="grade-header">
                <text class="grade-title">2024级研究生</text>
              </view>
              <view class="member-list">
                <text class="member-item">柏琪、肖羽</text>
              </view>
            </view>
            
            <view class="grade-card">
              <view class="grade-header">
                <text class="grade-title">2025级研究生</text>
              </view>
              <view class="member-list">
                <text class="member-item">刘璐霖、廖彦舟\n</text>
				<text class="member-item">武梓龙、李智、祝晨曦、蒋鹏宇</text>
              </view>
            </view>
			
			<view class="grade-card">
			  <view class="grade-header">
			    <text class="grade-title">特别鸣谢：SEECODER平台组</text>
			  </view>
			  <view class="member-list">
			    <text class="member-item">张翼、胡书毓</text>
			  </view>
			</view>
          </view>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'

// Props
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
})

// Emits
const emit = defineEmits(['update:visible', 'close'])

// 响应式数据
const showModal = ref(false)

// 教师主页链接
const teacherUrl = 'https://software.nju.edu.cn//qinliu/index.html'

// 监听visible变化，控制动画
watch(() => props.visible, async (newVal) => {
  if (newVal) {
    await nextTick()
    setTimeout(() => {
      showModal.value = true
    }, 50)
  } else {
    showModal.value = false
  }
})

// 关闭弹窗
const closeModal = () => {
  showModal.value = false
  setTimeout(() => {
    emit('update:visible', false)
    emit('close')
  }, 300)
}

// 复制教师链接
const copyTeacherLink = () => {
  uni.setClipboardData({
    data: teacherUrl,
    success: () => {
      uni.showToast({
        title: '已复制到剪贴板，请到浏览器中打开',
        icon: 'success',
        duration: 2000
      })
    },
    fail: () => {
      uni.showToast({
        title: '复制失败',
        icon: 'none'
      })
    }
  })
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0);
  z-index: 9999;
  transition: background-color 0.3s ease;
}

.modal-overlay-show {
  background-color: rgba(0, 0, 0, 0.5);
}

.modal-content {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  max-height: 85vh;
  background-color: #ffffff;
  border-top-left-radius: 40rpx;
  border-top-right-radius: 40rpx;
  border: 4rpx solid #000000;
  border-bottom: none;
  transform: translateY(100%);
  transition: transform 0.3s ease;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 100vw;
  box-sizing: border-box;
}

.modal-content-show {
  transform: translateY(0);
}

.modal-handle {
  width: 80rpx;
  height: 8rpx;
  background-color: #d0d0d0;
  border-radius: 4rpx;
  margin: 20rpx auto 10rpx;
  flex-shrink: 0;
}

.modal-header {
  padding: 20rpx 40rpx;
  border-bottom: 2rpx solid #e0e0e0;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
  position: relative;
}

.modal-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
}

.close-btn {
  position: absolute;
  right: 40rpx;
  top: 50%;
  transform: translateY(-50%);
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48rpx;
  color: #666666;
  line-height: 1;
}

/* 弹窗主体 */
.modal-body {
  flex: 1;
  padding: 40rpx 25rpx;
  overflow-y: auto;
  width: 100%;
  box-sizing: border-box;
}

/* 介绍部分 */
.intro-section {
  margin-bottom: 50rpx;
}

.intro-card {
  background-color: #f8f9ff;
  border-radius: 20rpx;
  padding: 25rpx;
  border-left: 8rpx solid #1890ff;
}

.intro-text {
  font-size: 32rpx;
  line-height: 1.8;
  color: #333333;
  /* 强化文字换行 */
    word-wrap: break-word;
    /* word-break: break-all; */
	white-space: normal;
    overflow-wrap: break-word;
    max-width: 100%;
}

/* Section通用样式 */
.section {
  margin-bottom: 50rpx;
}

.section-header {
  display: flex;
  align-items: center;
  margin-bottom: 30rpx;
}

.section-icon {
  font-size: 36rpx;
  margin-right: 15rpx;
}

.section-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
}

/* 时间线样式 */
.timeline {
  position: relative;
  padding-left: 40rpx;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 20rpx;
  top: 20rpx;
  bottom: 20rpx;
  width: 4rpx;
  background-color: #e8e8e8;
}

.timeline-item {
  position: relative;
  margin-bottom: 40rpx;
}

.timeline-dot {
  position: absolute;
  left: -28rpx;
  top: 8rpx;
  width: 16rpx;
  height: 16rpx;
  background-color: #1890ff;
  border-radius: 50%;
  border: 4rpx solid #ffffff;
  box-shadow: 0 0 0 2rpx #1890ff;
}

.timeline-content {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 24rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
  border: 1rpx solid #f0f0f0;
}

.timeline-date {
  font-size: 28rpx;
  font-weight: 600;
  color: #1890ff;
  margin-bottom: 10rpx;
}

.timeline-text {
  font-size: 30rpx;
  line-height: 1.6;
  color: #555555;
}

/* 当前状态 */
.current-status {
  background-color: #f6ffed;
  border: 2rpx solid #b7eb8f;
  border-radius: 20rpx;
  padding: 30rpx;
  display: flex;
  align-items: flex-start;
  margin-top: 30rpx;
}

.status-icon {
  font-size: 32rpx;
  margin-right: 15rpx;
  margin-top: 5rpx;
}

.status-text {
  font-size: 30rpx;
  line-height: 1.6;
  color: #52c41a;
  flex: 1;
}

/* 教师卡片 */
.teacher-card {
  background-color: #fff7e6;
  border: 2rpx solid #ffd666;
  border-radius: 20rpx;
  padding: 30rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.teacher-card:active {
  background-color: #fff1b8;
}

.teacher-info {
  flex: 1;
}

.teacher-name {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: #d46b08;
  margin-bottom: 8rpx;
}

.teacher-link {
  font-size: 28rpx;
  color: #fa8c16;
  text-decoration: underline;
}

.link-icon {
  font-size: 36rpx;
  color: #fa8c16;
}

/* 成员网格 */
.members-grid {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.grade-card {
  background-color: #f9f9f9;
  border-radius: 16rpx;
  overflow: hidden;
  border: 1rpx solid #e8e8e8;
}

.grade-header {
  background-color: #fafafa;
  padding: 20rpx 24rpx;
  border-bottom: 1rpx solid #e8e8e8;
}

.grade-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
}

.member-list {
  padding: 24rpx;
}

.member-item {
  font-size: 28rpx;
  color: #666666;
  line-height: 1.6;
}
</style>
