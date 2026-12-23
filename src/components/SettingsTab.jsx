import React, { useState, useEffect, useRef } from 'react';
import {
  Settings as SettingsIcon,
  Globe,
  Bell,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ScrollText,
  Unlink,
  UserPlus,
  Image as ImageIcon,
  Trash2,
  Eye,
  Save,
  Users,
  Copy,
  Check,
  Star
} from 'lucide-react';
import { useI18n } from '../hooks/useI18n';

const ROLE_LABELS = {
  owner: 'Egasi',
  full_manager: "To'liq boshqaruvchi",
  moderator: 'Moderator',
  giveaway_manager: 'Konkurs boshqaruvchisi'
};

function PermissionBadge({ granted, yesLabel, noLabel }) {
  if (granted) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#34D399]">
        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
        {yesLabel}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#F2545B]">
      <XCircle className="w-4 h-4" aria-hidden="true" />
      {noLabel}
    </span>
  );
}

export function SettingsTab({
  chat,
  welcomeSettings,
  managersData,
  subscription,
  onSaveSettings,
  onSaveWelcome,
  onUnlinkLogChannel,
  onOpenAdminPanel,
  onCreateInvite,
  onRemoveManager,
  onUpgradePremium,
  isUpgradingPremium,
  botPermissions,
  onRefreshPermissions,
  haptic
}) {
  const { lang, setLang, t } = useI18n();

  const [notifications, setNotifications] = useState(chat?.notificationsEnabled ?? true);
  const [isCheckingPerms, setIsCheckingPerms] = useState(false);

  // Welcome message local state
  const [welcomeEnabled, setWelcomeEnabled] = useState(welcomeSettings?.enabled ?? false);
  const [welcomeTemplate, setWelcomeTemplate] = useState(
    welcomeSettings?.messageTemplate || 'Xush kelibsiz, {name}! {group_name} guruhiga xush kelibsiz.'
  );
  const [welcomePhoto, setWelcomePhoto] = useState(welcomeSettings?.photoUrl || null);
  const [showWelcomePreview, setShowWelcomePreview] = useState(false);
  const [isSavingWelcome, setIsSavingWelcome] = useState(false);
  const welcomeFileRef = useRef(null);
  const welcomeTextareaRef = useRef(null);

  // Manager invite local state
  const [inviteRole, setInviteRole] = useState('moderator');
  const [generatedInviteUrl, setGeneratedInviteUrl] = useState('');
  const [isGeneratingInvite, setIsGeneratingInvite] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);

  useEffect(() => {
    if (chat) {
      setNotifications(chat.notificationsEnabled ?? true);
    }
  }, [chat]);

  useEffect(() => {
    if (welcomeSettings) {
      setWelcomeEnabled(Boolean(welcomeSettings.enabled));
      setWelcomeTemplate(
        welcomeSettings.messageTemplate || 'Xush kelibsiz, {name}! {group_name} guruhiga xush kelibsiz.'
      );
      setWelcomePhoto(welcomeSettings.photoUrl || null);
    }
  }, [welcomeSettings]);

  const handleLanguageChange = async (newLang) => {
    haptic?.selection();
    setLang(newLang);
    if (chat && onSaveSettings) {
      await onSaveSettings({ language: newLang });
    }
  };

  const handleNotificationsToggle = async (checked) => {
    haptic?.selection();
    setNotifications(checked);
    if (chat && onSaveSettings) {
      await onSaveSettings({ notificationsEnabled: checked });
    }
  };

  const handleRefreshPerms = async () => {
    haptic?.impact('medium');
    setIsCheckingPerms(true);
    try {
      await onRefreshPermissions();
      haptic?.notification('success');
    } finally {
      setIsCheckingPerms(false);
    }
  };

  const insertVariable = (token) => {
    haptic?.selection();
    const el = welcomeTextareaRef.current;
    if (el && typeof el.selectionStart === 'number') {
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = welcomeTemplate.slice(0, start) + token + welcomeTemplate.slice(end);
      setWelcomeTemplate(next);
      setTimeout(() => {
        el.focus();
        el.setSelectionRange(start + token.length, start + token.length);
      }, 0);
    } else {
      setWelcomeTemplate(prev => `${prev}${prev && !prev.endsWith(' ') ? ' ' : ''}${token}`);
    }
  };

  const handleWelcomeImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Rasm hajmi 5 MB dan oshmasligi kerak');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setWelcomePhoto(reader.result);
      haptic?.selection();
    };
    reader.readAsDataURL(file);
  };

  const handleSaveWelcomeClick = async () => {
    haptic?.impact('medium');
    setIsSavingWelcome(true);
    try {
      await onSaveWelcome({
        enabled: welcomeEnabled,
        messageTemplate: welcomeTemplate,
        photoUrl: welcomePhoto
      });
      haptic?.notification('success');
    } catch (err) {
      haptic?.notification('error');
    } finally {
      setIsSavingWelcome(false);
    }
  };

  const handleGenerateInvite = async () => {
    haptic?.impact('medium');
    setIsGeneratingInvite(true);
    try {
      const res = await onCreateInvite(inviteRole);
      setGeneratedInviteUrl(res.inviteUrl);
      setCopiedInvite(false);
      haptic?.notification('success');
    } catch (err) {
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

  const previewRenderedText = welcomeTemplate
    .replace(/\{name\}/g, 'Ali')
    .replace(/\{username\}/g, '@ali_uz')
    .replace(/\{group_name\}/g, chat?.title || 'Guruh');

  const hasAdmin = Boolean(botPermissions?.hasAdmin);
  const canDelete = Boolean(botPermissions?.permissions?.can_delete_messages);
  const canRestrict = Boolean(botPermissions?.permissions?.can_restrict_members);
  const isOwner = chat?.myRole === 'owner';
  const managers = managersData?.managers || [];
  const isPremium = Boolean(subscription?.isPremium);
  const starsPrice = subscription?.starsPrice || 100;
  const expiryText = subscription?.expiresAt
    ? new Date(subscription.expiresAt).toLocaleDateString()
    : null;

  return (
    <div className="space-y-4 pb-24">
      <div className="px-0.5">
        <h1 className="text-lg font-bold text-[#EDEFF3] flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-[#4FD1C5]" aria-hidden="true" />
          {t('settingsTitle')}
        </h1>
        <p className="text-xs text-[#8A94A6]">
          Ilova va bot parametrlari
        </p>
      </div>

      {/* Premium Plan Section */}
      <section className="hero-card p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-[#EDEFF3]">Premium</h2>
              <p className="text-xs text-[#8A94A6]">
                {isPremium && expiryText
                  ? `Faol tarif (muddati: ${expiryText})`
                  : 'Telegram Stars orqali guruh imkoniyatlarini kengaytiring'}
              </p>
            </div>
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
              isPremium
                ? 'bg-[#34D399]/15 text-[#34D399]'
                : 'bg-[#11151C] border border-[#2A3341] text-[#8A94A6]'
            }`}
          >
            {isPremium ? 'Premium' : 'Bepul'}
          </span>
        </div>

        <div className="rounded-xl bg-[#11151C] border border-[#2A3341] divide-y divide-[#2A3341] text-xs">
          <div className="px-3 py-2 flex items-center justify-between gap-2">
            <span className="text-[#8A94A6]">Faol konkurslar</span>
            <span className="text-[#EDEFF3] font-medium">Bepul: 1 ta / Premium: Cheksiz</span>
          </div>
          <div className="px-3 py-2 flex items-center justify-between gap-2">
            <span className="text-[#8A94A6]">Taqiqlangan so'zlar</span>
            <span className="text-[#EDEFF3] font-medium">Bepul: 10 ta / Premium: Cheksiz</span>
          </div>
          <div className="px-3 py-2 flex items-center justify-between gap-2">
            <span className="text-[#8A94A6]">Xush kelibsiz rasmi</span>
            <span className="text-[#EDEFF3] font-medium">Bepul: Yo'q / Premium: Bor</span>
          </div>
          <div className="px-3 py-2 flex items-center justify-between gap-2">
            <span className="text-[#8A94A6]">Statistika paneli</span>
            <span className="text-[#EDEFF3] font-medium">Bepul: Yopiq / Premium: Ochiq</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            haptic?.impact('medium');
            onUpgradePremium?.();
          }}
          disabled={isUpgradingPremium}
          className="w-full py-2.5 px-4 rounded-xl bg-[#4FD1C5] text-[#11151C] text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-50 focus-ring"
        >
          <Star className="w-4 h-4" aria-hidden="true" />
          <span>
            {isUpgradingPremium
              ? 'Yuklanmoqda...'
              : isPremium
              ? `Premium muddatini uzaytirish (+1 oy, ${starsPrice} Stars)`
              : `Premiumga o'tish (${starsPrice} Stars)`}
          </span>
        </button>
      </section>

      {/* Language Selector */}
      <section className="flat-section p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-[#EDEFF3]">
            {t('selectLanguage')}
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleLanguageChange('uz')}
            className={`py-3 px-4 rounded-xl border font-semibold text-xs flex items-center justify-between transition-colors focus-ring ${
              lang === 'uz'
                ? 'bg-[#4FD1C5]/15 border-[#4FD1C5] text-[#4FD1C5]'
                : 'bg-[#11151C] border-[#2A3341] text-[#8A94A6] hover:text-[#EDEFF3]'
            }`}
          >
            <span>O'zbekcha</span>
            {lang === 'uz' && <CheckCircle2 className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={() => handleLanguageChange('en')}
            className={`py-3 px-4 rounded-xl border font-semibold text-xs flex items-center justify-between transition-colors focus-ring ${
              lang === 'en'
                ? 'bg-[#4FD1C5]/15 border-[#4FD1C5] text-[#4FD1C5]'
                : 'bg-[#11151C] border-[#2A3341] text-[#8A94A6] hover:text-[#EDEFF3]'
            }`}
          >
            <span>English</span>
            {lang === 'en' && <CheckCircle2 className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />}
          </button>
        </div>
      </section>

      {/* Part A: Welcome Message Section ("Xush kelibsiz xabari") */}
      <section className="flat-section p-4 space-y-3.5">
        <label className="flex items-center justify-between cursor-pointer">
          <div className="flex items-center gap-2.5">
            <UserPlus className="w-4 h-4 text-[#4FD1C5] shrink-0" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-[#EDEFF3]">Xush kelibsiz xabari</h2>
              <p className="text-xs text-[#8A94A6]">Yangi a'zo qo'shilganda avtomatik salomlashish</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={welcomeEnabled}
            onChange={(e) => {
              haptic?.selection();
              setWelcomeEnabled(e.target.checked);
            }}
            className="w-5 h-5 accent-[#4FD1C5] rounded cursor-pointer focus-ring"
          />
        </label>

        <div className="space-y-2">
          <textarea
            ref={welcomeTextareaRef}
            rows={3}
            value={welcomeTemplate}
            onChange={(e) => setWelcomeTemplate(e.target.value)}
            placeholder="Xush kelibsiz, {name}!"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#EDEFF3] text-sm placeholder:text-[#8A94A6]/70 resize-none focus-ring"
          />

          <div className="flex flex-wrap items-center gap-1.5">
            {['{name}', '{username}', '{group_name}'].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => insertVariable(chip)}
                className="px-2.5 py-1 rounded-lg bg-[#11151C] border border-[#2A3341] text-xs font-medium text-[#4FD1C5] hover:border-[#4FD1C5]/50 focus-ring"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Welcome Photo */}
        <div>
          <input
            ref={welcomeFileRef}
            type="file"
            accept="image/*"
            onChange={handleWelcomeImageUpload}
            className="hidden"
          />
          {welcomePhoto ? (
            <div className="relative rounded-xl overflow-hidden border border-[#2A3341]">
              <img src={welcomePhoto} alt="Xush kelibsiz rasmi" className="w-full max-h-40 object-cover" />
              <button
                type="button"
                onClick={() => {
                  setWelcomePhoto(null);
                  if (welcomeFileRef.current) welcomeFileRef.current.value = '';
                }}
                aria-label="Rasmni olib tashlash"
                className="absolute top-2 right-2 p-2 rounded-xl bg-[#11151C]/90 border border-[#2A3341] text-[#EDEFF3] hover:text-[#F2545B] focus-ring"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => welcomeFileRef.current?.click()}
              className="w-full py-2 px-3 rounded-xl border border-dashed border-[#2A3341] bg-[#11151C] text-xs font-medium text-[#8A94A6] hover:text-[#EDEFF3] flex items-center justify-center gap-2 focus-ring"
            >
              <ImageIcon className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
              <span>Ixtiyoriy rasm yuklash</span>
            </button>
          )}
        </div>

        {/* Preview Box */}
        {showWelcomePreview && (
          <div className="p-3 rounded-xl bg-[#11151C] border border-[#4FD1C5]/30 space-y-2">
            <span className="text-xs font-medium text-[#4FD1C5] block">Namuna ko'rinish</span>
            {welcomePhoto && (
              <img src={welcomePhoto} alt="Preview" className="w-full max-h-36 object-cover rounded-lg" />
            )}
            <p className="text-sm text-[#EDEFF3] whitespace-pre-wrap">{previewRenderedText}</p>
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowWelcomePreview(prev => !prev)}
            className="py-2.5 px-3 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#EDEFF3] hover:border-[#4FD1C5]/50 text-xs font-semibold flex items-center justify-center gap-1.5 focus-ring"
          >
            <Eye className="w-3.5 h-3.5 text-[#4FD1C5]" aria-hidden="true" />
            <span>Sinab ko'rish</span>
          </button>
          <button
            type="button"
            onClick={handleSaveWelcomeClick}
            disabled={isSavingWelcome}
            className="flex-1 py-2.5 px-3 rounded-xl bg-[#4FD1C5] text-[#11151C] font-semibold text-xs flex items-center justify-center gap-1.5 focus-ring"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isSavingWelcome ? t('loading') : t('saveChanges')}</span>
          </button>
        </div>
      </section>

      {/* Part C: Moderation Log Channel */}
      <section className="flat-section p-4 space-y-3">
        <div className="flex items-center gap-2">
          <ScrollText className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-[#EDEFF3]">Moderatsiya log kanali</h2>
        </div>

        {chat?.logChannelId ? (
          <div className="p-3 rounded-xl bg-[#11151C] border border-[#2A3341] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#EDEFF3] truncate">
                {chat.logChannelTitle || 'Log kanali'}
              </p>
              <p className="text-xs text-[#8A94A6] font-display">
                ID: {chat.logChannelId}
              </p>
            </div>
            <button
              type="button"
              onClick={onUnlinkLogChannel}
              className="px-3 py-1.5 rounded-lg bg-[#1A212C] border border-[#2A3341] text-[#F2545B] text-xs font-semibold flex items-center gap-1 shrink-0 focus-ring"
            >
              <Unlink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Uzish</span>
            </button>
          </div>
        ) : (
          <p className="text-xs text-[#8A94A6] bg-[#11151C] p-3 rounded-xl border border-[#2A3341]">
            Log kanali bog'lanmagan. Bog'lash uchun botni maqsadli kanalga admin qilib qo'shing va kanal ichida /setlogchannel buyrug'ini yuboring.
          </p>
        )}
      </section>

      {/* Part D: Admin Panel & Delegated Managers (owner only) */}
      {isOwner && (
        <section className="flat-section divide-y divide-[#2A3341] overflow-hidden">
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-[#EDEFF3]">Admin panel ({managers.length})</h2>
              </div>
              <button
                type="button"
                onClick={onOpenAdminPanel}
                className="px-3 py-1.5 rounded-xl bg-[#4FD1C5] text-[#11151C] text-xs font-semibold flex items-center gap-1.5 focus-ring"
              >
                <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Admin qo'shish</span>
              </button>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-medium text-[#8A94A6] block">
                Yangi boshqaruvchi qo'shish
              </span>
              <div className="flex gap-2">
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#EDEFF3] text-xs font-medium focus-ring"
                >
                  <option value="moderator">Moderator (faqat jazo va filtr)</option>
                  <option value="giveaway_manager">Konkurs boshqaruvchisi</option>
                  <option value="full_manager">To'liq boshqaruvchi</option>
                </select>
                <button
                  type="button"
                  onClick={handleGenerateInvite}
                  disabled={isGeneratingInvite}
                  className="px-3 py-2 rounded-xl bg-[#4FD1C5] text-[#11151C] text-xs font-semibold shrink-0 focus-ring"
                >
                  {isGeneratingInvite ? t('loading') : 'Havola yaratish'}
                </button>
              </div>
            </div>

            {generatedInviteUrl && (
              <div className="p-3 rounded-xl bg-[#11151C] border border-[#4FD1C5]/30 space-y-2">
                <p className="text-xs text-[#8A94A6]">
                  Bir martalik taklif havolasi (24 soat amal qiladi):
                </p>
                <div className="flex items-center gap-2">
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
                    {copiedInvite ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span>{copiedInvite ? 'Nusxalandi' : 'Nusxalash'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {managers.length === 0 ? (
            <div className="p-4 text-xs text-[#8A94A6]">
              Hozircha qo'shimcha boshqaruvchilar yo'q
            </div>
          ) : (
            managers.map((m) => (
              <div key={m.id} className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#EDEFF3] truncate">
                    {m.firstName || (m.username ? `@${m.username}` : `User ${m.userId}`)}
                  </p>
                  <p className="text-xs text-[#8A94A6] truncate">
                    {ROLE_LABELS[m.role] || m.role}
                    {m.username ? ` (@${m.username})` : ''}
                  </p>
                </div>
                {m.role !== 'owner' ? (
                  <button
                    type="button"
                    onClick={() => onRemoveManager(m.userId)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#11151C] border border-[#2A3341] text-[#F2545B] text-xs font-medium shrink-0 focus-ring"
                  >
                    Olib tashlash
                  </button>
                ) : (
                  <span className="text-xs font-medium text-[#4FD1C5] shrink-0">
                    Egasi
                  </span>
                )}
              </div>
            ))
          )}
        </section>
      )}

      {/* Bot Permission Checker */}
      <section className="flat-section divide-y divide-[#2A3341] overflow-hidden">
        <div className="p-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#EDEFF3] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
              {t('botPermissionsTitle')}
            </h2>
            <button
              type="button"
              onClick={handleRefreshPerms}
              disabled={isCheckingPerms}
              className="flex items-center gap-1.5 text-xs font-medium text-[#4FD1C5] hover:underline disabled:opacity-50 focus-ring rounded"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isCheckingPerms ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{t('checkPermissionsBtn')}</span>
            </button>
          </div>
          <p className="text-xs text-[#8A94A6]">
            {t('botPermissionsDesc')}
          </p>
          {botPermissions?.error && (
            <p className="text-xs text-[#F2545B] pt-1">
              {botPermissions.error}
            </p>
          )}
        </div>

        <div className="px-4 py-3 flex items-center justify-between">
          <span className="text-sm font-medium text-[#EDEFF3]">{t('permAdmin')}</span>
          <PermissionBadge granted={hasAdmin} yesLabel="Faol" noLabel="Admin emas" />
        </div>

        <div className="px-4 py-3 flex items-center justify-between">
          <span className="text-sm font-medium text-[#EDEFF3]">{t('permDelete')}</span>
          <PermissionBadge granted={canDelete} yesLabel="Ruxsat berilgan" noLabel="Ruxsat yo'q" />
        </div>

        <div className="px-4 py-3 flex items-center justify-between">
          <span className="text-sm font-medium text-[#EDEFF3]">{t('permRestrict')}</span>
          <PermissionBadge granted={canRestrict} yesLabel="Ruxsat berilgan" noLabel="Ruxsat yo'q" />
        </div>
      </section>

      {/* Notifications */}
      <section className="flat-section p-4">
        <label className="flex items-center justify-between cursor-pointer">
          <div className="flex items-center gap-3">
            <Bell className="w-4 h-4 text-[#4FD1C5] shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-[#EDEFF3]">{t('notificationsTitle')}</p>
              <p className="text-xs text-[#8A94A6]">{t('notificationsDesc')}</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={notifications}
            onChange={(e) => handleNotificationsToggle(e.target.checked)}
            className="w-5 h-5 accent-[#4FD1C5] rounded cursor-pointer focus-ring"
          />
        </label>
      </section>

      <div className="text-center py-2 text-[#8A94A6] text-xs">
        TOP 712 Group Manager
      </div>
    </div>
  );
}
