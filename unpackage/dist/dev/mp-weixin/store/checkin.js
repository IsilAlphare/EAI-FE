"use strict";
const common_vendor = require("../common/vendor.js");
const store_user = require("./user.js");
const api_checkin = require("../api/checkin.js");
const useCheckinStore = common_vendor.defineStore("checkin", () => {
  const getInitialState = () => ({
    isActive: false,
    signTaskId: null,
    teacherId: null,
    courseId: null,
    classIds: [],
    method: null,
    code: null,
    totalStudentCount: 0,
    checkedInStudents: []
  });
  const getInitialStudentState = () => false;
  const session = common_vendor.ref(getInitialState());
  const studentHasCheckedIn = common_vendor.ref(getInitialStudentState());
  const userStore = store_user.useUserStore();
  const checkedInCount = common_vendor.computed(() => session.value.checkedInStudents.length);
  const fetchCheckinStatus = async () => {
    var _a;
    if (!session.value.isActive || !session.value.signTaskId) {
      common_vendor.index.__f__("warn", "at store/checkin.ts:55", "【教师端】无活跃签到任务ID，跳过获取签到状态。");
      return;
    }
    try {
      const res = await api_checkin.getCheckinStatusApi(session.value.signTaskId);
      const backendStatus = res.status.toUpperCase();
      const isActiveStatus = ["NOT_START", "PROCESSING"];
      session.value.isActive = isActiveStatus.includes(backendStatus);
      session.value.code = res.signCode;
      session.value.method = res.signType ? res.signType.toLowerCase() : "number";
      session.value.totalStudentCount = res.totalNumber || 0;
      session.value.checkedInStudents = res.signRecords.filter((record) => record.signStatus.toUpperCase() === "SIGNED").map((record) => ({ studentId: record.officialNumber, studentName: record.studentName }));
      if (!session.value.isActive) {
        common_vendor.index.__f__("log", "at store/checkin.ts:73", "【教师端】签到已结束或非活跃，重置前端状态。");
        clearSession();
      }
    } catch (error) {
      common_vendor.index.__f__("error", "at store/checkin.ts:77", "【教师端】获取签到状态 API 失败:", error);
      if ((error == null ? void 0 : error.statusCode) === 404 || ((_a = error == null ? void 0 : error.message) == null ? void 0 : _a.includes("not found"))) {
        common_vendor.index.showToast({ title: "当前签到任务已不存在", icon: "none" });
        clearSession();
      } else {
        common_vendor.index.showToast({ title: "获取签到状态失败，请稍后重试", icon: "none" });
      }
    }
  };
  const createCheckin = async (payload) => {
    const currentTeacherId = userStore.userInfo.pid;
    if (!currentTeacherId) {
      common_vendor.index.showToast({ title: "未获取到教师PID，请先登录", icon: "none" });
      return Promise.reject(new Error("Teacher ID not available"));
    }
    const signType = payload.method.toUpperCase();
    const requestData = {
      teacherId: String(currentTeacherId),
      classIds: payload.classIds.map((id) => String(id)),
      signType,
      signCode: payload.code || void 0
    };
    if (payload.courseId !== null) {
      requestData.courseId = String(payload.courseId);
    }
    common_vendor.index.__f__("log", "at store/checkin.ts:115", "【前端】准备发送创建签到请求:", requestData);
    try {
      const res = await api_checkin.createCheckinApi(requestData);
      common_vendor.index.__f__("log", "at store/checkin.ts:119", "【后端API返回的原始数据】", res);
      if (!res || res.length === 0) {
        common_vendor.index.__f__("error", "at store/checkin.ts:122", "【后端响应异常】返回数据为空。");
        common_vendor.index.showToast({ title: "创建失败：未获取到签到任务数据", icon: "none" });
        return Promise.reject(new Error("Invalid backend response: empty data"));
      }
      const firstTask = res[0];
      if (!firstTask || !firstTask.id) {
        common_vendor.index.__f__("error", "at store/checkin.ts:130", "【后端响应异常】第一个签到任务对象缺少关键字段。");
        common_vendor.index.showToast({ title: "创建失败：任务数据不完整", icon: "none" });
        return Promise.reject(new Error("Invalid backend response: task data incomplete"));
      }
      common_vendor.index.__f__("log", "at store/checkin.ts:135", "【创建接口】返回的签到总人数:", firstTask.totalNumber);
      const isActiveStatus = ["NOT_START", "PROCESSING"];
      session.value.isActive = isActiveStatus.includes(firstTask.status.toUpperCase());
      session.value.method = payload.method;
      session.value.signTaskId = firstTask.id;
      session.value.teacherId = String(firstTask.teacherId);
      session.value.courseId = firstTask.courseId;
      session.value.classIds = payload.classIds;
      session.value.code = firstTask.signCode;
      session.value.totalStudentCount = firstTask.totalNumber || 0;
      session.value.checkedInStudents = [];
      saveSessionToStorage();
      common_vendor.index.showToast({ title: "签到任务创建成功", icon: "success" });
      return Promise.resolve();
    } catch (error) {
      common_vendor.index.__f__("error", "at store/checkin.ts:155", "发起签到失败:", error);
      common_vendor.index.showToast({ title: "创建签到失败，请检查输入或网络", icon: "none" });
      return Promise.reject(error);
    }
  };
  const endCheckin = async () => {
    if (!session.value.signTaskId || !session.value.teacherId) {
      common_vendor.index.showToast({ title: "无活跃签到任务可结束或教师ID缺失", icon: "none" });
      return;
    }
    try {
      await api_checkin.endCheckinApi({
        signTaskId: session.value.signTaskId,
        teacherId: session.value.teacherId
      });
      common_vendor.index.__f__("log", "at store/checkin.ts:174", "【教师端】结束签到成功。");
      common_vendor.index.showToast({ title: "签到已结束", icon: "success" });
    } catch (error) {
      common_vendor.index.__f__("error", "at store/checkin.ts:177", "【教师端】调用结束签到API失败:", error);
      common_vendor.index.showToast({ title: "结束签到失败，请稍后重试", icon: "none" });
    } finally {
      clearSession();
    }
  };
  const studentFetchActiveSession = async () => {
    common_vendor.index.__f__("log", "at store/checkin.ts:188", "【学生端】1. 开始执行 studentFetchActiveSession");
    const studentOfficialNumber = userStore.userInfo.officialNumber;
    if (!studentOfficialNumber) {
      common_vendor.index.__f__("warn", "at store/checkin.ts:192", "【学生端】未获取到学生学号，无法查询活跃签到。");
      clearSession();
      return;
    }
    try {
      const studentClasses = await api_checkin.getClassByStudentApi(studentOfficialNumber);
      common_vendor.index.__f__("log", "at store/checkin.ts:199", "【学生端】获取学生班级信息成功:", studentClasses);
      if (!studentClasses || studentClasses.length === 0) {
        common_vendor.index.__f__("warn", "at store/checkin.ts:202", "【学生端】未获取到学生所在班级，无法查询活跃签到。");
        clearSession();
        return;
      }
      const studentClassId = studentClasses[0].classId;
      const records = await api_checkin.getActiveCheckinApi({ officialNumber: studentOfficialNumber });
      common_vendor.index.__f__("log", "at store/checkin.ts:210", "【学生端】API 调用成功，收到的签到记录:", records);
      if (!records || records.length === 0) {
        common_vendor.index.__f__("log", "at store/checkin.ts:213", "【学生端】没有找到活跃签到任务，清理会话。");
        clearSession();
        return;
      }
      const latestRecord = records[records.length - 1];
      const signTaskId = latestRecord.signTaskId;
      const tasks = await api_checkin.getClassCheckinDetailsApi(studentClassId);
      common_vendor.index.__f__("log", "at store/checkin.ts:223", "【学生端】获取班级签到任务详情成功，响应:", tasks);
      const activeTask = tasks.find((t) => String(t.id) === String(signTaskId) && t.status.toUpperCase() === "PROCESSING");
      if (!activeTask) {
        common_vendor.index.__f__("log", "at store/checkin.ts:227", "【学生端】未找到匹配的活跃签到任务，清理会话。");
        clearSession();
        return;
      }
      const isActiveStatus = ["NOT_START", "PROCESSING"];
      session.value.isActive = isActiveStatus.includes(activeTask.status.toUpperCase());
      session.value.signTaskId = signTaskId;
      session.value.method = activeTask.signType.toLowerCase();
      session.value.code = activeTask.signCode;
      studentHasCheckedIn.value = latestRecord.signStatus.toUpperCase() === "SIGNED";
      common_vendor.index.__f__("log", "at store/checkin.ts:242", "【学生端】签到状态更新成功，isActive:", session.value.isActive, "method:", session.value.method);
      return Promise.resolve(activeTask);
    } catch (error) {
      common_vendor.index.__f__("error", "at store/checkin.ts:245", "【学生端】X. API 调用失败，进入 catch 块", error);
      clearSession();
      common_vendor.index.showToast({ title: "获取活跃签到失败", icon: "none" });
      return Promise.reject(error);
    }
  };
  const studentSubmitCheckin = async (code) => {
    if (!session.value.signTaskId) {
      common_vendor.index.showToast({ title: "当前无签到任务", icon: "none" });
      return Promise.reject(new Error("No active checkin"));
    }
    const studentOfficialNumber = userStore.userInfo.officialNumber;
    if (!studentOfficialNumber) {
      common_vendor.index.showToast({ title: "未获取到学号，无法签到", icon: "none" });
      return Promise.reject(new Error("Student official number not available"));
    }
    try {
      const payload = {
        officialNumber: studentOfficialNumber,
        signTaskId: session.value.signTaskId,
        signCode: code,
        type: session.value.method === "number" ? "NUMBER" : "QR"
      };
      common_vendor.index.__f__("log", "at store/checkin.ts:273", "【学生端】准备提交签到:", payload);
      await api_checkin.submitCheckinApi(payload);
      common_vendor.index.showToast({ title: "签到成功！", icon: "success" });
      setStudentCheckedIn(true);
      return Promise.resolve();
    } catch (error) {
      common_vendor.index.__f__("error", "at store/checkin.ts:279", "【学生端】提交签到失败:", error);
      common_vendor.index.showToast({ title: "签到失败，请检查签到码或网络", icon: "none" });
      return Promise.reject(error);
    }
  };
  const setStudentCheckedIn = (status) => {
    studentHasCheckedIn.value = status;
  };
  const clearSession = () => {
    session.value = getInitialState();
    studentHasCheckedIn.value = false;
    common_vendor.index.removeStorageSync("activeCheckinSession");
    common_vendor.index.__f__("log", "at store/checkin.ts:293", "【checkinStore】会话状态已清理！");
  };
  const loadSessionFromStorage = () => {
    try {
      const storedSession = common_vendor.index.getStorageSync("activeCheckinSession");
      if (storedSession) {
        const parsedSession = JSON.parse(storedSession);
        if (parsedSession.isActive && parsedSession.signTaskId && parsedSession.teacherId) {
          session.value = parsedSession;
          common_vendor.index.__f__("log", "at store/checkin.ts:303", "【checkinStore】从本地存储恢复会话:", session.value);
          if (userStore.userInfo.id && parsedSession.teacherId === String(userStore.userInfo.id)) {
            fetchCheckinStatus();
          } else {
            clearSession();
            common_vendor.index.__f__("warn", "at store/checkin.ts:308", "【checkinStore】恢复的会话不属于当前登录用户或用户未登录，已清除。");
          }
          return true;
        }
      }
    } catch (e) {
      common_vendor.index.__f__("error", "at store/checkin.ts:314", "【checkinStore】加载本地存储会话失败:", e);
      common_vendor.index.removeStorageSync("activeCheckinSession");
    }
    return false;
  };
  const saveSessionToStorage = () => {
    if (session.value.isActive && session.value.signTaskId && session.value.teacherId) {
      common_vendor.index.setStorageSync("activeCheckinSession", JSON.stringify(session.value));
      common_vendor.index.__f__("log", "at store/checkin.ts:323", "【checkinStore】会话状态已保存到本地。");
    } else {
      common_vendor.index.removeStorageSync("activeCheckinSession");
    }
  };
  const $reset = () => {
    clearSession();
    common_vendor.index.__f__("log", "at store/checkin.ts:331", "【checkinStore】状态已手动重置！");
  };
  return {
    session,
    studentHasCheckedIn,
    checkedInCount,
    createCheckin,
    fetchCheckinStatus,
    endCheckin,
    studentFetchActiveSession,
    studentSubmitCheckin,
    setStudentCheckedIn,
    clearSession,
    loadSessionFromStorage,
    saveSessionToStorage,
    $reset
  };
});
exports.useCheckinStore = useCheckinStore;
//# sourceMappingURL=../../.sourcemap/mp-weixin/store/checkin.js.map
