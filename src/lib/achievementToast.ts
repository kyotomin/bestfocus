let addToastFn: ((key: string) => void) | null = null

export function setAchievementToastHandler(handler: ((key: string) => void) | null) {
  addToastFn = handler
}

export function fireAchievementToast(key: string) {
  addToastFn?.(key)
}
