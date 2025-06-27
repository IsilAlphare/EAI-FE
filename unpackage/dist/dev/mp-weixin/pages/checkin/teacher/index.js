"use strict";
const common_vendor = require("../../../common/vendor.js");
const common_assets = require("../../../common/assets.js");
const store_checkin = require("../../../store/checkin.js");
if (!Math) {
  NavBar();
}
const NavBar = () => "../../components/NavBar/NavBar.js";
const _sfc_main = {
  __name: "index",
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
    const greetingText = common_vendor.computed(() => checkinStore.session.isActive ? "签到进行中..." : "准备开始上课啦～");
    common_vendor.onShow(() => {
      if (checkinStore.session.isActive)
        ;
    });
    const formattedCurrentTime = common_vendor.computed(() => {
      const now = /* @__PURE__ */ new Date();
      const year = now.getFullYear();
      const month = now.getMonth() + 1;
      const day = now.getDate();
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      return `${year}年${month}月${day}日  ${hours}:${minutes}`;
    });
    const reEnterActiveSession = () => {
      if (!checkinStore.session.isActive)
        return;
      if (checkinStore.session.method === "qr") {
        common_vendor.index.navigateTo({ url: "/pages/checkin/teacher/qr-active" });
      } else {
        common_vendor.index.showToast({ title: "数字码已在此页面显示", icon: "none" });
      }
    };
    const navigateTo = (url) => {
      if (url.includes("select-class") || url.includes("select-time")) {
        common_vendor.index.showToast({ title: "此功能暂未开放", icon: "none" });
        return;
      }
      common_vendor.index.navigateTo({ url });
    };
    const timer = common_vendor.ref(null);
    common_vendor.onShow(() => {
      if (checkinStore.session.isActive) {
        checkinStore.fetchCheckinStatus();
        timer.value = setInterval(() => {
          checkinStore.fetchCheckinStatus();
        }, 5e3);
      }
    });
    common_vendor.onHide(() => {
      if (timer.value) {
        clearInterval(timer.value);
        timer.value = null;
      }
    });
    common_vendor.onUnmounted(() => {
      if (timer.value) {
        clearInterval(timer.value);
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
            });
          }
        }
      });
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.sr(navBarRef, "1908beae-0", {
          "k": "navBarRef"
        }),
        b: common_vendor.p({
          title: "课堂签到"
        }),
        c: common_vendor.t(greetingText.value),
        d: common_vendor.t(formattedCurrentTime.value),
        e: common_vendor.unref(checkinStore).session.isActive
      }, common_vendor.unref(checkinStore).session.isActive ? common_vendor.e({
        f: common_vendor.unref(checkinStore).session.method === "number"
      }, common_vendor.unref(checkinStore).session.method === "number" ? {
        g: common_vendor.t(common_vendor.unref(checkinStore).session.code)
      } : {
        h: common_assets._imports_0$1
      }, {
        i: common_vendor.o(reEnterActiveSession),
        j: common_vendor.t(common_vendor.unref(checkinStore).checkedInCount),
        k: common_vendor.t(common_vendor.unref(checkinStore).session.totalStudentCount),
        l: common_vendor.t(common_vendor.unref(checkinStore).checkedInCount),
        m: common_vendor.unref(checkinStore).checkedInCount > 0
      }, common_vendor.unref(checkinStore).checkedInCount > 0 ? {
        n: common_vendor.f(common_vendor.unref(checkinStore).session.checkedInStudents, (s, k0, i0) => {
          return {
            a: common_vendor.t(s.name),
            b: s.id
          };
        })
      } : {}, {
        o: common_vendor.o(endCheckinConfirm)
      }) : {
        p: common_vendor.o(($event) => navigateTo("/pages/checkin/teacher/select-class")),
        q: common_vendor.o(($event) => navigateTo("/pages/checkin/teacher/select-time")),
        r: common_vendor.o(($event) => navigateTo("/pages/checkin/teacher/select-method"))
      }, {
        s: common_vendor.s(contentWrapperStyle.value)
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-1908beae"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/checkin/teacher/index.js.map
