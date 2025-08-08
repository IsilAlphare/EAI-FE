"use strict";
const common_vendor = require("../../../common/vendor.js");
const store_checkin = require("../../../store/checkin.js");
const store_checkinConfig = require("../../../store/checkin-config.js");
if (!Math) {
  (NavBar + tkiQrcode)();
}
const NavBar = () => "../../components/NavBar/NavBar.js";
const tkiQrcode = () => "../../../components/tki-qrcode/tki-qrcode.js";
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "qr-active",
  setup(__props) {
    const navBarRef = common_vendor.ref(null);
    const navHeight = common_vendor.ref(88);
    const contentWrapperStyle = common_vendor.computed(() => ({ paddingTop: `${navHeight.value}px` }));
    common_vendor.onMounted(() => {
      common_vendor.watch(() => {
        var _a;
        return (_a = navBarRef.value) == null ? void 0 : _a.totalNavHeight;
      }, (val) => {
        if (val)
          navHeight.value = val;
      }, { immediate: true });
    });
    const checkinStore = store_checkin.useCheckinStore();
    const configStore = store_checkinConfig.useCheckinConfigStore();
    const isCreating = common_vendor.ref(false);
    let timer = null;
    const createQrCheckin = async () => {
      isCreating.value = true;
      common_vendor.index.showLoading({ title: "正在创建签到中..." });
      const { courseId, classIds, teacherId, time } = configStore.config;
      if (!teacherId || !classIds || classIds.length === 0) {
        common_vendor.index.hideLoading();
        common_vendor.index.showToast({ title: "班级信息缺失，请返回重试", icon: "none" });
        setTimeout(() => common_vendor.index.reLaunch({ url: "/pages/checkin/teacher/index" }), 1500);
        isCreating.value = false;
        return;
      }
      try {
        if (checkinStore.session.isActive && checkinStore.session.method === "qr") {
          startPolling();
          isCreating.value = false;
        } else {
          let checkCount = 0;
          const interval = setInterval(() => {
            if (checkinStore.session.isActive && checkinStore.session.method === "qr") {
              clearInterval(interval);
              startPolling();
              isCreating.value = false;
              common_vendor.index.hideLoading();
            }
            checkCount++;
            if (checkCount > 10) {
              clearInterval(interval);
              common_vendor.index.hideLoading();
              common_vendor.index.showToast({ title: "创建签到任务失败", icon: "none" });
              setTimeout(() => common_vendor.index.reLaunch({ url: "/pages/checkin/teacher/index" }), 1500);
              isCreating.value = false;
            }
          }, 500);
        }
      } catch (e) {
        common_vendor.index.hideLoading();
        common_vendor.index.showToast({ title: "创建签到失败", icon: "none" });
        setTimeout(() => {
          common_vendor.index.reLaunch({ url: "/pages/checkin/teacher/index" });
        }, 1500);
      }
    };
    const startPolling = () => {
      stopPolling();
      if (checkinStore.session.isActive && checkinStore.session.signTaskId) {
        checkinStore.fetchCheckinStatus();
        timer = setInterval(() => {
          checkinStore.fetchCheckinStatus();
        }, 5e3);
      }
    };
    const stopPolling = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };
    common_vendor.onLoad(() => {
      createQrCheckin();
    });
    common_vendor.onShow(() => {
      if (checkinStore.session.isActive && checkinStore.session.method === "qr") {
        startPolling();
      }
    });
    common_vendor.onHide(() => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    });
    common_vendor.onUnmounted(() => {
      if (timer) {
        clearInterval(timer);
      }
    });
    const endCheckinConfirm = () => {
      common_vendor.index.showModal({
        title: "确认",
        content: "确定要结束本次签到吗？",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.showLoading({ title: "正在结束..." });
            checkinStore.endCheckin().finally(() => {
              common_vendor.index.hideLoading();
              common_vendor.index.reLaunch({ url: "/pages/checkin/teacher/index" });
            });
          }
        }
      });
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.sr(navBarRef, "f8113518-0", {
          "k": "navBarRef"
        }),
        b: common_vendor.p({
          title: "二维码签到",
          showBack: true
        }),
        c: isCreating.value
      }, isCreating.value ? {} : common_vendor.unref(checkinStore).session.isActive && common_vendor.unref(checkinStore).session.code ? {
        e: common_vendor.p({
          cid: "qrcode-canvas",
          val: common_vendor.unref(checkinStore).session.code,
          size: 200,
          unit: "rpx",
          loadMake: true,
          onval: true,
          background: "#ffffff",
          foreground: "#000000",
          ["using-2d-canvas"]: true
        })
      } : {}, {
        d: common_vendor.unref(checkinStore).session.isActive && common_vendor.unref(checkinStore).session.code,
        f: common_vendor.t(common_vendor.unref(checkinStore).checkedInCount),
        g: common_vendor.t(common_vendor.unref(checkinStore).session.totalStudentCount),
        h: common_vendor.o(endCheckinConfirm),
        i: common_vendor.s(contentWrapperStyle.value)
      });
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-f8113518"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/checkin/teacher/qr-active.js.map
