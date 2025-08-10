// src/store/checkin.ts
import { defineStore } from 'pinia';
import { computed, ref, watch, onMounted, onUnmounted } from 'vue';
import { useUserStore } from './user';
import {
  createCheckinApi,
  getClassCheckinDetailsApi,
  getCheckinStatusApi,
  endCheckinApi,
  getActiveCheckinApi,
  submitCheckinApi,
  CreateCheckinResponse,
  getClassByStudentApi,
  getAllTeacherCheckinTasksApi,
  getStudentStatusApi,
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
  endTime: string | null;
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
    endTime: null,
  });

  const getInitialStudentState = () => false;

  const session = ref<SessionState>(getInitialState());
  const studentHasCheckedIn = ref(getInitialStudentState());
  const remainingTime = ref<number | null>(null);

  const userStore = useUserStore();

  const checkedInCount = computed(() => session.value.checkedInStudents.length);
  const formattedRemainingTime = computed(() => {
    if ( remainingTime.value <= 0) {
      return '签到已结束';
    }
	if (remainingTime.value === null) {
	  return '∞， 待教师手动结束';
	}
    const minutes = Math.floor(remainingTime.value / 60);
    const seconds = remainingTime.value % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  });

  let countdownInterval: number | null = null;
  
  const startCountdown = () => {
    stopCountdown();
    if (session.value.endTime) {
      const endTime = new Date(session.value.endTime).getTime();
      countdownInterval = setInterval(() => {
        const now = Date.now();
        const diff = Math.max(0, Math.floor((endTime - now) / 1000));
        remainingTime.value = diff;
        if (diff <= 0) {
          clearInterval(countdownInterval!);
          countdownInterval = null;
          clearSession();
        }
      }, 1000) as unknown as number;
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
      
      session.value.endTime = res.endTime;
      if (session.value.endTime) {
        startCountdown();
      } else {
        stopCountdown();
      }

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
    time?: number | null;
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
      signCode: payload.method === 'qr' ? '0000' : payload.code || undefined,
      time: payload.time,
    };
    if (payload.courseId !== null) {
        requestData.courseId = String(payload.courseId);
    }
    
    try {
      const res: CreateCheckinResponse = await createCheckinApi(requestData);

      if (!res || res.length === 0) {
        uni.showToast({ title: '创建失败：未获取到签到任务数据', icon: 'none' });
        return Promise.reject(new Error('Invalid backend response: empty data'));
      }
      
      const firstTask = res[0];
      
      if (!firstTask || !firstTask.id) {
          uni.showToast({ title: '创建失败：任务数据不完整', icon: 'none' });
          return Promise.reject(new Error('Invalid backend response: task data incomplete'));
      }
      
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
      session.value.endTime = firstTask.endTime;
      
      if (session.value.endTime) {
        startCountdown();
      }

      saveSessionToStorage();

      uni.showToast({ title: '签到任务创建成功', icon: 'success' });
      return Promise.resolve();
    } catch (error) {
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
      uni.showToast({ title: '签到已结束', icon: 'success' });
    } catch (error) {
      uni.showToast({ title: '结束签到失败，请稍后重试', icon: 'none' });
    } finally {
      clearSession();
    }
  };
  
  /**
   * 【教师端】在页面加载时获取活跃签到任务
   */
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
      const tasks = await getAllTeacherCheckinTasksApi(teacherId as string | number);
      if (!tasks || tasks.length === 0) {
        clearSession();
        return;
      }
      
      const isActiveStatus = ['NOT_START', 'PROCESSING'];
      const activeTask = tasks.find(t => isActiveStatus.includes(t.status.toUpperCase()));
      
      if (activeTask) {
        session.value.isActive = true;
        session.value.signTaskId = activeTask.id;
        session.value.teacherId = String(activeTask.teacherId);
        session.value.courseId = activeTask.courseId;
        session.value.classIds = activeTask.classIds ? activeTask.classIds.split(',').map(id => isNaN(Number(id)) ? id : Number(id)) : [];
        session.value.method = activeTask.signType.toLowerCase() as 'number' | 'qr';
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
      uni.showToast({ title: '查询活跃签到失败，请稍后重试', icon: 'none' });
    }
  };

  /**
   * 【学生端】获取活跃签到任务
   */
  const studentFetchActiveSession = async () => {
    const studentOfficialNumber = userStore.userInfo.officialNumber;
    
    if (!studentOfficialNumber) {
        clearSession();
        return;
    }
    try {
          // 1. 获取学生所在的班级ID
          const studentClasses = await getClassByStudentApi(studentOfficialNumber);
          if (!studentClasses || studentClasses.length === 0) {
              clearSession();
              return;
          }
          // 学生只在一个班级，所以直接取第一项
          const studentClassId = studentClasses[0].classId;
    
          // 2. 获取该班级的所有签到任务
          const tasks = await getClassCheckinDetailsApi(studentClassId);
          if (!tasks || tasks.length === 0) {
              clearSession();
              return;
          }
    
          // 3. 找到最后一个任务并判定是否活跃
          const latestTask = tasks.sort((a, b) => new Date(b.createTime).getTime() - new Date(a.createTime).getTime())[0];
          const isTaskActive = latestTask && ['NOT_START', 'PROCESSING'].includes(latestTask.status.toUpperCase());
          
          session.value.isActive = isTaskActive;
    
          if (session.value.isActive) {
            // 更新会话状态
            session.value.signTaskId = latestTask.id;
            session.value.method = latestTask.signType.toLowerCase() as 'number' | 'qr';
            session.value.code = latestTask.signCode;
            session.value.endTime = latestTask.endTime;
            
            // 检查学生是否已签到
            const studentStatus = await getStudentStatusApi(session.value.signTaskId as string | number, studentOfficialNumber);
            studentHasCheckedIn.value = studentStatus.toUpperCase() === 'SIGNED';
    
            if (session.value.endTime) {
              startCountdown();
            }
            
          } else {
            clearSession();
          }
          
          return Promise.resolve(latestTask);
        } catch (error) {
          console.error('获取活跃签到失败:', error);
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
        type: session.value.method === 'number' ? 'NUMBER' : 'QR'
      };
      await submitCheckinApi(payload);
      uni.showToast({ title: '签到成功！', icon: 'success' });
      setStudentCheckedIn(true);
      return Promise.resolve();
    } catch (error) {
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
    stopCountdown();
    uni.removeStorageSync('activeCheckinSession');
  };
  
  const loadSessionFromStorage = () => {
    try {
      const storedSession = uni.getStorageSync('activeCheckinSession');
      if (storedSession) {
        const parsedSession: SessionState = JSON.parse(storedSession);
        if (parsedSession.isActive && parsedSession.signTaskId && parsedSession.teacherId) {
          if (userStore.userInfo.pid && parsedSession.teacherId === String(userStore.userInfo.pid)) {
             session.value = parsedSession;
             return true;
          } else {
             uni.removeStorageSync('activeCheckinSession');
          }
        }
      }
    } catch (e) {
      uni.removeStorageSync('activeCheckinSession');
    }
    return false;
  };
  
  const saveSessionToStorage = () => {
    if (session.value.isActive && session.value.signTaskId && session.value.teacherId) {
      uni.setStorageSync('activeCheckinSession', JSON.stringify(session.value));
    } else {
      uni.removeStorageSync('activeCheckinSession');
    }
  };
  
  const resetStudentStatus = () => {
    studentHasCheckedIn.value = getInitialStudentState();
  };

  const $reset = () => {
    clearSession();
  };
  
  onUnmounted(() => {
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
	$reset,
  };
});