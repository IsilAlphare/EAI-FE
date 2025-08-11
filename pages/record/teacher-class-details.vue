<template>
  <view class="container">
    <NavBar ref="navBarRef" title="班级签到记录" :showBack="true" />
    <view class="content-wrapper" style=" paddingTop:140px">
      <view class="header">
        <text class="header-title">{{ className + ' 签到记录' || '签到记录' }}</text>
      </view>
      <view class="record-view">
        <text v-if="loading" class="loading-text">正在加载记录...</text>
        <view v-else-if="tasks.length > 0" class="task-list">
          <view v-for="task in tasks" :key="task.id" class="task-item">
            <view class="item-header" @click="toggleDetails(task.id)">
              <view class="item-info-left">
                <text class="item-id">任务ID: {{ task.id }}</text>
                <text class="item-time">开始于 {{ formatTime(task.createTime) }}</text>
              </view>
              <view class="item-info-right">
                <text class="item-status-tag" :class="task.status">{{ formatStatus(task.status) }}</text>
              </view>
            </view>
            
            <view v-if="task.id === expandedTaskId" class="item-details-expanded">
			  <view class="detail-row">
				<text class="detail-label">签到码：</text>
				<text class="detail-value">{{ task.signCode }}</text>
			  </view>
			  <view class="detail-row">
				<text class="detail-label">签到方式：</text>
				<text class="detail-value">{{ task.signType === 'NUMBER' ? '数字签到' : '二维码签到' }}</text>
			  </view>
			  <view class="detail-row">
				<text class="detail-label">签到人数：</text>
				<text class="detail-value">{{ task.signedNumber }} / {{ task.totalNumber }}</text>
			  </view>
			  <view class="detail-row">
				<text class="detail-label">结束时间：</text>
				<text class="detail-value">{{ formatTime(task.endTime) }}</text>
			  </view>
			  
			  <view class="student-list-box signed">
				<text class="list-title">已签到 ({{ signedStudents.length }})</text>
				<view v-if="signedStudents.length > 0" class="student-names">
				  <text v-for="student in signedStudents" :key="student.id" class="student-name">
					{{ student.studentName }}
				  </text>
				</view>
				<text v-else class="empty-list-tip" style="color: #999;font-size: 14px;margin-left: 8px;">暂无学生签到</text>
			  </view>
			  
			  <view class="student-list-box not-signed">
				  <text class="list-title">未签到 ({{ task.totalNumber - task.signedNumber }})</text>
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
import { getCheckinStatusApi, getClassByClassIdApi, getClassCheckinDetailsApi } from '@/api/checkin'
import NavBar from '../components/NavBar/NavBar.vue'
import { onLoad } from '@dcloudio/uni-app'

const navHeight = ref(88)
const navBarRef = ref(null)

const userStore = useUserStore()
const loading = ref(false)
const tasks = ref([])
const className = ref('')
const expandedTaskId = ref(null)
const signedStudents = ref([])

onLoad(async (options) => {
    await nextTick()
    navHeight.value = navBarRef.value?.totalNavHeight.value || 88
    watch(() => navBarRef.value?.totalNavHeight.value, (val) => { if (val) navHeight.value = val }, { immediate: true })

    if (options.classId) {
        loading.value = true
        await fetchClassDetails(options.classId)
        loading.value = false
    }
})

const fetchClassDetails = async (classId) => {
    try {
        const response = await getClassCheckinDetailsApi(classId)
        tasks.value = response.sort((a, b) => new Date(b.createTime).getTime() - new Date(a.createTime).getTime())
		const classDetail = await getClassByClassIdApi(classId);
        className.value = classDetail.className; // 假设从其他地方获取班级名
    } catch (error) {
        console.error('获取班级签到记录失败:', error)
        uni.showToast({ title: '获取记录失败', icon: 'none' })
    }
}

const toggleDetails = async (taskId) => {
  if (expandedTaskId.value === taskId) {
    expandedTaskId.value = null;
    signedStudents.value = [];
  } else {
    expandedTaskId.value = taskId;
    uni.showLoading({ title: '加载名单...' });
    try {
      const res = await getCheckinStatusApi(taskId);
      if (res && res.signRecords) {
        signedStudents.value = res.signRecords.filter(s => s.signStatus.toUpperCase() === 'SIGNED');
      }
    } catch (error) {
      console.error('获取签到名单失败:', error);
      uni.showToast({ title: '加载名单失败', icon: 'none' });
    } finally {
      uni.hideLoading();
    }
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
  margin-bottom: 30rpx;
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

.record-view {
  padding-bottom: 50rpx;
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
  display: flex;
  flex-direction: column;
  gap: 15rpx;
  position: relative;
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
  gap: 8rpx;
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
  align-items: center;
  gap: 15rpx;
}
.item-status-tag {
  font-size: 24rpx;
  font-weight: bold;
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
}
.item-status-tag.PROCESSING {
  background-color: #EAF7EA;
  color: #5CB85C;
}
.item-status-tag.FINISHED {
  background-color: #ffeaea;
  color: #e54d42;
}
.item-status-tag.NOT_START {
  background-color: #f0f8ff;
  color: #7DB4D6;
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
.student-names{
	display: flex;
}
.student-name{
	width: auto;
	background: #e9e9e9; 
	padding: 8rpx 12rpx; 
	border-radius: 6rpx; 
	font-size: 26rpx; 
	color: #555;
}
</style>