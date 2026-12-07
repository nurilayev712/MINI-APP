import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Gift, Sparkles, CalendarClock, Repeat } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';

function toLocalDateTimeInput(dateValue) {
  const d = dateValue ? new Date(dateValue) : new Date(Date.now() + 3600 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function CreateGiveawayModal({ isOpen, onClose, onSubmit, initialData = null, haptic }) {
  const { t } = useI18n();
  const isEditMode = Boolean(initialData?.id);

  const [prize, setPrize] = useState('');
  const [winnersCount, setWinnersCount] = useState(1);
  const [durationHours, setDurationHours] = useState(24);
  const [requiredChannels, setRequiredChannels] = useState('');
  const [startMode, setStartMode] = useState('now');
  const [scheduledAt, setScheduledAt] = useState(() => toLocalDateTimeInput());
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceIntervalDays, setRecurrenceIntervalDays] = useState(7);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setPrize(initialData.prize || '');
        setWinnersCount(initialData.winnersCount || 1);
        setDurationHours(Math.max(1, Math.round((initialData.durationMinutes || 1440) / 60)));
        setRequiredChannels(initialData.requiredChannels || '');
        if (initialData.status === 'SCHEDULED' && initialData.scheduledStartAt) {
          setStartMode('schedule');
          setScheduledAt(toLocalDateTimeInput(initialData.scheduledStartAt));
        } else {
          setStartMode('now');
          setScheduledAt(toLocalDateTimeInput());
        }
        setIsRecurring(Boolean(initialData.isRecurring));
        setRecurrenceIntervalDays(initialData.recurrenceIntervalDays || 7);
      } else {
        setPrize('');
        setWinnersCount(1);
        setDurationHours(24);
        setRequiredChannels('');
        setStartMode('now');
        setScheduledAt(toLocalDateTimeInput());
        setIsRecurring(false);
        setRecurrenceIntervalDays(7);
      }
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prize.trim()) return;

    haptic?.impact('medium');
    setIsSubmitting(true);
    try {
      const payload = {
        prize: prize.trim(),
        winnersCount: Number(winnersCount),
        durationHours: Number(durationHours),
        requiredChannels: requiredChannels.trim() || undefined,
        scheduledStartAt: startMode === 'schedule' ? new Date(scheduledAt).toISOString() : null,
        isRecurring,
        recurrenceIntervalDays: isRecurring ? Math.max(1, Number(recurrenceIntervalDays) || 7) : null
      };

      await onSubmit(payload, initialData?.id);
      onClose();
    } catch (err) {
      haptic?.notification('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const durationPresets = [
    { label: '1 soat', hours: 1 },
    { label: '6 soat', hours: 6 },
    { label: '24 soat', hours: 24 },
    { label: '3 kun', hours: 72 },
    { label: '7 kun', hours: 168 }
  ];

  const intervalPresets = [
    { label: '1 kun', days: 1 },
    { label: '3 kun', days: 3 },
    { label: '1 hafta', days: 7 },
    { label: '1 oy', days: 30 }
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#11151C]/80 backdrop-blur-sm">
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="giveaway-modal-title"
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 60 }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          className="w-full max-w-lg rounded-t-[20px] sm:rounded-[20px] bg-[#1A212C] border border-[#2A3341] p-5 max-h-[92vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#2A3341]">
            <div className="flex items-center gap-2">
              <Gift className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
              <h2 id="giveaway-modal-title" className="text-base font-bold text-[#EDEFF3]">
                {isEditMode ? t('editModalTitle') : t('createModalTitle')}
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
            <div>
              <label htmlFor="gw-prize" className="text-xs font-semibold text-[#EDEFF3] block mb-1.5">
                {t('prize')} *
              </label>
              <input
                id="gw-prize"
                type="text"
                required
                value={prize}
                onChange={(e) => setPrize(e.target.value)}
                placeholder={t('prizePlaceholder')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#EDEFF3] text-sm placeholder:text-[#8A94A6]/70 focus-ring"
              />
            </div>

            <div>
              <label htmlFor="gw-winners" className="text-xs font-semibold text-[#EDEFF3] block mb-1.5">
                {t('winnersCount')}
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setWinnersCount(prev => Math.max(1, prev - 1))}
                  aria-label="Kamaytirish"
                  className="w-10 h-10 rounded-xl bg-[#11151C] text-[#EDEFF3] font-display font-bold text-lg flex items-center justify-center border border-[#2A3341] active:scale-95 transition-transform focus-ring"
                >
                  -
                </button>
                <input
                  id="gw-winners"
                  type="number"
                  min="1"
                  max="100"
                  value={winnersCount}
                  onChange={(e) => setWinnersCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="flex-1 text-center py-2 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#EDEFF3] font-display font-bold text-base focus-ring"
                />
                <button
                  type="button"
                  onClick={() => setWinnersCount(prev => prev + 1)}
                  aria-label="Oshirish"
                  className="w-10 h-10 rounded-xl bg-[#11151C] text-[#EDEFF3] font-display font-bold text-lg flex items-center justify-center border border-[#2A3341] active:scale-95 transition-transform focus-ring"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-[#EDEFF3] block mb-1.5">
                {t('durationHours')}
              </span>
              <div className="grid grid-cols-5 gap-1.5">
                {durationPresets.map((preset) => (
                  <button
                    key={preset.hours}
                    type="button"
                    onClick={() => {
                      haptic?.selection();
                      setDurationHours(preset.hours);
                    }}
                    className={`py-2 rounded-xl text-xs font-medium border transition-colors text-center focus-ring ${
                      durationHours === preset.hours
                        ? 'bg-[#4FD1C5]/15 border-[#4FD1C5] text-[#4FD1C5] font-semibold'
                        : 'bg-[#11151C] border-[#2A3341] text-[#8A94A6] hover:text-[#EDEFF3]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {(!isEditMode || initialData?.status === 'SCHEDULED') && (
              <div className="p-3 rounded-xl bg-[#11151C] border border-[#2A3341] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#EDEFF3] flex items-center gap-1.5">
                    <CalendarClock className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
                    {t('startsAtLabel')}
                  </span>
                  <div className="flex rounded-lg bg-[#1A212C] border border-[#2A3341] p-0.5 text-xs font-medium">
                    <button
                      type="button"
                      onClick={() => setStartMode('now')}
                      className={`px-2.5 py-1 rounded-md transition-colors focus-ring ${
                        startMode === 'now'
                          ? 'bg-[#4FD1C5]/15 text-[#4FD1C5] font-semibold'
                          : 'text-[#8A94A6]'
                      }`}
                    >
                      {t('startNowOption')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setStartMode('schedule')}
                      className={`px-2.5 py-1 rounded-md transition-colors focus-ring ${
                        startMode === 'schedule'
                          ? 'bg-[#4FD1C5]/15 text-[#4FD1C5] font-semibold'
                          : 'text-[#8A94A6]'
                      }`}
                    >
                      {t('startScheduleOption')}
                    </button>
                  </div>
                </div>

                {startMode === 'schedule' && (
                  <input
                    type="datetime-local"
                    required
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#1A212C] border border-[#2A3341] text-[#EDEFF3] text-xs font-medium focus-ring"
                  />
                )}
              </div>
            )}

            <div className="p-3 rounded-xl bg-[#11151C] border border-[#2A3341] space-y-2.5">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs font-semibold text-[#EDEFF3] flex items-center gap-1.5">
                  <Repeat className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
                  {t('recurringToggle')}
                </span>
                <input
                  type="checkbox"
                  checked={isRecurring}
                  onChange={(e) => {
                    haptic?.selection();
                    setIsRecurring(e.target.checked);
                  }}
                  className="w-5 h-5 accent-[#4FD1C5] rounded cursor-pointer focus-ring"
                />
              </label>

              {isRecurring && (
                <div className="space-y-2 pt-1">
                  <div className="grid grid-cols-4 gap-1.5">
                    {intervalPresets.map((p) => (
                      <button
                        key={p.days}
                        type="button"
                        onClick={() => setRecurrenceIntervalDays(p.days)}
                        className={`py-1.5 rounded-xl text-xs font-medium border transition-colors focus-ring ${
                          recurrenceIntervalDays === p.days
                            ? 'bg-[#4FD1C5]/15 border-[#4FD1C5] text-[#4FD1C5] font-semibold'
                            : 'bg-[#1A212C] border-[#2A3341] text-[#8A94A6]'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <label htmlFor="gw-interval" className="text-xs text-[#8A94A6]">
                      {t('recurringIntervalLabel')}:
                    </label>
                    <input
                      id="gw-interval"
                      type="number"
                      min="1"
                      max="365"
                      value={recurrenceIntervalDays}
                      onChange={(e) => setRecurrenceIntervalDays(Math.max(1, parseInt(e.target.value, 10) || 1))}
                      className="w-20 text-center py-1 rounded-lg bg-[#1A212C] border border-[#2A3341] text-[#EDEFF3] font-display text-xs font-bold focus-ring"
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="gw-channels" className="text-xs font-semibold text-[#EDEFF3] block mb-1.5">
                {t('requiredChannels')} (ixtiyoriy)
              </label>
              <input
                id="gw-channels"
                type="text"
                value={requiredChannels}
                onChange={(e) => setRequiredChannels(e.target.value)}
                placeholder="@kanal1, @kanal2"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#EDEFF3] text-sm placeholder:text-[#8A94A6]/70 focus-ring"
              />
              <p className="text-xs text-[#8A94A6] mt-1">
                {t('requiredChannelsHint')}
              </p>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting || !prize.trim()}
                className="w-full py-3 rounded-xl bg-[#4FD1C5] text-[#11151C] font-semibold text-sm active:scale-98 transition-transform disabled:opacity-50 flex items-center justify-center gap-2 focus-ring"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>
                  {isSubmitting
                    ? t('loading')
                    : (isEditMode || startMode === 'schedule' ? t('scheduleSubmitBtn') : t('createSubmitBtn'))}
                </span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
