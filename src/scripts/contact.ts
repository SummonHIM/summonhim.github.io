export function initContactDialogs(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-dialog]')
  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.dialog
      if (!id) return
      const dialog = document.getElementById(id) as HTMLDialogElement | null
      if (dialog && typeof dialog.showModal === 'function') {
        dialog.showModal()
      }
    })
  })
}
