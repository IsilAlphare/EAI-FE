"use strict";
const common_vendor = require("../../../common/vendor.js");
const store_checkin = require("../../../store/checkin.js");
if (!Math) {
  NavBar();
}
const NavBar = () => "../../components/NavBar/NavBar.js";
const _sfc_main = {
  __name: "number-setup",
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
    const numberCode = common_vendor.ref(["", "", "", ""]);
    const isCodeValid = common_vendor.computed(() => numberCode.value.every((c) => c !== "" && !isNaN(c)));
    const generateRandomCode = () => {
      let code = "";
      for (let i = 0; i < 4; i++) {
        code += Math.floor(Math.random() * 10);
      }
      numberCode.value = code.split("");
    };
    const startNumberCheckin = () => {
      if (!isCodeValid.value)
        return;
      const code = numberCode.value.join("");
      common_vendor.index.showLoading({ title: "正在创建..." });
      checkinStore.createCheckin({ method: "number", code }).then(() => {
        common_vendor.index.reLaunch({ url: "/pages/checkin/teacher/index" });
      }).catch(() => {
      }).finally(() => {
        common_vendor.index.hideLoading();
      });
    };
    return (_ctx, _cache) => {
      return {
        a: common_vendor.sr(navBarRef, "94c4d70d-0", {
          "k": "navBarRef"
        }),
        b: common_vendor.p({
          title: "数字签到设置",
          showBack: true
        }),
        c: common_vendor.f(numberCode.value, (item, index, i0) => {
          return {
            a: index,
            b: numberCode.value[index],
            c: common_vendor.o(($event) => numberCode.value[index] = $event.detail.value, index)
          };
        }),
        d: common_vendor.o(generateRandomCode),
        e: !isCodeValid.value,
        f: common_vendor.o(startNumberCheckin),
        g: common_vendor.s(contentWrapperStyle.value)
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-94c4d70d"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/checkin/teacher/number-setup.js.map
