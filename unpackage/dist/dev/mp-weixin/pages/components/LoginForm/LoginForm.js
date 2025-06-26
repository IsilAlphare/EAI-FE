"use strict";
const common_vendor = require("../../../common/vendor.js");
const utils_request = require("../../../utils/request.js");
const _sfc_main = {
  __name: "LoginForm",
  emits: ["loginSuccess"],
  setup(__props, { expose: __expose, emit: __emit }) {
    const emit = __emit;
    const isLogging = common_vendor.ref(false);
    const sendingCode = common_vendor.ref(false);
    const smsCountdown = common_vendor.ref(0);
    const phoneError = common_vendor.ref("");
    const codeError = common_vendor.ref("");
    const isDev = common_vendor.ref(false);
    const loginForm = common_vendor.ref({
      phone: "",
      smsCode: ""
    });
    common_vendor.onMounted(() => {
      const systemInfo = common_vendor.index.getSystemInfoSync();
      isDev.value = systemInfo.platform === "devtools";
    });
    const canSendSms = common_vendor.computed(() => {
      return /^1[3-9]\d{9}$/.test(loginForm.value.phone);
    });
    const canLogin = common_vendor.computed(() => {
      return canSendSms.value && loginForm.value.smsCode.length === 6;
    });
    const onPhoneInput = (e) => {
      let value = e.detail.value.replace(/\D/g, "");
      if (value.length > 11) {
        value = value.slice(0, 11);
      }
      loginForm.value.phone = value;
      phoneError.value = "";
      if (value.length === 11 && !/^1[3-9]\d{9}$/.test(value)) {
        phoneError.value = "请输入正确的手机号";
      }
    };
    const sendSmsCode = async () => {
      if (!canSendSms.value) {
        phoneError.value = "请输入正确的手机号";
        return;
      }
      sendingCode.value = true;
      phoneError.value = "";
      try {
        const data = await utils_request.request({
          method: "POST",
          url: "/auth/sms-code",
          data: {
            phone: loginForm.value.phone
          }
        });
        common_vendor.index.showToast({
          title: "验证码已发送",
          icon: "success"
        });
        startCountdown();
        common_vendor.index.__f__("log", "at pages/components/LoginForm/LoginForm.vue:154", "Mock的验证码是:", data.smsCode);
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/components/LoginForm/LoginForm.vue:157", "发送验证码失败:", error);
        phoneError.value = error.message || "发送失败，请重试";
      } finally {
        sendingCode.value = false;
      }
    };
    const handleSmsLogin = async () => {
      if (!canLogin.value)
        return;
      isLogging.value = true;
      codeError.value = "";
      try {
        const resultData = await utils_request.request({
          method: "POST",
          url: "/auth/sms-login",
          data: {
            phone: loginForm.value.phone,
            smsCode: loginForm.value.smsCode
          }
        });
        common_vendor.index.__f__("log", "at pages/components/LoginForm/LoginForm.vue:184", "登录成功，获取到的数据:", resultData);
        emit("loginSuccess", resultData);
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/components/LoginForm/LoginForm.vue:190", "登录失败:", error);
        codeError.value = error.message || "登录失败，请重试";
      } finally {
        isLogging.value = false;
      }
    };
    const startCountdown = () => {
      smsCountdown.value = 60;
      const timer = setInterval(() => {
        smsCountdown.value--;
        if (smsCountdown.value <= 0) {
          clearInterval(timer);
        }
      }, 1e3);
    };
    const handleDev = () => {
      common_vendor.index.navigateTo({
        url: "/pages/index/index"
      });
    };
    __expose({
      resetForm: () => {
        loginForm.value = { phone: "", smsCode: "" };
        phoneError.value = "";
        codeError.value = "";
        smsCountdown.value = 0;
      }
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.o([($event) => loginForm.value.phone = $event.detail.value, onPhoneInput]),
        b: loginForm.value.phone,
        c: phoneError.value
      }, phoneError.value ? {
        d: common_vendor.t(phoneError.value)
      } : {}, {
        e: loginForm.value.smsCode,
        f: common_vendor.o(($event) => loginForm.value.smsCode = $event.detail.value),
        g: common_vendor.t(sendingCode.value ? "发送中..." : smsCountdown.value > 0 ? `${smsCountdown.value}s` : "获取验证码"),
        h: common_vendor.o(sendSmsCode),
        i: !canSendSms.value || smsCountdown.value > 0 || sendingCode.value,
        j: codeError.value
      }, codeError.value ? {
        k: common_vendor.t(codeError.value)
      } : {}, {
        l: common_vendor.t(isLogging.value ? "登录中..." : "登录"),
        m: common_vendor.o(handleSmsLogin),
        n: !canLogin.value || isLogging.value,
        o: common_vendor.o(handleDev)
      });
    };
  }
};
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-a15374e2"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/components/LoginForm/LoginForm.js.map
