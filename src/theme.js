const root = document.documentElement

export function applyTheme() {
  let theme
  try {
    theme = localStorage.getItem('theme')
  } catch {
    /* 无法读取偏好时跟随系统 */
  }
  const dark = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches
  root.classList.toggle('dark', dark)
}

export function toggleTheme() {
  const dark = root.classList.toggle('dark')
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  } catch {
    /* 本次切换仍然生效 */
  }
  return dark
}
