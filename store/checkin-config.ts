// src/store/checkin-config.ts
import { defineStore } from 'pinia';
import { ref } from 'vue';

interface CheckinConfigState {
  courseId: string | number | null;
  classIds: Array<string | number>;
  teacherId: string | number | null;
  method: 'qr' | 'number' | null;
}

const getInitialState = (): CheckinConfigState => ({
  courseId: null,
  classIds: [],
  teacherId: null,
  method: null,
});

export const useCheckinConfigStore = defineStore('checkin-config', () => {
  const config = ref<CheckinConfigState>(getInitialState());

  const setConfig = (newConfig: Partial<CheckinConfigState>) => {
    Object.assign(config.value, newConfig);
  };
  
  const clearConfig = () => {
      config.value = getInitialState();
  }

  return {
    config,
    setConfig,
    clearConfig
  };
}, {
    // 启用持久化，确保在跳转页面时状态不丢失
    persist: {
        key: 'checkin-config-store',
        storage: {
            getItem(key: string) { return uni.getStorageSync(key) },
            setItem(key: string, value: string) { uni.setStorageSync(key, value) }
        }
    }
});