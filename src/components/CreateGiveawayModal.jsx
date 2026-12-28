import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Gift,
  Sparkles,
  CalendarClock,
  Repeat,
  AlertCircle,
  ImagePlus,
  Ticket,
  Zap,
  ShieldCheck,
  Trash2
} from 'lucide-react';
import { useI18n } from '../hooks/useI18n';

function toLocalDateTimeInput(dateValue) {
  const d = dateValue ? new Date(dateValue) : new Date(Date.now() + 3600 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function CreateGiveawayModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  availableChannels = [],
  haptic
}) {
  const { t } = useI18n();
  const isEditMode = Boolean(initialData?.id);

  const [prize, setPrize] = useState('');
  const [winnersCount, setWinnersCount] = useState(1);
  const [maxParticipants, setMaxParticipants] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [referralEnabled, setReferralEnabled] = useState(false);
  const [maxTicketsPerUser, setMaxTicketsPerUser] = useState(10);
  const [requireBoost, setRequireBoost] = useState(false);
  const [boostChannels, setBoostChannels] = useState('');
  const [antiFakeEnabled, setAntiFakeEnabled] = useState(false);
  const [durationMinutes, setDurationMinutes] = useState(1440);
  const [requiredChannels, setRequiredChannels] = useState('');
  const [startMode, setStartMode] = useState('now');
  const [scheduledAt, setScheduledAt] = useState(() => toLocalDateTimeInput());
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceIntervalDays, setRecurrenceIntervalDays] = useState(7);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const fileRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setFormError('');
      if (initialData) {
        setPrize(initialData.prize || '');
        setWinnersCount(initialData.winnersCount || 1);
        setMaxParticipants(initialData.maxParticipants ? String(initialData.maxParticipants) : '');
        setPhotoUrl(initialData.photoUrl || '');
        setReferralEnabled(Boolean(initialData.referralEnabled));
        setMaxTicketsPerUser(initialData.maxTicketsPerUser || 10);
        setRequireBoost(Boolean(initialData.requireBoost));
        setBoostChannels(initialData.boostChannels || '');
        setAntiFakeEnabled(Boolean(initialData.antiFakeEnabled));
        setDurationMinutes(Math.max(1, initialData.durationMinutes || 1440));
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
        setMaxParticipants('');
        setPhotoUrl('');
        setReferralEnabled(false);
        setMaxTicketsPerUser(10);
        setRequireBoost(false);
        setBoostChannels('');
        setAntiFakeEnabled(false);
        setDurationMinutes(1440);
        setRequiredChannels('');
        setStartMode('now');
        setScheduledAt(toLocalDateTimeInput());
        setIsRecurring(false);
        setRecurrenceIntervalDays(7);
      }
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleBannerChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setFormError('Banner rasmi 4 MB dan oshmasligi kerak');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoUrl(reader.result);
      haptic?.selection();
    };
    reader.readAsDataURL(file);
  };

  const toggleChannelToken = (token) => {
    haptic?.selection();
    const parts = requiredChannels
      .split(/[,\n]+/)
      .map(s => s.trim())
      .filter(Boolean);
    const exists = parts.some(p => p.toLowerCase() === token.toLowerCase());
    const next = exists
      ? parts.filter(p => p.toLowerCase() !== token.toLowerCase())
      : [...parts, token];
    setRequiredChannels(next.join(', '));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!prize.trim()) {
      setFormError('Sovrin nomini kiriting');
      return;
    }

    let scheduledIso = null;
    if (startMode === 'schedule') {
      const parsedDate = new Date(scheduledAt);
      if (!scheduledAt || Number.isNaN(parsedDate.getTime())) {
        setFormError("Boshlanish vaqti noto'g'ri tanlangan");
        return;
      }
      scheduledIso = parsedDate.toISOString();
    }

    const mins = Math.max(1, parseInt(durationMinutes, 10) || 1440);

    haptic?.impact('medium');
    setIsSubmitting(true);
    try {
      const payload = {
        prize: prize.trim(),
        winnersCount: Math.max(1, Number(winnersCount) || 1),
        maxParticipants: maxParticipants && parseInt(maxParticipants, 10) > 0 ? parseInt(maxParticipants, 10) : null,
        photoUrl: photoUrl || null,
        referralEnabled,
        maxTicketsPerUser: referralEnabled ? Math.max(2, Number(maxTicketsPerUser) || 10) : 10,
        requireBoost,
        boostChannels: requireBoost ? (boostChannels.trim() || null) : null,
        antiFakeEnabled,
        durationMinutes: mins,
        requiredChannels: requiredChannels.trim() || undefined,
        scheduledStartAt: scheduledIso,
        isRecurring,
        recurrenceIntervalDays: isRecurring ? Math.max(1, Number(recurrenceIntervalDays) || 7) : null
      };

      await onSubmit(payload, initialData?.id);
      onClose();
    } catch (err) {
      haptic?.notification('error');
      setFormError(err?.message || 'Konkurs yaratishda xatolik yuz berdi');
    } finally {
      setIsSubmitting(false);
    }
  };

  const durationPresets = [
    { label: '15 daq', minutes: 15 },
    { label: '1 soat', minutes: 60 },
    { label: '6 soat', minutes: 360 },
    { label: '24 soat', minutes: 1440 },
    { label: '3 kun', minutes: 4320 },
    { label: '7 kun', minutes: 10080 }
  ];

  const intervalPresets = [
    { label: '1 kun', days: 1 },
    { label: '3 kun', days: 3 },
    { label: '1 hafta', days: 7 },
    { label: '1 oy', days: 30 }
  ];

  const currentTokens = requiredChannels
    .split(/[,\n]+/)
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);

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
              <label htmlFor="gw-prize" className="text-xs font-semibold text-[#EDEFF3] block mb-1.5">
                {t('prize')} * (har bir qator 💎 bilan chiqadi)
              </label>
              <textarea
                id="gw-prize"
                rows={3}
                required
                value={prize}
                onChange={(e) => setPrize(e.target.value)}
                placeholder={"Masalan:\nCPM1 FULL AKKAUNT\nCPM2 FULL AKKAUNT"}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#EDEFF3] text-sm placeholder:text-[#8A94A6]/70 focus-ring resize-y"
              />
            </div>

            <div>
              <label htmlFor="gw-max-participants" className="text-xs font-semibold text-[#EDEFF3] block mb-1.5">
                Nechta odamda stop bo&apos;lsin (ixtiyoriy)
              </label>
              <div className="space-y-1.5">
                <div className="grid grid-cols-5 gap-1.5">
                  {[
                    { label: 'Cheksiz', val: '' },
                    { label: '50 ta', val: '50' },
                    { label: '75 ta', val: '75' },
                    { label: '100 ta', val: '100' },
                    { label: '200 ta', val: '200' }
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        haptic?.selection();
                        setMaxParticipants(p.val);
                      }}
                      className={`py-1.5 rounded-xl text-xs font-medium border transition-colors text-center focus-ring ${
                        maxParticipants === p.val
                          ? 'bg-[#4FD1C5]/15 border-[#4FD1C5] text-[#4FD1C5] font-semibold'
                          : 'bg-[#11151C] border-[#2A3341] text-[#8A94A6] hover:text-[#EDEFF3]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <input
                  id="gw-max-participants"
                  type="number"
                  min="1"
                  max="100000"
                  value={maxParticipants}
                  onChange={(e) => setMaxParticipants(e.target.value)}
                  placeholder="Masalan: 75 (bo'sh qoldirsangiz faqat vaqt bo'yicha tugaydi)"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#EDEFF3] text-xs placeholder:text-[#8A94A6]/70 focus-ring"
                />
              </div>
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

            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#EDEFF3] block">
                Davomiyligi
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {durationPresets.map((preset) => (
                  <button
                    key={preset.minutes}
                    type="button"
                    onClick={() => {
                      haptic?.selection();
                      setDurationMinutes(preset.minutes);
                    }}
                    className={`py-2 rounded-xl text-xs font-medium border transition-colors text-center focus-ring ${
                      durationMinutes === preset.minutes
                        ? 'bg-[#4FD1C5]/15 border-[#4FD1C5] text-[#4FD1C5] font-semibold'
                        : 'bg-[#11151C] border-[#2A3341] text-[#8A94A6] hover:text-[#EDEFF3]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="gw-duration-mins" className="text-xs text-[#8A94A6]">
                  Yoki daqiqada:
                </label>
                <input
                  id="gw-duration-mins"
                  type="number"
                  min="1"
                  max="525600"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-24 text-center py-1.5 rounded-lg bg-[#11151C] border border-[#2A3341] text-[#EDEFF3] font-display text-xs font-bold focus-ring"
                />
                <span className="text-xs text-[#8A94A6]">daqiqa</span>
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

            <div className="space-y-2">
              <label htmlFor="gw-channels" className="text-xs font-semibold text-[#EDEFF3] block">
                {t('requiredChannels')} (ixtiyoriy)
              </label>
              <input
                id="gw-channels"
                type="text"
                value={requiredChannels}
                onChange={(e) => setRequiredChannels(e.target.value)}
                placeholder="@kanal1, @kanal2 yoki -100..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#EDEFF3] text-sm placeholder:text-[#8A94A6]/70 focus-ring"
              />
              {availableChannels.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {availableChannels.map((c) => {
                    const token = String(c.id);
                    const isPicked = currentTokens.includes(token.toLowerCase());
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleChannelToken(token)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors focus-ring ${
                          isPicked
                            ? 'bg-[#4FD1C5]/15 border-[#4FD1C5] text-[#4FD1C5]'
                            : 'bg-[#11151C] border-[#2A3341] text-[#8A94A6] hover:text-[#EDEFF3]'
                        }`}
                      >
                        {isPicked ? '✓ ' : '+ '}
                        {c.title}
                      </button>
                    );
                  })}
                </div>
              )}
              <p className="text-xs text-[#8A94A6]">
                {t('requiredChannelsHint')}
              </p>
            </div>

            {/* Banner Image Upload */}
            <div className="p-3 rounded-xl bg-[#11151C] border border-[#2A3341] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#EDEFF3] flex items-center gap-1.5">
                  <ImagePlus className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
                  Konkurs rasmi / banner (ixtiyoriy)
                </span>
                {photoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoUrl('');
                      if (fileRef.current) fileRef.current.value = '';
                    }}
                    className="text-xs text-[#F2545B] inline-flex items-center gap-1 focus-ring"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>O&apos;chirish</span>
                  </button>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleBannerChange}
                className="hidden"
              />
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt="Konkurs banneri"
                  className="w-full max-h-36 object-cover rounded-lg border border-[#2A3341]"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full py-2 px-3 rounded-lg bg-[#1A212C] border border-dashed border-[#2A3341] text-xs text-[#8A94A6] hover:text-[#EDEFF3] focus-ring"
                >
                  + Banner rasm yuklash
                </button>
              )}
            </div>

            {/* Advanced Protections & Growth (Referal, Boost, Anti-Fake) */}
            <div className="p-3 rounded-xl bg-[#11151C] border border-[#2A3341] space-y-2.5 divide-y divide-[#2A3341]">
              <div className="space-y-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-semibold text-[#EDEFF3] flex items-center gap-1.5">
                    <Ticket className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
                    Referal tizimi (do&apos;st chaqirganga +1 bilet)
                  </span>
                  <input
                    type="checkbox"
                    checked={referralEnabled}
                    onChange={(e) => {
                      haptic?.selection();
                      setReferralEnabled(e.target.checked);
                    }}
                    className="w-5 h-5 accent-[#4FD1C5] rounded cursor-pointer focus-ring"
                  />
                </label>
                {referralEnabled && (
                  <div className="flex items-center gap-2 pt-1">
                    <label htmlFor="gw-max-tickets" className="text-xs text-[#8A94A6]">
                      1 kishi uchun maks. bilet:
                    </label>
                    <input
                      id="gw-max-tickets"
                      type="number"
                      min="2"
                      max="100"
                      value={maxTicketsPerUser}
                      onChange={(e) => setMaxTicketsPerUser(Math.max(2, parseInt(e.target.value, 10) || 10))}
                      className="w-20 text-center py-1 rounded-lg bg-[#1A212C] border border-[#2A3341] text-[#EDEFF3] font-display text-xs font-bold focus-ring"
                    />
                  </div>
                )}
              </div>

              <div className="pt-2.5 space-y-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-semibold text-[#EDEFF3] flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
                    Telegram Boost (ovoz) sharti
                  </span>
                  <input
                    type="checkbox"
                    checked={requireBoost}
                    onChange={(e) => {
                      haptic?.selection();
                      setRequireBoost(e.target.checked);
                    }}
                    className="w-5 h-5 accent-[#4FD1C5] rounded cursor-pointer focus-ring"
                  />
                </label>
                {requireBoost && (
                  <input
                    type="text"
                    value={boostChannels}
                    onChange={(e) => setBoostChannels(e.target.value)}
                    placeholder="Boost kanali (bo'sh qoldirsangiz joriy/majburiy kanal)"
                    className="w-full px-3 py-2 rounded-lg bg-[#1A212C] border border-[#2A3341] text-[#EDEFF3] text-xs placeholder:text-[#8A94A6]/70 focus-ring"
                  />
                )}
              </div>

              <label className="pt-2.5 flex items-center justify-between cursor-pointer">
                <span className="text-xs font-semibold text-[#EDEFF3] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
                  Soxta/bot akkauntlardan himoya (1-klik)
                </span>
                <input
                  type="checkbox"
                  checked={antiFakeEnabled}
                  onChange={(e) => {
                    haptic?.selection();
                    setAntiFakeEnabled(e.target.checked);
                  }}
                  className="w-5 h-5 accent-[#4FD1C5] rounded cursor-pointer focus-ring"
                />
              </label>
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
