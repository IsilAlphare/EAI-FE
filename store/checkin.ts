import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 定义签到会话的数据结构
interface ICheckinSession {
  isActive: boolean; // 是否有签到正在进行
  method: 'none' | 'number' | 'qr'; // 当前签到方式
  code: string; // 4位数字码或二维码的唯一标识
  classes: string[]; // 签到班级
  startTime: number | null; // 开始时间戳
  endTime: number | null; // 结束时间戳
  checkedInStudents: { id: number; name: string; time: number }[]; // 已签到学生列表
  totalStudentCount: number; // 签到总人数
}

// 默认状态
const defaultSession: ICheckinSession = {
  isActive: false,
  method: 'none',
  code: '',
  classes: [],
  startTime: null,
  endTime: null,
  checkedInStudents: [],
  totalStudentCount: 48 // 模拟一个班级总人数
}

export const useCheckinStore = defineStore('checkin', () => {
  // 签到会话的实时状态
  const session = ref<ICheckinSession>({ ...defaultSession })

  // --- 计算属性 ---
  // 已签到人数
  const checkedInCount = computed(() => session.value.checkedInStudents.length)
  // 检查某个学生是否已签到
  const isStudentCheckedIn = (studentId: number) => {
    return session.value.checkedInStudents.some(s => s.id === studentId)
  }

  // --- 教师端 Actions ---
  /**
   * 教师发起一个签到
   * @param config - 签到配置
   */
  const startCheckin = (config: { method: 'number' | 'qr'; code: string; }) => {
    session.value.isActive = true
    session.value.method = config.method
    session.value.code = config.code
    session.value.startTime = Date.now()
    // 可以在这里设置一个默认的结束时间，比如5分钟后
    session.value.endTime = Date.now() + 5 * 60 * 1000 
    session.value.checkedInStudents = [] // 清空上次签到的人员
  }

  /**
   * 教师更新签到码
   * @param newCode - 新的码
   */
  const regenerateCode = (newCode: string) => {
    if (session.value.isActive) {
      session.value.code = newCode
    }
  }

  /**
   * 教师结束签到
   */
  const endCheckin = () => {
    session.value = { ...defaultSession }
  }


  // --- 学生端 Actions ---
  /**
   * 学生尝试签到
   * @param student - 学生信息
   * @param inputCode - 学生输入的数字码 (可选)
   * @returns { success: boolean, message: string }
   */
  const attemptCheckin = (student: { id: number, name: string }, inputCode?: string) => {
    if (!session.value.isActive) {
      return { success: false, message: '签到尚未开始' }
    }
    if (isStudentCheckedIn(student.id)) {
      return { success: false, message: '您已签到，请勿重复操作' }
    }
    // 如果是数字签到，验证数字码
    if (session.value.method === 'number' && inputCode !== session.value.code) {
      return { success: false, message: '签到码错误' }
    }

    // 签到成功
    session.value.checkedInStudents.push({ ...student, time: Date.now() })
    return { success: true, message: '签到成功！' }
  }


  return {
    session,
    checkedInCount,
    isStudentCheckedIn,
    startCheckin,
    regenerateCode,
    endCheckin,
    attemptCheckin,
  }
}, {
  // 推荐：为了让签到状态在小程序关闭后也能保留（模拟真实场景），可以开启持久化
  persist: true
})
