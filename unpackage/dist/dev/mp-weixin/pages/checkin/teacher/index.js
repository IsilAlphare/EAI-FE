"use strict";
const common_vendor = require("../../../common/vendor.js");
const common_assets = require("../../../common/assets.js");
const store_checkin = require("../../../store/checkin.js");
const store_user = require("../../../store/user.js");
const api_courseClass = require("../../../api/course-class.js");
if (!Math) {
  NavBar();
}
const NavBar = () => "../../components/NavBar/NavBar.js";
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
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
    const userStore = store_user.useUserStore();
    const greetingText = common_vendor.computed(() => checkinStore.session.isActive ? "签到进行中..." : "准备开始上课啦～");
    const formattedCurrentTime = common_vendor.computed(() => {
      const now = /* @__PURE__ */ new Date();
      const year = now.getFullYear();
      const month = now.getMonth() + 1;
      const day = now.getDate();
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      return `${year}年${month}月${day}日 ${hours}:${minutes}`;
    });
    const reEnterActiveSession = () => {
      if (!checkinStore.session.isActive)
        return;
      if (checkinStore.session.method === "number") {
        common_vendor.index.navigateTo({ url: "/pages/checkin/teacher/number-setup" });
      } else {
        common_vendor.index.navigateTo({ url: "/pages/checkin/teacher/qr-active" });
      }
    };
    const endCheckinConfirm = () => {
      common_vendor.index.showModal({
        title: "确认",
        content: "确定要结束本次签到吗？",
        success: (res) => {
          if (res.confirm) {
            if (!checkinStore.session.teacherId) {
              const currentTeacherId = userStore.userInfo.id;
              if (currentTeacherId) {
                checkinStore.session.teacherId = String(currentTeacherId);
              } else {
                common_vendor.index.showToast({ title: "无法获取教师ID，请确保已登录", icon: "none" });
                return;
              }
            }
            common_vendor.index.showLoading({ title: "正在结束..." });
            checkinStore.endCheckin().finally(() => {
              common_vendor.index.hideLoading();
            });
          }
        }
      });
    };
    const courses = common_vendor.ref([]);
    const loadingCourses = common_vendor.ref(false);
    const selectedCourseIndex = common_vendor.ref(-1);
    const selectedCourse = common_vendor.computed(() => {
      return selectedCourseIndex.value !== -1 ? courses.value[selectedCourseIndex.value] : null;
    });
    const selectedCourseClasses = common_vendor.ref([]);
    const loadingClasses = common_vendor.ref(false);
    const selectedClassIds = common_vendor.ref([]);
    const selectedClassNames = common_vendor.computed(() => {
      return selectedClassIds.value.map((id) => {
        const cls = selectedCourseClasses.value.find((c) => c.classId === id);
        return cls ? cls.className : "";
      }).filter((name) => name !== "");
    });
    const checkinDurations = common_vendor.ref(["不限时长", "5分钟", "10分钟", "15分钟", "20分钟", "30分钟"]);
    const selectedDurationIndex = common_vendor.ref(0);
    const checkinMethods = common_vendor.ref(["二维码签到", "数字签到"]);
    const selectedMethodIndex = common_vendor.ref(0);
    const isNavigating = common_vendor.ref(false);
    const isClassSelected = (classId) => {
      return selectedClassIds.value.includes(classId);
    };
    const isFormValid = common_vendor.computed(() => {
      return selectedClassIds.value.length > 0 && selectedMethodIndex.value !== -1;
    });
    const fetchCoursesAndClasses = async () => {
      const teacherPid = userStore.userInfo.pid;
      if (!teacherPid) {
        common_vendor.index.showToast({ title: "未获取到教师PID，请先登录", icon: "none" });
        setTimeout(() => common_vendor.index.reLaunch({ url: "/pages/login/index" }), 1500);
        return;
      }
      loadingCourses.value = true;
      try {
        const fetchedCourses = await api_courseClass.getAllCoursesForTeacherApi(String(teacherPid));
        courses.value = fetchedCourses;
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/checkin/teacher/index.vue:240", "获取教师课程失败:", error);
        common_vendor.index.showToast({ title: "获取课程失败，请稍后重试", icon: "none" });
      } finally {
        loadingCourses.value = false;
      }
    };
    const onCourseChange = async (e) => {
      const newIndex = parseInt(e.detail.value, 10);
      if (newIndex >= 0 && newIndex < courses.value.length) {
        selectedCourseIndex.value = newIndex;
        selectedClassIds.value = [];
        const course = selectedCourse.value;
        if (course) {
          loadingClasses.value = true;
          try {
            const classes = await api_courseClass.getClassesByCourseIdApi(course.courseId);
            selectedCourseClasses.value = classes;
          } catch (error) {
            common_vendor.index.__f__("error", "at pages/checkin/teacher/index.vue:260", "获取班级列表失败:", error);
            selectedCourseClasses.value = [];
            common_vendor.index.showToast({ title: "获取班级失败，请稍后重试", icon: "none" });
          } finally {
            loadingClasses.value = false;
          }
        } else {
          selectedCourseClasses.value = [];
        }
      } else {
        selectedCourseIndex.value = -1;
        selectedCourseClasses.value = [];
        selectedClassIds.value = [];
      }
    };
    const toggleClassSelection = (classId) => {
      if (!selectedCourse.value && courses.value.length > 0) {
        common_vendor.index.showToast({ title: "请先选择课程", icon: "none" });
        return;
      }
      if (selectedCourseClasses.value.length === 0 && !loadingClasses.value) {
        common_vendor.index.showToast({ title: "当前课程暂无班级可供选择", icon: "none" });
        return;
      }
      const index = selectedClassIds.value.indexOf(classId);
      if (index > -1) {
        selectedClassIds.value.splice(index, 1);
      } else {
        selectedClassIds.value.push(classId);
      }
    };
    const onDurationChange = (e) => {
      selectedDurationIndex.value = parseInt(e.detail.value, 10);
    };
    const onMethodChange = (index) => {
      if (index === 0) {
        common_vendor.index.showToast({ title: "二维码签到暂时无法使用", icon: "none" });
        return;
      }
      selectedMethodIndex.value = index;
    };
    const navigateToSetup = () => {
      if (!isFormValid.value) {
        common_vendor.index.showToast({ title: "请选择班级和签到方式", icon: "none" });
        return;
      }
      isNavigating.value = true;
      common_vendor.index.showLoading({ title: "跳转中..." });
      const methodType = checkinMethods.value[selectedMethodIndex.value] === "数字签到" ? "number" : "qr";
      const courseId = selectedCourse.value ? selectedCourse.value.courseId : null;
      const classIds = selectedClassIds.value.map((id) => String(id));
      const teacherId = userStore.userInfo.pid;
      const timeInMinutes = selectedDurationIndex.value === 0 ? null : parseInt(checkinDurations.value[selectedDurationIndex.value], 10);
      const params = {
        courseId,
        classIds: classIds.join(","),
        teacherId,
        method: methodType,
        time: timeInMinutes
      };
      const targetUrl = methodType === "number" ? `/pages/checkin/teacher/number-setup?courseId=${params.courseId}&classIds=${params.classIds}&teacherId=${params.teacherId}&time=${params.time}&method=${params.method}` : `/pages/checkin/teacher/qr-active?courseId=${params.courseId}&classIds=${params.classIds}&teacherId=${params.teacherId}&time=${params.time}&method=${params.method}`;
      common_vendor.index.__f__("log", "at pages/checkin/teacher/index.vue:335", "【前端】准备跳转的URL:", targetUrl);
      common_vendor.index.__f__("log", "at pages/checkin/teacher/index.vue:336", "【前端】传递的参数对象:", params);
      common_vendor.index.navigateTo({
        url: targetUrl,
        success: () => {
          common_vendor.index.hideLoading();
          isNavigating.value = false;
        },
        fail: (err) => {
          common_vendor.index.__f__("error", "at pages/checkin/teacher/index.vue:345", "跳转失败:", err);
          common_vendor.index.hideLoading();
          isNavigating.value = false;
          common_vendor.index.showToast({ title: "跳转失败，请稍后重试", icon: "none" });
        }
      });
    };
    const timer = common_vendor.ref(null);
    common_vendor.onLoad(() => {
      if (!checkinStore.session.isActive) {
        fetchCoursesAndClasses();
      }
    });
    common_vendor.onShow(() => {
      checkinStore.loadSessionFromStorage();
      const currentTeacherPid = userStore.userInfo.pid;
      if (checkinStore.session.isActive && checkinStore.session.signTaskId) {
        if (!checkinStore.session.teacherId && currentTeacherPid) {
          checkinStore.session.teacherId = String(currentTeacherPid);
        }
        if (checkinStore.session.teacherId === String(currentTeacherPid)) {
          checkinStore.fetchCheckinStatus();
          if (timer.value) {
            clearInterval(timer.value);
          }
          timer.value = setInterval(() => {
            checkinStore.fetchCheckinStatus();
          }, 5e3);
        } else {
          checkinStore.clearSession();
          if (timer.value) {
            clearInterval(timer.value);
          }
          common_vendor.index.showToast({ title: "签到会话无效或已过期，请重新发起", icon: "none" });
        }
      } else {
        if (timer.value) {
          clearInterval(timer.value);
        }
      }
    });
    common_vendor.onHide(() => {
      if (timer.value) {
        clearInterval(timer.value);
        timer.value = null;
      }
      checkinStore.saveSessionToStorage();
    });
    common_vendor.onUnmounted(() => {
      if (timer.value) {
        clearInterval(timer.value);
      }
      checkinStore.saveSessionToStorage();
    });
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
        j: common_vendor.unref(checkinStore).remainingTime !== null
      }, common_vendor.unref(checkinStore).remainingTime !== null ? {
        k: common_vendor.t(common_vendor.unref(checkinStore).formattedRemainingTime)
      } : {}, {
        l: common_vendor.t(common_vendor.unref(checkinStore).checkedInCount),
        m: common_vendor.t(common_vendor.unref(checkinStore).session.totalStudentCount),
        n: common_vendor.t(common_vendor.unref(checkinStore).checkedInCount),
        o: common_vendor.unref(checkinStore).checkedInCount > 0
      }, common_vendor.unref(checkinStore).checkedInCount > 0 ? {
        p: common_vendor.f(common_vendor.unref(checkinStore).session.checkedInStudents, (s, k0, i0) => {
          return {
            a: common_vendor.t(s.studentName),
            b: s.studentId
          };
        })
      } : {}, {
        q: common_vendor.o(endCheckinConfirm)
      }) : common_vendor.e({
        r: common_vendor.f(checkinMethods.value, (method, index, i0) => {
          return {
            a: common_vendor.t(method),
            b: index,
            c: common_vendor.n({
              "active": selectedMethodIndex.value === index,
              "disabled": index === 0
            }),
            d: common_vendor.o(($event) => onMethodChange(index), index)
          };
        }),
        s: loadingCourses.value
      }, loadingCourses.value ? {} : courses.value.length === 0 && !loadingCourses.value ? {} : {
        v: common_vendor.t(selectedCourse.value ? selectedCourse.value.courseName : "请选择课程")
      }, {
        t: courses.value.length === 0 && !loadingCourses.value,
        w: common_vendor.o(onCourseChange),
        x: selectedCourseIndex.value,
        y: courses.value,
        z: loadingCourses.value,
        A: courses.value.length === 0 && !loadingCourses.value
      }, courses.value.length === 0 && !loadingCourses.value ? {} : {}, {
        B: selectedCourse.value || courses.value.length === 0
      }, selectedCourse.value || courses.value.length === 0 ? common_vendor.e({
        C: loadingClasses.value
      }, loadingClasses.value ? {} : {}, {
        D: selectedCourseClasses.value.length === 0 && selectedCourse.value || courses.value.length > 0 && selectedCourseClasses.value.length === 0
      }, selectedCourseClasses.value.length === 0 && selectedCourse.value || courses.value.length > 0 && selectedCourseClasses.value.length === 0 ? {} : courses.value.length === 0 && !loadingCourses.value ? {} : {}, {
        E: courses.value.length === 0 && !loadingCourses.value,
        F: common_vendor.f(selectedCourseClasses.value, (cls, k0, i0) => {
          return {
            a: common_vendor.t(cls.className),
            b: cls.classId,
            c: common_vendor.n({
              "checked": isClassSelected(cls.classId)
            }),
            d: common_vendor.o(($event) => toggleClassSelection(cls.classId), cls.classId)
          };
        }),
        G: selectedClassIds.value.length > 0
      }, selectedClassIds.value.length > 0 ? {
        H: common_vendor.t(selectedClassNames.value.join(", "))
      } : {}) : {}, {
        I: common_vendor.t(checkinDurations.value[selectedDurationIndex.value]),
        J: common_vendor.o(onDurationChange),
        K: selectedDurationIndex.value,
        L: checkinDurations.value,
        M: common_vendor.t(isNavigating.value ? "准备跳转..." : "确定开始签到"),
        N: !isFormValid.value || isNavigating.value,
        O: common_vendor.o(navigateToSetup)
      }), {
        P: common_vendor.s(contentWrapperStyle.value)
      });
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-1908beae"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/checkin/teacher/index.js.map
