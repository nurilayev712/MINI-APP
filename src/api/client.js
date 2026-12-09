const API_BASE = (import.meta.env.VITE_BACKEND_API_URL || import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

function getInitData() {
  return window.Telegram?.WebApp?.initData || '';
}

async function request(endpoint, options = {}) {
  const initData = getInitData();
  const headers = {
    'Content-Type': 'application/json',
    ...(initData ? {
      'Authorization': `tma ${initData}`,
      'X-Telegram-Init-Data': initData
    } : {}),
    ...options.headers
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    if (response.status === 404 && !API_BASE && window.location.hostname.endsWith('github.io')) {
      throw new Error("Backend API manzili (VITE_BACKEND_API_URL) hali ulanmagan.");
    }
    const err = new Error(errorData.error || `HTTP error ${response.status}`);
    if (errorData.code) err.code = errorData.code;
    if (errorData.upgradeRequired) err.upgradeRequired = true;
    if (errorData.limitType) err.limitType = errorData.limitType;
    throw err;
  }

  return response.json();
}

export const api = {
  // Chats / Managed Groups
  getMyGroups: () => request('/api/my-groups'),
  getChats: () => request('/api/my-groups'),
  getChat: (id) => request(`/api/chats/${id}`),
  getBotPermissions: (chatId) => request(`/api/chats/${chatId}/bot-permissions`),

  // Giveaways
  getGiveaways: (chatId) => request(`/api/giveaways?chatId=${chatId}`),
  createGiveaway: (data) => request('/api/giveaways', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updateGiveaway: (id, data) => request(`/api/giveaways/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  drawGiveaway: (id) => request(`/api/giveaways/${id}/draw`, { method: 'POST' }),
  reRollGiveaway: (id, oldWinnerId) => request(`/api/giveaways/${id}/reroll`, {
    method: 'POST',
    body: JSON.stringify({ oldWinnerId })
  }),
  cancelGiveaway: (id) => request(`/api/giveaways/${id}/cancel`, { method: 'POST' }),
  getParticipants: (id) => request(`/api/giveaways/${id}/participants`),

  // Announcements / Broadcast
  getAnnouncements: (chatId) => request(`/api/announcements?chatId=${chatId}`),
  sendAnnouncement: (data) => request('/api/announcements', {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  // Moderation
  getModerationLogs: (chatId) => request(`/api/moderation/logs?chatId=${chatId}`),
  executeModAction: (data) => request('/api/moderation/action', {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  // Filters (Banned Words & Links)
  getFilters: (chatId) => request(`/api/filters/${chatId}`),
  updateFilters: (chatId, data) => request(`/api/filters/${chatId}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),

  // Welcome Message
  getWelcome: (chatId) => request(`/api/welcome/${chatId}`),
  updateWelcome: (chatId, data) => request(`/api/welcome/${chatId}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),

  // Managers / Roles
  getManagers: (chatId) => request(`/api/managers/${chatId}`),
  createManagerInvite: (chatId, role) => request(`/api/managers/${chatId}/invites`, {
    method: 'POST',
    body: JSON.stringify({ role })
  }),
  removeManager: (chatId, userId) => request(`/api/managers/${chatId}/${userId}`, {
    method: 'DELETE'
  }),

  // Settings & Log Channel
  updateSettings: (chatId, data) => request(`/api/settings/${chatId}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  unlinkLogChannel: (chatId) => request(`/api/settings/${chatId}/log-channel`, {
    method: 'DELETE'
  }),

  // Analytics & Premium Subscriptions
  getAnalytics: (chatId, days = 7) => request(`/api/analytics/${chatId}?days=${days}`),
  getSubscription: (chatId) => request(`/api/subscriptions/${chatId}`),
  createPremiumInvoice: (chatId) => request(`/api/subscriptions/${chatId}/invoice`, {
    method: 'POST'
  })
};
