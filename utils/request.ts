// utils/request.ts
import { useUserStore } from '@/store/user'

// 从Apifox获取你的项目Mock地址
const baseURL = 'https://m1.apifoxmock.com/m1/6658880-6367033-default'; 
export const request = (options) => {
  const userStore = useUserStore();
  
  return new Promise((resolve, reject) => {
    uni.request({
      url: baseURL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        // 如果有token，自动携带
        'Authorization': userStore.token ? `Bearer ${userStore.token}` : '',
        ...options.header
      },
      success: (res) => {
        // 后端返回的数据在 res.data 中
        const responseData = res.data;
        
        // 统一处理业务状态码
        if (responseData.code === 200) {
          // 只返回核心数据 data 部分给业务层
          resolve(responseData.data); 
        } else {
          // 业务错误，统一弹窗提示
          uni.showToast({
            title: responseData.message || '操作失败',
            icon: 'none'
          });
          // 将错误信息 reject 出去，让业务层的 catch 捕获
          reject(responseData);
        }
      },
      fail: (err) => {
        uni.showToast({
          title: '网络错误，请稍后重试',
          icon: 'none'
        });
        reject(err);
      }
    });
  });
};
