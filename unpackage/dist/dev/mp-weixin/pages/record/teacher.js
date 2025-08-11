"use strict";
const common_vendor = require("../../common/vendor.js");
const store_user = require("../../store/user.js");
const api_checkin = require("../../api/checkin.js");
if (!Math) {
  NavBar();
}
const NavBar = () => "../components/NavBar/NavBar.js";
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "teacher",
  setup(__props) {
    const navHeight = common_vendor.ref(88);
    const navBarRef = common_vendor.ref(null);
    const userStore = store_user.useUserStore();
    const loading = common_vendor.ref(false);
    const coursesWithClasses = common_vendor.ref([]);
    common_vendor.ref(null);
    common_vendor.onMounted(async () => {
      var _a;
      await common_vendor.nextTick$1();
      navHeight.value = ((_a = navBarRef.value) == null ? void 0 : _a.totalNavHeight.value) || 88;
      common_vendor.watch(() => {
        var _a2;
        return (_a2 = navBarRef.value) == null ? void 0 : _a2.totalNavHeight.value;
      }, (val) => {
        if (val)
          navHeight.value = val;
      }, { immediate: true });
      if (userStore.isLoggedIn && userStore.userInfo.role === "TEACHER") {
        loading.value = true;
        await fetchTeacherCourses();
        loading.value = false;
      }
    });
    const fetchTeacherCourses = async () => {
      const teacherId = userStore.userInfo.pid;
      if (!teacherId)
        return;
      try {
        const courses = await api_checkin.getAllTeacherCoursesApi(teacherId);
        coursesWithClasses.value = courses.map((course) => ({
          ...course,
          classes: [],
          // 预留一个空数组来存放班级
          expanded: false
          // 控制收起展开状态
        }));
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/record/teacher.vue:70", "获取教师课程失败:", error);
        common_vendor.index.showToast({ title: "获取课程失败", icon: "none" });
      }
    };
    const toggleExpand = async (courseId) => {
      const course = coursesWithClasses.value.find((c) => c.courseId === courseId);
      if (course) {
        course.expanded = !course.expanded;
        if (course.expanded && course.classes.length === 0) {
          try {
            const classes = await api_checkin.getClassesByCourseIdApi(courseId);
            course.classes = classes;
          } catch (error) {
            common_vendor.index.__f__("error", "at pages/record/teacher.vue:85", "获取班级列表失败:", error);
            common_vendor.index.showToast({ title: "获取班级失败", icon: "none" });
          }
        }
      }
    };
    const navigateToClassDetails = (classId) => {
      common_vendor.index.navigateTo({
        url: `/pages/record/teacher-class-details?classId=${classId}`
      });
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.sr(navBarRef, "d3091b11-0", {
          "k": "navBarRef"
        }),
        b: common_vendor.p({
          title: "教师签到记录",
          showBack: true
        }),
        c: loading.value
      }, loading.value ? {} : coursesWithClasses.value.length > 0 ? {
        e: common_vendor.f(coursesWithClasses.value, (course, k0, i0) => {
          return common_vendor.e({
            a: common_vendor.t(course.courseName),
            b: course.expanded ? 1 : "",
            c: common_vendor.o(($event) => toggleExpand(course.courseId), course.courseId),
            d: course.expanded
          }, course.expanded ? {
            e: common_vendor.f(course.classes, (cls, k1, i1) => {
              return {
                a: common_vendor.t(cls.className),
                b: cls.classId,
                c: common_vendor.o(($event) => navigateToClassDetails(cls.classId), cls.classId)
              };
            })
          } : {}, {
            f: course.courseId
          });
        })
      } : {}, {
        d: coursesWithClasses.value.length > 0
      });
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-d3091b11"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/record/teacher.js.map
