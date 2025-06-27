<template>
  <view class="teacher-container">
    <NavBar ref="navBarRef" title="课堂签到" />
    <view class="content-wrapper" :style="contentWrapperStyle">
      <view class="teacher-card">
        <!-- 头部内容 - 清晰分行布局 -->
        <view class="header-content">
          <text class="title">课堂签到</text>
          <view class="greeting-wrapper">
            <text class="greeting">{{ greetingText }}</text>
          </view>
          <!-- 日期和时间合并显示，确保分行 -->
          <text class="timestamp">{{ formattedCurrentTime }}</text>
        </view>

        <!-- 签到进行中的新布局 (这部分保持不变) -->
        <view v-if="checkinStore.session.isActive" class="checkin-active-view">
          <view class="checkin-info-entry" @click="reEnterActiveSession">
            <view v-if="checkinStore.session.method === 'number'" class="number-display">
              <text class="entry-label">数字签到码</text>
              <text class="entry-value">{{ checkinStore.session.code }}</text>
            </view>
            <view v-else class="qr-display">
              <image src="/static/icon/qrcode.png" class="qr-icon"></image>
              <text class="entry-label">查看二维码</text>
            </view>
            <text class="arrow">></text>
          </view>
          <view class="checkin-status">
			<view class="status-item">
			  <text class="label" style="color: firebrick;">mock测试时切换账号 请去个人中心手动登出，不要重新编译</text>
			</view>
            <view class="status-item">
              <text class="label">签到人数: {{ checkinStore.checkedInCount }}/{{ checkinStore.session.totalStudentCount }}</text>
            </view>
            <view class="status-item">
              <text class="label">已签到 ({{ checkinStore.checkedInCount }})</text>
              <view v-if="checkinStore.checkedInCount > 0" class="student-list">
                 <text v-for="s in checkinStore.session.checkedInStudents" :key="s.id">{{ s.name }}</text>
              </view>
              <view v-else class="student-list-empty">
                <text>暂无学生签到</text>
              </view>
            </view>
          </view>
          <button class="end-button" @click="endCheckinConfirm">结束签到</button>
        </view>

        <!-- 未开始签到 (这部分保持不变) -->
        <view v-else class="info-list">
          <view class="info-item" @click="navigateTo('/pages/checkin/teacher/select-class')">
            <text class="label">签到班级</text>
            <view class="value-wrapper"><text class="arrow">></text></view>
          </view>
          <view class="info-item" @click="navigateTo('/pages/checkin/teacher/select-time')">
            <text class="label">签到时间</text>
            <view class="value-wrapper"><text class="arrow">></text></view>
          </view>
          <view class="info-item" @click="navigateTo('/pages/checkin/teacher/select-method')">
            <text class="label">签到方式</text>
            <view class="value-wrapper"><text class="arrow">></text></view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch, onMounted,onUnmounted } from 'vue'
import NavBar from '@/pages/components/NavBar/NavBar.vue'
import { useCheckinStore } from '@/store/checkin'
import { onShow, onHide } from '@dcloudio/uni-app'

const navBarRef = ref(null)
const navHeight = ref(88)
const contentWrapperStyle = computed(() => ({ paddingTop: `${navHeight.value}px` }))
onMounted(() => {
  watch(() => navBarRef.value?.totalNavHeight, (val) => { if (val) navHeight.value = val }, { immediate: true })
})

const checkinStore = useCheckinStore()
const greetingText = computed(() => checkinStore.session.isActive ? '签到进行中...' : '准备开始上课啦～')

onShow(() => {
  if (checkinStore.session.isActive) {
    // ... startPolling() ...
  } else {
    // ... stopPolling() ...
  }
})

// --- 恢复为单个时间戳计算属性 ---
const formattedCurrentTime = computed(() => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${year}年${month}月${day}日  ${hours}:${minutes}`;
});
// ---

const reEnterActiveSession = () => {
  if (!checkinStore.session.isActive) return;
  if (checkinStore.session.method === 'qr') {
    uni.navigateTo({ url: '/pages/checkin/teacher/qr-active' });
  } else {
    uni.showToast({ title: '数字码已在此页面显示', icon: 'none' });
  }
}

const navigateTo = (url) => {
  if (url.includes('select-class') || url.includes('select-time')) {
    uni.showToast({ title: '此功能暂未开放', icon: 'none' })
    return
  }
  uni.navigateTo({ url })
}

const onBack = () => {
    uni.navigateTo({
    	url:"/pages/index/index"
    })
}

const timer = ref(null) // 【新增】用于存放定时器ID

// 【新增】页面显示时开始轮询
onShow(() => {
  if (checkinStore.session.isActive) {
    // 立即执行一次
    checkinStore.fetchCheckinStatus();
    // 每5秒轮询一次
    timer.value = setInterval(() => {
      checkinStore.fetchCheckinStatus();
    }, 5000);
  }
})

// 【新增】页面隐藏时停止轮询，节省资源
onHide(() => {
  if (timer.value) {
    clearInterval(timer.value);
    timer.value = null;
  }
})

// 【新增】组件卸载时也要清理定时器
onUnmounted(() => {
  if (timer.value) {
    clearInterval(timer.value);
  }
})

const endCheckinConfirm = () => {
  uni.showModal({
    title: '确认',
    content: '确定要结束本次签到吗？',
    success: (res) => { 
      if (res.confirm) {
        uni.showLoading({ title: '正在结束...' });
        // 【改造】调用 store 的 action
        checkinStore.endCheckin().finally(() => {
          uni.hideLoading();
        });
      }
    }
  })
}
</script>

<style scoped>
.teacher-container { min-height: 100vh; background-color: #f5f5f7; }
.content-wrapper { padding: 20rpx 30rpx; box-sizing: border-box; }
.teacher-card { width: 100%; background-color: #fff; border-radius: 20rpx; box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08); padding: 40rpx; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; border-top: 8rpx solid #7DB4D6; }

/* --- 样式修改的核心区域 --- */
.header-content {
  width: 100%;
  display: flex; /* 使用 Flexbox 布局 */
  flex-direction: column; /* 垂直排列，确保每个元素占一行 */
  align-items: center; /* 所有元素水平居中 */
  gap: 16rpx; /* 设置元素之间的垂直间距 */
  margin-bottom: 20rpx; /* 与下方内容区域的间距 */
}

.title {
  font-size: 48rpx;
  font-weight: 600;
  color: #333;
}

.greeting-wrapper {
  /* margin 将由 flex gap 控制，无需单独设置 */
  display: inline-flex; /* 保持标签包裹性 */
  padding: 8rpx 20rpx;
  border-radius: 30rpx;
  background-color: #EBF5FA;
}
.greeting-wrapper .greeting {
  color: #7DB4D6;
  font-size: 26rpx;
  font-weight: 500;
}

.timestamp {
  /* margin 将由 flex gap 控制，无需单独设置 */
  font-size: 28rpx;
  color: #999;
}
/* --- 样式修改结束 --- */

.label { font-size: 30rpx; color: #333; }
.arrow { font-size: 36rpx; color: #cccccc; font-weight: bold; }
.info-list { width: 100%; margin-top: 40rpx; }
.info-item { padding: 35rpx 20rpx; display: flex; justify-content: space-between; align-items: center; border-bottom: 1rpx solid #f0f0f0; }
.info-item:last-child { border-bottom: none; }
.checkin-active-view { width: 100%; margin-top: 40rpx; display: flex; flex-direction: column; }
.checkin-info-entry { background-color: #f0f8ff; border: 1px solid #d6e8f5; border-radius: 16rpx; padding: 30rpx; display: flex; justify-content: space-between; align-items: center; cursor: pointer; transition: background-color 0.2s; }
.checkin-info-entry:active { background-color: #e6f2fa; }
.entry-label { color: #555; font-size: 28rpx; }
.entry-value { color: #007aff; font-size: 48rpx; font-weight: bold; letter-spacing: 8rpx; margin-top: 10rpx; display: block; }
.number-display, .qr-display { flex: 1; }
.qr-display { display: flex; align-items: center; gap: 20rpx; }
.qr-icon { width: 60rpx; height: 60rpx; }
.qr-display .entry-label { font-size: 34rpx; font-weight: 500; color: #333; }
.checkin-status { width: 100%; margin-top: 40rpx; text-align: left; padding-top: 30rpx; border-top: 1rpx solid #f0f0f0; }
.status-item { margin-bottom: 30rpx; }
.student-list, .student-list-empty { max-height: 200rpx; overflow-y: auto; background-color: #f9f9f9; padding: 20rpx; border-radius: 8rpx; margin-top: 10rpx; display: flex; flex-wrap: wrap; gap: 15rpx; }
.student-list-empty { justify-content: center; align-items: center; color: #999; font-size: 26rpx; }
.student-list text { background: #e9e9e9; padding: 8rpx 12rpx; border-radius: 6rpx; font-size: 26rpx; color: #555; }
.end-button { background-color: #e54d42; color: #fff; margin-top: 20rpx; width: 100%; height: 80rpx; line-height: 80rpx; font-size: 30rpx; }
</style>
