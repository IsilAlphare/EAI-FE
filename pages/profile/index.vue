<template>
  <view class="container">
    <NavBar ref="navBarRef" />
    <view class="content-wrapper" :style="{ paddingTop: navHeight + 'px' }">
      <view class="header">
        <text class="header-title">个人中心</text>
      </view>
      <view class="profile-section">
        <view class="avatar-container" @click="showPhotoOptions">
          <view
            class="avatar"
            :class="{ 'camera-mode': showCamera }"
            :style="avatarConfig.style"
            @touchstart="onAvatarTouchStart"
            @touchend="onAvatarTouchEnd"
          >
            <image
              v-if="!avatarConfig.isDefault"
              :src="avatarConfig.src"
              class="avatar-image"
            />
            <text v-else-if="!showCamera" class="avatar-text">
              {{ avatarConfig.text }}
            </text>
            <text v-if="showCamera" class="camera-icon">📷</text>
          </view>
          <view class="avatar-status">
            <text class="avatar-status-text">
              {{ avatarConfig.isDefault ? '默认头像' : '自定义头像' }}
            </text>
          </view>
        </view>
      </view>
      <view class="info-list">
        <view class="info-item">
          <text class="info-label">姓名</text>
          <view class="info-value flex-row">
            <input
              v-if="editField === 'name'"
              v-model="editValue"
              class="info-input"
              @blur="saveEdit('name')"
              @confirm="saveEdit('name')"
              maxlength="16"
              focus
            />
            <text
              v-else
              @click="beginEdit('name', userStore.userInfo.name)"
              class="edit-text"
            >{{ userStore.userInfo.name || '未设置' }}</text>
          </view>
        </view>

        <view class="info-item">
          <text class="info-label">英文名</text>
          <view class="info-value flex-row">
            <input
              v-if="editField === 'englishName'"
              v-model="editValue"
              class="info-input"
              @blur="saveEdit('englishName')"
              @confirm="saveEdit('englishName')"
              maxlength="32"
              focus
            />
            <text
              v-else
              @click="beginEdit('englishName', userStore.userInfo.englishName)"
              class="edit-text"
            >{{ userStore.userInfo.englishName || '未设置' }}</text>
          </view>
        </view>

        <view class="info-item">
          <text class="info-label">电话</text>
          <view class="info-value flex-row">
            <input
              v-if="editField === 'phone'"
              v-model="editValue"
              class="info-input"
              type="number"
              maxlength="20"
              @blur="saveEdit('phone')"
              @confirm="saveEdit('phone')"
              focus
            />
            <text
              v-else
              @click="beginEdit('phone', userStore.userInfo.phone)"
              class="edit-text"
            >{{ userStore.userInfo.phone || '未设置' }}</text>
          </view>
        </view>

        <view class="info-item">
          <text class="info-label">性别</text>
          <picker
            mode="selector"
            :range="genderDisplayList"
            :value="genderIndex"
            @change="onGenderChange"
          >
            <view class="info-value edit-text">{{ formatGender(userStore.userInfo.gender) }}</view>
          </picker>
        </view>

        <view class="info-item">
          <text class="info-label">生日</text>
          <picker
            mode="date"
            :value="userStore.userInfo.birthday || ''"
            @change="onBirthdayChange"
          >
            <view class="info-value edit-text">{{ formatBirthday(userStore.userInfo.birthday) }}</view>
          </picker>
        </view>

        <view class="info-item">
          <text class="info-label">身份</text>
          <picker
            mode="selector"
            :range="roleDisplayList"
            :value="roleIndex"
            @change="onRoleChange"
          >
            <view class="info-value edit-text">{{ formatRole(userStore.userInfo.role) }}</view>
          </picker>
        </view>

        <view class="info-item">
          <text class="info-label">官方邮箱</text>
          <view class="info-value flex-row">
            <input
              v-if="editField === 'officialEmail'"
              v-model="editValue"
              class="info-input"
              @blur="saveEdit('officialEmail')"
              @confirm="saveEdit('officialEmail')"
              maxlength="50"
              focus
            />
            <text
              v-else
              @click="beginEdit('officialEmail', userStore.userInfo.officialEmail)"
              class="edit-text"
            >{{ userStore.userInfo.officialEmail || '未设置' }}</text>
          </view>
        </view>

        <view class="info-item">
          <text class="info-label">联系邮箱</text>
          <view class="info-value flex-row">
            <input
              v-if="editField === 'contentEmail'"
              v-model="editValue"
              class="info-input"
              @blur="saveEdit('contentEmail')"
              @confirm="saveEdit('contentEmail')"
              maxlength="50"
              focus
            />
            <text
              v-else
              @click="beginEdit('contentEmail', userStore.userInfo.contentEmail)"
              class="edit-text"
            >{{ userStore.userInfo.contentEmail || '未设置' }}</text>
          </view>
        </view>

        <view class="info-item">
          <text class="info-label">学号/工号</text>
          <view class="info-value flex-row">
            <input
              v-if="editField === 'officialNumber'"
              v-model="editValue"
              class="info-input"
              @blur="saveEdit('officialNumber')"
              @confirm="saveEdit('officialNumber')"
              maxlength="20"
              focus
            />
            <text
              v-else
              @click="beginEdit('officialNumber', userStore.userInfo.officialNumber)"
              class="edit-text"
            >{{ userStore.userInfo.officialNumber || '未设置' }}</text>
          </view>
        </view>

        </view>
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
	<view class="logout-button-wrapper">
	  <button class="logout-button" @click="handleLogout">退出登录</button>
	</view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { useUserStore } from '@/store/user'
import { getUserAvatarConfig } from '@/utils/defaultUtils'
import NavBar from '../components/NavBar/NavBar.vue'

// 导航栏适配
const navBarRef = ref(null)
const navHeight = ref(135)
onMounted(async () => {
  await nextTick()
  navHeight.value = navBarRef.value?.totalNavHeight.value || 135
  watch(
    () => navBarRef.value?.totalNavHeight.value,
    val => { if (val) navHeight.value = val },
    { immediate: true }
  )
})

// 使用 pinia store
const userStore = useUserStore()

// 【新增】退出登录的处理函数
const handleLogout = () => {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        userStore.clearUserInfo();
      }
    }
  });
}

// 头像相关
const showCamera = ref(false)
const showPhotoModal = ref(false)
const avatarConfig = computed(() => getUserAvatarConfig(userStore.userInfo))
const onAvatarTouchStart = () => { showCamera.value = true }
const onAvatarTouchEnd   = () => { showCamera.value = false }
const showPhotoOptions = () => { showPhotoModal.value = true }
const hidePhotoOptions = () => { showPhotoModal.value = false }
const resetAvatar = async () => {
  hidePhotoOptions()
  uni.showLoading({ title: '处理中' })
  try {
      await userStore.updateUserProfile({ userAvatar: null });
  } catch (e) {
  } finally {
      uni.hideLoading();
  }
}
const chooseFromAlbum = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album'],
    success: async (res) => {
      hidePhotoOptions()
      const newAvatarUrl = res.tempFilePaths[0];
      uni.showLoading({ title: '上传中' });
      try {
          await userStore.updateUserProfile({ userAvatar: newAvatarUrl });
      } catch (e) {
      } finally {
          uni.hideLoading();
      }
    },
    fail: () => { uni.showToast({ title: '选择照片失败', icon: 'none' }) }
  })
}
const takePhoto = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['camera'],
    success: async (res) => {
      hidePhotoOptions()
      const newAvatarUrl = res.tempFilePaths[0];
      uni.showLoading({ title: '上传中' });
      try {
          await userStore.updateUserProfile({ userAvatar: newAvatarUrl });
      } catch (e) {
      } finally {
          uni.hideLoading();
      }
    },
    fail: () => { uni.showToast({ title: '拍照失败', icon: 'none' }) }
  })
}

// 编辑字段逻辑
const editField = ref('')
const editValue = ref('')

function beginEdit(field, val) {
  editField.value = field
  editValue.value = val || ''
}
async function saveEdit(field) {
  if (editField.value !== field) return
  uni.showLoading({ title: '保存中' });
  const oldValue = userStore.userInfo[field];
  try {
      await userStore.updateUserProfile({ [field]: editValue.value.trim() });
      editField.value = ''
      editValue.value = ''
  } catch (e) {
      editValue.value = oldValue;
  } finally {
      uni.hideLoading();
  }
}

// 性别
const genderEnumMap = { 0: 'MAN', 1: 'WOMAN' };
const genderDisplayList = ['男', '女'];
const genderIndex = ref(0);
onMounted(() => {
  setGenderPickerIndex();
});
watch(() => userStore.userInfo.gender, setGenderPickerIndex);

function setGenderPickerIndex() {
  const gender = userStore.userInfo.gender;
  let idx = 0;
  // 【修正】使用后端返回的数字进行索引
  if (typeof gender === 'number') {
      idx = (gender === 0 || gender === 1) ? gender : 0;
  } else {
      const genderEnMap = { 'MAN': 0, 'WOMAN': 1 };
      idx = genderEnMap[gender] !== undefined ? genderEnMap[gender] : 0;
  }
  genderIndex.value = idx;
}
async function onGenderChange(e) {
  const val = e.detail ? parseInt(e.detail.value, 10) : 0;
  const newGender = genderEnumMap[val];
  
  if (newGender !== userStore.userInfo.gender) {
      uni.showLoading({ title: '保存中' });
      try {
          // 向后端发送 string 类型
          await userStore.updateUserProfile({ gender: newGender });
      } catch (e) {
          setGenderPickerIndex();
      } finally {
          uni.hideLoading();
      }
  }
}

// 生日
const editBirthday = ref('')
async function onBirthdayChange(e) {
  const dateStr = e.detail ? e.detail.value : e
  if (dateStr !== userStore.userInfo.birthday) {
      uni.showLoading({ title: '保存中' });
      try {
          await userStore.updateUserProfile({ birthday: dateStr });
      } catch (e) {
      } finally {
          uni.hideLoading();
      }
  }
}

// 身份
const roleEnumMap = { 0: 'ADMIN', 1: 'STUDENT', 2: 'TEACHER' };
const roleDisplayList = ['学生', '教师', '管理员'];
const roleIndex = ref(0);
onMounted(() => {
  setRolePickerIndex();
})
watch(() => userStore.userInfo.role, setRolePickerIndex);

function setRolePickerIndex() {
  const role = userStore.userInfo.role;
  let idx = 0;
  // 【修正】使用后端返回的数字进行索引
  if (typeof role === 'number') {
      idx = (role >= 0 && role < roleDisplayList.length) ? role : 0;
  } else {
      const roleEnMap = { 'STUDENT': 0, 'TEACHER': 1, 'ADMIN': 2 };
      idx = roleEnMap[role] !== undefined ? roleEnMap[role] : 0;
  }
  roleIndex.value = idx >= 0 ? idx : 0;
}
function onRoleChange(e) {
    let idx = e.detail ? parseInt(e.detail.value, 10) : 0;
    const newRole = roleEnumMap[idx];
    if (newRole !== userStore.userInfo.role) {
        uni.showToast({ title: '身份信息无法手动修改', icon: 'none' });
        setRolePickerIndex();
    }
}

// 信息格式化
function formatRole(role) {
  const roleMap = { STUDENT: '学生', TEACHER: '教师', ADMIN: '管理员' };
  const roleMapNum = { 1: '学生', 2: '教师', 0: '管理员' };
  if (typeof role === 'number') {
      return roleMapNum[role] || '未设置';
  }
  return roleMap[role] || '未设置';
}
function formatGender(gender) {
  if (gender === null || gender === undefined || gender === '') return '未设置';
  const genderMap = { MAN: '男', WOMAN: '女', 0: '男', 1: '女' };
  return genderMap[gender] || '未设置';
}
function formatBirthday(birthday) {
  if (!birthday) return '未设置'
  if (typeof birthday === 'string' && birthday.includes('T')) {
      return birthday.split('T')[0];
  }
  return birthday;
}

// 密码修改还是建议单独页面
function goToPasswordChange() {
  uni.showToast({
  	title: '页面尚未开发',
	icon:'error'
  });
}
</script>

<style scoped>
/* 样式保持不变 */
.container {
  min-height: 100vh;
  background-color: #f5f5f5;
}
.content-wrapper {
  min-height: 100vh;
  overflow-y: scroll;
  display: flex;
  flex-direction: column;
  margin: 0;
  background-color: #ffffff;
}
.header {
  background-color: #fff;
  padding: 20rpx 0;
  text-align: center;
  position: sticky;
  top: 0;
  z-index: 100;
}
.header-title {
  font-size: 48rpx;
  font-weight: 500;
  color: #333;
}
.profile-section {
  background-color: #fff;
  padding: 40rpx 0 40rpx 0;
  text-align: center;
}
.avatar-container { display: inline-block; }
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
.avatar-text { font-size: 56rpx; }
.camera-icon {
  font-size: 56rpx;
  position: absolute;
  z-index: 1;
  color: #fff;
}
.avatar-status { margin-top: 10rpx; }
.avatar-status-text { font-size: 24rpx; color: #999; }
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
.info-item:last-child { border-bottom: none; }
.info-label {
  font-size: 32rpx;
  color: #333;
  width: 160rpx;
  flex-shrink: 0;
}
.flex-row { display: flex; align-items: center;}
.info-value { flex: 1; font-size: 32rpx; color: #666; margin-left: 40rpx; }
.info-input {
  width: 80%;
  border-bottom: 1px solid #ddd;
  font-size: 32rpx;
  color: #333;
  background: #fff;
  outline: none;
  padding: 0 5rpx;
}
.edit-text { color: #3498DB; cursor: pointer; }
.arrow { font-size: 28rpx; color: #ccc; margin-left: 20rpx; }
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
  from { transform: translateY(100%);}
  to { transform: translateY(0);}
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
.camera-text { font-size: 28rpx; color: #666; }
.photo-actions { border-top: 1rpx solid #f0f0f0; padding-top: 40rpx;}
.photo-btn {
  padding: 30rpx 0;
  text-align: center;
  font-size: 32rpx;
  color: #333;
  border-bottom: 1rpx solid #f0f0f0;
  transition: background-color 0.2s ease;
}
.photo-btn:active { background-color: #f8f8f8;}
.photo-btn:last-child { border-bottom: none; }
.logout-button-wrapper {
  padding: 30rpx 30rpx;
  margin-bottom: 60rpx;
}
.logout-button {
  background-color: #f56c6c;
  color: #ffffff;
  border-radius: 100rpx;
  font-size: 32rpx;
}
.logout-button:active {
  background-color: #d85858;
}
</style>