import { ref } from 'vue'
import type { Class } from './types'
import { useAuth } from './auth'
import { storage } from './storage'

const classes = ref<Class[]>([])
const currentClass = ref<Class | null>(null)
const isLoading = ref(false)
let initialized = false

export function useClasses() {
  const { api } = useAuth()

  async function loadClasses() {
    if (isLoading.value) return
    isLoading.value = true
    try {
      const res = await api.get('/classes')
      classes.value = res.data.classes
      if (classes.value.length > 0) {
        const savedClassId = storage.getItem('pet-garden-current-class')
        const savedClass = savedClassId ? classes.value.find(c => c.id === savedClassId) : null
        if (savedClass) {
          currentClass.value = savedClass
        } else {
          currentClass.value = classes.value[0]
          if (currentClass.value) storage.setItem('pet-garden-current-class', currentClass.value.id)
        }
      } else {
        currentClass.value = null
      }
    } catch (e) {
      console.error('[ketang] loadClasses failed:', e)
      classes.value = []
      currentClass.value = null
    } finally {
      isLoading.value = false
    }
  }

  async function selectClass(cls: Class) {
    currentClass.value = cls
    storage.setItem('pet-garden-current-class', cls.id)
  }

  async function init() {
    if (!initialized) {
      initialized = true
      await loadClasses()
    }
  }

  return {
    classes,
    currentClass,
    isLoading,
    loadClasses,
    selectClass,
    init
  }
}

