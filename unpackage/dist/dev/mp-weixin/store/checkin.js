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
    checkedInStudents: [],
    endTime: null
  });
  const getInitialStudentState = () => false;
  const session = common_vendor.ref(getInitialState());
  const studentHasCheckedIn = common_vendor.ref(getInitialStudentState());
  const remainingTime = common_vendor.ref(null);
  const userStore = store_user.useUserStore();
  const checkedInCount = common_vendor.computed(() => session.value.checkedInStudents.length);
  const formattedRemainingTime = common_vendor.computed(() => {
    if (remainingTime.value === null || remainingTime.value <= 0) {
      return "签到已结束";
    }
    const minutes = Math.floor(remainingTime.value / 60);
    const seconds = remainingTime.value % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  });
  let countdownInterval = null;
  const startCountdown = () => {
    stopCountdown();
    if (session.value.endTime) {
      const endTime = new Date(session.value.endTime).getTime();
      countdownInterval = setInterval(() => {
        const now = Date.now();
        const diff = Math.max(0, Math.floor((endTime - now) / 1e3));
        remainingTime.value = diff;
        if (diff <= 0) {
          clearInterval(countdownInterval);
          countdownInterval = null;
          clearSession();
        }
      }, 1e3);
    } else {
      remainingTime.value = null;
    }
  };
  const stopCountdown = () => {
    if (countdownInterval !== null) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
  };
  const fetchCheckinStatus = async () => {
    var _a;
    if (!session.value.isActive || !session.value.signTaskId) {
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
      session.value.endTime = res.endTime;
      if (session.value.endTime) {
        startCountdown();
      } else {
        stopCountdown();
      }
      if (!session.value.isActive) {
        clearSession();
      }
    } catch (error) {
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
      signCode: payload.method === "qr" ? "0000" : payload.code || void 0,
      time: payload.time
    };
    if (payload.courseId !== null) {
      requestData.courseId = String(payload.courseId);
    }
    try {
      const res = await api_checkin.createCheckinApi(requestData);
      if (!res || res.length === 0) {
        common_vendor.index.showToast({ title: "创建失败：未获取到签到任务数据", icon: "none" });
        return Promise.reject(new Error("Invalid backend response: empty data"));
      }
      const firstTask = res[0];
      if (!firstTask || !firstTask.id) {
        common_vendor.index.showToast({ title: "创建失败：任务数据不完整", icon: "none" });
        return Promise.reject(new Error("Invalid backend response: task data incomplete"));
      }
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
      session.value.endTime = firstTask.endTime;
      if (session.value.endTime) {
        startCountdown();
      }
      saveSessionToStorage();
      common_vendor.index.showToast({ title: "签到任务创建成功", icon: "success" });
      return Promise.resolve();
    } catch (error) {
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
      common_vendor.index.showToast({ title: "签到已结束", icon: "success" });
    } catch (error) {
      common_vendor.index.showToast({ title: "结束签到失败，请稍后重试", icon: "none" });
    } finally {
      clearSession();
    }
  };
  const teacherFetchActiveSession = async () => {
    const hasLoaded = loadSessionFromStorage();
    if (hasLoaded && session.value.isActive) {
      if (session.value.endTime) {
        startCountdown();
      }
      return;
    }
    const teacherId = userStore.userInfo.pid;
    if (!teacherId) {
      clearSession();
      return;
    }
    try {
      const tasks = await api_checkin.getAllTeacherCheckinTasksApi(teacherId);
      if (!tasks || tasks.length === 0) {
        clearSession();
        return;
      }
      const isActiveStatus = ["NOT_START", "PROCESSING"];
      const activeTask = tasks.find((t) => isActiveStatus.includes(t.status.toUpperCase()));
      if (activeTask) {
        session.value.isActive = true;
        session.value.signTaskId = activeTask.id;
        session.value.teacherId = String(activeTask.teacherId);
        session.value.courseId = activeTask.courseId;
        session.value.classIds = activeTask.classIds ? activeTask.classIds.split(",").map((id) => isNaN(Number(id)) ? id : Number(id)) : [];
        session.value.method = activeTask.signType.toLowerCase();
        session.value.code = activeTask.signCode;
        session.value.totalStudentCount = activeTask.totalNumber || 0;
        session.value.endTime = activeTask.endTime;
        if (session.value.endTime) {
          startCountdown();
        }
        fetchCheckinStatus();
        saveSessionToStorage();
      } else {
        clearSession();
      }
    } catch (error) {
      clearSession();
      common_vendor.index.showToast({ title: "查询活跃签到失败，请稍后重试", icon: "none" });
    }
  };
  const studentFetchActiveSession = async () => {
    const studentOfficialNumber = userStore.userInfo.officialNumber;
    if (!studentOfficialNumber) {
      clearSession();
      return;
    }
    try {
      const records = await api_checkin.getActiveCheckinApi({ officialNumber: studentOfficialNumber });
      const latestRecord = records[records.length - 1];
      if (!latestRecord || latestRecord.signStatus.toUpperCase() !== "NOT_SIGNED") {
        clearSession();
        return;
      }
      const signTaskId = latestRecord.signTaskId;
      const studentClasses = await api_checkin.getClassByStudentApi(studentOfficialNumber);
      const studentClass = studentClasses.find((cls) => String(cls.classId) === String(latestRecord.classId));
      if (!studentClass) {
        clearSession();
        return;
      }
      const studentClassId = studentClass.classId;
      const tasks = await api_checkin.getClassCheckinDetailsApi(studentClassId);
      const activeTask = tasks.find((t) => String(t.id) === String(signTaskId) && t.status.toUpperCase() === "PROCESSING");
      if (!activeTask) {
        clearSession();
        return;
      }
      const isActiveStatus = ["NOT_START", "PROCESSING"];
      session.value.isActive = isActiveStatus.includes(activeTask.status.toUpperCase());
      if (session.value.isActive) {
        session.value.signTaskId = signTaskId;
        const isNumberCheckin = activeTask.signType && activeTask.signType.toUpperCase() === "NUMBER";
        session.value.method = isNumberCheckin ? "number" : "qr";
        session.value.code = activeTask.signCode;
        session.value.endTime = activeTask.endTime;
        if (session.value.endTime) {
          startCountdown();
        }
      } else {
        clearSession();
      }
      studentHasCheckedIn.value = latestRecord.signStatus.toUpperCase() === "SIGNED";
      return Promise.resolve(activeTask);
    } catch (error) {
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
      await api_checkin.submitCheckinApi(payload);
      common_vendor.index.showToast({ title: "签到成功！", icon: "success" });
      setStudentCheckedIn(true);
      return Promise.resolve();
    } catch (error) {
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
    stopCountdown();
    common_vendor.index.removeStorageSync("activeCheckinSession");
  };
  const loadSessionFromStorage = () => {
    try {
      const storedSession = common_vendor.index.getStorageSync("activeCheckinSession");
      if (storedSession) {
        const parsedSession = JSON.parse(storedSession);
        if (parsedSession.isActive && parsedSession.signTaskId && parsedSession.teacherId) {
          if (userStore.userInfo.pid && parsedSession.teacherId === String(userStore.userInfo.pid)) {
            session.value = parsedSession;
            return true;
          } else {
            common_vendor.index.removeStorageSync("activeCheckinSession");
          }
        }
      }
    } catch (e) {
      common_vendor.index.removeStorageSync("activeCheckinSession");
    }
    return false;
  };
  const saveSessionToStorage = () => {
    if (session.value.isActive && session.value.signTaskId && session.value.teacherId) {
      common_vendor.index.setStorageSync("activeCheckinSession", JSON.stringify(session.value));
    } else {
      common_vendor.index.removeStorageSync("activeCheckinSession");
    }
  };
  const resetStudentStatus = () => {
    studentHasCheckedIn.value = getInitialStudentState();
  };
  const $reset = () => {
    clearSession();
  };
  common_vendor.onUnmounted(() => {
    stopCountdown();
  });
  return {
    session,
    studentHasCheckedIn,
    checkedInCount,
    formattedRemainingTime,
    remainingTime,
    startCountdown,
    stopCountdown,
    createCheckin,
    fetchCheckinStatus,
    endCheckin,
    studentFetchActiveSession,
    studentSubmitCheckin,
    teacherFetchActiveSession,
    setStudentCheckedIn,
    clearSession,
    loadSessionFromStorage,
    saveSessionToStorage,
    resetStudentStatus,
    $reset
  };
});
exports.useCheckinStore = useCheckinStore;
//# sourceMappingURL=../../.sourcemap/mp-weixin/store/checkin.js.map
