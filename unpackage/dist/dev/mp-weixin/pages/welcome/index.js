"use strict";
const common_vendor = require("../../common/vendor.js");
const common_assets = require("../../common/assets.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const isEntering = common_vendor.ref(false);
    const showPlaceholder = common_vendor.ref(false);
    const onImageError = () => {
      common_vendor.index.__f__("log", "at pages/welcome/index.vue:87", "Logo加载失败，显示占位符");
      showPlaceholder.value = true;
    };
    const enterApp = () => {
      if (isEntering.value)
        return;
      isEntering.value = true;
      setTimeout(() => {
        common_vendor.index.switchTab({
          url: "/pages/index/index",
          success: () => {
            common_vendor.index.__f__("log", "at pages/welcome/index.vue:101", "跳转成功");
          },
          fail: (err) => {
            common_vendor.index.__f__("error", "at pages/welcome/index.vue:104", "跳转失败:", err);
            common_vendor.index.navigateTo({
              url: "/pages/index/index"
            });
          }
        });
      }, 1e3);
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_assets._imports_0,
        b: common_vendor.o(onImageError),
        c: showPlaceholder.value
      }, showPlaceholder.value ? {} : {}, {
        d: common_vendor.t(isEntering.value ? "启动中..." : "开始使用"),
        e: common_vendor.o(enterApp),
        f: isEntering.value
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-93d46b61"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/welcome/index.js.map
