import React, { useState } from 'react';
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
  AlertCircle
} from 'lucide-react';

const ROLE_OPTIONS = [
  { value: 'full_manager', label: "To'liq boshqaruvchi" },
  { value: 'moderator', label: 'Moderator (faqat jazo va filtr)' },
  { value: 'giveaway_manager', label: 'Konkurs boshqaruvchisi' }
];

export function AdminPanelModal({
  isOpen,
  onClose,
  chat,
  managersData,
  onAddAdmin,
  onUpdateRole,
  onRemoveManager,
  onCreateInvite,
  haptic
}) {
  const [targetUser, setTargetUser] = useState('');
  const [role, setRole] = useState('full_manager');
  const [promoteInTelegram, setPromoteInTelegram] = useState(true);
  const [canDeleteMessages, setCanDeleteMessages] = useState(true);
  const [canRestrictMembers, setCanRestrictMembers] = useState(true);
  const [canPinMessages, setCanPinMessages] = useState(true);
  const [canInviteUsers, setCanInviteUsers] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [inviteRole, setInviteRole] = useState('full_manager');
  const [generatedInviteUrl, setGeneratedInviteUrl] = useState('');
  const [isGeneratingInvite, setIsGeneratingInvite] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);

  if (!isOpen) return null;

  const managers = managersData?.managers || [];
  const candidates = managersData?.candidates || [];
  const botCanPromote = Boolean(managersData?.botCanPromote);

  const handleSubmitDirect = async (e) => {
    e.preventDefault();
    if (!targetUser.trim()) return;

    haptic?.impact('medium');
    setIsSubmitting(true);
    try {
      await onAddAdmin({
        targetUser: targetUser.trim(),
        role,
        promoteInTelegram: botCanPromote ? promoteInTelegram : false,
        telegramRights: {
          can_delete_messages: canDeleteMessages,
          can_restrict_members: canRestrictMembers,
          can_pin_messages: canPinMessages,
          can_invite_users: canInviteUsers
        }
      });
      setTargetUser('');
      haptic?.notification('success');
    } catch (err) {
      haptic?.notification('error');
    } finally {
      setIsSubmitting(false);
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

  const handleCopyInvite = async () => {
    if (!generatedInviteUrl) return;
    try {
      await navigator.clipboard.writeText(generatedInviteUrl);
      setCopiedInvite(true);
      haptic?.selection();
      setTimeout(() => setCopiedInvite(false), 1800);
    } catch (e) {}
  };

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
          className="w-full max-w-lg rounded-t-[20px] sm:rounded-[20px] bg-[#1A212C] border border-[#2A3341] p-5 max-h-[92vh] overflow-y-auto space-y-5"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-[#2A3341]">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="w-5 h-5 text-[#4FD1C5] shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <h2 id="admin-panel-title" className="text-base font-bold text-[#EDEFF3] truncate">
                  Admin panel
                </h2>
                <p className="text-xs text-[#8A94A6] truncate">
                  {chat?.title || 'Guruh'} uchun boshqa odamlarni admin qilish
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

          {/* Direct Add Form */}
          <form onSubmit={handleSubmitDirect} className="space-y-3.5 rounded-2xl bg-[#11151C] border border-[#2A3341] p-4">
            <div className="flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#EDEFF3]">
                Yangi admin qo'shish
              </h3>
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

            {/* Quick pick candidates */}
            {candidates.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-xs text-[#8A94A6] block">
                  Guruhdan tezkor tanlash:
                </span>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                  {candidates.map((cand) => {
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
            </div>

            {/* Promote in Telegram Option */}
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
                    Botda "Admin qo'shish" (Add New Admins) huquqi yo'q — hozircha faqat Mini App panel admini sifatida qo'shiladi. Telegramda ham admin qilish uchun botga shu huquqni bering.
                  </span>
                </p>
              ) : promoteInTelegram && (
                <div className="grid grid-cols-2 gap-2 pt-1 text-xs text-[#8A94A6]">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canDeleteMessages}
                      onChange={(e) => setCanDeleteMessages(e.target.checked)}
                      className="accent-[#4FD1C5] rounded"
                    />
                    <span>Xabar o'chirish</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canRestrictMembers}
                      onChange={(e) => setCanRestrictMembers(e.target.checked)}
                      className="accent-[#4FD1C5] rounded"
                    />
                    <span>A'zolarni cheklash</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canPinMessages}
                      onChange={(e) => setCanPinMessages(e.target.checked)}
                      className="accent-[#4FD1C5] rounded"
                    />
                    <span>Xabar pin qilish</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canInviteUsers}
                      onChange={(e) => setCanInviteUsers(e.target.checked)}
                      className="accent-[#4FD1C5] rounded"
                    />
                    <span>A'zo qo'shish</span>
                  </label>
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

          {/* Current Admins List */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 px-0.5">
              <Users className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#EDEFF3]">
                Hozirgi adminlar ({managers.length})
              </h3>
            </div>

            <div className="rounded-2xl bg-[#11151C] border border-[#2A3341] divide-y divide-[#2A3341] overflow-hidden">
              {managers.length === 0 ? (
                <p className="p-4 text-xs text-[#8A94A6]">Adminlar ro'yxati bo'sh</p>
              ) : (
                managers.map((m) => (
                  <div key={m.id || m.userId} className="p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#EDEFF3] truncate">
                          {m.firstName || (m.username ? `@${m.username}` : `User ${m.userId}`)}
                          {m.username ? ` (@${m.username})` : ''}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span className="text-[11px] text-[#8A94A6] font-display">
                            ID: {m.userId}
                          </span>
                          {m.isTelegramAdmin && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#34D399]/15 text-[#34D399]">
                              Telegram admin
                            </span>
                          )}
                        </div>
                      </div>

                      {m.role === 'owner' ? (
                        <span className="px-2.5 py-1 rounded-lg bg-[#4FD1C5]/15 text-xs font-semibold text-[#4FD1C5] shrink-0">
                          Egasi
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            onRemoveManager(m.userId, {
                              demoteInTelegram: Boolean(m.isTelegramAdmin && botCanPromote)
                            })
                          }
                          aria-label="Adminlikdan olib tashlash"
                          className="px-2.5 py-1.5 rounded-lg bg-[#1A212C] border border-[#2A3341] text-[#F2545B] text-xs font-medium flex items-center gap-1 shrink-0 focus-ring"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Olib tashlash</span>
                        </button>
                      )}
                    </div>

                    {m.role !== 'owner' && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#8A94A6] shrink-0">Roli:</span>
                        <select
                          value={m.role}
                          onChange={(e) => onUpdateRole?.(m.userId, e.target.value)}
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#1A212C] border border-[#2A3341] text-xs text-[#EDEFF3] focus-ring"
                        >
                          {ROLE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Invite Link Fallback */}
          <div className="rounded-2xl bg-[#11151C] border border-[#2A3341] p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Link2 className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
              <h3 className="text-xs font-semibold text-[#EDEFF3]">
                Yoki taklif havolasi bilan qo'shish
              </h3>
            </div>
            <p className="text-[11px] text-[#8A94A6]">
              Foydalanuvchi hali guruhda yozmagan bo'lsa, bir martalik havolani yuboring.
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
                className="px-3 py-2 rounded-xl bg-[#1A212C] border border-[#4FD1C5]/50 text-[#4FD1C5] text-xs font-semibold shrink-0 focus-ring"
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
                  onClick={handleCopyInvite}
                  className="px-3 py-1.5 rounded-lg bg-[#4FD1C5] text-[#11151C] text-xs font-semibold flex items-center gap-1 shrink-0 focus-ring"
                >
                  {copiedInvite ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedInvite ? 'Nusxalandi' : 'Nusxalash'}</span>
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
