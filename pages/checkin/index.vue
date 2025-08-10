<template>
  <!-- 学生视图：仅当用户不是教师时渲染 -->
  <view v-if="!isTeacher" class="student-container">
    <NavBar ref="navBarRef" :title="navTitle" :showBack="studentView !== 'main'" @back="onBack" />
    <view class="content-wrapper" :style="contentWrapperStyle">
      <!-- 视图1: 学生主界面 -->
      <view v-if="studentView === 'main'" class="student-card">
        <view class="header-content">
          <text class="title">课堂签到</text>
          <view class="greeting-wrapper student">
            <text class="greeting">{{ studentGreeting }}</text>
          </view>
          <text class="timestamp">{{ formattedCurrentTime }}</text>
        </view>
		<view v-if="checkinStore.session.isActive && checkinStore.remainingTime !== null" class="countdown-display-student">
			<text class="countdown-label">当前签到剩余时间：</text>
			<text class="countdown-value">{{checkinStore.formattedRemainingTime}}</text>
		</view>
		
        <view class="checkin-action">
          <text class="label">当前签到方式: </text>
          <button class="checkin-button" :disabled="!checkinStore.session.isActive || checkinStore.studentHasCheckedIn" @click="studentAction">
            {{ studentButtonText }}
          </button>
        </view>
        <!-- 签到结果提示 -->
        <view v-if="checkinStore.studentHasCheckedIn" class="result-box success">
          <text class="result-text">您已成功签到！</text>
        </view>
        <view v-else-if="!checkinStore.session.isActive" class="result-box info">
          <text class="result-text">暂无活跃签到，请等待老师发起。</text>
        </view>
      </view>

      <!-- 视图2: 数字签到输入界面 -->
      <view v-else-if="studentView === 'numberInput'" class="student-card">
        <view class="header-content"><text class="title">输入签到码</text></view>
        <view class="code-input-area">
          <text class="label">输入老师指定的4位数字</text>
          <view class="code-inputs">
            <input v-for="(item, index) in studentCode" :key="index" v-model="studentCode[index]" type="number" maxlength="1"/>
          </view>
        </view>
        <button class="start-button student" :disabled="!isStudentCodeValid" @click="submitNumberCode">确认签到</button>
      </view>
    </view>
  </view>
  
  <!-- 教师重定向时的占位符 -->
  <view v-else class="loading-container">
    <text>正在加载教师端...</text>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import NavBar from '@/pages/components/NavBar/NavBar.vue'
import { useUserStore } from '@/store/user'
import { useCheckinStore } from '@/store/checkin'
import { onShow } from '@dcloudio/uni-app'

const userStore = useUserStore()
const checkinStore = useCheckinStore()
const isTeacher = computed(() => userStore.userInfo.role === 'TEACHER')

onShow(() => {
  if (isTeacher.value) {
    uni.redirectTo({ url: '/pages/checkin/teacher/index' });
    return;
  }
  
  uni.showLoading({ title: '正在获取签到状态...' });
  checkinStore.studentFetchActiveSession()
      .finally(() => { // 【关键修正】将逻辑移到 finally 中
        uni.hideLoading();
      });
});

const studentView = ref('main')
const navBarRef = ref(null)
const navHeight = ref(88)
const navTitle = computed(() => {
    if (studentView.value === 'numberInput') return '输入签到码'
    return '课堂签到'
})
const onBack = () => {
    if (studentView.value !== 'main') {
        studentView.value = 'main';
    }
}

const studentCode = ref(['', '', '', ''])
const isStudentCodeValid = computed(() => studentCode.value.every(c => c !== '' && !isNaN(c)))

const studentGreeting = computed(() => {
  if (checkinStore.studentHasCheckedIn) return '你已成功签到，真棒捏！ヽ(ﾟ∀ﾟ)ﾒ(ﾟ∀ﾟ)ﾉ '
  if (!checkinStore.session.isActive) return '签到还未开始，请稍作等待... (｀・ω・´)'
  return `${userStore.userInfo.name || '同学 m9(`Д´) '}, 签到开始啦～ `
})

const studentButtonText = computed(() => {
  if (checkinStore.studentHasCheckedIn) return '已签到'
  if (!checkinStore.session.isActive) return '暂未开始'
  return checkinStore.session.method === 'number' ? '输入数字码签到' : '扫码签到'
})

const studentAction = () => {
  if (checkinStore.session.method === 'number') {
    studentView.value = 'numberInput'
  } else if (checkinStore.session.method === 'qr') {
    uni.scanCode({
      onlyFromCamera: true,
      success: (res) => {
        checkinStore.studentSubmitCheckin(res.result)
          .then(() => {
            // 签到成功，更新前端状态
            checkinStore.setStudentCheckedIn(true);
          })
          .catch(() => {
            // 签到失败，提示已由 request.ts 处理
          });
      },
      fail: (err) => {
        if (err.errMsg.indexOf('cancel') === -1) {
            uni.showToast({ title: '扫码失败，请重试', icon: 'none' })
        }
      }
    })
  }
}

const submitNumberCode = () => {
  if (!isStudentCodeValid.value) return;
  const code = studentCode.value.join('');

  uni.showLoading({ title: '正在提交...' });
  checkinStore.studentSubmitCheckin(code)
    .then(() => {
      // 签到成功，更新前端状态并返回主视图
      checkinStore.setStudentCheckedIn(true);
      studentView.value = 'main';
      studentCode.value = ['', '', '', '']; // 清空输入
    })
    .catch(() => {
      // 失败后不清空，让用户可以修改
    })
    .finally(() => {
      uni.hideLoading();
    });
}

const formattedCurrentTime = computed(() => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${year}年${month}月${day}日 ${hours}:${minutes}`;
})

const contentWrapperStyle = computed(() => ({
  paddingTop: `${navHeight.value}px`,
  minHeight: `calc(100vh - ${navHeight.value}px)`
}))

watch(() => checkinStore.session.isActive, (newVal) => {
  if(!newVal && !isTeacher.value) {
    studentView.value = 'main'
  }
})

onMounted(() => {
    watch(
        () => navBarRef.value?.totalNavHeight,
        (val) => { if (val) navHeight.value = val },
        { immediate: true }
      )
})

</script>

<style scoped>
/* 容器样式 */
.student-container, .loading-container {
  min-height: 100vh;
  background-color: #f5f5f7;
}
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  color: #999;
  font-size: 30rpx;
}
.content-wrapper {
  padding: 20rpx 30rpx;
  box-sizing: border-box;
  display: flex;
}

/* 学生卡片样式 */
.student-card {
  width: 100%;
  background-color: #fff;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
  padding: 60rpx 40rpx;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  border-top: 8rpx solid #5CB85C;

  flex: 1;
  justify-content: space-evenly;
}

/* 头部内容 */
.header-content {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
}
.title {
  font-size: 48rpx;
  font-weight: 600;
  text-align: center;
}
.greeting-wrapper {
  display: inline-flex;
  padding: 10rpx 24rpx;
  border-radius: 30rpx;
}
.greeting-wrapper.student {
  background-color: #EAF7EA;
}
.greeting-wrapper.student .greeting {
  color: #5CB85C;
  font-size: 28rpx;
  font-weight: 500;
}
.timestamp {
  font-size: 28rpx;
  color: #999;
  text-align: center;
}
.label {
  font-size: 30rpx;
  color: #666;
}
.value {
  font-size: 32rpx;
  color: #333;
  font-weight: 500;
}

/* 签到结果提示样式 */
.result-box {
  width: 100%;
  text-align: center;
  padding: 20rpx;
  border-radius: 12rpx;
  margin-top: 40rpx;
}
.result-box.success {
  background-color: #eaf7ea;
  color: #5CB85C;
  border: 1px solid #5CB85C;
}
.result-box.info {
  background-color: #f0f8ff;
  color: #7DB4D6;
  border: 1px solid #7DB4D6;
}
.result-text {
  font-size: 32rpx;
}

/* 学生操作区域 */
.checkin-action {
  width: 100%;
  text-align: center;
}
.checkin-action .label {
  margin-bottom: 30rpx;
  display: block;
}
.checkin-button {
  width: 80%;
  height: 90rpx;
  line-height: 90rpx;
  background-color: #5CB85C;
  color: #fff;
  border-radius: 45rpx;
  border: none;
  font-size: 34rpx;
}
.checkin-button[disabled] {
  background-color: #ccc;
  color: #666;
}

/* 数字码输入区 */
.code-input-area {
  text-align: center;
  width: 100%;
}
.code-input-area .label {
  font-size: 28rpx;
  color: #999;
}
.code-inputs {
  display: flex;
  gap: 20rpx;
  margin-top: 30rpx;
  justify-content: center;
}
.code-inputs input {
  width: 100rpx;
  height: 120rpx;
  border: 1px solid #ccc;
  border-radius: 12rpx;
  text-align: center;
  font-size: 48rpx;
  font-weight: bold;
}
.start-button.student {
  width: 80%;
  height: 90rpx;
  line-height: 90rpx;
  background-color: #5CB85C;
  color: #fff;
  border-radius: 45rpx;
  border: none;
  font-size: 34rpx;
}
.start-button[disabled] {
  background-color: #ccc;
  color: #666;
}
/* 倒计时样式 */
.countdown-display-student {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  padding: 20rpx;
  background-color: #eaf7ea;
  border-radius: 16rpx;
  margin-top: 30rpx;
  border: 1rpx solid #5CB85C;
}
.countdown-label {
  font-size: 28rpx;
  color: #555;
}
.countdown-value {
  font-size: 40rpx;
  font-weight: bold;
  color: #5CB85C;
  font-family: 'Courier New', Courier, monospace;
}
</style>