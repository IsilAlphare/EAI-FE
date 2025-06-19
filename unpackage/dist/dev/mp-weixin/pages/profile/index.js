"use strict";
const common_vendor = require("../../common/vendor.js");
const store_user = require("../../store/user.js");
const utils_defaultUtils = require("../../utils/defaultUtils.js");
if (!Array) {
  const _component_NavBar = common_vendor.resolveComponent("NavBar");
  _component_NavBar();
}
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const showCamera = common_vendor.ref(false);
    const showPhotoModal = common_vendor.ref(false);
    const avatarConfig = common_vendor.computed(() => {
      return utils_defaultUtils.getUserAvatarConfig(userStore.userInfo);
    });
    const formatRole = (role) => {
      const roleMap = {
        "STUDENT": "学生",
        "TEACHER": "教师",
        "ADMIN": "管理员",
        "STAFF": "职工"
      };
      return roleMap[role] || "未设置";
    };
    const formatGender = (gender) => {
      if (gender === null || gender === void 0)
        return "未设置";
      const genderMap = {
        "MALE": "男",
        "FEMALE": "女",
        "male": "男",
        "female": "女",
        1: "男",
        0: "女"
      };
      return genderMap[gender] || "未设置";
    };
    const formatBirthday = (birthday) => {
      if (!birthday)
        return "未设置";
      if (typeof birthday === "number") {
        return new Date(birthday).toLocaleDateString();
      }
      return birthday;
    };
    const onAvatarTouchStart = () => {
      showCamera.value = true;
    };
    const onAvatarTouchEnd = () => {
      showCamera.value = false;
    };
    const showPhotoOptions = () => {
      showPhotoModal.value = true;
    };
    const hidePhotoOptions = () => {
      showPhotoModal.value = false;
    };
    const chooseFromAlbum = () => {
      common_vendor.index.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        sourceType: ["album"],
        success: async (res) => {
          common_vendor.index.__f__("log", "at pages/profile/index.vue:208", "选择照片成功:", res);
          try {
            userStore.setCustomAvatar(res.tempFilePaths[0]);
            hidePhotoOptions();
            common_vendor.index.showToast({
              title: "头像更新成功",
              duration: 2e3
            });
          } catch (error) {
            common_vendor.index.__f__("error", "at pages/profile/index.vue:217", "头像更新失败:", error);
            common_vendor.index.showToast({
              title: "头像更新失败",
              icon: "none",
              duration: 2e3
            });
          }
        },
        fail: (err) => {
          common_vendor.index.__f__("error", "at pages/profile/index.vue:226", "选择照片失败:", err);
        }
      });
    };
    const takePhoto = () => {
      common_vendor.index.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        sourceType: ["camera"],
        success: async (res) => {
          common_vendor.index.__f__("log", "at pages/profile/index.vue:238", "拍照成功:", res);
          try {
            userStore.setCustomAvatar(res.tempFilePaths[0]);
            hidePhotoOptions();
            common_vendor.index.showToast({
              title: "头像更新成功",
              duration: 2e3
            });
          } catch (error) {
            common_vendor.index.__f__("error", "at pages/profile/index.vue:247", "头像更新失败:", error);
            common_vendor.index.showToast({
              title: "头像更新失败",
              icon: "none",
              duration: 2e3
            });
          }
        },
        fail: (err) => {
          common_vendor.index.__f__("error", "at pages/profile/index.vue:256", "拍照失败:", err);
        }
      });
    };
    const resetAvatar = () => {
      userStore.resetToDefaultAvatar();
      hidePhotoOptions();
      common_vendor.index.showToast({
        title: "已恢复默认头像",
        duration: 2e3
      });
    };
    const goToNameEdit = () => {
      common_vendor.index.navigateTo({
        url: "/pages/profile/name-edit"
      });
    };
    const goToEnglishNameEdit = () => {
      common_vendor.index.navigateTo({
        url: "/pages/profile/english-name-edit"
      });
    };
    const goToPhoneEdit = () => {
      common_vendor.index.navigateTo({
        url: "/pages/profile/phone-edit"
      });
    };
    const goToGenderEdit = () => {
      common_vendor.index.navigateTo({
        url: "/pages/profile/gender-edit"
      });
    };
    const goToBirthdayEdit = () => {
      common_vendor.index.navigateTo({
        url: "/pages/profile/birthday-edit"
      });
    };
    const goToRoleEdit = () => {
      common_vendor.index.navigateTo({
        url: "/pages/profile/role-edit"
      });
    };
    const goToEmailEdit = () => {
      common_vendor.index.navigateTo({
        url: "/pages/profile/email-edit"
      });
    };
    const goToContactEmailEdit = () => {
      common_vendor.index.navigateTo({
        url: "/pages/profile/contact-email-edit"
      });
    };
    const goToOfficialNumberEdit = () => {
      common_vendor.index.navigateTo({
        url: "/pages/profile/official-number-edit"
      });
    };
    const goToPasswordChange = () => {
      common_vendor.index.navigateTo({
        url: "/pages/profile/password-change"
      });
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.sr("navBarRef", "201c0da5-0"),
        b: !avatarConfig.value.isDefault
      }, !avatarConfig.value.isDefault ? {
        c: avatarConfig.value.src
      } : !showCamera.value ? {
        e: common_vendor.t(avatarConfig.value.text)
      } : {}, {
        d: !showCamera.value,
        f: showCamera.value
      }, showCamera.value ? {} : {}, {
        g: showCamera.value ? 1 : "",
        h: common_vendor.s(avatarConfig.value.style),
        i: common_vendor.o(onAvatarTouchStart),
        j: common_vendor.o(onAvatarTouchEnd),
        k: common_vendor.t(avatarConfig.value.isDefault ? "默认头像" : "自定义头像"),
        l: common_vendor.o(showPhotoOptions),
        m: common_vendor.t(common_vendor.unref(userStore).userInfo.name || "未设置"),
        n: common_vendor.o(goToNameEdit),
        o: common_vendor.t(common_vendor.unref(userStore).userInfo.englishName || "未设置"),
        p: common_vendor.o(goToEnglishNameEdit),
        q: common_vendor.t(common_vendor.unref(userStore).userInfo.phone || "未设置"),
        r: common_vendor.o(goToPhoneEdit),
        s: common_vendor.t(formatGender(common_vendor.unref(userStore).userInfo.gender)),
        t: common_vendor.o(goToGenderEdit),
        v: common_vendor.t(formatBirthday(common_vendor.unref(userStore).userInfo.birthday)),
        w: common_vendor.o(goToBirthdayEdit),
        x: common_vendor.t(formatRole(common_vendor.unref(userStore).userInfo.role)),
        y: common_vendor.o(goToRoleEdit),
        z: common_vendor.t(common_vendor.unref(userStore).userInfo.officialEmail || "未设置"),
        A: common_vendor.o(goToEmailEdit),
        B: common_vendor.t(common_vendor.unref(userStore).userInfo.contentEmail || "未设置"),
        C: common_vendor.o(goToContactEmailEdit),
        D: common_vendor.t(common_vendor.unref(userStore).userInfo.officialNumber || "未设置"),
        E: common_vendor.o(goToOfficialNumberEdit),
        F: common_vendor.o(goToPasswordChange),
        G: showPhotoModal.value
      }, showPhotoModal.value ? common_vendor.e({
        H: common_vendor.o(chooseFromAlbum),
        I: common_vendor.o(takePhoto),
        J: !avatarConfig.value.isDefault
      }, !avatarConfig.value.isDefault ? {
        K: common_vendor.o(resetAvatar)
      } : {}, {
        L: common_vendor.o(() => {
        }),
        M: common_vendor.o(hidePhotoOptions)
      }) : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-201c0da5"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/profile/index.js.map
