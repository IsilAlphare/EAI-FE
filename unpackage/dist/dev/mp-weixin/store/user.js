"use strict";
const common_vendor = require("../common/vendor.js");
const utils_defaultUtils = require("../utils/defaultUtils.js");
const api_user = require("../api/user.js");
const defaultUserInfo = {
  id: "",
  name: "",
  officialEmail: null,
  officialNumber: null,
  role: "STUDENT",
  userAvatar: null,
  createTime: null,
  englishName: null,
  gender: null,
  birthday: null,
  phone: null,
  contentEmail: null,
  pid: 0,
  openid: null,
  unionid: null,
  isWechatBound: false
};
const useUserStore = common_vendor.defineStore("user", () => {
  const userInfo = common_vendor.ref({ ...defaultUserInfo });
  const isLoggedIn = common_vendor.ref(false);
  const token = common_vendor.ref(null);
  const displayAvatar = common_vendor.computed(() => {
    return userInfo.value.userAvatar || utils_defaultUtils.generateDefaultAvatar(userInfo.value);
  });
  const isUsingDefaultAvatar = common_vendor.computed(() => {
    return !userInfo.value.userAvatar;
  });
  const setUserInfo = (info, userToken) => {
    const roleMap = { 0: "ADMIN", 1: "STUDENT", 2: "TEACHER" };
    const genderMap = { 0: "MAN", 1: "WOMAN" };
    if (typeof info.role === "number") {
      info.role = roleMap[info.role];
    }
    if (typeof info.gender === "number") {
      info.gender = genderMap[info.gender];
    }
    userInfo.value = { ...userInfo.value, ...info };
    isLoggedIn.value = true;
    if (userToken) {
      token.value = userToken;
    }
  };
  const updateUserProfile = async (updates) => {
    try {
      const payload = {};
      Object.keys(updates).forEach((key) => {
        if (updates[key] !== userInfo.value[key]) {
          payload[key] = updates[key];
        }
      });
      if (Object.keys(payload).length > 0) {
        await api_user.updateUserProfileApi(payload);
        setUserInfo(updates);
        common_vendor.index.showToast({ title: "修改成功", icon: "success", duration: 1500 });
      }
    } catch (error) {
      common_vendor.index.__f__("error", "at store/user.ts:97", "更新用户信息失败:", error);
      common_vendor.index.showToast({ title: "修改失败，请稍后重试", icon: "none" });
      throw error;
    }
  };
  const updateUserInfo = (info) => {
    userInfo.value = { ...userInfo.value, ...info };
  };
  const setCustomAvatar = (avatarUrl) => {
    userInfo.value.userAvatar = avatarUrl;
  };
  const resetToDefaultAvatar = () => {
    userInfo.value.userAvatar = null;
  };
  const clearUserInfo = () => {
    common_vendor.index.__f__("log", "at store/user.ts:118", "【登出】执行 clearUserInfo...");
    userInfo.value = { ...defaultUserInfo };
    isLoggedIn.value = false;
    token.value = null;
    common_vendor.index.removeStorageSync("user-store");
    common_vendor.index.reLaunch({
      url: "/pages/login/index"
    });
  };
  const resetUserInfo = () => {
    userInfo.value = { ...defaultUserInfo };
  };
  const checkLoginStatus = () => {
    return !!token.value && isLoggedIn.value;
  };
  const loadUserFromStorage = () => {
    try {
      const persistedState = common_vendor.index.getStorageSync("user-store");
      if (persistedState) {
        const parsedState = JSON.parse(persistedState);
        if (parsedState.token && parsedState.isLoggedIn) {
          userInfo.value = parsedState.userInfo;
          isLoggedIn.value = parsedState.isLoggedIn;
          token.value = parsedState.token;
          common_vendor.index.__f__("log", "at store/user.ts:147", "【UserStore】状态从本地存储恢复成功。");
        } else {
          common_vendor.index.removeStorageSync("user-store");
        }
      }
    } catch (e) {
      common_vendor.index.__f__("error", "at store/user.ts:153", "【UserStore】加载本地存储失败:", e);
      common_vendor.index.removeStorageSync("user-store");
    }
  };
  return {
    userInfo,
    isLoggedIn,
    token,
    displayAvatar,
    isUsingDefaultAvatar,
    setUserInfo,
    updateUserInfo,
    // 这个方法在profile页面中不再被直接使用，但保留
    updateUserProfile,
    // 【新增】
    setCustomAvatar,
    resetToDefaultAvatar,
    clearUserInfo,
    resetUserInfo,
    checkLoginStatus,
    loadUserFromStorage
  };
}, {
  persist: {
    key: "user-store",
    storage: {
      getItem(key) {
        return common_vendor.index.getStorageSync(key);
      },
      setItem(key, value) {
        common_vendor.index.setStorageSync(key, value);
      }
    },
    paths: ["userInfo", "isLoggedIn", "token"]
  }
});
exports.useUserStore = useUserStore;
//# sourceMappingURL=../../.sourcemap/mp-weixin/store/user.js.map
