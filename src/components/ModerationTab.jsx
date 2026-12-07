import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Sliders,
  UserX,
  AlertTriangle,
  Link,
  CornerUpRight,
  Trash2,
  Save,
  Filter,
  Plus,
  X
} from 'lucide-react';
import { useI18n } from '../hooks/useI18n';

const ACTION_LABELS = {
  KICK: 'Kick',
  MUTE: 'Mute',
  UNMUTE: 'Unmute',
  BAN: 'Ban',
  UNBAN: 'Unban',
  WARN: 'Ogohlantirish',
  SPAM_DELETE: 'Spam',
  LINK_DELETE: 'Havola'
};

export function ModerationTab({
  chat,
  moderationLogs,
  filters,
  onSaveSettings,
  onSaveFilters,
  onOpenQuickMod,
  haptic
}) {
  const { t } = useI18n();

  const [sensitivity, setSensitivity] = useState(chat?.spamSensitivity || 'medium');
  const [antiSpamEnabled, setAntiSpamEnabled] = useState(chat?.antiSpamEnabled ?? true);
  const [deleteSpam, setDeleteSpam] = useState(chat?.deleteSpam ?? true);
  const [blockLinks, setBlockLinks] = useState(chat?.blockLinks ?? true);
  const [blockForwards, setBlockForwards] = useState(chat?.blockForwards ?? false);
  const [warnLimit, setWarnLimit] = useState(chat?.warnLimit ?? 3);
  const [warnAction, setWarnAction] = useState(chat?.warnAction || 'mute');
  const [isSaving, setIsSaving] = useState(false);
  const [logFilter, setLogFilter] = useState('ALL');

  // Filter state (Part B: Banned words & link filter mode)
  const [words, setWords] = useState(filters?.words || []);
  const [wordInput, setWordInput] = useState('');
  const [linkFilterMode, setLinkFilterMode] = useState(filters?.linkFilterMode || chat?.linkFilterMode || 'off');
  const [domains, setDomains] = useState(filters?.domains || []);
  const [domainInput, setDomainInput] = useState('');
  const [isSavingFilters, setIsSavingFilters] = useState(false);

  useEffect(() => {
    if (chat) {
      setSensitivity(chat.spamSensitivity || 'medium');
      setAntiSpamEnabled(chat.antiSpamEnabled ?? true);
      setDeleteSpam(chat.deleteSpam ?? true);
      setBlockLinks(chat.blockLinks ?? true);
      setBlockForwards(chat.blockForwards ?? false);
      setWarnLimit(chat.warnLimit ?? 3);
      setWarnAction(chat.warnAction || 'mute');
    }
  }, [chat]);

  useEffect(() => {
    if (filters) {
      setWords(filters.words || []);
      setLinkFilterMode(filters.linkFilterMode || 'off');
      setDomains(filters.domains || []);
    }
  }, [filters]);

  const handleSave = async () => {
    haptic?.impact('medium');
    setIsSaving(true);
    try {
      await onSaveSettings({
        antiSpamEnabled,
        spamSensitivity: sensitivity,
        deleteSpam,
        blockLinks,
        blockForwards,
        warnLimit: Number(warnLimit),
        warnAction
      });
      haptic?.notification('success');
    } catch (e) {
      haptic?.notification('error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddWord = () => {
    const clean = wordInput.trim().toLowerCase();
    if (!clean || words.includes(clean)) {
      setWordInput('');
      return;
    }
    haptic?.selection();
    setWords(prev => [clean, ...prev]);
    setWordInput('');
  };

  const handleAddDomain = () => {
    const clean = domainInput
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .split('/')[0];
    if (!clean || domains.includes(clean)) {
      setDomainInput('');
      return;
    }
    haptic?.selection();
    setDomains(prev => [clean, ...prev]);
    setDomainInput('');
  };

  const handleSaveFiltersClick = async () => {
    haptic?.impact('medium');
    setIsSavingFilters(true);
    try {
      await onSaveFilters({
        linkFilterMode,
        words,
        domains
      });
      haptic?.notification('success');
    } catch (e) {
      haptic?.notification('error');
    } finally {
      setIsSavingFilters(false);
    }
  };

  const filteredLogs = moderationLogs.filter(log => {
    if (logFilter === 'ALL') return true;
    return log.action === logFilter;
  });

  const sensitivityLabels = {
    low: t('sensitivityLow'),
    medium: t('sensitivityMedium'),
    high: t('sensitivityHigh')
  };

  return (
    <div className="space-y-5 pb-24">
      <div className="flex items-center justify-between gap-3 px-0.5">
        <div>
          <h1 className="text-lg font-bold text-[#EDEFF3] flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#4FD1C5]" aria-hidden="true" />
            {t('moderationTitle')}
          </h1>
          <p className="text-xs text-[#8A94A6]">
            {t('moderationSubtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenQuickMod}
          className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#4FD1C5] text-[#11151C] font-semibold text-xs active:scale-95 transition-transform shrink-0 focus-ring"
        >
          <UserX className="w-4 h-4" aria-hidden="true" />
          <span>{t('quickModBtn')}</span>
        </button>
      </div>

      {/* Part B: Banned Words & Links Filter ("Filtr") */}
      <section className="flat-section p-4 space-y-4">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-[#EDEFF3]">
            Filtr (Taqiqlangan so'zlar va havolalar)
          </h2>
        </div>

        {/* Banned words tag input */}
        <div className="space-y-2">
          <label htmlFor="banned-word-input" className="text-xs font-medium text-[#8A94A6] block">
            Taqiqlangan so'zlar (<span className="font-display">{words.length}</span>)
          </label>
          <div className="flex gap-2">
            <input
              id="banned-word-input"
              type="text"
              value={wordInput}
              onChange={(e) => setWordInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddWord();
                }
              }}
              placeholder="So'z kiriting..."
              className="flex-1 px-3 py-2 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#EDEFF3] text-xs placeholder:text-[#8A94A6]/70 focus-ring"
            />
            <button
              type="button"
              onClick={handleAddWord}
              className="px-3 py-2 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#4FD1C5] hover:border-[#4FD1C5]/50 text-xs font-semibold flex items-center gap-1 focus-ring"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Qo'shish</span>
            </button>
          </div>

          {words.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {words.map((w) => (
                <span
                  key={w}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F2545B]/12 border border-[#F2545B]/30 text-[#F2545B] text-xs font-medium"
                >
                  <span>{w}</span>
                  <button
                    type="button"
                    onClick={() => setWords(prev => prev.filter(item => item !== w))}
                    aria-label={`${w} olib tashlash`}
                    className="hover:text-[#EDEFF3] focus-ring rounded"
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 3-way Link Filter Toggle */}
        <div className="space-y-2 pt-2 border-t border-[#2A3341]">
          <span className="text-xs font-medium text-[#8A94A6] block">
            Havola filtri (Link filter)
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'off', label: "O'chirilgan" },
              { id: 'admins_only', label: 'Faqat adminlar' },
              { id: 'whitelist', label: "Oq ro'yxat" }
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  haptic?.selection();
                  setLinkFilterMode(mode.id);
                }}
                className={`py-2 px-2 rounded-xl text-xs font-medium border transition-colors text-center focus-ring ${
                  linkFilterMode === mode.id
                    ? 'bg-[#4FD1C5]/15 border-[#4FD1C5] text-[#4FD1C5] font-semibold'
                    : 'bg-[#11151C] border-[#2A3341] text-[#8A94A6] hover:text-[#EDEFF3]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* Whitelist Domain Editor (shown ONLY in whitelist mode) */}
        {linkFilterMode === 'whitelist' && (
          <div className="space-y-2 p-3 rounded-xl bg-[#11151C] border border-[#2A3341]">
            <label htmlFor="whitelist-domain-input" className="text-xs font-medium text-[#EDEFF3] block">
              Ruxsat etilgan domenlar (<span className="font-display">{domains.length}</span>)
            </label>
            <div className="flex gap-2">
              <input
                id="whitelist-domain-input"
                type="text"
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddDomain();
                  }
                }}
                placeholder="Masalan: youtube.com"
                className="flex-1 px-3 py-2 rounded-xl bg-[#1A212C] border border-[#2A3341] text-[#EDEFF3] text-xs placeholder:text-[#8A94A6]/70 focus-ring"
              />
              <button
                type="button"
                onClick={handleAddDomain}
                className="px-3 py-2 rounded-xl bg-[#1A212C] border border-[#2A3341] text-[#4FD1C5] text-xs font-semibold flex items-center gap-1 focus-ring"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Qo'shish</span>
              </button>
            </div>
            {domains.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {domains.map((d) => (
                  <span
                    key={d}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#34D399]/12 border border-[#34D399]/30 text-[#34D399] text-xs font-medium"
                  >
                    <span>{d}</span>
                    <button
                      type="button"
                      onClick={() => setDomains(prev => prev.filter(item => item !== d))}
                      aria-label={`${d} olib tashlash`}
                      className="hover:text-[#EDEFF3] focus-ring rounded"
                    >
                      <X className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleSaveFiltersClick}
          disabled={isSavingFilters}
          className="w-full py-2.5 rounded-xl bg-[#4FD1C5] text-[#11151C] font-semibold text-xs active:scale-98 transition-transform flex items-center justify-center gap-2 focus-ring"
        >
          <Save className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isSavingFilters ? t('loading') : 'Filtrlarni saqlash'}</span>
        </button>
      </section>

      {/* Sensitivity Level */}
      <section className="flat-section p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-[#EDEFF3] flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
            {t('antiSpamSensitivity')}
          </span>
          <span className="text-xs font-semibold text-[#4FD1C5] px-2.5 py-0.5 rounded-lg bg-[#4FD1C5]/12 border border-[#4FD1C5]/25">
            {sensitivityLabels[sensitivity]}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {['low', 'medium', 'high'].map((level) => {
            const isSelected = sensitivity === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => {
                  haptic?.selection();
                  setSensitivity(level);
                }}
                className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-colors text-center focus-ring ${
                  isSelected
                    ? 'bg-[#4FD1C5]/15 border-[#4FD1C5] text-[#4FD1C5]'
                    : 'bg-[#11151C] border-[#2A3341] text-[#8A94A6] hover:text-[#EDEFF3]'
                }`}
              >
                {sensitivityLabels[level]}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[#8A94A6] bg-[#11151C] p-3 rounded-xl border border-[#2A3341]">
          {t(`sensitivity${sensitivity.charAt(0).toUpperCase() + sensitivity.slice(1)}Desc`)}
        </p>
      </section>

      {/* Automated Protection Rules */}
      <section className="flat-section divide-y divide-[#2A3341] overflow-hidden">
        <div className="px-4 py-3">
          <h2 className="text-sm font-semibold text-[#EDEFF3]">
            {t('togglesTitle')}
          </h2>
        </div>

        <label className="px-4 py-3 flex items-center justify-between cursor-pointer">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-4 h-4 text-[#4FD1C5] shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-[#EDEFF3]">Anti-spam himoyasi</p>
              <p className="text-xs text-[#8A94A6]">Chat xavfsizlik himoyasini yoqish</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={antiSpamEnabled}
            onChange={(e) => setAntiSpamEnabled(e.target.checked)}
            className="w-5 h-5 accent-[#4FD1C5] rounded cursor-pointer focus-ring"
          />
        </label>

        <label className="px-4 py-3 flex items-center justify-between cursor-pointer">
          <div className="flex items-center gap-3">
            <Trash2 className="w-4 h-4 text-[#8A94A6] shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-[#EDEFF3]">{t('autoDeleteSpam')}</p>
              <p className="text-xs text-[#8A94A6]">Spam deb topilgan xabarlarni darhol o'chirish</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={deleteSpam}
            onChange={(e) => setDeleteSpam(e.target.checked)}
            className="w-5 h-5 accent-[#4FD1C5] rounded cursor-pointer focus-ring"
          />
        </label>

        <label className="px-4 py-3 flex items-center justify-between cursor-pointer">
          <div className="flex items-center gap-3">
            <Link className="w-4 h-4 text-[#8A94A6] shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-[#EDEFF3]">{t('blockLinks')}</p>
              <p className="text-xs text-[#8A94A6]">Tashqi havolalar va reklama linklarini to'sish</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={blockLinks}
            onChange={(e) => setBlockLinks(e.target.checked)}
            className="w-5 h-5 accent-[#4FD1C5] rounded cursor-pointer focus-ring"
          />
        </label>

        <label className="px-4 py-3 flex items-center justify-between cursor-pointer">
          <div className="flex items-center gap-3">
            <CornerUpRight className="w-4 h-4 text-[#8A94A6] shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-[#EDEFF3]">{t('blockForwards')}</p>
              <p className="text-xs text-[#8A94A6]">Boshqa kanallardan uzatilgan xabarlarni to'sish</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={blockForwards}
            onChange={(e) => setBlockForwards(e.target.checked)}
            className="w-5 h-5 accent-[#4FD1C5] rounded cursor-pointer focus-ring"
          />
        </label>
      </section>

      {/* Warning Limits & Penalty */}
      <section className="flat-section p-4 space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="warn-limit-range" className="text-sm font-semibold text-[#EDEFF3] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#F5B544]" aria-hidden="true" />
              {t('warnLimitTitle')}
            </label>
            <span className="font-display text-sm font-bold text-[#EDEFF3]">
              {warnLimit} ta
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setWarnLimit(prev => Math.max(1, prev - 1))}
              aria-label="Kamaytirish"
              className="w-10 h-10 rounded-xl bg-[#11151C] text-[#EDEFF3] font-display font-bold text-lg flex items-center justify-center border border-[#2A3341] active:scale-95 transition-transform focus-ring"
            >
              -
            </button>
            <input
              id="warn-limit-range"
              type="range"
              min="1"
              max="10"
              value={warnLimit}
              onChange={(e) => setWarnLimit(parseInt(e.target.value, 10))}
              className="flex-1 accent-[#4FD1C5] cursor-pointer focus-ring"
            />
            <button
              type="button"
              onClick={() => setWarnLimit(prev => Math.min(10, prev + 1))}
              aria-label="Oshirish"
              className="w-10 h-10 rounded-xl bg-[#11151C] text-[#EDEFF3] font-display font-bold text-lg flex items-center justify-center border border-[#2A3341] active:scale-95 transition-transform focus-ring"
            >
              +
            </button>
          </div>
        </div>

        <div>
          <span className="text-sm font-semibold text-[#EDEFF3] block mb-2">
            {t('warnActionTitle')}
          </span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'mute', label: t('actionMute') },
              { id: 'kick', label: t('actionKick') },
              { id: 'ban', label: t('actionBan') }
            ].map((act) => (
              <button
                key={act.id}
                type="button"
                onClick={() => {
                  haptic?.selection();
                  setWarnAction(act.id);
                }}
                className={`py-2.5 px-2 rounded-xl text-xs font-semibold border transition-colors text-center leading-tight focus-ring ${
                  warnAction === act.id
                    ? 'bg-[#F2545B]/15 border-[#F2545B] text-[#F2545B]'
                    : 'bg-[#11151C] border-[#2A3341] text-[#8A94A6] hover:text-[#EDEFF3]'
                }`}
              >
                {act.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="w-full py-3 rounded-xl bg-[#4FD1C5] text-[#11151C] font-semibold text-sm active:scale-98 transition-transform flex items-center justify-center gap-2 focus-ring"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>{isSaving ? t('loading') : t('saveChanges')}</span>
        </button>
      </section>

      {/* Audit Log */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-sm font-semibold text-[#EDEFF3]">
            {t('moderationLogs')}
          </h2>

          <div className="flex items-center gap-1">
            {[
              { id: 'ALL', label: 'Barchasi' },
              { id: 'MUTE', label: 'Mute' },
              { id: 'KICK', label: 'Kick' },
              { id: 'BAN', label: 'Ban' }
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setLogFilter(f.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors focus-ring ${
                  logFilter === f.id
                    ? 'bg-[#4FD1C5]/15 text-[#4FD1C5] font-semibold'
                    : 'text-[#8A94A6] bg-[#1A212C] border border-[#2A3341] hover:text-[#EDEFF3]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flat-section divide-y divide-[#2A3341] overflow-hidden">
          {filteredLogs.length === 0 ? (
            <div className="p-8 text-center text-[#8A94A6] text-xs">
              {t('noLogs')}
            </div>
          ) : (
            filteredLogs.map((log) => {
              const actionColors = {
                BAN: 'text-[#F2545B] bg-[#F2545B]/12 border-[#F2545B]/30',
                KICK: 'text-[#F5B544] bg-[#F5B544]/12 border-[#F5B544]/30',
                MUTE: 'text-[#F5B544] bg-[#F5B544]/12 border-[#F5B544]/30',
                WARN: 'text-[#F5B544] bg-[#F5B544]/12 border-[#F5B544]/30',
                SPAM_DELETE: 'text-[#F2545B] bg-[#F2545B]/12 border-[#F2545B]/30',
                LINK_DELETE: 'text-[#F5B544] bg-[#F5B544]/12 border-[#F5B544]/30',
                UNMUTE: 'text-[#34D399] bg-[#34D399]/12 border-[#34D399]/30',
                UNBAN: 'text-[#34D399] bg-[#34D399]/12 border-[#34D399]/30'
              };
              const badge = actionColors[log.action] || 'text-[#8A94A6] bg-[#11151C] border-[#2A3341]';

              return (
                <div key={log.id} className="p-3.5 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-md border ${badge} shrink-0 mt-0.5`}>
                      {ACTION_LABELS[log.action] || log.action}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#EDEFF3] truncate">
                        {log.targetName || `User ${log.targetUserId}`}
                      </p>
                      <p className="text-xs text-[#8A94A6] mt-0.5">
                        {log.reason || "Sabab ko'rsatilmagan"}
                      </p>
                      <p className="text-xs text-[#8A94A6] mt-1">
                        Admin: {log.adminName || log.adminId}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-[#8A94A6] shrink-0 mt-0.5 tabular-nums">
                    {new Date(log.createdAt).toLocaleString([], { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
