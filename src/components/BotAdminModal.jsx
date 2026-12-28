import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Crown,
  BarChart3,
  Users,
  MessagesSquare,
  ShieldCheck,
  Send,
  ImagePlus,
  Search,
  UserPlus,
  Link2,
  Copy,
  Check,
  Trash2,
  LogOut,
  Sparkles,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Server
} from 'lucide-react';
import { api } from '../api/client';

const PERM_FIELDS = [
  { key: 'canBroadcast', label: 'Hammaga xabar (Broadcast)' },
  { key: 'canManageUsers', label: 'Foydalanuvchilar boshqaruvi' },
  { key: 'canManageChats', label: 'Chatlar va Premium berish' },
  { key: 'canManageAdmins', label: 'Bot adminlarini boshqarish' }
];

const INITIAL_PERMS = {
  role: 'admin',
  canBroadcast: true,
  canManageUsers: true,
  canManageChats: true,
  canManageAdmins: false
};

function formatUptime(seconds) {
  const s = Number(seconds) || 0;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h} soat ${m} daq`;
  return `${m} daq`;
}

export function BotAdminModal({
  isOpen,
  onClose,
  botAdminMe,
  showToast,
  haptic,
  onRefreshGroups
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);

  // Overview + Broadcast state
  const [overview, setOverview] = useState(null);
  const [broadcastText, setBroadcastText] = useState('');
  const [broadcastTarget, setBroadcastTarget] = useState('users');
  const [broadcastPhoto, setBroadcastPhoto] = useState(null);
  const [broadcastPhotoName, setBroadcastPhotoName] = useState('');
  const [sendingBroadcast, setSendingBroadcast] = useState(false);
  const [lastBroadcastResult, setLastBroadcastResult] = useState(null);

  // Users state
  const [usersList, setUsersList] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [promoteUser, setPromoteUser] = useState(null);
  const [promotePerms, setPromotePerms] = useState(INITIAL_PERMS);
  const [savingPromote, setSavingPromote] = useState(false);

  // Chats state
  const [chatsList, setChatsList] = useState([]);
  const [chatSearch, setChatSearch] = useState('');
  const [busyChatId, setBusyChatId] = useState(null);

  // Bot admins + Invites state
  const [adminsList, setAdminsList] = useState([]);
  const [pendingInvites, setPendingInvites] = useState([]);
  const [expandedAdminId, setExpandedAdminId] = useState(null);
  const [editAdminPerms, setEditAdminPerms] = useState(INITIAL_PERMS);
  const [savingAdminId, setSavingAdminId] = useState(null);

  const [directTarget, setDirectTarget] = useState('');
  const [directPerms, setDirectPerms] = useState(INITIAL_PERMS);
  const [addingAdmin, setAddingAdmin] = useState(false);

  const [invitePerms, setInvitePerms] = useState(INITIAL_PERMS);
  const [creatingInvite, setCreatingInvite] = useState(false);
  const [latestInviteUrl, setLatestInviteUrl] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const isSuper = Boolean(botAdminMe?.role === 'super_admin' || botAdminMe?.isEnvOwner);
  const canBroadcast = isSuper || Boolean(botAdminMe?.canBroadcast);
  const canManageUsers = isSuper || Boolean(botAdminMe?.canManageUsers);
  const canManageChats = isSuper || Boolean(botAdminMe?.canManageChats);
  const canManageAdmins = isSuper || Boolean(botAdminMe?.canManageAdmins);

  const loadTabData = useCallback(async (tabToLoad, queryOverride) => {
    setLoading(true);
    try {
      if (tabToLoad === 'overview') {
        const res = await api.getBotAdminOverview();
        setOverview(res);
      } else if (tabToLoad === 'users' && canManageUsers) {
        const res = await api.getBotAdminUsers(queryOverride !== undefined ? queryOverride : userSearch);
        setUsersList(res.users || []);
      } else if (tabToLoad === 'chats' && canManageChats) {
        const res = await api.getBotAdminChats();
        setChatsList(res.chats || []);
      } else if (tabToLoad === 'admins') {
        const res = await api.getBotAdmins();
        setAdminsList(res.admins || []);
        setPendingInvites(res.pendingInvites || []);
      }
    } catch (err) {
      showToast(err.message || "Ma'lumot yuklanmadi", 'error');
    } finally {
      setLoading(false);
    }
  }, [canManageUsers, canManageChats, showToast, userSearch]);

  useEffect(() => {
    if (!isOpen) return;
    loadTabData(activeTab);
  }, [isOpen, activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      showToast('Rasm hajmi 4 MB dan oshmasligi kerak', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setBroadcastPhoto(reader.result);
      setBroadcastPhotoName(file.name || 'broadcast.jpg');
    };
    reader.readAsDataURL(file);
  };

  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    if (!broadcastText.trim() || sendingBroadcast) return;
    setSendingBroadcast(true);
    setLastBroadcastResult(null);
    try {
      haptic?.impact('medium');
      const res = await api.sendBotBroadcast({
        text: broadcastText.trim(),
        target: broadcastTarget,
        photoBase64: broadcastPhoto || undefined,
        photoFilename: broadcastPhotoName || undefined
      });
      setLastBroadcastResult(res);
      setBroadcastText('');
      setBroadcastPhoto(null);
      setBroadcastPhotoName('');
      showToast(`Yuborildi: ${res.sentCount} ta muvaffaqiyatli`, 'success');
    } catch (err) {
      showToast(err.message || 'Broadcast yuborishda xatolik', 'error');
    } finally {
      setSendingBroadcast(false);
    }
  };

  const handlePromoteUser = async (e) => {
    e.preventDefault();
    if (!promoteUser || savingPromote) return;
    setSavingPromote(true);
    try {
      haptic?.impact('medium');
      await api.addBotAdmin({
        targetUser: promoteUser.userId,
        ...promotePerms
      });
      showToast('Foydalanuvchi Bot Admin etib tayinlandi', 'success');
      setPromoteUser(null);
      setPromotePerms(INITIAL_PERMS);
      await loadTabData('users');
    } catch (err) {
      showToast(err.message || "Bot admin qo'shishda xatolik", 'error');
    } finally {
      setSavingPromote(false);
    }
  };

  const handleToggleChatPlan = async (chat) => {
    if (busyChatId) return;
    const isPremium = chat.subscription?.plan === 'premium';
    const nextPlan = isPremium ? 'free' : 'premium';
    setBusyChatId(chat.id);
    try {
      haptic?.impact('light');
      await api.setBotChatSubscription(chat.id, nextPlan, 30);
      showToast(
        nextPlan === 'premium' ? `${chat.title} uchun Premium yoqildi (30 kun)` : `${chat.title} Free rejimga o'tkazildi`,
        'success'
      );
      await loadTabData('chats');
    } catch (err) {
      showToast(err.message || 'Rejani o\'zgartirishda xatolik', 'error');
    } finally {
      setBusyChatId(null);
    }
  };

  const handleLeaveChat = async (chat) => {
    if (busyChatId) return;
    setBusyChatId(chat.id);
    try {
      haptic?.impact('medium');
      await api.leaveBotChat(chat.id);
      showToast(`Bot "${chat.title}" guruhidan chiqarildi`, 'success');
      await loadTabData('chats');
      if (onRefreshGroups) onRefreshGroups();
    } catch (err) {
      showToast(err.message || 'Guruhdan chiqishda xatolik', 'error');
    } finally {
      setBusyChatId(null);
    }
  };

  const handleAddDirectAdmin = async (e) => {
    e.preventDefault();
    if (!directTarget.trim() || addingAdmin) return;
    setAddingAdmin(true);
    try {
      haptic?.impact('medium');
      await api.addBotAdmin({
        targetUser: directTarget.trim(),
        ...directPerms
      });
      setDirectTarget('');
      setDirectPerms(INITIAL_PERMS);
      showToast("Yangi Bot Admin qo'shildi", 'success');
      await loadTabData('admins');
    } catch (err) {
      showToast(err.message || "Bot admin qo'shilmadi", 'error');
    } finally {
      setAddingAdmin(false);
    }
  };

  const handleSaveAdminEdit = async (userId) => {
    setSavingAdminId(userId);
    try {
      haptic?.impact('light');
      await api.updateBotAdmin(userId, editAdminPerms);
      showToast('Admin huquqlari yangilandi', 'success');
      setExpandedAdminId(null);
      await loadTabData('admins');
    } catch (err) {
      showToast(err.message || 'Saqlashda xatolik', 'error');
    } finally {
      setSavingAdminId(null);
    }
  };

  const handleRemoveAdmin = async (admin) => {
    setSavingAdminId(admin.userId);
    try {
      haptic?.impact('medium');
      await api.removeBotAdmin(admin.userId);
      showToast(`${admin.firstName || admin.userId} bot adminlikdan olindi`, 'success');
      await loadTabData('admins');
    } catch (err) {
      showToast(err.message || "O'chirishda xatolik", 'error');
    } finally {
      setSavingAdminId(null);
    }
  };

  const handleCreateInvite = async () => {
    if (creatingInvite) return;
    setCreatingInvite(true);
    try {
      haptic?.impact('light');
      const res = await api.createBotAdminInvite(invitePerms);
      setLatestInviteUrl(res.inviteUrl);
      showToast('24 soatlik taklif havolasi yaratildi', 'success');
      await loadTabData('admins');
    } catch (err) {
      showToast(err.message || 'Havola yaratishda xatolik', 'error');
    } finally {
      setCreatingInvite(false);
    }
  };

  const handleRevokeInvite = async (inviteId) => {
    try {
      await api.revokeBotAdminInvite(inviteId);
      showToast('Taklif havolasi bekor qilindi', 'success');
      await loadTabData('admins');
    } catch (err) {
      showToast(err.message || 'Bekor qilishda xatolik', 'error');
    }
  };

  const copyText = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      showToast('Havola nusxalandi', 'success');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      showToast("Nusxalab bo'lmadi", 'error');
    }
  };

  if (!isOpen) return null;

  const tabs = [
    { id: 'overview', label: 'Umumiy', icon: BarChart3, visible: true },
    { id: 'users', label: 'Foydalanuvchilar', icon: Users, visible: canManageUsers },
    { id: 'chats', label: 'Chatlar', icon: MessagesSquare, visible: canManageChats },
    { id: 'admins', label: 'Bot adminlar', icon: ShieldCheck, visible: true }
  ].filter(t => t.visible);

  const filteredChats = chatsList.filter(c => {
    const q = chatSearch.trim().toLowerCase();
    if (!q) return true;
    return (c.title || '').toLowerCase().includes(q) || String(c.id).includes(q);
  });

  const renderPermissionEditor = (state, setState, prefix) => (
    <div className="space-y-2.5 pt-1">
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#1A212C] border border-[#2A3341] p-1">
        {[
          { value: 'admin', label: 'Admin' },
          { value: 'super_admin', label: 'Super admin' }
        ].map(r => (
          <button
            key={r.value}
            type="button"
            onClick={() => {
              haptic?.selection();
              setState(prev => ({
                ...prev,
                role: r.value,
                ...(r.value === 'super_admin'
                  ? {
                      canBroadcast: true,
                      canManageUsers: true,
                      canManageChats: true,
                      canManageAdmins: true
                    }
                  : {})
              }));
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition-colors focus-ring ${
              state.role === r.value
                ? 'bg-[#4FD1C5]/15 text-[#4FD1C5]'
                : 'text-[#8A94A6] hover:text-[#EDEFF3]'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {state.role !== 'super_admin' && (
        <div className="space-y-1.5 rounded-xl bg-[#11151C] border border-[#2A3341] divide-y divide-[#2A3341] px-3">
          {PERM_FIELDS.map(f => (
            <label
              key={`${prefix}-${f.key}`}
              className="flex items-center justify-between py-2.5 text-xs text-[#EDEFF3] cursor-pointer"
            >
              <span>{f.label}</span>
              <input
                type="checkbox"
                checked={Boolean(state[f.key])}
                onChange={(e) => setState(prev => ({ ...prev, [f.key]: e.target.checked }))}
                className="w-4 h-4 accent-[#4FD1C5] rounded cursor-pointer"
              />
            </label>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#11151C]/85 backdrop-blur-sm">
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="bot-admin-title"
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 60 }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          className="w-full max-w-lg rounded-t-[20px] sm:rounded-[20px] bg-[#1A212C] border border-[#2A3341] p-5 max-h-[92vh] overflow-y-auto space-y-4"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-[#2A3341]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#4FD1C5]/15 border border-[#4FD1C5]/30 flex items-center justify-center shrink-0">
                <Crown className="w-5 h-5 text-[#4FD1C5]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 id="bot-admin-title" className="text-base font-bold text-[#EDEFF3] truncate">
                  Bot admin paneli
                </h2>
                <p className="text-xs text-[#8A94A6] truncate">
                  {botAdminMe?.isEnvOwner
                    ? 'Bot egasi (to\'liq nazorat)'
                    : botAdminMe?.role === 'super_admin'
                      ? 'Super admin'
                      : 'Cheklangan bot admini'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => loadTabData(activeTab)}
                disabled={loading}
                aria-label="Yangilash"
                className="p-2 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#8A94A6] hover:text-[#EDEFF3] focus-ring"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#4FD1C5]' : ''}`} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Yopish"
                className="p-2 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#8A94A6] hover:text-[#EDEFF3] focus-ring"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Sub-navigation tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-xl bg-[#11151C] border border-[#2A3341] p-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    haptic?.selection();
                    setActiveTab(tab.id);
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-colors focus-ring min-h-[38px] ${
                    isActive
                      ? 'bg-[#4FD1C5]/15 text-[#4FD1C5]'
                      : 'text-[#8A94A6] hover:text-[#EDEFF3]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: OVERVIEW + GLOBAL BROADCAST */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              {overview ? (
                <>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-[20px] bg-[#11151C] border border-[#4FD1C5]/30 p-3.5">
                      <span className="text-xs text-[#8A94A6] block">Bot foydalanuvchilari</span>
                      <span className="font-display text-2xl font-bold text-[#EDEFF3] tabular-nums mt-0.5 block">
                        {overview.totalUsers ?? 0}
                      </span>
                    </div>
                    <div className="rounded-[20px] bg-[#11151C] border border-[#2A3341] p-3.5">
                      <span className="text-xs text-[#8A94A6] block">Faol guruh va kanallar</span>
                      <span className="font-display text-2xl font-bold text-[#4FD1C5] tabular-nums mt-0.5 block">
                        {overview.activeChats ?? 0}
                        <span className="text-xs font-normal text-[#8A94A6] ml-1.5">
                          / {overview.totalChats ?? 0}
                        </span>
                      </span>
                    </div>
                    <div className="rounded-xl bg-[#11151C] border border-[#2A3341] p-3">
                      <span className="text-xs text-[#8A94A6] block">Jami a&apos;zolar</span>
                      <span className="font-display text-lg font-bold text-[#EDEFF3] tabular-nums">
                        {overview.totalMembers ?? 0}
                      </span>
                    </div>
                    <div className="rounded-xl bg-[#11151C] border border-[#2A3341] p-3">
                      <span className="text-xs text-[#8A94A6] block">Faol konkurslar</span>
                      <span className="font-display text-lg font-bold text-[#34D399] tabular-nums">
                        {overview.activeGiveaways ?? 0}
                        <span className="text-xs font-normal text-[#8A94A6] ml-1">
                          / {overview.totalGiveaways ?? 0}
                        </span>
                      </span>
                    </div>
                    <div className="rounded-xl bg-[#11151C] border border-[#2A3341] p-3">
                      <span className="text-xs text-[#8A94A6] block">Premium chatlar</span>
                      <span className="font-display text-lg font-bold text-[#F5B544] tabular-nums">
                        {overview.premiumChats ?? 0}
                      </span>
                    </div>
                    <div className="rounded-xl bg-[#11151C] border border-[#2A3341] p-3">
                      <span className="text-xs text-[#8A94A6] block">Bot adminlar</span>
                      <span className="font-display text-lg font-bold text-[#EDEFF3] tabular-nums">
                        {overview.botAdminsCount ?? 0}
                      </span>
                    </div>
                  </div>

                  {overview.system && (
                    <div className="rounded-xl bg-[#11151C] border border-[#2A3341] p-3 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-[#8A94A6]">
                        <Server className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
                        <span>Muhit: {overview.system.botEnv}</span>
                      </div>
                      <span className="text-[#EDEFF3] font-medium">
                        {overview.system.mode} ({formatUptime(overview.system.uptimeSeconds)})
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-2">
                  <div className="h-20 rounded-2xl bg-[#11151C] animate-pulse" />
                  <div className="h-20 rounded-2xl bg-[#11151C] animate-pulse" />
                </div>
              )}

              {/* Global Broadcast */}
              {canBroadcast && (
                <form
                  onSubmit={handleSendBroadcast}
                  className="rounded-[20px] bg-[#11151C] border border-[#2A3341] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#EDEFF3]">
                      Hammaga xabar yuborish
                    </h3>
                    <span className="text-[11px] text-[#8A94A6]">Global broadcast</span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#1A212C] border border-[#2A3341] p-1">
                    {[
                      { id: 'users', label: 'A\'zolar' },
                      { id: 'chats', label: 'Guruhlar' },
                      { id: 'both', label: 'Barchasi' }
                    ].map(opt => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          haptic?.selection();
                          setBroadcastTarget(opt.id);
                        }}
                        className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors focus-ring ${
                          broadcastTarget === opt.id
                            ? 'bg-[#4FD1C5]/15 text-[#4FD1C5]'
                            : 'text-[#8A94A6] hover:text-[#EDEFF3]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <textarea
                    rows={3}
                    value={broadcastText}
                    onChange={(e) => setBroadcastText(e.target.value)}
                    placeholder="Barcha bot foydalanuvchilari yoki guruhlar uchun xabar matni..."
                    className="w-full rounded-xl bg-[#1A212C] border border-[#2A3341] px-3 py-2.5 text-xs text-[#EDEFF3] placeholder:text-[#8A94A6]/70 focus-ring resize-none"
                  />

                  <div className="flex items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1A212C] border border-[#2A3341] text-xs text-[#8A94A6] hover:text-[#EDEFF3] cursor-pointer min-h-[40px]">
                      <ImagePlus className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
                      <span className="truncate max-w-[140px]">
                        {broadcastPhotoName || 'Rasm biriktirish'}
                      </span>
                      <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                    </label>

                    {broadcastPhoto && (
                      <button
                        type="button"
                        onClick={() => {
                          setBroadcastPhoto(null);
                          setBroadcastPhotoName('');
                        }}
                        className="text-xs text-[#F2545B] px-2 py-1"
                      >
                        O&apos;chirish
                      </button>
                    )}

                    <button
                      type="submit"
                      disabled={sendingBroadcast || !broadcastText.trim()}
                      className="ml-auto inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4FD1C5] text-[#11151C] text-xs font-bold hover:opacity-90 disabled:opacity-50 focus-ring min-h-[40px]"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{sendingBroadcast ? 'Yuborilmoqda...' : 'Yuborish'}</span>
                    </button>
                  </div>

                  {lastBroadcastResult && (
                    <div className="rounded-xl bg-[#34D399]/10 border border-[#34D399]/30 p-2.5 text-xs text-[#34D399]">
                      Natija: {lastBroadcastResult.sentCount} ta yetkazildi, {lastBroadcastResult.failedCount} ta yetkazilmadi (jami {lastBroadcastResult.totalTargets})
                    </div>
                  )}
                </form>
              )}
            </div>
          )}

          {/* TAB 2: KNOWN USERS */}
          {activeTab === 'users' && canManageUsers && (
            <div className="space-y-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loadTabData('users', userSearch);
                }}
                className="flex gap-2"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#8A94A6] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Ism, @username yoki Telegram ID"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#11151C] border border-[#2A3341] text-xs text-[#EDEFF3] placeholder:text-[#8A94A6]/70 focus-ring"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3.5 py-2.5 rounded-xl bg-[#4FD1C5]/15 border border-[#4FD1C5]/30 text-xs font-semibold text-[#4FD1C5] focus-ring"
                >
                  Qidirish
                </button>
              </form>

              {promoteUser && (
                <form
                  onSubmit={handlePromoteUser}
                  className="rounded-2xl bg-[#11151C] border border-[#4FD1C5]/30 p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#EDEFF3]">
                      {promoteUser.firstName || promoteUser.userId} ni Bot Admin qilish
                    </span>
                    <button
                      type="button"
                      onClick={() => setPromoteUser(null)}
                      className="text-xs text-[#8A94A6]"
                    >
                      Bekor qilish
                    </button>
                  </div>
                  {renderPermissionEditor(promotePerms, setPromotePerms, 'promote')}
                  <button
                    type="submit"
                    disabled={savingPromote}
                    className="w-full py-2.5 rounded-xl bg-[#4FD1C5] text-[#11151C] text-xs font-bold focus-ring"
                  >
                    {savingPromote ? 'Saqlanmoqda...' : 'Bot admin etib tayinlash'}
                  </button>
                </form>
              )}

              <div className="rounded-2xl bg-[#11151C] border border-[#2A3341] divide-y divide-[#2A3341] overflow-hidden">
                {usersList.length === 0 ? (
                  <p className="p-4 text-xs text-[#8A94A6] text-center">
                    Foydalanuvchilar topilmadi
                  </p>
                ) : (
                  usersList.map(u => (
                    <div key={u.userId} className="p-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#EDEFF3] truncate">
                          {[u.firstName, u.lastName].filter(Boolean).join(' ') || `Foydalanuvchi ${u.userId}`}
                        </p>
                        <p className="text-[11px] text-[#8A94A6] truncate">
                          {u.username ? `@${u.username}` : `ID: ${u.userId}`}
                        </p>
                      </div>

                      {u.isBotAdmin ? (
                        <span className="px-2 py-1 rounded-lg bg-[#34D399]/15 text-[#34D399] text-[11px] font-semibold shrink-0">
                          {u.botRole === 'super_admin' ? 'Super admin' : 'Bot admin'}
                        </span>
                      ) : (
                        canManageAdmins && (
                          <button
                            type="button"
                            onClick={() => {
                              setPromoteUser(u);
                              setPromotePerms(INITIAL_PERMS);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#4FD1C5]/15 text-[#4FD1C5] text-[11px] font-semibold shrink-0 focus-ring"
                          >
                            <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Admin qilish</span>
                          </button>
                        )
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: CHATS + SUBSCRIPTION MANAGEMENT */}
          {activeTab === 'chats' && canManageChats && (
            <div className="space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#8A94A6] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="text"
                  value={chatSearch}
                  onChange={(e) => setChatSearch(e.target.value)}
                  placeholder="Guruh yoki kanal nomi bo'yicha qidirish"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#11151C] border border-[#2A3341] text-xs text-[#EDEFF3] placeholder:text-[#8A94A6]/70 focus-ring"
                />
              </div>

              <div className="rounded-2xl bg-[#11151C] border border-[#2A3341] divide-y divide-[#2A3341] overflow-hidden">
                {filteredChats.length === 0 ? (
                  <p className="p-4 text-xs text-[#8A94A6] text-center">
                    Chatlar topilmadi
                  </p>
                ) : (
                  filteredChats.map(c => {
                    const isPremium = c.subscription?.plan === 'premium';
                    const isBusy = busyChatId === c.id;
                    return (
                      <div key={c.id} className="p-3.5 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#EDEFF3] truncate">
                              {c.title}
                            </p>
                            <p className="text-[11px] text-[#8A94A6]">
                              {c.chatType} | {c.memberCount ?? 0} a&apos;zo | ID: {c.id}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                c.isActive
                                  ? 'bg-[#34D399]/15 text-[#34D399]'
                                  : 'bg-[#F2545B]/15 text-[#F2545B]'
                              }`}
                            >
                              {c.isActive ? 'Faol' : 'Nofaol'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                isPremium
                                  ? 'bg-[#F5B544]/15 text-[#F5B544]'
                                  : 'bg-[#2A3341] text-[#8A94A6]'
                              }`}
                            >
                              {isPremium ? 'Premium' : 'Free'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleChatPlan(c)}
                            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold border transition-colors focus-ring ${
                              isPremium
                                ? 'bg-[#1A212C] border-[#2A3341] text-[#8A94A6] hover:text-[#EDEFF3]'
                                : 'bg-[#4FD1C5]/15 border-[#4FD1C5]/30 text-[#4FD1C5]'
                            }`}
                          >
                            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{isPremium ? 'Free qilish' : 'Premium berish (30 kun)'}</span>
                          </button>

                          {c.isActive && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleLeaveChat(c)}
                              className="inline-flex items-center gap-1.5 py-2 px-3 rounded-xl bg-[#F2545B]/10 border border-[#F2545B]/30 text-xs font-semibold text-[#F2545B] focus-ring"
                            >
                              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Chiqish</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 4: BOT ADMINS + INVITE LINKS */}
          {activeTab === 'admins' && (
            <div className="space-y-4">
              {/* Current Bot Admins */}
              <div className="rounded-2xl bg-[#11151C] border border-[#2A3341] divide-y divide-[#2A3341] overflow-hidden">
                {adminsList.map(adm => {
                  const isExpanded = expandedAdminId === adm.userId;
                  const canEditThis = canManageAdmins && !adm.isEnvOwner && adm.userId !== botAdminMe?.userId;
                  return (
                    <div key={adm.userId} className="p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-[#EDEFF3] truncate">
                              {adm.firstName || `Admin ${adm.userId}`}
                            </span>
                            {adm.isEnvOwner && (
                              <span className="px-1.5 py-0.5 rounded bg-[#4FD1C5]/15 text-[#4FD1C5] text-[10px] font-semibold">
                                Egasi
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#8A94A6] truncate">
                            {adm.username ? `@${adm.username}` : `ID: ${adm.userId}`}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                              adm.role === 'super_admin'
                                ? 'bg-[#34D399]/15 text-[#34D399]'
                                : 'bg-[#2A3341] text-[#EDEFF3]'
                            }`}
                          >
                            {adm.role === 'super_admin' ? 'Super admin' : 'Admin'}
                          </span>
                          {canEditThis && (
                            <button
                              type="button"
                              onClick={() => {
                                if (isExpanded) {
                                  setExpandedAdminId(null);
                                } else {
                                  setExpandedAdminId(adm.userId);
                                  setEditAdminPerms({
                                    role: adm.role,
                                    canBroadcast: adm.canBroadcast,
                                    canManageUsers: adm.canManageUsers,
                                    canManageChats: adm.canManageChats,
                                    canManageAdmins: adm.canManageAdmins
                                  });
                                }
                              }}
                              aria-label="Huquqlarni tahrirlash"
                              className="p-1.5 rounded-lg bg-[#1A212C] border border-[#2A3341] text-[#8A94A6] hover:text-[#EDEFF3]"
                            >
                              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            </button>
                          )}
                        </div>
                      </div>

                      {isExpanded && canEditThis && (
                        <div className="pt-2 border-t border-[#2A3341] space-y-2.5">
                          {renderPermissionEditor(editAdminPerms, setEditAdminPerms, adm.userId)}
                          <div className="flex gap-2">
                            <button
                              type="button"
                              disabled={savingAdminId === adm.userId}
                              onClick={() => handleSaveAdminEdit(adm.userId)}
                              className="flex-1 py-2 rounded-xl bg-[#4FD1C5] text-[#11151C] text-xs font-bold focus-ring"
                            >
                              Saqlash
                            </button>
                            <button
                              type="button"
                              disabled={savingAdminId === adm.userId}
                              onClick={() => handleRemoveAdmin(adm)}
                              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-[#F2545B]/15 border border-[#F2545B]/30 text-xs font-semibold text-[#F2545B] focus-ring"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Olib tashlash</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Add Bot Admin Directly */}
              {canManageAdmins && (
                <>
                  <form
                    onSubmit={handleAddDirectAdmin}
                    className="rounded-2xl bg-[#11151C] border border-[#2A3341] p-3.5 space-y-2.5"
                  >
                    <h3 className="text-xs font-semibold text-[#EDEFF3]">
                      ID yoki @username orqali qo&apos;shish
                    </h3>
                    <input
                      type="text"
                      value={directTarget}
                      onChange={(e) => setDirectTarget(e.target.value)}
                      placeholder="@username yoki Telegram ID"
                      className="w-full rounded-xl bg-[#1A212C] border border-[#2A3341] px-3 py-2.5 text-xs text-[#EDEFF3] placeholder:text-[#8A94A6]/70 focus-ring"
                    />
                    {renderPermissionEditor(directPerms, setDirectPerms, 'direct')}
                    <button
                      type="submit"
                      disabled={addingAdmin || !directTarget.trim()}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#4FD1C5] text-[#11151C] text-xs font-bold disabled:opacity-50 focus-ring min-h-[42px]"
                    >
                      <UserPlus className="w-4 h-4" aria-hidden="true" />
                      <span>{addingAdmin ? "Qo'shilmoqda..." : "Bot admin qo'shish"}</span>
                    </button>
                  </form>

                  {/* Generate 24h One-Time Invite Link */}
                  <div className="rounded-[20px] bg-[#11151C] border border-[#4FD1C5]/30 p-3.5 space-y-2.5">
                    <h3 className="text-xs font-semibold text-[#EDEFF3]">
                      Bir martalik taklif havolasi (24 soat)
                    </h3>
                    <p className="text-[11px] text-[#8A94A6]">
                      Botga avval yozmagan odamni admin qilish uchun havolani yuboring.
                    </p>
                    {renderPermissionEditor(invitePerms, setInvitePerms, 'invite')}
                    <button
                      type="button"
                      disabled={creatingInvite}
                      onClick={handleCreateInvite}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#4FD1C5]/15 border border-[#4FD1C5]/30 text-xs font-semibold text-[#4FD1C5] focus-ring min-h-[42px]"
                    >
                      <Link2 className="w-4 h-4" aria-hidden="true" />
                      <span>{creatingInvite ? 'Yaratilmoqda...' : 'Taklif havolasi yaratish'}</span>
                    </button>

                    {latestInviteUrl && (
                      <div className="flex items-center gap-2 rounded-xl bg-[#1A212C] border border-[#2A3341] p-2.5">
                        <span className="text-[11px] text-[#EDEFF3] truncate flex-1 font-mono">
                          {latestInviteUrl}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyText(latestInviteUrl, 'latest')}
                          className="p-1.5 rounded-lg bg-[#4FD1C5]/15 text-[#4FD1C5] shrink-0"
                        >
                          {copiedId === 'latest' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    )}

                    {pendingInvites.length > 0 && (
                      <div className="rounded-xl bg-[#1A212C] border border-[#2A3341] divide-y divide-[#2A3341] overflow-hidden">
                        {pendingInvites.map(inv => (
                          <div key={inv.id} className="p-2.5 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[11px] font-medium text-[#EDEFF3] truncate">
                                {inv.role === 'super_admin' ? 'Super admin' : 'Admin'} ({inv.code})
                              </p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => copyText(inv.inviteUrl, inv.id)}
                                className="p-1.5 rounded-lg bg-[#11151C] text-[#4FD1C5]"
                                aria-label="Nusxalash"
                              >
                                {copiedId === inv.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRevokeInvite(inv.id)}
                                className="p-1.5 rounded-lg bg-[#11151C] text-[#F2545B]"
                                aria-label="Bekor qilish"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
