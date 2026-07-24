// Injected on LinkedIn profile pages (https://www.linkedin.com/in/*)
// Extracts profile data and injects a "Save to SalesDay" button

(function () {
  'use strict'

  let saved = false

  function extractProfileData() {
    // Name — LinkedIn uses h1 with the member name
    const nameEl =
      document.querySelector('h1') ||
      document.querySelector('[class*="profile-card"] h1') ||
      document.querySelector('[class*="top-card"] h1') ||
      document.querySelector('[class*="pv-text-details"] h1')
    const name = nameEl?.textContent?.trim() || ''

    // Title / Headline — typically a div after the name
    const titleEl =
      document.querySelector('[class*="text-body-medium"]') ||
      document.querySelector('[class*="headline"]') ||
      document.querySelector('[class*="pv-text-details"] [class*="text-body"]')
    const title = titleEl?.textContent?.trim() || ''

    // Company — look for current position in the experience section
    const companyEl =
      document.querySelector('[class*="experience"] [class*="profile-section"] [class*="profile-card"] [class*="subtitle"]') ||
      document.querySelector('[class*="experience"] [class*="org"]') ||
      document.querySelector('[data-view-name="profile-card"] [class*="subtitle"]')
    const company = companyEl?.textContent?.trim() || ''

    // LinkedIn URL
    const url = window.location.href.split('?')[0]

    return { name, title, company, linkedinUrl: url }
  }

  function injectButton() {
    if (saved) return

    // Find the profile actions area — LinkedIn has a section with buttons like "Message", "More..."
    const actionsArea =
      document.querySelector('[class*="profile-actions"]') ||
      document.querySelector('[class*="pv-top-card"]') ||
      document.querySelector('[class*="top-card"]') ||
      document.querySelector('[class*="profile-card"]') ||
      document.querySelector('main')

    if (!actionsArea) {
      // Try again later if the page hasn't fully loaded
      setTimeout(injectButton, 2000)
      return
    }

    // Don't add duplicate buttons
    if (document.getElementById('salesday-save-btn')) return

    const btn = document.createElement('button')
    btn.id = 'salesday-save-btn'
    btn.textContent = 'Save to SalesDay'
    btn.style.cssText = `
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin: 8px 0 0 0;
      padding: 6px 16px;
      background: #6366f1;
      color: white;
      border: none;
      border-radius: 9999px;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: opacity 0.2s;
    `
    btn.onmouseenter = () => { btn.style.opacity = '0.85' }
    btn.onmouseleave = () => { btn.style.opacity = '1' }

    btn.addEventListener('click', async () => {
      const data = extractProfileData()
      btn.textContent = 'Saving...'
      btn.disabled = true

      chrome.runtime.sendMessage(
        { type: 'SAVE_PERSON', data },
        (response) => {
          if (response?.success) {
            btn.textContent = '✓ Saved!'
            btn.style.background = '#22c55e'
            saved = true
          } else {
            btn.textContent = '✗ Failed — ' + (response?.error || 'check config')
            btn.style.background = '#ef4444'
            setTimeout(() => {
              btn.textContent = 'Save to SalesDay'
              btn.style.background = '#6366f1'
              btn.disabled = false
            }, 3000)
          }
        }
      )
    })

    // Insert at the top of the actions area
    actionsArea.insertBefore(btn, actionsArea.firstChild)
  }

  // Watch for LinkedIn's SPA navigation — they don't do full page loads
  function waitForProfile() {
    const check = () => {
      const profileCard =
        document.querySelector('h1') ||
        document.querySelector('[class*="profile-card"]') ||
        document.querySelector('[class*="pv-top-card"]')
      if (profileCard) {
        injectButton()
      } else {
        setTimeout(check, 1000)
      }
    }
    check()
  }

  if (document.readyState === 'complete') {
    setTimeout(waitForProfile, 2000)
  } else {
    window.addEventListener('load', () => setTimeout(waitForProfile, 2000))
  }

  // Also re-check on URL changes (LinkedIn is an SPA)
  let lastUrl = location.href
  new MutationObserver(() => {
    const url = location.href
    if (url !== lastUrl) {
      lastUrl = url
      saved = false
      setTimeout(waitForProfile, 2000)
    }
  }).observe(document, { subtree: true, childList: true })
})()
