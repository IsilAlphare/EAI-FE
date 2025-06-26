"use strict";
const common_vendor = require("../common/vendor.js");
const store_user = require("../store/user.js");
const baseURL = "https://m1.apifoxmock.com/m1/6658880-6367033-default";
const request = (options) => {
  const userStore = store_user.useUserStore();
  return new Promise((resolve, reject) => {
    common_vendor.index.request({
      url: baseURL + options.url,
      method: options.method || "GET",
      data: options.data || {},
      header: {
        "Content-Type": "application/json",
        // 如果有token，自动携带
        "Authorization": userStore.token ? `Bearer ${userStore.token}` : "",
        ...options.header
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
