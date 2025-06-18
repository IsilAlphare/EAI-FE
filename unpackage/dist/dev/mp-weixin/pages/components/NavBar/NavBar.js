"use strict";
const common_vendor = require("../../../common/vendor.js");
const _sfc_main = {
  __name: "NavBar",
  setup(__props, { expose: __expose }) {
    const currentDate = common_vendor.ref("");
    const statusBarHeight = common_vendor.ref(0);
    const capsuleAreaHeight = common_vendor.ref(44);
    const contentHeight = common_vendor.ref(50);
    const totalHeight = common_vendor.ref(100);
    const getCurrentDate = () => {
      const now = /* @__PURE__ */ new Date();
      const year = now.getFullYear();
      const month = now.getMonth() + 1;
      const day = now.getDate();
      currentDate.value = `${year}年${month}月${day}日`;
    };
    const getSystemInfo = () => {
      const systemInfo = common_vendor.index.getSystemInfoSync();
      statusBarHeight.value = systemInfo.statusBarHeight || 0;
      if (common_vendor.index.getMenuButtonBoundingClientRect) {
        const menuButtonInfo = common_vendor.index.getMenuButtonBoundingClientRect();
        common_vendor.index.__f__("log", "at pages/components/NavBar/NavBar.vue:63", "胶囊按钮信息:", menuButtonInfo);
        capsuleAreaHeight.value = menuButtonInfo.bottom - statusBarHeight.value;
        contentHeight.value = 50;
        totalHeight.value = statusBarHeight.value + capsuleAreaHeight.value + contentHeight.value + 2;
      } else {
        capsuleAreaHeight.value = 44;
        contentHeight.value = 50;
        totalHeight.value = statusBarHeight.value + capsuleAreaHeight.value + contentHeight.value + 2;
      }
    };
    common_vendor.onMounted(() => {
      getCurrentDate();
      getSystemInfo();
    });
    __expose({
      totalNavHeight: totalHeight
    });
    return (_ctx, _cache) => {
      return {
        a: statusBarHeight.value + "px",
        b: capsuleAreaHeight.value + "px",
        c: common_vendor.t(currentDate.value),
        d: totalHeight.value + "px"
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-2921a85e"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/components/NavBar/NavBar.js.map
