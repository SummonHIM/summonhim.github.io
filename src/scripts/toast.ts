/** 弹出一条自动消失的提示。元素需含 `[data-toast-text]` 文本节点与 `.is-visible` 状态类。 */
export function showToast(
  message: string,
  id = 'sky-toast',
  duration = 5000,
): void {
  const el = document.getElementById(id)
  if (!el) return
  const text = el.querySelector<HTMLElement>('[data-toast-text]')
  if (text) {
    text.textContent = message
  } else {
    el.textContent = message
  }
  el.classList.add('is-visible')
  window.setTimeout(() => el.classList.remove('is-visible'), duration)
}
