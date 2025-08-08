"use strict";
const common_vendor = require("../common/vendor.js");
const store_user = require("../store/user.js");
const baseURL = "http://8.130.28.19:8060/api";
const noAuthUrls = [
  "/login",
  // 登录接口
  "/sms-code"
  // 发送验证码接口 
  // ... 其他不需要认证的接口，如注册、找回密码等
];
const request = (options) => {
  const userStore = store_user.useUserStore();
  let requestUrl = baseURL + options.url;
  if (options.params) {
    const queryString = Object.keys(options.params).map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(options.params[key])}`).join("&");
    requestUrl += `?${queryString}`;
  }
  const token = userStore.token;
  let shouldAttachAuthHeader = true;
  if (options.requireAuth === false || noAuthUrls.includes(options.url)) {
    shouldAttachAuthHeader = false;
  }
  if (options.requireAuth === true) {
    shouldAttachAuthHeader = true;
  }
  return new Promise((resolve, reject) => {
    common_vendor.index.request({
      url: requestUrl,
      method: options.method || "GET",
      data: options.data || {},
      header: {
        "Content-Type": "application/json",
        // 【核心修改】根据 shouldAttachAuthHeader 判断是否添加 Authorization 头
        ...shouldAttachAuthHeader && token ? { "Authorization": ` ${token}` } : {},
        // ...(shouldAttachAuthHeader && token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...options.header
        // 允许外部传入覆盖或添加其他header
      },
      success: (res) => {
        const responseData = res.data;
        if (responseData.code === 200) {
          resolve(responseData.data);
        } else {
          common_vendor.index.showToast({
            title: responseData.message || "操作失败",
            icon: "none"
          });
          reject(responseData);
        }
      },
      fail: (err) => {
        common_vendor.index.showToast({
          title: "网络错误，请稍后重试",
          icon: "none"
        });
        reject(err);
      }
    });
  });
};
exports.request = request;
//# sourceMappingURL=../../.sourcemap/mp-weixin/utils/request.js.map
