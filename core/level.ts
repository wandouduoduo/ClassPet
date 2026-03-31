// 等级配置与计算逻辑（从原项目简化搬运）

export const LEVEL_CONFIG = [40, 60, 80, 100, 120, 140, 160]

// 计算等级：根据经验值计算 Lv（1-8）
export function calculateLevel(exp: number): number {
  let level = 1
  let total = 0
  for (const required of LEVEL_CONFIG) {
    total += required
    if (exp >= total) {
      level++
    } else {
      break
    }
  }
  return Math.min(level, 8)
}

// 获取当前等级进度（可用于进度条）
export function getLevelProgress(exp: number): {
  current: number
  required: number
  percentage: number
  isMaxLevel: boolean
} {
  if (!exp || exp <= 0) {
    return { current: 0, required: LEVEL_CONFIG[0], percentage: 0, isMaxLevel: false }
  }

  let total = 0
  for (let i = 0; i < LEVEL_CONFIG.length; i++) {
    const levelTotal = total + LEVEL_CONFIG[i]
    if (exp < levelTotal) {
      const current = exp - total
      return {
        current,
        required: LEVEL_CONFIG[i],
        percentage: Math.round((current / LEVEL_CONFIG[i]) * 100),
        isMaxLevel: false
      }
    }
    total = levelTotal
  }

  const maxExp = LEVEL_CONFIG.reduce((sum, req) => sum + req, 0)
  return {
    current: exp,
    required: maxExp,
    percentage: 100,
    isMaxLevel: true
  }
}

