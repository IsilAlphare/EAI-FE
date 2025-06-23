"use strict";
const common_vendor = require("../../common/vendor.js");
const store_user = require("../../store/user.js");
const utils_defaultUtils = require("../../utils/defaultUtils.js");
if (!Math) {
  (NavBar + AboutModal)();
}
const NavBar = () => "../components/NavBar/NavBar.js";
const AboutModal = () => "../components/About/AboutModal/AboutModal.js";
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const navHeight = common_vendor.ref(135);
    const navBarRef = common_vendor.ref(null);
    const aboutModalVisible = common_vendor.ref(false);
    const navigateTo = (url) => {
      common_vendor.index.navigateTo({
        url,
        fail: () => {
          common_vendor.index.showToast({
            title: "页面暂未开发",
            icon: "none"
          });
        }
      });
    };
    const openAboutModal = () => {
      aboutModalVisible.value = true;
      common_vendor.index.__f__("log", "at pages/index/index.vue:92", "点击");
      common_vendor.index.__f__("log", "at pages/index/index.vue:93", aboutModalVisible.value);
    };
    const onAboutModalClose = () => {
      common_vendor.index.__f__("log", "at pages/index/index.vue:98", "关于我们弹窗已关闭");
    };
    const userStore = store_user.useUserStore();
    const avatarConfig = common_vendor.computed(() => {
      return utils_defaultUtils.getUserAvatarConfig(userStore.userInfo);
    });
    const displayName = common_vendor.computed(() => {
      if (userStore.userInfo.name) {
        return userStore.userInfo.name;
      }
      if (userStore.userInfo.englishName) {
        return userStore.userInfo.englishName;
      }
      if (userStore.userInfo.officialEmail) {
        return userStore.userInfo.officialEmail.split("@")[0];
      }
      return "SEECODER";
    });
    const goToProfile = () => {
      common_vendor.index.navigateTo({
        url: "/pages/profile/index"
      });
    };
    const testUniCloud = async () => {
      try {
        common_vendor.index.__f__("log", "at pages/index/index.vue:133", "测试uniCloud连接...");
        const result = await common_vendor.nr.callFunction({
          name: "smsLogin",
          data: {
            action: "test",
            message: "hello"
          }
        });
        common_vendor.index.__f__("log", "at pages/index/index.vue:143", "连接成功:", result);
        common_vendor.index.showToast({
          title: "连接成功",
          icon: "success"
        });
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/index/index.vue:150", "连接失败:", error);
        common_vendor.index.showToast({
          title: "连接失败: " + error.message,
          icon: "none",
          duration: 3e3
        });
      }
    };
    common_vendor.onMounted(
      async () => {
        await common_vendor.nextTick$1();
        navHeight.value = navBarRef.value.totalNavHeight.value || 135;
        testUniCloud();
        common_vendor.watch(
          () => {
            var _a;
            return (_a = navBarRef.value) == null ? void 0 : _a.totalNavHeight.value;
          },
          (val) => {
            if (val)
              navHeight.value = val;
          },
          { immediate: true }
        );
      }
    );
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.sr(navBarRef, "1cf27b2a-0", {
          "k": "navBarRef"
        }),
        b: !avatarConfig.value.isDefault
      }, !avatarConfig.value.isDefault ? {
        c: avatarConfig.value.src
      } : {
        d: common_vendor.t(avatarConfig.value.text)
      }, {
        e: common_vendor.s(avatarConfig.value.style),
        f: common_vendor.o(goToProfile),
        g: common_vendor.t(displayName.value),
        h: common_vendor.o(($event) => navigateTo("/pages/checkin/index")),
        i: common_vendor.o(($event) => navigateTo("/pages/homework/index")),
        j: common_vendor.o(($event) => navigateTo("/pages/profile/index")),
        k: common_vendor.o(openAboutModal),
        l: navHeight.value + "px",
        m: common_vendor.o(onAboutModalClose),
        n: common_vendor.o(($event) => aboutModalVisible.value = $event),
        o: common_vendor.p({
          visible: aboutModalVisible.value
        })
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-1cf27b2a"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/index/index.js.map
