<template>
  <view class="container">
    <NavBar ref="navBarRef" title="学生签到记录" :showBack="true" />
    <view class="content-wrapper" style=" paddingTop: 145px ">
      <view class="header">
        <text class="header-title">我的签到记录</text>
        <text class="class-info">当前班级：{{ className || '加载中...' }}</text>
      </view>
      
      <view class="record-list-container">
        <text v-if="loading" class="loading-text">正在加载记录...</text>
        <view v-else-if="recordsWithStatus.length > 0">
          <view v-for="record in recordsWithStatus" :key="record.id" class="record-item" @click="toggleExpand(record.id)">
            <view class="item-header">
			<view class="item-info-left">
			  <text class="item-id">任务ID: {{ record.id }}</text>
			  <text class="item-time">开始于{{ formatTime(record.createTime) }}</text>
			</view>
			<view class="item-info-right">
			  <text class="item-status-tag" :class="record.status">{{ formatStatus(record.status) }}</text>
			  <text v-if="record.studentSignStatus" class="item-student-status-tag" :class="record.studentSignStatus">
				{{ formatStudentStatus(record.studentSignStatus) }}
			  </text>
			  <text class="arrow" :class="{ 'expanded': record.id === expandedRecordId }">></text>
			</view>
		  </view>
            
            <view v-if="record.id === expandedRecordId" class="item-details">
              <view class="detail-row">
                <text class="detail-label">签到码：</text>
                <text class="detail-value">{{ record.signCode }}</text>
              </view>
              <view class="detail-row">
                <text class="detail-label">签到方式：</text>
                <text class="detail-value">{{ record.signType === 'NUMBER' ? '数字签到' : '二维码签到' }}</text>
              </view>
              <view class="detail-row">
                <text class="detail-label">结束时间：</text>
                <text class="detail-value">{{ formatTime(record.endTime) }}</text>				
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
import { getClassByStudentApi, getClassCheckinDetailsApi, getStudentStatusApi } from '@/api/checkin'
import NavBar from '../components/NavBar/NavBar.vue'

const navBarRef = ref(null)

const userStore = useUserStore()
const loading = ref(false)
const className = ref('')
const taskList = ref([])
const recordsWithStatus = ref([])
const expandedRecordId = ref(null)

onMounted(async () => {
    await nextTick()
   
    if (userStore.isLoggedIn && userStore.userInfo.role === "STUDENT") {
        loading.value = true
        await fetchStudentRecords()
        loading.value = false
    }
})

const fetchStudentRecords = async () => {
    const officialNumber = userStore.userInfo.officialNumber
    if (!officialNumber) {
        uni.showToast({ title: '学号缺失，请重新登录', icon: 'none' });
        return;
    }

    try {
        const studentClasses = await getClassByStudentApi(officialNumber)
		console.log(studentClasses);
        if (!studentClasses || studentClasses.length === 0) {
            uni.showToast({ title: '未找到所在班级', icon: 'none' });
            return;
        }
        
        const studentClass = studentClasses[0]
        const classId = studentClass.classId
        className.value = studentClass.className
		console.log(classId);
        
        const tasks = await getClassCheckinDetailsApi(classId)
		
        const records = []
        for (const task of tasks) {
            const studentStatus = await getStudentStatusApi(task.id, officialNumber)
            records.push({
                ...task,
                studentSignStatus: studentStatus
            })
        }
        recordsWithStatus.value = records.reverse() // 最新记录在前
    } catch (error) {
        console.error('获取学生签到记录失败:', error)
        uni.showToast({ title: '获取记录失败', icon: 'none' })
    }
}

const toggleExpand = (recordId) => {
  if (expandedRecordId.value === recordId) {
    expandedRecordId.value = null;
  } else {
    expandedRecordId.value = recordId;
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
        FINISHED: '未签到'
    }
    return statusMap[status] || '未知'
}
const formatTimeRange = (startTime, endTime) => {
    const start = formatTime(startTime);
    const end = formatTime(endTime);
    return `${start} ~ ${end}`;
}

const formatTime = (time) => {
    if (!time) return '进行中';
    const date = new Date(time);
    return date.toLocaleString();
};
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
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin-bottom: 20rpx;
}
.header-title {
  font-size: 48rpx;
  font-weight: 500;
  color: #7DB4D6;
}
.class-info {
  font-size: 28rpx;
  color: #666;
  margin-top: 10rpx;
}
.loading-text, .empty-text {
  text-align: center;
  margin-top: 50rpx;
  font-size: 32rpx;
  color: #999;
}
.record-list-container {
  padding-bottom: 50rpx;
}
.record-item {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  box-shadow: 0 4rpx 10rpx rgba(0, 0, 0, 0.05);
  margin-bottom: 20rpx;
  position: relative;
  overflow: hidden;
}
.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 10rpx;
  border-bottom: 1rpx solid #f0f0f0;
}
.item-info-left {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  /* justify-items: center; */
  gap: 16rpx;
}
.item-id {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
}
.item-time {
  font-size: 24rpx;
  color: #666;
}
.item-info-right {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15rpx;
}
.item-status-tag, .item-student-status-tag {
  display: flex;
  font-size: 20rpx;
  /* font-weight: bold; */
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
}
.item-status-tag.PROCESSING, .item-student-status-tag.SIGNED {
  background-color: #EAF7EA;
  color: #5CB85C;
}
.item-status-tag.NOT_START {
  background-color: #f0f8ff;
  color: #7DB4D6;
}
.item-status-tag.FINISHED, .item-student-status-tag.NOT_SIGNED,.item-student-status-tag.FINISHED {
  background-color: #ffeaea;
  color: #e54d42;
}
.item-status-tag.CANCELLED {
  background-color: #e9e9e9;
  color: #999;
}
.arrow {
  font-size: 28rpx;
  color: #999;
  transform: rotate(90deg);
  transition: transform 0.2s ease-in-out;
}
.arrow.expanded {
  transform: rotate(270deg);
}
.item-details {
  padding-top: 20rpx;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}
.detail-row {
  display: flex;
  font-size: 28rpx;
  color: #666;
}
.detail-label {
  font-weight: bold;
  width: 150rpx;
  flex-shrink: 0;
}
.detail-value {
  flex: 1;
}
</style>