<template>
  <view class="container">
    <!-- 使用全局导航栏组件 -->
    <NavBar ref="navBarRef" />
    <!-- 头部标题栏 -->
    <view class="header">
      <text class="header-title">个人中心</text>
    </view>

    <!-- 头像区域 -->
    <view class="profile-section">
      <view class="avatar-container" @click="showPhotoOptions">
        <view 
          class="avatar" 
          :class="{ 'camera-mode': showCamera }"
          :style="avatarConfig.style"
          @touchstart="onAvatarTouchStart"
          @touchend="onAvatarTouchEnd"
        >
          <!-- 如果有自定义头像则显示图片 -->
          <image 
            v-if="!avatarConfig.isDefault" 
            :src="avatarConfig.src" 
            class="avatar-image"
          />
          <!-- 默认头像显示文字 -->
          <text v-else-if="!showCamera" class="avatar-text">
            {{ avatarConfig.text }}
          </text>
          <!-- 相机模式 -->
          <text v-if="showCamera" class="camera-icon">📷</text>
        </view>
        <!-- 头像状态提示 -->
        <view class="avatar-status">
          <text class="avatar-status-text">
            {{ avatarConfig.isDefault ? '默认头像' : '自定义头像' }}
          </text>
        </view>
      </view>
    </view>

    <!-- 个人信息列表 -->
    <view class="info-list">
      <view class="info-item" @click="goToNameEdit">
        <text class="info-label">姓名</text>
        <text class="info-value">{{ userStore.userInfo.name || '未设置' }}</text>
        <text class="arrow">></text>
      </view>

      <view class="info-item" @click="goToEnglishNameEdit">
        <text class="info-label">英文名</text>
        <text class="info-value">{{ userStore.userInfo.englishName || '未设置' }}</text>
        <text class="arrow">></text>
      </view>
      
      <view class="info-item" @click="goToPhoneEdit">
        <text class="info-label">电话</text>
        <text class="info-value">{{ userStore.userInfo.phone || '未设置' }}</text>
        <text class="arrow">></text>
      </view>

      <view class="info-item" @click="goToGenderEdit">
        <text class="info-label">性别</text>
        <text class="info-value">{{ formatGender(userStore.userInfo.gender) }}</text>
        <text class="arrow">></text>
      </view>

      <view class="info-item" @click="goToBirthdayEdit">
        <text class="info-label">生日</text>
        <text class="info-value">{{ formatBirthday(userStore.userInfo.birthday) }}</text>
        <text class="arrow">></text>
      </view>
      
      <view class="info-item" @click="goToRoleEdit">
        <text class="info-label">身份</text>
        <text class="info-value">{{ formatRole(userStore.userInfo.role) }}</text>
        <text class="arrow">></text>
      </view>

      <view class="info-item" @click="goToEmailEdit">
        <text class="info-label">官方邮箱</text>
        <text class="info-value">{{ userStore.userInfo.officialEmail || '未设置' }}</text>
        <text class="arrow">></text>
      </view>

      <view class="info-item" @click="goToContactEmailEdit">
        <text class="info-label">联系邮箱</text>
        <text class="info-value">{{ userStore.userInfo.contentEmail || '未设置' }}</text>
        <text class="arrow">></text>
      </view>

      <view class="info-item" @click="goToOfficialNumberEdit">
        <text class="info-label">学号/工号</text>
        <text class="info-value">{{ userStore.userInfo.officialNumber || '未设置' }}</text>
        <text class="arrow">></text>
      </view>
      
      <view class="info-item" @click="goToPasswordChange">
        <text class="info-label">密码修改</text>
        <text class="info-value"></text>
        <text class="arrow">></text>
      </view>
    </view>

    <!-- 照片选择弹窗 -->
    <view v-if="showPhotoModal" class="photo-modal" @click="hidePhotoOptions">
      <view class="photo-modal-content" @click.stop>
        <view class="photo-tip">
          <view class="camera-preview">
            <text class="camera-icon-large">📷</text>
            <text class="camera-text">头像设置</text>
          </view>
        </view>
        
        <view class="photo-actions">
          <view class="photo-btn" @click="chooseFromAlbum">
            <text>从相册选择</text>
          </view>
          <view class="photo-btn" @click="takePhoto">
            <text>拍照</text>
          </view>
          <view v-if="!avatarConfig.isDefault" class="photo-btn" @click="resetAvatar">
            <text>恢复默认头像</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useUserStore } from '@/store/user'
import { getUserAvatarConfig } from '@/utils/defaultUtils'

// 使用用户store
const userStore = useUserStore()

// 响应式数据
const showCamera = ref(false)
const showPhotoModal = ref(false)

// 计算头像配置
const avatarConfig = computed(() => {
  return getUserAvatarConfig(userStore.userInfo)
})

// 格式化身份显示
const formatRole = (role) => {
  const roleMap = {
    'STUDENT': '学生',
    'TEACHER': '教师',
    'ADMIN': '管理员',
    'STAFF': '职工'
  }
  return roleMap[role] || '未设置'
}

// 格式化性别显示
const formatGender = (gender) => {
  if (gender === null || gender === undefined) return '未设置'
  const genderMap = {
    'MALE': '男',
    'FEMALE': '女',
    'male': '男',
    'female': '女',
    1: '男',
    0: '女'
  }
  return genderMap[gender] || '未设置'
}

// 格式化生日显示
const formatBirthday = (birthday) => {
  if (!birthday) return '未设置'
  if (typeof birthday === 'number') {
    return new Date(birthday).toLocaleDateString()
  }
  return birthday
}

// 头像触摸事件
const onAvatarTouchStart = () => {
  showCamera.value = true
}

const onAvatarTouchEnd = () => {
  showCamera.value = false
}

// 显示照片选择选项
const showPhotoOptions = () => {
  showPhotoModal.value = true
}

// 隐藏照片选择选项
const hidePhotoOptions = () => {
  showPhotoModal.value = false
}

// 从相册选择照片
const chooseFromAlbum = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album'],
    success: async (res) => {
      console.log('选择照片成功:', res)
      try {
        userStore.setCustomAvatar(res.tempFilePaths[0])
        hidePhotoOptions()
        uni.showToast({
          title: '头像更新成功',
          duration: 2000
        })
      } catch (error) {
        console.error('头像更新失败:', error)
        uni.showToast({
          title: '头像更新失败',
          icon: 'none',
          duration: 2000
        })
      }
    },
    fail: (err) => {
      console.error('选择照片失败:', err)
    }
  })
}

// 拍照
const takePhoto = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['camera'],
    success: async (res) => {
      console.log('拍照成功:', res)
      try {
        userStore.setCustomAvatar(res.tempFilePaths[0])
        hidePhotoOptions()
        uni.showToast({
          title: '头像更新成功',
          duration: 2000
        })
      } catch (error) {
        console.error('头像更新失败:', error)
        uni.showToast({
          title: '头像更新失败',
          icon: 'none',
          duration: 2000
        })
      }
    },
    fail: (err) => {
      console.error('拍照失败:', err)
    }
  })
}

// 重置头像为默认
const resetAvatar = () => {
  userStore.resetToDefaultAvatar()
  hidePhotoOptions()
  uni.showToast({
    title: '已恢复默认头像',
    duration: 2000
  })
}

// 页面跳转方法（保持不变）
const goToNameEdit = () => {
  uni.navigateTo({
    url: '/pages/profile/name-edit'
  })
}

const goToEnglishNameEdit = () => {
  uni.navigateTo({
    url: '/pages/profile/english-name-edit'
  })
}

const goToPhoneEdit = () => {
  uni.navigateTo({
    url: '/pages/profile/phone-edit'
  })
}

const goToGenderEdit = () => {
  uni.navigateTo({
    url: '/pages/profile/gender-edit'
  })
}

const goToBirthdayEdit = () => {
  uni.navigateTo({
    url: '/pages/profile/birthday-edit'
  })
}

const goToRoleEdit = () => {
  uni.navigateTo({
    url: '/pages/profile/role-edit'
  })
}

const goToEmailEdit = () => {
  uni.navigateTo({
    url: '/pages/profile/email-edit'
  })
}

const goToContactEmailEdit = () => {
  uni.navigateTo({
    url: '/pages/profile/contact-email-edit'
  })
}

const goToOfficialNumberEdit = () => {
  uni.navigateTo({
    url: '/pages/profile/official-number-edit'
  })
}

const goToPasswordChange = () => {
  uni.navigateTo({
    url: '/pages/profile/password-change'
  })
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.header {
  background-color: #fff;
  padding: 20rpx 0;
  text-align: center;
  border-bottom: 1rpx solid #e5e5e5;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-title {
  font-size: 36rpx;
  font-weight: 500;
  color: #333;
}

.profile-section {
  background-color: #fff;
  padding: 80rpx 0 60rpx 0;
  text-align: center;
}

.avatar-container {
  display: inline-block;
}

.avatar {
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48rpx;
  transition: all 0.3s ease;
  border: 6rpx solid #e5e5e5;
  position: relative;
  overflow: hidden;
  margin-bottom: 20rpx;
}

.avatar.camera-mode {
  background: rgba(0, 0, 0, 0.6) !important;
}

.avatar-image {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-text {
  font-size: 56rpx;
}

.camera-icon {
  font-size: 56rpx;
  position: absolute;
  z-index: 1;
  color: #fff;
}

.avatar-status {
  margin-top: 10rpx;
}

.avatar-status-text {
  font-size: 24rpx;
  color: #999;
}

.info-list {
  background-color: #fff;
  margin-top: 20rpx;
}

.info-item {
  display: flex;
  align-items: center;
  padding: 30rpx 40rpx;
  border-bottom: 1rpx solid #f0f0f0;
  transition: background-color 0.2s ease;
}

.info-item:active {
  background-color: #f8f8f8;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 32rpx;
  color: #333;
  width: 160rpx;
  flex-shrink: 0;
}

.info-value {
  flex: 1;
  font-size: 32rpx;
  color: #666;
  margin-left: 40rpx;
}

.arrow {
  font-size: 28rpx;
  color: #ccc;
  margin-left: 20rpx;
}

/* 照片选择弹窗样式 */
.photo-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
}

.photo-modal-content {
  width: 100%;
  background-color: #fff;
  border-radius: 24rpx 24rpx 0 0;
  padding: 40rpx;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.photo-tip {
  text-align: center;
  padding: 60rpx 0;
}

.camera-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.camera-icon-large {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background-color: #666;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 60rpx;
  margin-bottom: 20rpx;
}

.camera-text {
  font-size: 28rpx;
  color: #666;
}

.photo-actions {
  border-top: 1rpx solid #f0f0f0;
  padding-top: 40rpx;
}

.photo-btn {
  padding: 30rpx 0;
  text-align: center;
  font-size: 32rpx;
  color: #333;
  border-bottom: 1rpx solid #f0f0f0;
  transition: background-color 0.2s ease;
}

.photo-btn:active {
  background-color: #f8f8f8;
}

.photo-btn:last-child {
  border-bottom: none;
}
</style>
