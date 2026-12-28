const RAW_VITE_BACKEND_API_URL = import.meta.env.VITE_BACKEND_API_URL;
const API_BASE = (RAW_VITE_BACKEND_API_URL || import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

function getInitData() {
  return window.Telegram?.WebApp?.initData || '';
}

function buildDebugInfo(requestUrl, fetchError) {
  return {
    viteBackendApiUrl:
      RAW_VITE_BACKEND_API_URL !== undefined && String(RAW_VITE_BACKEND_API_URL).trim() !== ''
        ? String(RAW_VITE_BACKEND_API_URL)
        : 'UNDEFINED',
    requestUrl,
    fetchError
  };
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

  const fullUrl = API_BASE ? `${API_BASE}${endpoint}` : `${window.location.origin}${endpoint}`;

  let response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });
  } catch (networkErr) {
    const fetchError = `${networkErr.name || 'NetworkError'}: ${networkErr.message || 'Failed to fetch'} (possible CORS, offline backend, or timeout)`;
    const debugInfo = buildDebugInfo(fullUrl, fetchError);
    console.error('[API Debug]', debugInfo);
    const err = new Error(networkErr.message || 'Network / CORS error');
    err.debugInfo = debugInfo;
    throw err;
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const httpErrorSummary = `HTTP ${response.status} ${response.statusText || ''}`.trim() + (errorData.error ? ` — ${errorData.error}` : '');
    const debugInfo = buildDebugInfo(fullUrl, httpErrorSummary);
    console.error('[API Debug]', debugInfo);

    if (response.status === 404 && !API_BASE && window.location.hostname.endsWith('github.io')) {
      const err = new Error("Backend API manzili (VITE_BACKEND_API_URL) hali ulanmagan.");
      err.debugInfo = debugInfo;
      throw err;
    }
    const err = new Error(errorData.error || `HTTP error ${response.status}`);
    err.debugInfo = debugInfo;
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
  claimGiveawayPrize: (id, data) => request(`/api/giveaways/${id}/claim`, {
    method: 'POST',
    body: JSON.stringify(data)
  }),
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

  // Managers / Admin Panel
  getManagers: (chatId) => request(`/api/managers/${chatId}`),
  addManager: (chatId, payload) => request(`/api/managers/${chatId}/add`, {
    method: 'POST',
    body: JSON.stringify(payload)
  }),
  updateManager: (chatId, userId, payload) => request(`/api/managers/${chatId}/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(typeof payload === 'string' ? { role: payload } : payload)
  }),
  updateManagerRole: (chatId, userId, role) => request(`/api/managers/${chatId}/${userId}`, {
    method: 'PUT',
    body: JSON.stringify({ role })
  }),
  createManagerInvite: (chatId, role) => request(`/api/managers/${chatId}/invites`, {
    method: 'POST',
    body: JSON.stringify({ role })
  }),
  revokeManagerInvite: (chatId, inviteId) => request(`/api/managers/${chatId}/invites/${inviteId}`, {
    method: 'DELETE'
  }),
  removeManager: (chatId, userId, { demoteInTelegram = false } = {}) =>
    request(`/api/managers/${chatId}/${userId}${demoteInTelegram ? '?demoteInTelegram=true' : ''}`, {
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
  }),

  // Global Bot Admin Panel endpoints
  getBotAdminMe: () => request('/api/bot-admin/me'),
  getBotAdminOverview: () => request('/api/bot-admin/overview'),
  getBotAdminUsers: (q = '') => request(`/api/bot-admin/users${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  getBotAdminChats: () => request('/api/bot-admin/chats'),
  setBotChatSubscription: (chatId, plan, days = 30) => request(`/api/bot-admin/chats/${chatId}/subscription`, {
    method: 'PUT',
    body: JSON.stringify({ plan, days })
  }),
  leaveBotChat: (chatId) => request(`/api/bot-admin/chats/${chatId}/leave`, {
    method: 'POST'
  }),
  getBotAdmins: () => request('/api/bot-admin/admins'),
  addBotAdmin: (payload) => request('/api/bot-admin/admins/add', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),
  updateBotAdmin: (userId, payload) => request(`/api/bot-admin/admins/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  }),
  removeBotAdmin: (userId) => request(`/api/bot-admin/admins/${userId}`, {
    method: 'DELETE'
  }),
  createBotAdminInvite: (payload) => request('/api/bot-admin/admins/invites', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),
  revokeBotAdminInvite: (inviteId) => request(`/api/bot-admin/admins/invites/${inviteId}`, {
    method: 'DELETE'
  }),
  sendBotBroadcast: (payload) => request('/api/bot-admin/broadcast', {
    method: 'POST',
    body: JSON.stringify(payload)
  })
};
