// Popup script — manages SalesDay API config

document.addEventListener('DOMContentLoaded', () => {
  const apiUrlInput = document.getElementById('apiUrl')
  const apiKeyInput = document.getElementById('apiKey')
  const saveBtn = document.getElementById('saveBtn')
  const statusEl = document.getElementById('status')

  // Load saved config
  chrome.storage.sync.get(['salesdayApiUrl', 'salesdayApiKey'], (result) => {
    if (result.salesdayApiUrl) apiUrlInput.value = result.salesdayApiUrl
    if (result.salesdayApiKey) apiKeyInput.value = result.salesdayApiKey
  })

  saveBtn.addEventListener('click', () => {
    const apiUrl = apiUrlInput.value.trim().replace(/\/$/, '')
    const apiKey = apiKeyInput.value.trim()

    if (!apiUrl) {
      statusEl.textContent = 'Please enter your SalesDay URL'
      statusEl.className = 'status err'
      return
    }

    chrome.storage.sync.set({ salesdayApiUrl: apiUrl, salesdayApiKey: apiKey }, () => {
      statusEl.textContent = '✓ Settings saved'
      statusEl.className = 'status ok'
      setTimeout(() => { statusEl.textContent = ''; statusEl.className = 'status' }, 2000)
    })
  })
})
