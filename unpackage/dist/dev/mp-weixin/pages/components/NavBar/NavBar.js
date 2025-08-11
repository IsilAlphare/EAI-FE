"use strict";
const common_vendor = require("../../../common/vendor.js");
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "NavBar",
  setup(__props, { expose: __expose }) {
    const currentDate = common_vendor.ref("");
    const statusBarHeight = common_vendor.ref(0);
    const capsuleAreaHeight = common_vendor.ref(44);
    const contentHeight = common_vendor.ref(50);
    const totalHeight = common_vendor.ref(100);
    const showBack = common_vendor.ref(false);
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
        capsuleAreaHeight.value = menuButtonInfo.bottom - statusBarHeight.value;
        contentHeight.value = 50;
        totalHeight.value = statusBarHeight.value + capsuleAreaHeight.value + contentHeight.value + 2;
      } else {
        capsuleAreaHeight.value = 44;
        contentHeight.value = 50;
        totalHeight.value = statusBarHeight.value + capsuleAreaHeight.value + contentHeight.value + 2;
      }
    };
    const checkShowBack = () => {
      const noBackButtonPages = [
        "pages/index/index",
        "pages/login/index",
        "pages/welcome/index"
      ];
      const pages = getCurrentPages();
      if (pages && pages.length > 0) {
        const currentPage = pages[pages.length - 1];
        showBack.value = pages.length > 0 && !noBackButtonPages.includes(currentPage.route);
      } else {
        showBack.value = false;
      }
    };
    const goBack = () => {
      common_vendor.index.navigateBack({
        delta: 1,
        fail: () => {
          common_vendor.index.reLaunch({
            url: "/pages/index/index"
          });
        }
      });
    };
    common_vendor.onMounted(() => {
      getCurrentDate();
      getSystemInfo();
      common_vendor.nextTick$1(() => {
        checkShowBack();
      });
    });
    __expose({
      totalNavHeight: totalHeight
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: statusBarHeight.value + "px",
        b: showBack.value
      }, showBack.value ? {
        c: common_vendor.o(goBack)
      } : {}, {
        d: capsuleAreaHeight.value + "px",
        e: common_vendor.t(currentDate.value),
        f: totalHeight.value + "px"
      });
    };
  }
});
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-2921a85e"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/components/NavBar/NavBar.js.map
