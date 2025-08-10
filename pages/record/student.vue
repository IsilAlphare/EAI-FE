<template>
  <view class="container">
    <NavBar ref="navBarRef" title="学生签到记录" :showBack="true" />
    <view class="content-wrapper" :style="{ paddingTop: navHeight + 'px' }">
      <view class="header">
        <text class="header-title">学生签到记录</text>
      </view>
      <view class="student-view">
        <text v-if="loading" class="loading-text">正在加载记录...</text>
        <view v-else-if="studentRecords.length > 0">
          <view v-for="record in studentRecords" :key="record.signTaskId" class="record-item">
            <text class="record-status" :class="record.studentSignStatus">{{ formatStudentStatus(record.studentSignStatus) }}</text>
            <text class="record-info">签到班级: {{ record.className }}</text>
            <text class="record-info">签到码: {{ record.signCode }}</text>
            <text class="record-info">签到状态: {{ formatStatus(record.status) }}</text>
            <text class="record-info">发起时间: {{ formatTime(record.createTime) }}</text>
            <text class="record-info">结束时间: {{ formatTime(record.endTime) }}</text>
          </view>
        </view>
        <view v-else class="empty-text">
          <text>暂无签到记录</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { useUserStore } from '@/store/user'
import { getClassByStudentApi, getClassCheckinDetailsApi, getStudentStatusApi } from '@/api/checkin'
import NavBar from '../components/NavBar/NavBar.vue'

const navHeight = ref(88)
const navBarRef = ref(null)

const userStore = useUserStore()
const loading = ref(false)
const studentRecords = ref([])

onMounted(async () => {
    await nextTick()
    navHeight.value = navBarRef.value?.totalNavHeight.value || 88
    watch(() => navBarRef.value?.totalNavHeight.value, (val) => { if (val) navHeight.value = val }, { immediate: true })

    if (userStore.isLoggedIn && userStore.userInfo.role === 1) {
        loading.value = true
        await fetchStudentRecords()
        loading.value = false
    }
})

const fetchStudentRecords = async () => {
    const officialNumber = userStore.userInfo.officialNumber
    if (!officialNumber) return
    
    try {
        const studentClasses = await getClassByStudentApi(officialNumber)
        if (!studentClasses || studentClasses.length === 0) return
        const studentClassId = studentClasses[0].classId
        const className = studentClasses[0].className
        
        const tasks = await getClassCheckinDetailsApi(studentClassId)
        
        const recordsWithStatus = []
        for (const task of tasks) {
            const studentStatus = await getStudentStatusApi(task.id, officialNumber)
            recordsWithStatus.push({
                ...task,
                className,
                studentSignStatus: studentStatus
            })
        }
        studentRecords.value = recordsWithStatus
    } catch (error) {
        console.error('获取学生签到记录失败:', error)
        uni.showToast({ title: '获取记录失败', icon: 'none' })
    }
}

// 辅助函数
const formatStatus = (status) => {
    const statusMap = {
        NOT_START: '未开始',
        PROCESSING: '进行中',
        FINISHED: '已结束',
        CANCELLED: '已取消'
    }
    return statusMap[status] || '未知'
}
const formatStudentStatus = (status) => {
    const statusMap = {
        SIGNED: '已签到',
        NOT_SIGNED: '未签到',
        FINISHED: '已结束'
    }
    return statusMap[status] || '未知'
}
const formatTime = (time) => {
    if (!time) return '不限'
    const date = new Date(time)
    return date.toLocaleString()
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background-color: #f5f5f7;
}

.content-wrapper {
  padding: 20rpx 30rpx;
  box-sizing: border-box;
}

.header {
  text-align: center;
  margin-bottom: 40rpx;
}

.header-title {
  font-size: 48rpx;
  font-weight: 500;
  color: #333;
}

.loading-text, .empty-text {
  text-align: center;
  margin-top: 50rpx;
  font-size: 32rpx;
  color: #999;
}

.teacher-view {
  padding-bottom: 50rpx;
}

.course-group, .class-group {
  margin-bottom: 40rpx;
}

.course-name {
  font-size: 38rpx;
  font-weight: bold;
  color: #2E5F8A;
  margin-bottom: 20rpx;
  display: block;
  border-left: 8rpx solid #7DB4D6;
  padding-left: 15rpx;
}

.class-name {
  font-size: 34rpx;
  font-weight: bold;
  color: #333;
  margin: 20rpx 0;
  display: block;
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.task-item {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  box-shadow: 0 4rpx 10rpx rgba(0, 0, 0, 0.05);
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-gap: 10rpx 20rpx;
  position: relative;
}

.task-status {
  position: absolute;
  top: 20rpx;
  right: 20rpx;
  font-size: 28rpx;
  font-weight: bold;
}

.task-status.PROCESSING {
  color: #5CB85C;
}
.task-status.FINISHED {
  color: #e54d42;
}
.task-status.NOT_START {
  color: #7DB4D6;
}
.task-status.CANCELLED {
  color: #999;
}

.task-info {
  font-size: 28rpx;
  color: #666;
}

.record-item {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  box-shadow: 0 4rpx 10rpx rgba(0, 0, 0, 0.05);
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-gap: 10rpx 20rpx;
  position: relative;
  margin-bottom: 20rpx;
}

.record-status {
  position: absolute;
  top: 20rpx;
  right: 20rpx;
  font-size: 28rpx;
  font-weight: bold;
}

.record-status.SIGNED {
  color: #5CB85C;
}

.record-status.NOT_SIGNED {
  color: #e54d42;
}

.record-info {
  font-size: 28rpx;
  color: #666;
}
</style>