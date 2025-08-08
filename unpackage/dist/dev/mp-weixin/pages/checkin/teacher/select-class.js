"use strict";
const common_vendor = require("../../../common/vendor.js");
const store_user = require("../../../store/user.js");
const api_courseClass = require("../../../api/course-class.js");
if (!Math) {
  NavBar();
}
const NavBar = () => "../../components/NavBar/NavBar.js";
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "select-class",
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
    const userStore = store_user.useUserStore();
    const courses = common_vendor.ref([]);
    const loadingCourses = common_vendor.ref(false);
    const selectedCourseIndex = common_vendor.ref(-1);
    const selectedCourse = common_vendor.computed(() => {
      return selectedCourseIndex.value !== -1 ? courses.value[selectedCourseIndex.value] : null;
    });
    const selectedCourseClasses = common_vendor.ref([]);
    const loadingClasses = common_vendor.ref(false);
    const selectedClassIds = common_vendor.ref([]);
    const onCourseChange = async (e) => {
      const newIndex = parseInt(e.detail.value, 10);
      if (newIndex === selectedCourseIndex.value)
        return;
      selectedCourseIndex.value = newIndex;
      selectedClassIds.value = [];
      const course = selectedCourse.value;
      if (course) {
        loadingClasses.value = true;
        try {
          const classes = await api_courseClass.getClassesByCourseIdApi(course.courseId);
          selectedCourseClasses.value = classes;
        } catch (error) {
          common_vendor.index.__f__("error", "at pages/checkin/teacher/select-class.vue:107", "获取班级列表失败:", error);
          selectedCourseClasses.value = [];
          common_vendor.index.showToast({ title: "获取班级失败，请稍后重试", icon: "none" });
        } finally {
          loadingClasses.value = false;
        }
      } else {
        selectedCourseClasses.value = [];
      }
    };
    const isClassSelected = (classId) => {
      return selectedClassIds.value.includes(classId);
    };
    const toggleClassSelection = (classId) => {
      const index = selectedClassIds.value.indexOf(classId);
      if (index > -1) {
        selectedClassIds.value.splice(index, 1);
      } else {
        selectedClassIds.value.push(classId);
      }
    };
    const goToSelectMethod = () => {
      if (!selectedCourse.value || selectedClassIds.value.length === 0) {
        common_vendor.index.showToast({ title: "请选择课程和至少一个班级", icon: "none" });
        return;
      }
      common_vendor.index.navigateTo({
        url: `/pages/checkin/teacher/select-method?courseId=${selectedCourse.value.courseId}&classIds=${selectedClassIds.value.join(",")}`
      });
    };
    common_vendor.onLoad(async () => {
      const teacherId = userStore.userInfo.id;
      if (!teacherId) {
        common_vendor.index.showToast({ title: "未获取到教师ID，请先登录", icon: "none" });
        setTimeout(() => common_vendor.index.reLaunch({ url: "/pages/login/index" }), 1500);
        return;
      }
      loadingCourses.value = true;
      try {
        const fetchedCourses = await api_courseClass.getAllCoursesForTeacherApi(String(teacherId));
        courses.value = fetchedCourses;
        if (courses.value.length > 0) {
          selectedCourseIndex.value = 0;
          await onCourseChange({ detail: { value: 0 } });
        } else {
          selectedCourseClasses.value = [];
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/checkin/teacher/select-class.vue:170", "获取教师课程失败:", error);
        common_vendor.index.showToast({ title: "获取课程失败，请稍后重试", icon: "none" });
      } finally {
        loadingCourses.value = false;
      }
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.sr(navBarRef, "99a29a86-0", {
          "k": "navBarRef"
        }),
        b: common_vendor.p({
          title: "选择签到班级",
          showBack: true
        }),
        c: loadingCourses.value
      }, loadingCourses.value ? {} : courses.value.length === 0 && !loadingCourses.value ? {} : {
        e: common_vendor.t(selectedCourse.value ? selectedCourse.value.courseName : "请选择课程")
      }, {
        d: courses.value.length === 0 && !loadingCourses.value,
        f: common_vendor.o(onCourseChange),
        g: selectedCourseIndex.value,
        h: courses.value,
        i: loadingCourses.value,
        j: courses.value.length === 0 && !loadingCourses.value
      }, courses.value.length === 0 && !loadingCourses.value ? {} : {}, {
        k: selectedCourse.value
      }, selectedCourse.value ? common_vendor.e({
        l: loadingClasses.value
      }, loadingClasses.value ? {} : selectedCourseClasses.value.length === 0 && !loadingClasses.value ? {} : {}, {
        m: selectedCourseClasses.value.length === 0 && !loadingClasses.value,
        n: common_vendor.f(selectedCourseClasses.value, (cls, k0, i0) => {
          return common_vendor.e({
            a: common_vendor.t(cls.className),
            b: isClassSelected(cls.classId)
          }, isClassSelected(cls.classId) ? {} : {}, {
            c: cls.classId,
            d: common_vendor.n({
              "selected": isClassSelected(cls.classId)
            }),
            e: common_vendor.o(($event) => toggleClassSelection(cls.classId), cls.classId)
          });
        })
      }) : {}, {
        o: !selectedCourse.value || selectedClassIds.value.length === 0 || loadingCourses.value || loadingClasses.value,
        p: common_vendor.o(goToSelectMethod),
        q: common_vendor.s(contentWrapperStyle.value)
      });
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-99a29a86"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/checkin/teacher/select-class.js.map
