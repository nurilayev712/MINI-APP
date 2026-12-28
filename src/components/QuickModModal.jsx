import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UserX, Flame, AlertCircle } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';

export function QuickModModal({ isOpen, onClose, onSubmit, haptic }) {
  const { t } = useI18n();

  const [targetUser, setTargetUser] = useState('');
  const [action, setAction] = useState('MUTE');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!targetUser.trim()) return;

    haptic?.impact('heavy');
    setIsSubmitting(true);
    try {
      await onSubmit({
        targetUser: targetUser.trim(),
        action,
        durationMinutes: Number(durationMinutes),
        reason: reason.trim() || undefined
      });
      setTargetUser('');
      setReason('');
      onClose();
    } catch (err) {
      haptic?.notification('error');
      setFormError(err?.message || 'Amalni bajarishda xatolik');
    } finally {
      setIsSubmitting(false);
    }
  };

  const actionTypes = [
    { id: 'MUTE', label: 'Mute' },
    { id: 'KICK', label: 'Kick' },
    { id: 'BAN', label: 'Ban' },
    { id: 'WARN', label: 'Ogohlantirish' },
    { id: 'UNMUTE', label: 'Unmute' },
    { id: 'UNBAN', label: 'Unban' },
  ];

  const isDestructive = ['BAN', 'KICK', 'MUTE'].includes(action);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#11151C]/80 backdrop-blur-sm">
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-mod-title"
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 60 }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          className="w-full max-w-lg rounded-t-[20px] sm:rounded-[20px] bg-[#1A212C] border border-[#2A3341] p-5 max-h-[90vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#2A3341]">
            <div className="flex items-center gap-2">
              <UserX className="w-4 h-4 text-[#F2545B]" aria-hidden="true" />
              <h2 id="quick-mod-title" className="text-base font-bold text-[#EDEFF3]">
                {t('quickModTitle')}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="p-1.5 rounded-xl text-[#8A94A6] hover:text-[#EDEFF3] hover:bg-[#11151C] transition-colors focus-ring"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F2545B]/12 border border-[#F2545B]/40 text-xs text-[#F2545B]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-relaxed">{formError}</span>
              </div>
            )}
            <div>
              <label htmlFor="mod-target" className="text-xs font-semibold text-[#EDEFF3] block mb-1.5">
                Foydalanuvchi (@username yoki ID) *
              </label>
              <input
                id="mod-target"
                type="text"
                required
                value={targetUser}
                onChange={(e) => setTargetUser(e.target.value)}
                placeholder={t('targetUserPlaceholder')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#EDEFF3] text-sm placeholder:text-[#8A94A6]/70 focus-ring"
              />
            </div>

            <div>
              <span className="text-xs font-semibold text-[#EDEFF3] block mb-1.5">
                {t('modActionType')}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {actionTypes.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => {
                      haptic?.selection();
                      setAction(act.id);
                    }}
                    className={`py-2.5 rounded-xl text-xs font-semibold border transition-colors text-center focus-ring ${
                      action === act.id
                        ? 'bg-[#F2545B]/15 border-[#F2545B] text-[#F2545B]'
                        : 'bg-[#11151C] border-[#2A3341] text-[#8A94A6] hover:text-[#EDEFF3]'
                    }`}
                  >
                    {act.label}
                  </button>
                ))}
              </div>
            </div>

            {action === 'MUTE' && (
              <div>
                <span className="text-xs font-semibold text-[#EDEFF3] block mb-1.5">
                  {t('muteDuration')}
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { label: '15 daq', val: 15 },
                    { label: '1 soat', val: 60 },
                    { label: '12 soat', val: 720 },
                    { label: '24 soat', val: 1440 },
                  ].map((preset) => (
                    <button
                      key={preset.val}
                      type="button"
                      onClick={() => setDurationMinutes(preset.val)}
                      className={`py-2 rounded-xl text-xs font-medium border transition-colors text-center focus-ring ${
                        durationMinutes === preset.val
                          ? 'bg-[#4FD1C5]/15 border-[#4FD1C5] text-[#4FD1C5] font-semibold'
                          : 'bg-[#11151C] border-[#2A3341] text-[#8A94A6]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label htmlFor="mod-reason" className="text-xs font-semibold text-[#EDEFF3] block mb-1.5">
                Sabab
              </label>
              <input
                id="mod-reason"
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={t('modReasonPlaceholder')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#EDEFF3] text-sm placeholder:text-[#8A94A6]/70 focus-ring"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting || !targetUser.trim()}
                className={`w-full py-3 rounded-xl font-semibold text-sm active:scale-98 transition-transform disabled:opacity-50 flex items-center justify-center gap-2 focus-ring ${
                  isDestructive
                    ? 'bg-[#F2545B] text-[#11151C]'
                    : 'bg-[#4FD1C5] text-[#11151C]'
                }`}
              >
                <Flame className="w-4 h-4" aria-hidden="true" />
                <span>{isSubmitting ? t('loading') : t('executeActionBtn')}</span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
