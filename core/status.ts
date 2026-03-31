// 宠物状态判断（复刻后端逻辑，确保前端展示一致）

export const DEATH_THRESHOLD = -20

export type PetStatus = 'alive' | 'injured' | 'dead'

export function checkPetStatus(totalPoints: number, currentStatus?: string | null): {
  status: PetStatus
  died: boolean
  revived: boolean
  injured: boolean
  healed: boolean
} {
  const status = (currentStatus as PetStatus | undefined) || 'alive'

  if (totalPoints < DEATH_THRESHOLD) {
    if (status !== 'dead') {
      return { status: 'dead', died: true, revived: false, injured: false, healed: false }
    }
    return { status: 'dead', died: false, revived: false, injured: false, healed: false }
  }

  if (totalPoints < 0) {
    if (status === 'alive') {
      return { status: 'injured', died: false, revived: false, injured: true, healed: false }
    }
    if (status === 'dead') {
      return { status: 'dead', died: false, revived: false, injured: false, healed: false }
    }
    return { status: 'injured', died: false, revived: false, injured: false, healed: false }
  }

  if (status === 'dead') {
    return { status: 'alive', died: false, revived: true, injured: false, healed: true }
  }

  if (status === 'injured') {
    return { status: 'alive', died: false, revived: false, injured: false, healed: true }
  }

  return { status: 'alive', died: false, revived: false, injured: false, healed: false }
}

