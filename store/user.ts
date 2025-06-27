import { defineStore } from 'pinia'
import { IUserInfo } from '../services/user'
import { ref, computed} from 'vue'
import { generateDefaultAvatar } from '@/utils/defaultUtils'
import { useCheckinStore } from './checkin'

const defaultUserInfo: IUserInfo = {
  id: 0,
  name: '',
  officialEmail: '',
  officialNumber: '',
  role: 'STUDENT',
  userAvatar: '',
  createTime: '',
  englishName: '',
  gender: null,
  birthday: null,
  phone: null,
  contentEmail: null,
  pid: 0,
  openid: '',
  unionid: '',
  isWechatBound: false
}

export const useUserStore = defineStore('user', () => {
  // 用户信息
  const userInfo = ref<IUserInfo>({ ...defaultUserInfo })
  
  // 是否已登录
  const isLoggedIn = ref<boolean>(false)
  
  // 计算属性：显示的头像（优先用户设置，否则使用默认）
  const displayAvatar = computed(() => {
    return userInfo.value.userAvatar || generateDefaultAvatar(userInfo.value)
  })
  
  // 计算属性：是否使用默认头像
  const isUsingDefaultAvatar = computed(() => {
    return !userInfo.value.userAvatar
  })
  
  // 设置用户信息
  const setUserInfo = (info: Partial<IUserInfo>) => {
    userInfo.value = { ...userInfo.value, ...info }
    isLoggedIn.value = true
  }
  
  // 更新用户信息
  const updateUserInfo = (info: Partial<IUserInfo>) => {
    userInfo.value = { ...userInfo.value, ...info }
  }
  
  // 设置自定义头像
  const setCustomAvatar = (avatarUrl: string) => {
    userInfo.value.userAvatar = avatarUrl
  }
  
  // 重置头像为默认
  const resetToDefaultAvatar = () => {
    userInfo.value.userAvatar = ''
  }
  
  // 清除用户信息
  const clearUserInfo = () => {
	  console.log('【登出】执行 clearUserInfo...'); // 加个日志方便调试
	  userInfo.value = { ...defaultUserInfo };
	  isLoggedIn.value = false;

	  uni.removeStorageSync('token');
	  uni.removeStorageSync('loginType');
	  uni.removeStorageSync('userLoginInfo');
	  
		//仅前端单测时注释：有后端时请保留
		//保留checkinStore中的模拟数据
	  // const checkinStore = useCheckinStore();
	  // checkinStore.$reset(); // 调用 Pinia 内置的 reset 方法，它会把 checkinStore 恢复到初始状态

	  uni.reLaunch({
		url: '/pages/login/index'
	  });
	}
  
  // 重置用户信息到默认值
  const resetUserInfo = () => {
    userInfo.value = { ...defaultUserInfo }
  }
  
  // 检查登录状态
  const checkLoginStatus = () => {
    const token = uni.getStorageSync('token')
    return !!token && isLoggedIn.value
  }
  
  return {
    userInfo,
    isLoggedIn,
    displayAvatar,
    isUsingDefaultAvatar,
    setUserInfo,
    updateUserInfo,
    setCustomAvatar,
    resetToDefaultAvatar,
    clearUserInfo,
    resetUserInfo,
    checkLoginStatus
  }
}, {
  persist: {
    key: 'user-store',
    storage: {
      getItem(key: string) {
        return uni.getStorageSync(key)
      },
      setItem(key: string, value: string) {
        uni.setStorageSync(key, value)
      }
    },
    // paths: ['userInfo', 'isLoggedIn']
  }
})
