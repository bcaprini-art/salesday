// Background script — handles messages from content script and calls SalesDay API

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SAVE_PERSON') {
    handleSavePerson(message.data)
      .then((result) => sendResponse(result))
      .catch((err) => sendResponse({ success: false, error: err.message }))
    return true // Keep channel open for async response
  }
})

async function handleSavePerson(data) {
  const { salesdayApiUrl, salesdayApiKey } = await chrome.storage.sync.get(['salesdayApiUrl', 'salesdayApiKey'])

  if (!salesdayApiUrl) {
    return { success: false, error: 'SalesDay URL not configured. Click the extension icon to set it up.' }
  }

  const res = await fetch(`${salesdayApiUrl}/api/extension/save-person`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': salesdayApiKey || '',
    },
    body: JSON.stringify(data),
  })

  if (!res.ok) {
    const err = await res.text()
    return { success: false, error: err || `HTTP ${res.status}` }
  }

  const result = await res.json()
  return { success: true, person: result }
}
