const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const all = (css) => document.querySelectorAll(css)

// The download for this device comes first.
if (/Android/i.test(navigator.userAgent)) for (const get of all('.get, .files')) {
  const android = get.querySelector('[data-os=android]')
  if (get.matches('.get')) { get.querySelector('.main')?.classList.remove('main'); android.classList.add('main') }
  get.prepend(android)
}

// Things come in when they are scrolled to.
const seen = new IntersectionObserver((items) => {
  for (const { isIntersecting, boundingClientRect, target } of items) if (isIntersecting || boundingClientRect.top < 0) { target.classList.add('seen'); seen.unobserve(target) }
}, { rootMargin: '0px 0px -12% 0px' })
for (const el of all('[data-in]')) seen.observe(el)

// The window in the opening gets up while scrolling, and phones drift a little.
const nav = document.querySelector('.nav'), stage = document.querySelector('.stage'), drift = [...all('.drift')]
let waiting = false
const move = () => {
  waiting = false
  nav.classList.toggle('moved', scrollY > 10)
  if (calm) return
  stage?.style.setProperty('--p', Math.min(1, scrollY / 420))
  for (const el of drift) {
    const box = el.parentElement.getBoundingClientRect()
    if (box.bottom > 0 && box.top < innerHeight) el.style.setProperty('--y', `${Math.round(Math.max(-1, Math.min(1, (box.top + box.height / 2 - innerHeight / 2) / innerHeight)) * 50)}px`)
  }
}
const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(move) } }
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); move()

// After a download starts, show where the steps are.
const toast = document.querySelector('.toast')
if (toast) for (const link of all('a[data-os]')) link.addEventListener('click', () => {
  toast.querySelector('a').href = `download.html#${link.dataset.os}`
  toast.classList.add('on')
  clearTimeout(toast.timer)
  toast.timer = setTimeout(() => toast.classList.remove('on'), 12000)
})

// The newest version and the real sizes, from GitHub. Without it the page shows its own text.
const version = document.querySelector('[data-version]')
if (version) fetch('https://api.github.com/repos/counterbook-app/counterbook/releases/latest').then((res) => (res.ok ? res.json() : Promise.reject())).then((release) => {
  version.querySelector('b').textContent = release.tag_name.replace(/^v/, '')
  version.hidden = false
  for (const el of all('[data-size]')) {
    const file = release.assets.find((asset) => asset.name === el.dataset.size)
    if (file) el.textContent = file.size < 1e6 ? `${Math.round(file.size / 1e3)} KB` : `${Math.round(file.size / 1e6)} MB`
  }
}).catch(() => {})
