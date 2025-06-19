"use strict";
const common_vendor = require("../../common/vendor.js");
const common_assets = require("../../common/assets.js");
const store_user = require("../../store/user.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const wxAuthorized = common_vendor.ref(false);
    const isWxLogging = common_vendor.ref(false);
    const isLogging = common_vendor.ref(false);
    const countdown = common_vendor.ref(0);
    const timer = common_vendor.ref(null);
    const wxCode = common_vendor.ref("");
    const statusMessage = common_vendor.ref(null);
    const formData = common_vendor.ref({
      phone: "",
      code: ""
    });
    const errors = common_vendor.ref({
      phone: "",
      code: ""
    });
    const isValidPhone = common_vendor.computed(() => {
      return /^1[3-9]\d{9}$/.test(formData.value.phone);
    });
    const canSendCode = common_vendor.computed(() => {
      return isValidPhone.value && countdown.value === 0;
    });
    const codeButtonText = common_vendor.computed(() => {
      return countdown.value > 0 ? `${countdown.value}s` : "发送验证码";
    });
    const canLogin = common_vendor.computed(() => {
      return isValidPhone.value && formData.value.code.length === 6;
    });
    common_vendor.onMounted(() => {
      if (userStore.isLoggedIn) {
        common_vendor.index.switchTab({
          url: "/pages/index/index"
        });
      }
    });
    const goBack = () => {
      common_vendor.index.navigateBack({
        delta: 1,
        fail: () => {
          common_vendor.index.navigateTo({
            url: "/pages/welcome/index"
          });
        }
      });
    };
    const wxLogin = () => {
      isWxLogging.value = true;
      clearStatusMessage();
      common_vendor.index.login({
        provider: "weixin",
        success: (res) => {
          common_vendor.index.__f__("log", "at pages/login/index.vue:216", "微信登录成功:", res);
          wxCode.value = res.code;
          wxAuthorized.value = true;
          showStatusMessage("success", "微信授权成功，请输入手机号完成登录");
        },
        fail: (err) => {
          common_vendor.index.__f__("error", "at pages/login/index.vue:223", "微信登录失败:", err);
          showStatusMessage("error", "微信授权失败，请重试");
        },
        complete: () => {
          isWxLogging.value = false;
        }
      });
    };
    const validatePhone = () => {
      if (!formData.value.phone) {
        errors.value.phone = "请输入手机号";
      } else if (!isValidPhone.value) {
        errors.value.phone = "请输入正确的手机号格式";
      } else {
        errors.value.phone = "";
      }
    };
    const sendVerifyCode = async () => {
      if (!canSendCode.value)
        return;
      try {
        clearStatusMessage();
        const response = await common_vendor.index.request({
          url: "https://your-api-domain.com/api/auth/send-sms",
          method: "POST",
          data: {
            phone: formData.value.phone
          }
        });
        if (response.data.success) {
          showStatusMessage("success", "验证码已发送");
          startCountdown();
        } else {
          showStatusMessage("error", response.data.message || "发送失败，请重试");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/login/index.vue:266", "发送验证码失败:", error);
        showStatusMessage("error", "网络错误，请检查网络连接");
      }
    };
    const startCountdown = () => {
      countdown.value = 60;
      timer.value = setInterval(() => {
        countdown.value--;
        if (countdown.value <= 0) {
          clearInterval(timer.value);
        }
      }, 1e3);
    };
    const handleLogin = async () => {
      if (!canLogin.value)
        return;
      validatePhone();
      if (!formData.value.code) {
        errors.value.code = "请输入验证码";
        return;
      }
      if (errors.value.phone || errors.value.code)
        return;
      isLogging.value = true;
      clearStatusMessage();
      try {
        const response = await common_vendor.index.request({
          url: "https://your-api-domain.com/api/auth/login",
          method: "POST",
          data: {
            wxCode: wxCode.value,
            phone: formData.value.phone,
            smsCode: formData.value.code
          }
        });
        if (response.data.success) {
          const { userInfo, token } = response.data.data;
          userStore.setUserInfo(userInfo);
          common_vendor.index.setStorageSync("token", token);
          showStatusMessage("success", "登录成功！");
          setTimeout(() => {
            common_vendor.index.switchTab({
              url: "/pages/index/index"
            });
          }, 1500);
        } else {
          showStatusMessage("error", response.data.message || "登录失败，请重试");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/login/index.vue:330", "登录失败:", error);
        showStatusMessage("error", "网络错误，请检查网络连接");
      } finally {
        isLogging.value = false;
      }
    };
    const clearError = (field) => {
      if (errors.value[field]) {
        errors.value[field] = "";
      }
    };
    const showStatusMessage = (type, text) => {
      statusMessage.value = { type, text };
      if (type !== "success") {
        setTimeout(() => {
          clearStatusMessage();
        }, 3e3);
      }
    };
    const clearStatusMessage = () => {
      statusMessage.value = null;
    };
    const showAgreement = (type) => {
      const urls = {
        privacy: "/pages/agreement/privacy",
        terms: "/pages/agreement/terms"
      };
      common_vendor.index.navigateTo({
        url: urls[type]
      });
    };
    onUnmounted(() => {
      if (timer.value) {
        clearInterval(timer.value);
      }
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.o(goBack),
        b: common_assets._imports_0,
        c: !wxAuthorized.value
      }, !wxAuthorized.value ? {
        d: common_vendor.t(isWxLogging.value ? "正在授权..." : "微信授权登录"),
        e: common_vendor.o(wxLogin),
        f: isWxLogging.value,
        g: isWxLogging.value
      } : {}, {
        h: wxAuthorized.value
      }, wxAuthorized.value ? common_vendor.e({
        i: errors.value.phone ? 1 : "",
        j: common_vendor.o([($event) => formData.value.phone = $event.detail.value, ($event) => clearError("phone")]),
        k: common_vendor.o(validatePhone),
        l: formData.value.phone,
        m: errors.value.phone
      }, errors.value.phone ? {
        n: common_vendor.t(errors.value.phone)
      } : {}, {
        o: errors.value.code ? 1 : "",
        p: common_vendor.o([($event) => formData.value.code = $event.detail.value, ($event) => clearError("code")]),
        q: formData.value.code,
        r: common_vendor.t(codeButtonText.value),
        s: common_vendor.o(sendVerifyCode),
        t: !canSendCode.value,
        v: !canSendCode.value ? 1 : "",
        w: errors.value.code
      }, errors.value.code ? {
        x: common_vendor.t(errors.value.code)
      } : {}, {
        y: common_vendor.t(isLogging.value ? "登录中..." : "登录"),
        z: common_vendor.o(handleLogin),
        A: isLogging.value,
        B: !canLogin.value,
        C: !canLogin.value ? 1 : ""
      }) : {}, {
        D: statusMessage.value
      }, statusMessage.value ? {
        E: common_vendor.t(statusMessage.value.text),
        F: common_vendor.n(statusMessage.value.type)
      } : {}, {
        G: common_vendor.o(($event) => showAgreement("privacy")),
        H: common_vendor.o(($event) => showAgreement("terms"))
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-d08ef7d4"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/login/index.js.map
