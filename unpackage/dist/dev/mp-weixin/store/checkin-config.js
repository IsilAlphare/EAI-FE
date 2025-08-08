"use strict";
const common_vendor = require("../common/vendor.js");
const getInitialState = () => ({
  courseId: null,
  classIds: [],
  teacherId: null,
  method: null
});
const useCheckinConfigStore = common_vendor.defineStore("checkin-config", () => {
  const config = common_vendor.ref(getInitialState());
  const setConfig = (newConfig) => {
    Object.assign(config.value, newConfig);
  };
  const clearConfig = () => {
    config.value = getInitialState();
  };
  return {
    config,
    setConfig,
    clearConfig
  };
}, {
  // 启用持久化，确保在跳转页面时状态不丢失
  persist: {
    key: "checkin-config-store",
    storage: {
      getItem(key) {
        return common_vendor.index.getStorageSync(key);
      },
      setItem(key, value) {
        common_vendor.index.setStorageSync(key, value);
      }
    }
  }
});
exports.useCheckinConfigStore = useCheckinConfigStore;
//# sourceMappingURL=../../.sourcemap/mp-weixin/store/checkin-config.js.map
