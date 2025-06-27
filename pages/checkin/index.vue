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
          <view class="course-info">
            <text class="label">当前课程</text>
            <text class="value">英语写作</text> <!-- 这里可以硬编码或从用户信息获取 -->
          </view>
          <view class="checkin-action">
            <text class="label">当前签到方式:</text>
            <!-- 【改造】禁用逻辑与按钮文本都与 store 挂钩 -->
            <button class="checkin-button" :disabled="!checkinStore.session.isActive || checkinStore.studentHasCheckedIn" @click="studentAction">
              {{ studentButtonText }}
            </button>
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

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import NavBar from '@/pages/components/NavBar/NavBar.vue' 
import { useUserStore } from '@/store/user'
import { useCheckinStore } from '@/store/checkin'
import { onShow } from '@dcloudio/uni-app'

// --- 核心 Store 和用户信息，无变化 ---
const userStore = useUserStore()
const checkinStore = useCheckinStore()
const isTeacher = computed(() => userStore.userInfo.role === 'TEACHER')

// 【改造】onShow 逻辑
onShow(() => {
  if (isTeacher.value) {
    uni.redirectTo({ url: '/pages/checkin/teacher/index' });
    return;
  }
  // 学生端每次进入页面时，主动查询当前是否有活动签到
  uni.showLoading({ title: '正在获取签到状态...' });
  checkinStore.studentFetchActiveSession()
    .then((res) => {
      // 如果 API 返回没有活动签到，重置前端的“已签到”状态
      if (!res.isActive) {
        checkinStore.resetStudentStatus();
      }
    })
    .catch(() => {
        // 出错也认为没有签到活动
        checkinStore.resetStudentStatus();
    })
    .finally(() => {
      uni.hideLoading();
    });
});

// --- 页面视图和导航栏相关，无变化 ---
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

// --- 数据和计算属性 【改造】---
const studentCode = ref(['', '', '', ''])
const isStudentCodeValid = computed(() => studentCode.value.every(c => c !== '' && !isNaN(c)))

// 【改造】问候语现在也依赖新的 "studentHasCheckedIn" 状态
const studentGreeting = computed(() => {
  if (checkinStore.studentHasCheckedIn) return '你已成功签到，表现不错！👍'
  if (!checkinStore.session.isActive) return '签到还未开始，请稍作等待。'
  return `${userStore.userInfo.name || '同学'}, 签到开始啦～`
})

// 【改造】按钮文本依赖 store 中的 method
const studentButtonText = computed(() => {
  if (checkinStore.studentHasCheckedIn) return '已签到'
  if (!checkinStore.session.isActive) return '暂未开始'
  return checkinStore.session.method === 'number' ? '输入数字码签到' : '扫码签到'
})

// --- 学生操作函数 【改造】---

// 【改造】学生主按钮行为
const studentAction = () => {
  if (checkinStore.session.method === 'number') {
    studentView.value = 'numberInput'
  } else if (checkinStore.session.method === 'qr') {
    uni.scanCode({
      onlyFromCamera: true,
      success: (res) => {
        // 直接将扫描结果提交给 store action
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

// 【改造】提交数字码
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
  // 让内容区撑满剩余屏幕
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
  /* 【新增】让内容包装器也成为flex容器，使其子元素可以撑开 */
  display: flex;
}

/* 学生卡片样式 */
.student-card {
  width: 100%;
  background-color: #fff;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
  padding: 60rpx 40rpx; /* 增加垂直内边距 */
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  border-top: 8rpx solid #5CB85C;

  flex: 1; /* 让卡片撑满父容器(.content-wrapper)的高度 */
  justify-content: space-evenly; /* 让卡片内的元素在垂直方向上均匀分布 */
}

/* 头部内容 */
.header-content {
  /* 【修改】使用flex进行垂直居中对齐 */
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx; /* 统一设置元素间距 */
}
.title {
  /* 移除 display: flex */
  font-size: 48rpx;
  font-weight: 600;
  text-align: center;
}
.greeting-wrapper {
  /* 移除 margin-top */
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
  /* 移除 margin-top */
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

/* 课程和操作区域 */
.course-info, .checkin-action {
  width: 100%;
  text-align: center;
  /* 【移除】移除固定的 margin-top，交由 flex 布局自动分配 */
}
.course-info .value {
  font-size: 44rpx;
  font-weight: 600;
  margin-top: 10rpx;
  display: block;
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
  /* 【移除】移除固定的 margin-top */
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
  /* 【移除】移除固定的 margin-top */
}
.start-button[disabled] {
  background-color: #ccc;
  color: #666;
}
</style>
