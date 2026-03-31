import { ref } from 'vue'
import type { Student } from './types'
import { useAuth } from './auth'
import { useClasses } from './classes'
import { calculateLevel, getLevelProgress } from './level'
import { checkPetStatus, type PetStatus } from './status'

const students = ref<Student[]>([])
const isLoading = ref(false)

export function useStudents() {
  const { api } = useAuth()
  const { currentClass } = useClasses()

  async function loadStudents() {
    if (!currentClass.value) {
      students.value = []
      return
    }
    if (isLoading.value) return
    isLoading.value = true
    try {
      const res = await api.get(`/classes/${currentClass.value.id}/students`)
      students.value = res.data.students || []
    } catch (e) {
      console.error('[ketang] loadStudents failed:', e)
      students.value = []
    } finally {
      isLoading.value = false
    }
  }

  return {
    students,
    isLoading,
    loadStudents,
    getDisplayLevel: (student: Student) => calculateLevel(student.pet_exp || 0),
    getStudentLevelProgress: (student: Student) => getLevelProgress(student.pet_exp || 0),
    getPetStatus: (student: Student): {
      status: PetStatus
      label: string
    } => {
      const r = checkPetStatus(student.total_points || 0, student.pet_status || 'alive')
      const label =
        r.status === 'dead' ? '已阵亡' : r.status === 'injured' ? '受伤' : '健康'
      return { status: r.status, label }
    },
    // 快速评价：示例版（用于先把操作入口打通）
    async addEvaluation(studentId: string, points: number, reason: string, category: string) {
      if (!currentClass.value) return
      await api.post('/evaluations', {
        classId: currentClass.value.id,
        studentId,
        points,
        reason,
        category
      })
      await loadStudents()
    }
  }
}

