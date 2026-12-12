/**
 * 文字页导航常驻顶部：滚离顶部时显示下边界线，回到最顶时隐藏。
 * 优先用 #top 哨兵做 IntersectionObserver（对锚点跳转、程序化滚动都可靠），
 * 再以 scroll 监听兜底。
 */
export function initNavBorder(): void {
  const nav = document.querySelector<HTMLElement>('.nav--page')
  if (!nav) return

  const setScrolled = (scrolled: boolean): void => {
    nav.classList.toggle('scrolled', scrolled)
  }

  const update = (): void => setScrolled(window.scrollY > 0)

  const sentinel = document.getElementById('top')
  if (sentinel && typeof IntersectionObserver !== 'undefined') {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        // #top 完全离开视口顶部即视为已滚离顶部
        setScrolled(!entry.isIntersecting && entry.boundingClientRect.top < 0)
      },
      { threshold: 0 },
    )
    observer.observe(sentinel)
  }

  update()
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('load', update)
}
