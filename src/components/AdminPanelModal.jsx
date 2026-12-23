import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ShieldCheck,
  UserPlus,
  Users,
  Copy,
  Check,
  Trash2,
  Link2,
  AlertCircle,
  Search,
  Sliders,
  Award,
  Save,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

const ROLE_OPTIONS = [
  {
    value: 'full_manager',
    label: "To'liq boshqaruvchi",
    summary: 'Jazo, filtr, konkurs, e\'lon, statistika va sozlamalar'
  },
  {
    value: 'moderator',
    label: 'Moderator',
    summary: 'Kick, mute, ban, ogohlantirish va so\'z/havola filtri'
  },
  {
    value: 'giveaway_manager',
    label: 'Konkurs boshqaruvchisi',
    summary: 'Konkurs yaratish, rejalashtirish va e\'lon yuborish'
  }
];

const ROLE_LABELS = {
  owner: 'Egasi',
  full_manager: "To'liq boshqaruvchi",
  moderator: 'Moderator',
  giveaway_manager: 'Konkurs boshqaruvchisi'
};

const QUICK_PRESETS = [
  {
    id: 'super',
    label: 'Super admin',
    role: 'full_manager',
    customTitle: 'Admin',
    rights: {
      can_delete_messages: true,
      can_restrict_members: true,
      can_pin_messages: true,
      can_invite_users: true,
      can_manage_video_chats: true,
      can_change_info: false
    }
  },
  {
    id: 'mod',
    label: 'Moderator',
    role: 'moderator',
    customTitle: 'Moderator',
    rights: {
      can_delete_messages: true,
      can_restrict_members: true,
      can_pin_messages: false,
      can_invite_users: false,
      can_manage_video_chats: false,
      can_change_info: false
    }
  },
  {
    id: 'gw',
    label: 'Konkurschi',
    role: 'giveaway_manager',
    customTitle: 'Konkurs',
    rights: {
      can_delete_messages: false,
      can_restrict_members: false,
      can_pin_messages: true,
      can_invite_users: true,
      can_manage_video_chats: false,
      can_change_info: false
    }
  }
];

const DEFAULT_RIGHTS = {
  can_delete_messages: true,
  can_restrict_members: true,
  can_pin_messages: true,
  can_invite_users: true,
  can_manage_video_chats: false,
  can_change_info: false,
  can_post_messages: true,
  can_edit_messages: true
};

export function AdminPanelModal({
  isOpen,
  onClose,
  chat,
  managersData,
  onAddAdmin,
  onUpdateManager,
  onRemoveManager,
  onCreateInvite,
  onRevokeInvite,
  haptic
}) {
  const [section, setSection] = useState('admins'); // 'admins' | 'add' | 'invites'
  const [searchQuery, setSearchQuery] = useState('');

  // Add form state
  const [targetUser, setTargetUser] = useState('');
  const [role, setRole] = useState('full_manager');
  const [customTitle, setCustomTitle] = useState('');
  const [promoteInTelegram, setPromoteInTelegram] = useState(true);
  const [telegramRights, setTelegramRights] = useState(DEFAULT_RIGHTS);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Inline edit state for existing managers
  const [editingUserId, setEditingUserId] = useState(null);
  const [editRole, setEditRole] = useState('full_manager');
  const [editCustomTitle, setEditCustomTitle] = useState('');
  const [editUpdateTelegram, setEditUpdateTelegram] = useState(false);
  const [editRights, setEditRights] = useState(DEFAULT_RIGHTS);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Invites state
  const [inviteRole, setInviteRole] = useState('full_manager');
  const [generatedInviteUrl, setGeneratedInviteUrl] = useState('');
  const [isGeneratingInvite, setIsGeneratingInvite] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  const managers = managersData?.managers || [];
  const candidates = managersData?.candidates || [];
  const pendingInvites = managersData?.pendingInvites || [];
  const botCanPromote = Boolean(managersData?.botCanPromote);
  const isChannel = (managersData?.chatType || chat?.type) === 'channel';
  const isSupergroup = (managersData?.chatType || chat?.type) === 'supergroup';

  const telegramAdminCount = useMemo(
    () => managers.filter(m => m.isTelegramAdmin).length,
    [managers]
  );

  const filteredManagers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return managers;
    return managers.filter(m =>
      String(m.userId).includes(q) ||
      (m.username || '').toLowerCase().includes(q) ||
      (m.firstName || '').toLowerCase().includes(q) ||
      (m.customTitle || '').toLowerCase().includes(q)
    );
  }, [managers, searchQuery]);

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return candidates;
    return candidates.filter(c =>
      String(c.userId).includes(q) ||
      (c.username || '').toLowerCase().includes(q) ||
      (c.firstName || '').toLowerCase().includes(q)
    );
  }, [candidates, searchQuery]);

  if (!isOpen) return null;

  const selectedRoleInfo = ROLE_OPTIONS.find(r => r.value === role);

  const applyPreset = (preset) => {
    haptic?.selection();
    setRole(preset.role);
    setCustomTitle(preset.customTitle);
    setTelegramRights(prev => ({ ...prev, ...preset.rights }));
  };

  const toggleRight = (setter, key) => {
    haptic?.selection();
    setter(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmitDirect = async (e) => {
    e.preventDefault();
    if (!targetUser.trim()) return;

    haptic?.impact('medium');
    setIsSubmitting(true);
    try {
      await onAddAdmin({
        targetUser: targetUser.trim(),
        role,
        customTitle: customTitle.trim(),
        promoteInTelegram: botCanPromote ? promoteInTelegram : false,
        telegramRights
      });
      setTargetUser('');
      setCustomTitle('');
      setSection('admins');
      haptic?.notification('success');
    } catch (err) {
      haptic?.notification('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEditingManager = (m) => {
    if (editingUserId === m.userId) {
      setEditingUserId(null);
      return;
    }
    haptic?.selection();
    setEditingUserId(m.userId);
    setEditRole(m.role || 'full_manager');
    setEditCustomTitle(m.customTitle || '');
    setEditUpdateTelegram(Boolean(m.isTelegramAdmin && botCanPromote));
    setEditRights({
      ...DEFAULT_RIGHTS,
      ...(m.telegramRights || {})
    });
  };

  const handleSaveEdit = async (userId) => {
    setIsSavingEdit(true);
    try {
      await onUpdateManager(userId, {
        role: editRole,
        updateTelegramRights: botCanPromote ? editUpdateTelegram : false,
        telegramRights: editRights,
        ...(isSupergroup && botCanPromote && editUpdateTelegram
          ? { customTitle: editCustomTitle.trim() }
          : {})
      });
      setEditingUserId(null);
      haptic?.notification('success');
    } catch (err) {
      haptic?.notification('error');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleGenerateInvite = async () => {
    setIsGeneratingInvite(true);
    try {
      const res = await onCreateInvite(inviteRole);
      if (res?.inviteUrl) {
        setGeneratedInviteUrl(res.inviteUrl);
      }
      haptic?.notification('success');
    } catch (e) {
      haptic?.notification('error');
    } finally {
      setIsGeneratingInvite(false);
    }
  };

  const handleCopy = async (text, key) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      haptic?.selection();
      setTimeout(() => setCopiedKey(''), 1800);
    } catch (e) {}
  };

  const rightsGrid = isChannel
    ? [
        { key: 'can_post_messages', label: 'Post joylash' },
        { key: 'can_edit_messages', label: 'Post tahrirlash' },
        { key: 'can_delete_messages', label: "Xabar o'chirish" },
        { key: 'can_invite_users', label: "A'zo qo'shish" }
      ]
    : [
        { key: 'can_delete_messages', label: "Xabar o'chirish" },
        { key: 'can_restrict_members', label: "A'zolarni cheklash" },
        { key: 'can_pin_messages', label: 'Xabar pin qilish' },
        { key: 'can_invite_users', label: "A'zo qo'shish" },
        { key: 'can_manage_video_chats', label: 'Ovozli/Video chat' },
        { key: 'can_change_info', label: 'Guruh info tahriri' }
      ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#11151C]/85 backdrop-blur-sm">
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-panel-title"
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
                <ShieldCheck className="w-5 h-5 text-[#4FD1C5]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 id="admin-panel-title" className="text-base font-bold text-[#EDEFF3] truncate">
                  Admin panel
                </h2>
                <p className="text-xs text-[#8A94A6] truncate">
                  {chat?.title || 'Guruh'} uchun boshqaruv markazi
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="p-2 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#8A94A6] hover:text-[#EDEFF3] focus-ring shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Mini stats summary */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-[#11151C] border border-[#2A3341] p-2.5">
              <span className="text-[11px] text-[#8A94A6] block">Jami admin</span>
              <span className="font-display text-lg font-bold text-[#EDEFF3] tabular-nums">
                {managers.length}
              </span>
            </div>
            <div className="rounded-xl bg-[#11151C] border border-[#2A3341] p-2.5">
              <span className="text-[11px] text-[#8A94A6] block">Telegram admin</span>
              <span className="font-display text-lg font-bold text-[#34D399] tabular-nums">
                {telegramAdminCount}
              </span>
            </div>
            <div className="rounded-xl bg-[#11151C] border border-[#2A3341] p-2.5">
              <span className="text-[11px] text-[#8A94A6] block">Kutilayotgan</span>
              <span className="font-display text-lg font-bold text-[#4FD1C5] tabular-nums">
                {pendingInvites.length}
              </span>
            </div>
          </div>

          {/* Sub-navigation pills */}
          <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#11151C] border border-[#2A3341] p-1">
            {[
              { id: 'admins', label: `Adminlar (${managers.length})` },
              { id: 'add', label: "Admin qo'shish" },
              { id: 'invites', label: `Takliflar (${pendingInvites.length})` }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  haptic?.selection();
                  setSection(tab.id);
                }}
                className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors focus-ring truncate ${
                  section === tab.id
                    ? 'bg-[#4FD1C5]/15 text-[#4FD1C5]'
                    : 'text-[#8A94A6] hover:text-[#EDEFF3]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* SECTION 1: ADMINS LIST + GRANULAR RIGHTS EDITOR */}
          {section === 'admins' && (
            <div className="space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#8A94A6] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Adminlarni @username, ism yoki ID bo'yicha qidirish"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#EDEFF3] text-xs placeholder:text-[#8A94A6]/70 focus-ring"
                />
              </div>

              <div className="rounded-2xl bg-[#11151C] border border-[#2A3341] divide-y divide-[#2A3341] overflow-hidden">
                {filteredManagers.length === 0 ? (
                  <div className="p-6 text-center space-y-2">
                    <Users className="w-7 h-7 text-[#8A94A6] mx-auto" aria-hidden="true" />
                    <p className="text-xs text-[#8A94A6]">Mos keladigan admin topilmadi</p>
                  </div>
                ) : (
                  filteredManagers.map((m) => {
                    const isExpanded = editingUserId === m.userId;
                    return (
                      <div key={m.id || m.userId} className="p-3.5 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#EDEFF3] truncate">
                              {m.firstName || (m.username ? `@${m.username}` : `User ${m.userId}`)}
                              {m.username ? ` (@${m.username})` : ''}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                              <span className="text-[11px] text-[#8A94A6] font-display">
                                ID: {m.userId}
                              </span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#1A212C] border border-[#2A3341] text-[#EDEFF3]">
                                {ROLE_LABELS[m.role] || m.role}
                              </span>
                              {m.isTelegramAdmin && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#34D399]/15 text-[#34D399]">
                                  {m.customTitle ? `TG: ${m.customTitle}` : 'Telegram admin'}
                                </span>
                              )}
                              {m.actionsCount > 0 && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#4FD1C5]/12 text-[#4FD1C5] font-display">
                                  {m.actionsCount} ta harakat
                                </span>
                              )}
                            </div>
                          </div>

                          {m.role === 'owner' ? (
                            <span className="px-2.5 py-1 rounded-lg bg-[#4FD1C5]/15 text-xs font-semibold text-[#4FD1C5] shrink-0">
                              Egasi
                            </span>
                          ) : (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => startEditingManager(m)}
                                aria-expanded={isExpanded}
                                className="px-2.5 py-1.5 rounded-lg bg-[#1A212C] border border-[#2A3341] text-[#EDEFF3] text-xs font-medium flex items-center gap-1 focus-ring"
                              >
                                <Sliders className="w-3.5 h-3.5 text-[#4FD1C5]" aria-hidden="true" />
                                {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onRemoveManager(m.userId, {
                                    demoteInTelegram: Boolean(m.isTelegramAdmin && botCanPromote)
                                  })
                                }
                                aria-label="Olib tashlash"
                                className="px-2.5 py-1.5 rounded-lg bg-[#1A212C] border border-[#2A3341] text-[#F2545B] text-xs font-medium flex items-center gap-1 focus-ring"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </div>

                        {isExpanded && m.role !== 'owner' && (
                          <div className="rounded-xl bg-[#1A212C] border border-[#2A3341] p-3 space-y-3">
                            <div>
                              <label className="text-xs text-[#8A94A6] block mb-1">
                                Panel roli
                              </label>
                              <select
                                value={editRole}
                                onChange={(e) => setEditRole(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg bg-[#11151C] border border-[#2A3341] text-xs text-[#EDEFF3] focus-ring"
                              >
                                {ROLE_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {botCanPromote && (
                              <div className="space-y-2.5">
                                <label className="flex items-center justify-between gap-2 cursor-pointer text-xs text-[#EDEFF3]">
                                  <span>Telegram huquqlarini ham yangilash</span>
                                  <input
                                    type="checkbox"
                                    checked={editUpdateTelegram}
                                    onChange={(e) => setEditUpdateTelegram(e.target.checked)}
                                    className="w-4 h-4 accent-[#4FD1C5] rounded"
                                  />
                                </label>

                                {editUpdateTelegram && (
                                  <>
                                    <div className="grid grid-cols-2 gap-1.5 text-xs text-[#8A94A6]">
                                      {rightsGrid.map((item) => (
                                        <label key={item.key} className="flex items-center gap-1.5 cursor-pointer">
                                          <input
                                            type="checkbox"
                                            checked={Boolean(editRights[item.key])}
                                            onChange={() => toggleRight(setEditRights, item.key)}
                                            className="accent-[#4FD1C5] rounded"
                                          />
                                          <span>{item.label}</span>
                                        </label>
                                      ))}
                                    </div>

                                    {isSupergroup && (
                                      <div>
                                        <label className="text-xs text-[#8A94A6] flex items-center gap-1 mb-1">
                                          <Award className="w-3.5 h-3.5 text-[#4FD1C5]" aria-hidden="true" />
                                          <span>Admin unvoni (0–16 belgi)</span>
                                        </label>
                                        <input
                                          type="text"
                                          maxLength={16}
                                          value={editCustomTitle}
                                          onChange={(e) => setEditCustomTitle(e.target.value)}
                                          placeholder="Masalan: Bosh Moderator"
                                          className="w-full px-3 py-1.5 rounded-lg bg-[#11151C] border border-[#2A3341] text-xs text-[#EDEFF3] focus-ring"
                                        />
                                      </div>
                                    )}
                                  </>
                                )}
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() => handleSaveEdit(m.userId)}
                              disabled={isSavingEdit}
                              className="w-full py-2 px-3 rounded-lg bg-[#4FD1C5] text-[#11151C] text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50 focus-ring"
                            >
                              <Save className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{isSavingEdit ? 'Saqlanmoqda...' : "O'zgarishlarni saqlash"}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* SECTION 2: ADD NEW ADMIN */}
          {section === 'add' && (
            <form onSubmit={handleSubmitDirect} className="space-y-3.5 rounded-2xl bg-[#11151C] border border-[#2A3341] p-4">
              {/* Role presets */}
              <div className="space-y-1.5">
                <span className="text-xs text-[#8A94A6] block">Tezkor andoza tanlash</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {QUICK_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className={`py-2 px-2 rounded-xl border text-xs font-medium transition-colors focus-ring ${
                        role === preset.role
                          ? 'bg-[#4FD1C5]/15 border-[#4FD1C5] text-[#4FD1C5] font-semibold'
                          : 'bg-[#1A212C] border-[#2A3341] text-[#8A94A6] hover:text-[#EDEFF3]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="admin-target-input" className="text-xs font-medium text-[#8A94A6] block mb-1.5">
                  Foydalanuvchi (@username yoki Telegram ID)
                </label>
                <input
                  id="admin-target-input"
                  type="text"
                  value={targetUser}
                  onChange={(e) => setTargetUser(e.target.value)}
                  placeholder="@username yoki 123456789"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A212C] border border-[#2A3341] text-[#EDEFF3] text-sm placeholder:text-[#8A94A6]/70 focus-ring"
                />
              </div>

              {/* Candidate list */}
              {filteredCandidates.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-xs text-[#8A94A6] block">
                    Guruhdagi ma'lum a'zolardan tanlash:
                  </span>
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                    {filteredCandidates.map((cand) => {
                      const label = cand.username ? `@${cand.username}` : (cand.firstName || cand.userId);
                      const value = cand.username ? `@${cand.username}` : cand.userId;
                      return (
                        <button
                          key={cand.userId}
                          type="button"
                          onClick={() => {
                            haptic?.selection();
                            setTargetUser(value);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#1A212C] border border-[#2A3341] hover:border-[#4FD1C5]/60 text-xs text-[#EDEFF3] focus-ring"
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="admin-role-select" className="text-xs font-medium text-[#8A94A6] block mb-1.5">
                  Panel roli
                </label>
                <select
                  id="admin-role-select"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A212C] border border-[#2A3341] text-[#EDEFF3] text-xs font-medium focus-ring"
                >
                  {ROLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {selectedRoleInfo && (
                  <p className="text-[11px] text-[#8A94A6] mt-1">
                    Ruxsatlar: {selectedRoleInfo.summary}
                  </p>
                )}
              </div>

              {/* Telegram promotion block */}
              <div className="rounded-xl bg-[#1A212C] border border-[#2A3341] p-3 space-y-2.5">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-xs font-medium text-[#EDEFF3]">
                    Telegram guruh/kanalda ham admin qilish
                  </span>
                  <input
                    type="checkbox"
                    checked={botCanPromote && promoteInTelegram}
                    disabled={!botCanPromote}
                    onChange={(e) => {
                      haptic?.selection();
                      setPromoteInTelegram(e.target.checked);
                    }}
                    className="w-4 h-4 accent-[#4FD1C5] rounded cursor-pointer disabled:opacity-40 focus-ring"
                  />
                </label>

                {!botCanPromote ? (
                  <p className="text-[11px] text-[#F5B544] flex items-start gap-1.5 leading-snug">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Botda "Admin qo'shish" (Add New Admins) huquqi yo'q — hozircha faqat Mini App panel admini sifatida qo'shiladi.
                    </span>
                  </p>
                ) : promoteInTelegram && (
                  <div className="space-y-2.5 pt-1">
                    <div className="grid grid-cols-2 gap-2 text-xs text-[#8A94A6]">
                      {rightsGrid.map((item) => (
                        <label key={item.key} className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(telegramRights[item.key])}
                            onChange={() => toggleRight(setTelegramRights, item.key)}
                            className="accent-[#4FD1C5] rounded"
                          />
                          <span>{item.label}</span>
                        </label>
                      ))}
                    </div>

                    {isSupergroup && (
                      <div>
                        <label htmlFor="admin-custom-title" className="text-xs text-[#8A94A6] flex items-center gap-1 mb-1">
                          <Award className="w-3.5 h-3.5 text-[#4FD1C5]" aria-hidden="true" />
                          <span>Telegram unvoni / badge (ixtiyoriy, 16 belgi)</span>
                        </label>
                        <input
                          id="admin-custom-title"
                          type="text"
                          maxLength={16}
                          value={customTitle}
                          onChange={(e) => setCustomTitle(e.target.value)}
                          placeholder="Masalan: Bosh Admin"
                          className="w-full px-3 py-2 rounded-lg bg-[#11151C] border border-[#2A3341] text-xs text-[#EDEFF3] focus-ring"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !targetUser.trim()}
                className="w-full py-2.5 px-4 rounded-xl bg-[#4FD1C5] text-[#11151C] text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-50 focus-ring"
              >
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                <span>{isSubmitting ? 'Saqlanmoqda...' : 'Admin qilish'}</span>
              </button>
            </form>
          )}

          {/* SECTION 3: INVITE LINKS & PENDING REVOCATION */}
          {section === 'invites' && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-[#11151C] border border-[#2A3341] p-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
                  <h3 className="text-xs font-semibold text-[#EDEFF3]">
                    Yangi taklif havolasi yaratish (24 soat)
                  </h3>
                </div>
                <p className="text-[11px] text-[#8A94A6]">
                  Foydalanuvchi hali guruhda yozmagan bo'lsa, bir martalik havolani yuboring — ochishi bilan tanlangan rol beriladi.
                </p>
                <div className="flex gap-2">
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-[#1A212C] border border-[#2A3341] text-[#EDEFF3] text-xs font-medium focus-ring"
                  >
                    {ROLE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleGenerateInvite}
                    disabled={isGeneratingInvite}
                    className="px-3 py-2 rounded-xl bg-[#4FD1C5] text-[#11151C] text-xs font-semibold shrink-0 focus-ring"
                  >
                    {isGeneratingInvite ? 'Kutilmoqda...' : 'Havola yaratish'}
                  </button>
                </div>

                {generatedInviteUrl && (
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      readOnly
                      value={generatedInviteUrl}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#1A212C] border border-[#2A3341] text-xs text-[#EDEFF3] focus-ring"
                    />
                    <button
                      type="button"
                      onClick={() => handleCopy(generatedInviteUrl, 'new')}
                      className="px-3 py-1.5 rounded-lg bg-[#4FD1C5] text-[#11151C] text-xs font-semibold flex items-center gap-1 shrink-0 focus-ring"
                    >
                      {copiedKey === 'new' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === 'new' ? 'Nusxalandi' : 'Nusxalash'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Active pending invites */}
              <div className="rounded-2xl bg-[#11151C] border border-[#2A3341] divide-y divide-[#2A3341] overflow-hidden">
                <div className="px-4 py-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#EDEFF3]">
                    Faol taklif havolalari ({pendingInvites.length})
                  </span>
                </div>
                {pendingInvites.length === 0 ? (
                  <p className="p-4 text-xs text-[#8A94A6]">
                    Hozircha ishlatilmagan taklif havolalari yo'q.
                  </p>
                ) : (
                  pendingInvites.map((inv) => (
                    <div key={inv.id} className="p-3.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#EDEFF3] truncate">
                          {ROLE_LABELS[inv.role] || inv.role}
                        </p>
                        <p className="text-[11px] text-[#8A94A6] font-display truncate">
                          Kod: {inv.code}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopy(inv.inviteUrl, inv.id)}
                          aria-label="Havolani nusxalash"
                          className="p-2 rounded-lg bg-[#1A212C] border border-[#2A3341] text-[#4FD1C5] focus-ring"
                        >
                          {copiedKey === inv.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRevokeInvite?.(inv.id)}
                          aria-label="Taklifni bekor qilish"
                          className="p-2 rounded-lg bg-[#1A212C] border border-[#2A3341] text-[#F2545B] focus-ring"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
