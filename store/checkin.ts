// src/store/checkin.ts
import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { useUserStore } from './user';
import {
  createCheckinApi,
  getClassCheckinDetailsApi,
  getCheckinStatusApi,
  endCheckinApi,
  getActiveCheckinApi,
  submitCheckinApi,
  CreateCheckinResponse,
  getClassByStudentApi, // 【新增】
} from '@/api/checkin';

interface SessionState {
  isActive: boolean;
  signTaskId: string | number | null;
  teacherId: string | null;
  courseId: string | number | null;
  classIds: Array<string | number>;
  method: 'qr' | 'number' | null;
  code: string | null;
  totalStudentCount: number;
  checkedInStudents: Array<{ studentId: string; studentName: string }>;
}

export const useCheckinStore = defineStore('checkin', () => {
  const getInitialState = (): SessionState => ({
    isActive: false,
    signTaskId: null,
    teacherId: null,
    courseId: null,
    classIds: [],
    method: null,
    code: null,
    totalStudentCount: 0,
    checkedInStudents: [],
  });

  const getInitialStudentState = () => false;

  const session = ref<SessionState>(getInitialState());
  const studentHasCheckedIn = ref(getInitialStudentState());

  const userStore = useUserStore();

  const checkedInCount = computed(() => session.value.checkedInStudents.length);
  
  /**
   * 【教师端】获取签到状态（轮询用）
   */
  const fetchCheckinStatus = async () => {
    if (!session.value.isActive || !session.value.signTaskId) {
      console.warn('【教师端】无活跃签到任务ID，跳过获取签到状态。');
      return;
    }
    try {
      const res = await getCheckinStatusApi(session.value.signTaskId as string | number);
      
      const backendStatus = res.status.toUpperCase();
      const isActiveStatus = ['NOT_START', 'PROCESSING'];
      session.value.isActive = isActiveStatus.includes(backendStatus);
      
      session.value.code = res.signCode;
      session.value.method = res.signType ? res.signType.toLowerCase() as 'number' | 'qr' : 'number';
      session.value.totalStudentCount = res.totalNumber || 0;
      session.value.checkedInStudents = res.signRecords
        .filter(record => record.signStatus.toUpperCase() === 'SIGNED')
        .map(record => ({ studentId: record.officialNumber, studentName: record.studentName }));
      
      if (!session.value.isActive) {
        console.log('【教师端】签到已结束或非活跃，重置前端状态。');
        clearSession();
      }
    } catch (error: any) {
      console.error('【教师端】获取签到状态 API 失败:', error);
      if (error?.statusCode === 404 || error?.message?.includes('not found')) {
        uni.showToast({ title: '当前签到任务已不存在', icon: 'none' });
        clearSession();
      } else {
        uni.showToast({ title: '获取签到状态失败，请稍后重试', icon: 'none' });
      }
    }
  };

  /**
   * 【教师端】创建签到任务
   */
  const createCheckin = async (payload: {
    method: 'qr' | 'number';
    code?: string | null;
    teacherId: string;
    courseId: string | number | null;
    classIds: Array<string | number>;
  }) => {
    const currentTeacherId = userStore.userInfo.pid;
    if (!currentTeacherId) {
      uni.showToast({ title: '未获取到教师PID，请先登录', icon: 'none' });
      return Promise.reject(new Error('Teacher ID not available'));
    }

    const signType: 'NUMBER' | 'QR' = payload.method.toUpperCase() as 'NUMBER' | 'QR';

    const requestData: any = {
      teacherId: String(currentTeacherId),
      classIds: payload.classIds.map(id => String(id)),
      signType: signType,
      signCode: payload.code || undefined,
    };
    if (payload.courseId !== null) {
        requestData.courseId = String(payload.courseId);
    }
    
    console.log('【前端】准备发送创建签到请求:', requestData);

    try {
      const res: CreateCheckinResponse = await createCheckinApi(requestData);
      console.log('【后端API返回的原始数据】', res);

      if (!res || res.length === 0) {
        console.error('【后端响应异常】返回数据为空。');
        uni.showToast({ title: '创建失败：未获取到签到任务数据', icon: 'none' });
        return Promise.reject(new Error('Invalid backend response: empty data'));
      }
      
      const firstTask = res[0];
      
      if (!firstTask || !firstTask.id) {
          console.error('【后端响应异常】第一个签到任务对象缺少关键字段。');
          uni.showToast({ title: '创建失败：任务数据不完整', icon: 'none' });
          return Promise.reject(new Error('Invalid backend response: task data incomplete'));
      }
      
      console.log('【创建接口】返回的签到总人数:', firstTask.totalNumber);
      
      const isActiveStatus = ['NOT_START', 'PROCESSING'];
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

      uni.showToast({ title: '签到任务创建成功', icon: 'success' });
      return Promise.resolve();
    } catch (error) {
      console.error('发起签到失败:', error);
      uni.showToast({ title: '创建签到失败，请检查输入或网络', icon: 'none' });
      return Promise.reject(error);
    }
  };

  /**
   * 【教师端】结束签到
   */
  const endCheckin = async () => {
    if (!session.value.signTaskId || !session.value.teacherId) {
      uni.showToast({ title: '无活跃签到任务可结束或教师ID缺失', icon: 'none' });
      return;
    }
    try {
      await endCheckinApi({
        signTaskId: session.value.signTaskId as string | number,
        teacherId: session.value.teacherId!,
      });
      console.log('【教师端】结束签到成功。');
      uni.showToast({ title: '签到已结束', icon: 'success' });
    } catch (error) {
      console.error('【教师端】调用结束签到API失败:', error);
      uni.showToast({ title: '结束签到失败，请稍后重试', icon: 'none' });
    } finally {
      clearSession();
    }
  };
  
  /**
   * 【学生端】获取活跃签到任务
   */
  const studentFetchActiveSession = async () => {
    console.log('【学生端】1. 开始执行 studentFetchActiveSession');
    const studentOfficialNumber = userStore.userInfo.officialNumber;
    
    if (!studentOfficialNumber) {
        console.warn('【学生端】未获取到学生学号，无法查询活跃签到。');
        clearSession();
        return;
    }
    try {
      // 第一步：查询学生加入的班级信息
      const studentClasses = await getClassByStudentApi(studentOfficialNumber);
      console.log('【学生端】获取学生班级信息成功:', studentClasses);

      if (!studentClasses || studentClasses.length === 0) {
          console.warn('【学生端】未获取到学生所在班级，无法查询活跃签到。');
          clearSession();
          return;
      }
      const studentClassId = studentClasses[0].classId; // 假设学生只在一个班级
      
      // 第二步：获取学生的签到记录列表
      const records = await getActiveCheckinApi({officialNumber: studentOfficialNumber});
      console.log('【学生端】API 调用成功，收到的签到记录:', records);

      if (!records || records.length === 0) {
          console.log('【学生端】没有找到活跃签到任务，清理会话。');
          clearSession();
          return;
      }
      
      const latestRecord = records[records.length - 1];
      const signTaskId = latestRecord.signTaskId;

      // 第三步：从班级签到任务列表中找到匹配的活跃任务
      const tasks = await getClassCheckinDetailsApi(studentClassId);
      console.log('【学生端】获取班级签到任务详情成功，响应:', tasks);
      
      const activeTask = tasks.find(t => String(t.id) === String(signTaskId) && t.status.toUpperCase() === 'PROCESSING');
      if (!activeTask) {
          console.log('【学生端】未找到匹配的活跃签到任务，清理会话。');
          clearSession();
          return;
      }

      const isActiveStatus = ['NOT_START', 'PROCESSING'];
      session.value.isActive = isActiveStatus.includes(activeTask.status.toUpperCase());
      
      session.value.signTaskId = signTaskId;
      session.value.method = activeTask.signType.toLowerCase() as 'number' | 'qr';
      session.value.code = activeTask.signCode;

      // 检查学生是否已经签到
      studentHasCheckedIn.value = latestRecord.signStatus.toUpperCase() === 'SIGNED';
      
      console.log('【学生端】签到状态更新成功，isActive:', session.value.isActive, 'method:', session.value.method);
      return Promise.resolve(activeTask);
    } catch (error) {
      console.error('【学生端】X. API 调用失败，进入 catch 块', error);
      clearSession();
      uni.showToast({ title: '获取活跃签到失败', icon: 'none' });
      return Promise.reject(error);
    }
  };

  /**
   * 【学生端】提交签到
   * @param code 签到码
   */
  const studentSubmitCheckin = async (code: string) => {
      if (!session.value.signTaskId) {
        uni.showToast({ title: '当前无签到任务', icon: 'none' });
        return Promise.reject(new Error('No active checkin'));
      }
      const studentOfficialNumber = userStore.userInfo.officialNumber;
      if (!studentOfficialNumber) {
          uni.showToast({ title: '未获取到学号，无法签到', icon: 'none' });
          return Promise.reject(new Error('Student official number not available'));
      }
      try {
        const payload = {
          officialNumber: studentOfficialNumber,
          signTaskId: session.value.signTaskId as string | number,
          signCode: code,
          type: session.value.method === 'number' ? 'NUMBER' : 'QR' as string
        };
        console.log('【学生端】准备提交签到:', payload);
        await submitCheckinApi(payload);
        uni.showToast({ title: '签到成功！', icon: 'success' });
        setStudentCheckedIn(true);
        return Promise.resolve();
      } catch (error) {
        console.error('【学生端】提交签到失败:', error);
        uni.showToast({ title: '签到失败，请检查签到码或网络', icon: 'none' });
        return Promise.reject(error);
      }
    };
  
  const setStudentCheckedIn = (status: boolean) => {
    studentHasCheckedIn.value = status;
  };
  
  const clearSession = () => {
    session.value = getInitialState();
    studentHasCheckedIn.value = false;
    uni.removeStorageSync('activeCheckinSession');
    console.log('【checkinStore】会话状态已清理！');
  };
  
  const loadSessionFromStorage = () => {
    try {
      const storedSession = uni.getStorageSync('activeCheckinSession');
      if (storedSession) {
        const parsedSession: SessionState = JSON.parse(storedSession);
        if (parsedSession.isActive && parsedSession.signTaskId && parsedSession.teacherId) {
          session.value = parsedSession;
          console.log('【checkinStore】从本地存储恢复会话:', session.value);
          if (userStore.userInfo.id && parsedSession.teacherId === String(userStore.userInfo.id)) {
             fetchCheckinStatus();
          } else {
             clearSession();
             console.warn('【checkinStore】恢复的会话不属于当前登录用户或用户未登录，已清除。');
          }
          return true;
        }
      }
    } catch (e) {
      console.error('【checkinStore】加载本地存储会话失败:', e);
      uni.removeStorageSync('activeCheckinSession');
    }
    return false;
  };
  
  const saveSessionToStorage = () => {
    if (session.value.isActive && session.value.signTaskId && session.value.teacherId) {
      uni.setStorageSync('activeCheckinSession', JSON.stringify(session.value));
      console.log('【checkinStore】会话状态已保存到本地。');
    } else {
      uni.removeStorageSync('activeCheckinSession');
    }
  };
  
  const $reset = () => {
    clearSession();
    console.log('【checkinStore】状态已手动重置！');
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
    $reset,
  };
});