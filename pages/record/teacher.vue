<template>
  <view class="container">
    <NavBar ref="navBarRef" title="教师签到记录" :showBack="true" />
    <view class="content-wrapper" :style="{ paddingTop: navHeight + 'px' }">
      <view class="header">
        <text class="header-title">教师签到记录</text>
      </view>
      <view class="teacher-view">
        <text v-if="loading" class="loading-text">正在加载记录...</text>
        <view v-else-if="Object.keys(groupedRecords).length > 0">
          <view v-for="(course, courseId) in groupedRecords" :key="courseId" class="course-group">
            <text class="course-name">{{ course.courseName }}</text>
            <view v-for="(cls, classId) in course.classes" :key="classId" class="class-group">
              <text class="class-name">{{ cls.className }}</text>
              <view class="task-list">
                <view v-for="task in cls.tasks" :key="task.id" class="task-item">
                  <text class="task-status" :class="task.status">{{ formatStatus(task.status) }}</text>
                  <text class="task-info">签到码: {{ task.signCode }}</text>
                  <text class="task-info">签到方式: {{ task.signType }}</text>
                  <text class="task-info">总人数: {{ task.totalNumber }}</text>
                  <text class="task-info">已签到: {{ task.signedNumber }}</text>
                  <text class="task-info">发起时间: {{ formatTime(task.createTime) }}</text>
                  <text class="task-info">结束时间: {{ formatTime(task.endTime) }}</text>
                </view>
              </view>
            </view>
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
import { getAllTeacherCheckinTasksApi } from '@/api/checkin'
import NavBar from '../components/NavBar/NavBar.vue'

const navHeight = ref(88)
const navBarRef = ref(null)

const userStore = useUserStore()
const loading = ref(false)
const groupedRecords = ref({})

onMounted(async () => {
    await nextTick()
    navHeight.value = navBarRef.value?.totalNavHeight.value || 88
    watch(() => navBarRef.value?.totalNavHeight.value, (val) => { if (val) navHeight.value = val }, { immediate: true })

    if (userStore.isLoggedIn && userStore.userInfo.role === 2) {
        loading.value = true
        await fetchTeacherRecords()
        loading.value = false
    }
})

const fetchTeacherRecords = async () => {
    const teacherId = userStore.userInfo.pid
    if (!teacherId) return
    
    try {
        const allTasks = await getAllTeacherCheckinTasksApi(teacherId)
        const grouped = {}
        allTasks.forEach(task => {
            const courseId = task.courseId
            const classId = task.classId
            const courseName = '课程名 ' + task.courseId
            const className = '班级名 ' + task.classId
            
            if (!grouped[courseId]) {
                grouped[courseId] = { courseName, classes: {} }
            }
            if (!grouped[courseId].classes[classId]) {
                grouped[courseId].classes[classId] = { className, tasks: [] }
            }
            grouped[courseId].classes[classId].tasks.push(task)
        })
        groupedRecords.value = grouped
    } catch (error) {
        console.error('获取教师签到记录失败:', error)
        uni.showToast({ title: '获取记录失败', icon: 'none' })
    }
}

const formatStatus = (status) => {
    const statusMap = {
        NOT_START: '未开始',
        PROCESSING: '进行中',
        FINISHED: '已结束',
        CANCELLED: '已取消'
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
</style>