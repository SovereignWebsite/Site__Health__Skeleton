const preferenceKey = 'sovereign-health.appearance'
const device = matchMedia('(prefers-color-scheme: dark)')
let chosenMode
try {
  const stored = localStorage.getItem(preferenceKey)
  if (stored === 'light' || stored === 'dark') chosenMode = stored
} catch {
  // Browsers may restrict storage in a downloaded preview.
}

function displayTheme() {
  const mode = chosenMode || (device.matches ? 'dark' : 'light')
  document.documentElement.dataset.theme = mode
  for (const button of document.querySelectorAll('[data-mode]')) {
    button.setAttribute('aria-pressed', String(mode === button.dataset.mode))
  }
}

displayTheme()
device.addEventListener('change', displayTheme)
document.addEventListener('DOMContentLoaded', () => {
  displayTheme()
  for (const button of document.querySelectorAll('[data-mode]')) {
    button.addEventListener('click', () => {
      chosenMode = button.dataset.mode
      displayTheme()
      try {
        localStorage.setItem(preferenceKey, chosenMode)
      } catch {
        // Keep the choice in memory for this session.
      }
    })
  }
})
