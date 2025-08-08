"use strict";
const common_vendor = require("../../common/vendor.js");
const store_user = require("../../store/user.js");
const utils_defaultUtils = require("../../utils/defaultUtils.js");
if (!Math) {
  NavBar();
}
const NavBar = () => "../components/NavBar/NavBar.js";
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "index",
  setup(__props) {
    const navBarRef = common_vendor.ref(null);
    const navHeight = common_vendor.ref(135);
    common_vendor.onMounted(async () => {
      var _a;
      await common_vendor.nextTick$1();
      navHeight.value = ((_a = navBarRef.value) == null ? void 0 : _a.totalNavHeight.value) || 135;
      common_vendor.watch(
        () => {
          var _a2;
          return (_a2 = navBarRef.value) == null ? void 0 : _a2.totalNavHeight.value;
        },
        (val) => {
          if (val)
            navHeight.value = val;
        },
        { immediate: true }
      );
    });
    const userStore = store_user.useUserStore();
    const handleLogout = () => {
      common_vendor.index.showModal({
        title: "提示",
        content: "确定要退出登录吗？",
        success: (res) => {
          if (res.confirm) {
            userStore.clearUserInfo();
          }
        }
      });
    };
    const showCamera = common_vendor.ref(false);
    const showPhotoModal = common_vendor.ref(false);
    const avatarConfig = common_vendor.computed(() => utils_defaultUtils.getUserAvatarConfig(userStore.userInfo));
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
    const resetAvatar = async () => {
      hidePhotoOptions();
      common_vendor.index.showLoading({ title: "处理中" });
      try {
        await userStore.updateUserProfile({ userAvatar: null });
      } catch (e) {
      } finally {
        common_vendor.index.hideLoading();
      }
    };
    const chooseFromAlbum = () => {
      common_vendor.index.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        sourceType: ["album"],
        success: async (res) => {
          hidePhotoOptions();
          const newAvatarUrl = res.tempFilePaths[0];
          common_vendor.index.showLoading({ title: "上传中" });
          try {
            await userStore.updateUserProfile({ userAvatar: newAvatarUrl });
          } catch (e) {
          } finally {
            common_vendor.index.hideLoading();
          }
        },
        fail: () => {
          common_vendor.index.showToast({ title: "选择照片失败", icon: "none" });
        }
      });
    };
    const takePhoto = () => {
      common_vendor.index.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        sourceType: ["camera"],
        success: async (res) => {
          hidePhotoOptions();
          const newAvatarUrl = res.tempFilePaths[0];
          common_vendor.index.showLoading({ title: "上传中" });
          try {
            await userStore.updateUserProfile({ userAvatar: newAvatarUrl });
          } catch (e) {
          } finally {
            common_vendor.index.hideLoading();
          }
        },
        fail: () => {
          common_vendor.index.showToast({ title: "拍照失败", icon: "none" });
        }
      });
    };
    const editField = common_vendor.ref("");
    const editValue = common_vendor.ref("");
    function beginEdit(field, val) {
      editField.value = field;
      editValue.value = val || "";
    }
    async function saveEdit(field) {
      if (editField.value !== field)
        return;
      common_vendor.index.showLoading({ title: "保存中" });
      const oldValue = userStore.userInfo[field];
      try {
        await userStore.updateUserProfile({ [field]: editValue.value.trim() });
        editField.value = "";
        editValue.value = "";
      } catch (e) {
        editValue.value = oldValue;
      } finally {
        common_vendor.index.hideLoading();
      }
    }
    const genderEnumMap = { 0: "MAN", 1: "WOMAN" };
    const genderDisplayList = ["男", "女"];
    const genderIndex = common_vendor.ref(0);
    common_vendor.onMounted(() => {
      setGenderPickerIndex();
    });
    common_vendor.watch(() => userStore.userInfo.gender, setGenderPickerIndex);
    function setGenderPickerIndex() {
      const gender = userStore.userInfo.gender;
      let idx = 0;
      if (typeof gender === "number") {
        idx = gender === 0 || gender === 1 ? gender : 0;
      } else {
        const genderEnMap = { "MAN": 0, "WOMAN": 1 };
        idx = genderEnMap[gender] !== void 0 ? genderEnMap[gender] : 0;
      }
      genderIndex.value = idx;
    }
    async function onGenderChange(e) {
      const val = e.detail ? parseInt(e.detail.value, 10) : 0;
      const newGender = genderEnumMap[val];
      if (newGender !== userStore.userInfo.gender) {
        common_vendor.index.showLoading({ title: "保存中" });
        try {
          await userStore.updateUserProfile({ gender: newGender });
        } catch (e2) {
          setGenderPickerIndex();
        } finally {
          common_vendor.index.hideLoading();
        }
      }
    }
    common_vendor.ref("");
    async function onBirthdayChange(e) {
      const dateStr = e.detail ? e.detail.value : e;
      if (dateStr !== userStore.userInfo.birthday) {
        common_vendor.index.showLoading({ title: "保存中" });
        try {
          await userStore.updateUserProfile({ birthday: dateStr });
        } catch (e2) {
        } finally {
          common_vendor.index.hideLoading();
        }
      }
    }
    const roleEnumMap = { 0: "ADMIN", 1: "STUDENT", 2: "TEACHER" };
    const roleDisplayList = ["学生", "教师", "管理员"];
    const roleIndex = common_vendor.ref(0);
    common_vendor.onMounted(() => {
      setRolePickerIndex();
    });
    common_vendor.watch(() => userStore.userInfo.role, setRolePickerIndex);
    function setRolePickerIndex() {
      const role = userStore.userInfo.role;
      let idx = 0;
      if (typeof role === "number") {
        idx = role >= 0 && role < roleDisplayList.length ? role : 0;
      } else {
        const roleEnMap = { "STUDENT": 0, "TEACHER": 1, "ADMIN": 2 };
        idx = roleEnMap[role] !== void 0 ? roleEnMap[role] : 0;
      }
      roleIndex.value = idx >= 0 ? idx : 0;
    }
    function onRoleChange(e) {
      let idx = e.detail ? parseInt(e.detail.value, 10) : 0;
      const newRole = roleEnumMap[idx];
      if (newRole !== userStore.userInfo.role) {
        common_vendor.index.showToast({ title: "身份信息无法手动修改", icon: "none" });
        setRolePickerIndex();
      }
    }
    function formatRole(role) {
      const roleMap = { STUDENT: "学生", TEACHER: "教师", ADMIN: "管理员" };
      const roleMapNum = { 1: "学生", 2: "教师", 0: "管理员" };
      if (typeof role === "number") {
        return roleMapNum[role] || "未设置";
      }
      return roleMap[role] || "未设置";
    }
    function formatGender(gender) {
      if (gender === null || gender === void 0 || gender === "")
        return "未设置";
      const genderMap = { MAN: "男", WOMAN: "女", 0: "男", 1: "女" };
      return genderMap[gender] || "未设置";
    }
    function formatBirthday(birthday) {
      if (!birthday)
        return "未设置";
      if (typeof birthday === "string" && birthday.includes("T")) {
        return birthday.split("T")[0];
      }
      return birthday;
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.sr(navBarRef, "201c0da5-0", {
          "k": "navBarRef"
        }),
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
        m: editField.value === "name"
      }, editField.value === "name" ? {
        n: common_vendor.o(($event) => saveEdit("name")),
        o: common_vendor.o(($event) => saveEdit("name")),
        p: editValue.value,
        q: common_vendor.o(($event) => editValue.value = $event.detail.value)
      } : {
        r: common_vendor.t(common_vendor.unref(userStore).userInfo.name || "未设置"),
        s: common_vendor.o(($event) => beginEdit("name", common_vendor.unref(userStore).userInfo.name))
      }, {
        t: editField.value === "englishName"
      }, editField.value === "englishName" ? {
        v: common_vendor.o(($event) => saveEdit("englishName")),
        w: common_vendor.o(($event) => saveEdit("englishName")),
        x: editValue.value,
        y: common_vendor.o(($event) => editValue.value = $event.detail.value)
      } : {
        z: common_vendor.t(common_vendor.unref(userStore).userInfo.englishName || "未设置"),
        A: common_vendor.o(($event) => beginEdit("englishName", common_vendor.unref(userStore).userInfo.englishName))
      }, {
        B: editField.value === "phone"
      }, editField.value === "phone" ? {
        C: common_vendor.o(($event) => saveEdit("phone")),
        D: common_vendor.o(($event) => saveEdit("phone")),
        E: editValue.value,
        F: common_vendor.o(($event) => editValue.value = $event.detail.value)
      } : {
        G: common_vendor.t(common_vendor.unref(userStore).userInfo.phone || "未设置"),
        H: common_vendor.o(($event) => beginEdit("phone", common_vendor.unref(userStore).userInfo.phone))
      }, {
        I: common_vendor.t(formatGender(common_vendor.unref(userStore).userInfo.gender)),
        J: genderDisplayList,
        K: genderIndex.value,
        L: common_vendor.o(onGenderChange),
        M: common_vendor.t(formatBirthday(common_vendor.unref(userStore).userInfo.birthday)),
        N: common_vendor.unref(userStore).userInfo.birthday || "",
        O: common_vendor.o(onBirthdayChange),
        P: common_vendor.t(formatRole(common_vendor.unref(userStore).userInfo.role)),
        Q: roleDisplayList,
        R: roleIndex.value,
        S: common_vendor.o(onRoleChange),
        T: editField.value === "officialEmail"
      }, editField.value === "officialEmail" ? {
        U: common_vendor.o(($event) => saveEdit("officialEmail")),
        V: common_vendor.o(($event) => saveEdit("officialEmail")),
        W: editValue.value,
        X: common_vendor.o(($event) => editValue.value = $event.detail.value)
      } : {
        Y: common_vendor.t(common_vendor.unref(userStore).userInfo.officialEmail || "未设置"),
        Z: common_vendor.o(($event) => beginEdit("officialEmail", common_vendor.unref(userStore).userInfo.officialEmail))
      }, {
        aa: editField.value === "contentEmail"
      }, editField.value === "contentEmail" ? {
        ab: common_vendor.o(($event) => saveEdit("contentEmail")),
        ac: common_vendor.o(($event) => saveEdit("contentEmail")),
        ad: editValue.value,
        ae: common_vendor.o(($event) => editValue.value = $event.detail.value)
      } : {
        af: common_vendor.t(common_vendor.unref(userStore).userInfo.contentEmail || "未设置"),
        ag: common_vendor.o(($event) => beginEdit("contentEmail", common_vendor.unref(userStore).userInfo.contentEmail))
      }, {
        ah: editField.value === "officialNumber"
      }, editField.value === "officialNumber" ? {
        ai: common_vendor.o(($event) => saveEdit("officialNumber")),
        aj: common_vendor.o(($event) => saveEdit("officialNumber")),
        ak: editValue.value,
        al: common_vendor.o(($event) => editValue.value = $event.detail.value)
      } : {
        am: common_vendor.t(common_vendor.unref(userStore).userInfo.officialNumber || "未设置"),
        an: common_vendor.o(($event) => beginEdit("officialNumber", common_vendor.unref(userStore).userInfo.officialNumber))
      }, {
        ao: showPhotoModal.value
      }, showPhotoModal.value ? common_vendor.e({
        ap: common_vendor.o(chooseFromAlbum),
        aq: common_vendor.o(takePhoto),
        ar: !avatarConfig.value.isDefault
      }, !avatarConfig.value.isDefault ? {
        as: common_vendor.o(resetAvatar)
      } : {}, {
        at: common_vendor.o(() => {
        }),
        av: common_vendor.o(hidePhotoOptions)
      }) : {}, {
        aw: navHeight.value + "px",
        ax: common_vendor.o(handleLogout)
      });
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-201c0da5"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/profile/index.js.map
