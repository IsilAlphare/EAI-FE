// store/checkin.ts 
import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { 
  createCheckinApi, 
  getCheckinStatusApi, 
  endCheckinApi,
  getActiveCheckinApi,
  submitCheckinApi
} from '@/api/checkin' // .ts 后缀在 import 中通常可以省略

// 定义 session state 的类型，让代码更健壮
interface SessionState {
  isActive: boolean;
  checkinId: string | null;
  method: 'qr' | 'number' | null;
  code: string | null;
  totalStudentCount: number;
  checkedInStudents: Array<{ id: string; name: string; }>; // 假设学生对象包含 id 和 name
}

export const useCheckinStore = defineStore('checkin', () => {
  // 【1. 定义初始状态】
	const getInitialState = (): SessionState => ({
	  isActive: false,
	  checkinId: null,
	  method: null,
	  code: null,
	  totalStudentCount: 50,
	  checkedInStudents: [],
	});

	const getInitialStudentState = () => false;

	// State
	const session = ref<SessionState>(getInitialState());
	const studentHasCheckedIn = ref(getInitialStudentState());

  // Getter
  const checkedInCount = computed(() => session.value.checkedInStudents.length);

  // --- Actions ---

  const fetchCheckinStatus = async () => {
    if (!session.value.isActive || !session.value.checkinId) {
      return;
    }
    try {
      const res = await getCheckinStatusApi(session.value.checkinId!);
      session.value.checkedInStudents = res.checkedInStudents;
    } catch (error) {
      console.error('【教师端】X. 轮询API失败，进入 catch 块', error); // <-- 日志3
      // 如果轮询失败，是不是应该重置状态？
      // 比如，如果 error.code 是 404 (Not Found)，说明签到已不存在
      // if (error?.code === 404) {
      //   console.log('【教师端】签到已不存在，重置前端状态');
      //   endCheckin(); // 调用 endCheckin 来清理状态
      // }
    }
  };

  const createCheckin = async ({ method, code = null }: { method: 'qr' | 'number', code?: string | null }) => {
    try {
      const requestData: { method: string, code?: string } = { method };
      if (method === 'number' && code) {
        requestData.code = code;
      }
  
      const res = await createCheckinApi(requestData);
  
      session.value.isActive = true;
      session.value.checkinId = res.checkinId;
      session.value.method = method;
  
      if (method === 'number') {
        session.value.code = code || res.code; 
      } else {
        session.value.code = res.qrCodeContent;
      }
  
      session.value.checkedInStudents = [];
      // 签到创建时，学生肯定还没签到，重置此状态
      resetStudentStatus();
      return Promise.resolve();
    } catch (error) {
      console.error("创建签到失败:", error);
      return Promise.reject(error);
    }
  };

  const endCheckin = async () => {
    // 增加一个保护，防止在没有签到时调用
    if (!session.value.checkinId) return;

    try {
      await endCheckinApi({ checkinId: session.value.checkinId });
    } catch (error) {
      console.error("调用结束签到API失败(但仍会重置前端状态):", error);
    } finally {
      // 无论API调用成功与否，都重置前端状态，保证UI一致性
      session.value.isActive = false;
      session.value.checkinId = null;
      session.value.method = null;
      session.value.code = null;
      session.value.checkedInStudents = [];
      resetStudentStatus(); // 学生端的签到状态也一并重置
    }
  };

  const studentFetchActiveSession = async () => {
    console.log('【学生端】1. 开始执行 studentFetchActiveSession'); // <-- 日志1
    try {
      const res = await getActiveCheckinApi();
      console.log('【学生端】2. API 调用成功，收到的原始 data:', res); // <-- 日志2
  
      session.value.isActive = res.isActive;
      if (res.isActive) {
        session.value.checkinId = res.checkinId;
        session.value.method = res.method;
        console.log('【学生端】3. 判断为有活动签到，设置 session.isActive = true'); // <-- 日志3
      } else {
        resetStudentStatus();
        console.log('【学生端】3. 判断为无活动签到，设置 session.isActive = false'); // <-- 日志4
      }
      return Promise.resolve(res);
    } catch (error) {
      console.error('【学生端】X. API 调用失败，进入 catch 块', error); // <-- 日志5
      session.value.isActive = false; // 全局状态在这里被修改了！
      resetStudentStatus();
      return Promise.reject(error);
    }
  };

  const studentSubmitCheckin = async (code: string) => {
    if (!session.value.checkinId) {
      uni.showToast({ title: '当前无签到任务', icon: 'none' });
      return Promise.reject({ message: 'No active checkin' });
    }
    try {
      await submitCheckinApi({ checkinId: session.value.checkinId, code });
      uni.showToast({ title: '签到成功！', icon: 'success' });
      // 签到成功后，更新状态
      setStudentCheckedIn(true);
      return Promise.resolve();
    } catch (error) {
      return Promise.reject(error);
    }
  };
  
  const setStudentCheckedIn = (status: boolean) => {
      studentHasCheckedIn.value = status;
  };
    
  const resetStudentStatus = () => {
      studentHasCheckedIn.value = false;
  };
  
	
  // 【2. 创建 $reset 函数】
	const $reset = () => {
	  session.value = getInitialState();
	  studentHasCheckedIn.value = getInitialStudentState();
	  console.log('【checkinStore】状态已手动重置！');
	}

	// 【3. 确保导出 $reset】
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
	  resetStudentStatus, // 你之前已经有了一个类似功能的函数，也可以用它
	  $reset, // <-- 导出我们新的标准重置函数
	};
});
