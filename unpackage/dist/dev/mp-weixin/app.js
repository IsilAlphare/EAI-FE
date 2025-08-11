"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const common_vendor = require("./common/vendor.js");
const store_user = require("./store/user.js");
const store_checkin = require("./store/checkin.js");
if (!Math) {
  "./pages/welcome/index.js";
  "./pages/login/index.js";
  "./pages/index/index.js";
  "./pages/profile/index.js";
  "./pages/checkin/index.js";
  "./pages/checkin/teacher/index.js";
  "./pages/checkin/teacher/select-method.js";
  "./pages/checkin/teacher/number-setup.js";
  "./pages/checkin/teacher/qr-active.js";
  "./pages/checkin/teacher/select-class.js";
  "./pages/record/index.js";
  "./pages/record/teacher.js";
  "./pages/record/student.js";
  "./pages/record/teacher-class-details.js";
}
const _sfc_main = {
  __name: "App",
  setup(__props) {
    common_vendor.onLaunch(() => {
      common_vendor.index.__f__("log", "at App.vue:7", "App Launch");
      const userStore = store_user.useUserStore();
      const checkinStore = store_checkin.useCheckinStore();
      userStore.loadUserFromStorage();
      checkinStore.loadSessionFromStorage();
    });
    common_vendor.onShow(() => {
      common_vendor.index.__f__("log", "at App.vue:21", "App Show");
    });
    common_vendor.onHide(() => {
      common_vendor.index.__f__("log", "at App.vue:24", "App Hide");
    });
    return () => {
    };
  }
};
function createApp() {
  const app = common_vendor.createSSRApp(_sfc_main);
  const pinia = common_vendor.createPinia();
  pinia.use(common_vendor.createPersistedState({
    storage: {
      getItem(key) {
        return common_vendor.index.getStorageSync(key);
      },
      setItem(key, value) {
        common_vendor.index.setStorageSync(key, value);
      }
    }
  }));
  app.use(pinia);
  return {
    app
  };
}
createApp().app.mount("#app");
exports.createApp = createApp;
//# sourceMappingURL=../.sourcemap/mp-weixin/app.js.map
