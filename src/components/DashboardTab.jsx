import React from 'react';
import {
  Users,
  Gift,
  Shield,
  Activity,
  UserX,
  Sliders,
  CheckCircle2,
  Trophy,
  UserPlus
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

export function DashboardTab({
  chat,
  giveaways,
  moderationLogs,
  canGiveaway,
  canModerate,
  isOwner = false,
  onOpenCreateGiveaway,
  onOpenQuickMod,
  onOpenAdminPanel,
  onNavigateTab
}) {
  const { t } = useI18n();

  const activeGiveaways = giveaways.filter(g => g.status === 'ACTIVE');
  const featuredGiveaway = canGiveaway ? (activeGiveaways[0] || null) : null;
  const recentLogs = moderationLogs.slice(0, 5);

  const sensitivityLabels = {
    low: t('sensitivityLow'),
    medium: t('sensitivityMedium'),
    high: t('sensitivityHigh')
  };

  return (
    <div className="space-y-5 pb-24">
      {/* Hero Card */}
      <section className="hero-card p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block w-2.5 h-2.5 rounded-full bg-[#34D399] live-pulse shrink-0"
              />
              <span className="text-xs font-medium text-[#34D399]">
                {featuredGiveaway ? t('statusActive') : t('botActive')}
              </span>
            </div>
            <h1 className="text-lg font-bold text-[#EDEFF3] truncate">
              {featuredGiveaway ? featuredGiveaway.prize : (chat?.title || 'Chat')}
            </h1>
            <p className="text-xs text-[#8A94A6]">
              {featuredGiveaway
                ? `${t('endsIn')}: ${new Date(featuredGiveaway.endsAt).toLocaleString()}`
                : `${t('antiSpamSensitivity')}: ${sensitivityLabels[chat?.spamSensitivity || 'medium']}`}
            </p>
          </div>
          <div className="p-2.5 rounded-2xl bg-[#11151C] border border-[#2A3341] shrink-0">
            {featuredGiveaway ? (
              <Trophy className="w-5 h-5 text-[#4FD1C5]" aria-hidden="true" />
            ) : (
              <Shield className="w-5 h-5 text-[#4FD1C5]" aria-hidden="true" />
            )}
          </div>
        </div>

        {featuredGiveaway && (
          <div className="pt-3 border-t border-[#2A3341] flex items-center justify-between gap-4">
            <div className="flex items-center gap-5">
              <div>
                <span className="text-[11px] text-[#8A94A6] block">{t('winnersCount')}</span>
                <span className="font-display text-base font-bold text-[#EDEFF3]">
                  {featuredGiveaway.winnersCount}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-[#8A94A6] block">{t('participants')}</span>
                <span className="font-display text-base font-bold text-[#EDEFF3]">
                  {featuredGiveaway._count?.participants ?? 0}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('giveaways')}
              className="px-3.5 py-2 rounded-xl bg-[#4FD1C5] text-[#11151C] font-semibold text-xs active:scale-95 transition-transform focus-ring"
            >
              {t('navGiveaways')}
            </button>
          </div>
        )}
      </section>

      {/* Numeric Stat Bar */}
      <section className="flat-section grid grid-cols-3 divide-x divide-[#2A3341]">
        <div className="p-3.5 space-y-1">
          <div className="flex items-center justify-between text-[#8A94A6]">
            <span className="text-xs font-medium truncate">{t('totalMembers')}</span>
            <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </div>
          <p className="font-display text-xl font-bold text-[#EDEFF3] tabular-nums">
            {Number(chat?.memberCount ?? 0).toLocaleString()}
          </p>
        </div>

        <div className="p-3.5 space-y-1">
          <div className="flex items-center justify-between text-[#8A94A6]">
            <span className="text-xs font-medium truncate">{t('activeGiveaways')}</span>
            <Gift className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </div>
          <p className="font-display text-xl font-bold text-[#EDEFF3] tabular-nums">
            {activeGiveaways.length}
          </p>
        </div>

        <div className="p-3.5 space-y-1">
          <div className="flex items-center justify-between text-[#8A94A6]">
            <span className="text-xs font-medium truncate">{t('recentActions')}</span>
            <Activity className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </div>
          <p className="font-display text-xl font-bold text-[#EDEFF3] tabular-nums">
            {moderationLogs.length}
          </p>
        </div>
      </section>

      {/* Quick Actions (filtered by caller's role) */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold text-[#EDEFF3] px-0.5">
          {t('quickActions')}
        </h2>
        <div className="grid grid-cols-2 gap-2.5">
          {canGiveaway && (
            <button
              type="button"
              onClick={onOpenCreateGiveaway}
              className="flex flex-col items-center justify-center p-3.5 rounded-[14px] bg-[#4FD1C5] text-[#11151C] text-center active:scale-95 transition-transform focus-ring"
            >
              <Gift className="w-5 h-5 mb-1.5" aria-hidden="true" />
              <span className="text-xs font-semibold leading-tight">
                {t('newGiveaway')}
              </span>
            </button>
          )}

          {isOwner && (
            <button
              type="button"
              onClick={onOpenAdminPanel}
              className="flex flex-col items-center justify-center p-3.5 rounded-[14px] bg-[#1A212C] border border-[#4FD1C5]/40 text-[#EDEFF3] hover:border-[#4FD1C5] text-center active:scale-95 transition-transform focus-ring"
            >
              <UserPlus className="w-5 h-5 text-[#4FD1C5] mb-1.5" aria-hidden="true" />
              <span className="text-xs font-semibold leading-tight">
                Admin panel
              </span>
            </button>
          )}

          {canModerate && (
            <>
              <button
                type="button"
                onClick={onOpenQuickMod}
                className="flex flex-col items-center justify-center p-3.5 rounded-[14px] bg-[#1A212C] border border-[#2A3341] text-[#EDEFF3] hover:border-[#4FD1C5]/50 text-center active:scale-95 transition-transform focus-ring"
              >
                <UserX className="w-5 h-5 text-[#8A94A6] mb-1.5" aria-hidden="true" />
                <span className="text-xs font-semibold leading-tight">
                  {t('punishUser')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('moderation')}
                className="flex flex-col items-center justify-center p-3.5 rounded-[14px] bg-[#1A212C] border border-[#2A3341] text-[#EDEFF3] hover:border-[#4FD1C5]/50 text-center active:scale-95 transition-transform focus-ring"
              >
                <Sliders className="w-5 h-5 text-[#8A94A6] mb-1.5" aria-hidden="true" />
                <span className="text-xs font-semibold leading-tight">
                  {t('antiSpamSetting')}
                </span>
              </button>
            </>
          )}
        </div>
      </section>

      {/* Recent Moderation Log */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-sm font-semibold text-[#EDEFF3]">
            {t('moderationLogs')}
          </h2>
          {canModerate && (
            <button
              type="button"
              onClick={() => onNavigateTab('moderation')}
              className="text-xs text-[#4FD1C5] font-medium hover:underline focus-ring rounded"
            >
              Barchasi
            </button>
          )}
        </div>

        <div className="flat-section divide-y divide-[#2A3341] overflow-hidden">
          {recentLogs.length === 0 ? (
            <div className="p-6 text-center text-[#8A94A6] text-xs space-y-2">
              <CheckCircle2 className="w-7 h-7 text-[#34D399] mx-auto" aria-hidden="true" />
              <p>{t('noLogs')}</p>
            </div>
          ) : (
            recentLogs.map((log) => {
              const badgeStyles = {
                BAN: 'text-[#F2545B] bg-[#F2545B]/12 border-[#F2545B]/30',
                KICK: 'text-[#F5B544] bg-[#F5B544]/12 border-[#F5B544]/30',
                MUTE: 'text-[#F5B544] bg-[#F5B544]/12 border-[#F5B544]/30',
                WARN: 'text-[#F5B544] bg-[#F5B544]/12 border-[#F5B544]/30',
                SPAM_DELETE: 'text-[#F2545B] bg-[#F2545B]/12 border-[#F2545B]/30',
                LINK_DELETE: 'text-[#F5B544] bg-[#F5B544]/12 border-[#F5B544]/30',
                UNMUTE: 'text-[#34D399] bg-[#34D399]/12 border-[#34D399]/30',
                UNBAN: 'text-[#34D399] bg-[#34D399]/12 border-[#34D399]/30'
              };
              const badgeClass = badgeStyles[log.action] || 'text-[#8A94A6] bg-[#11151C] border-[#2A3341]';

              return (
                <div key={log.id} className="px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${badgeClass} shrink-0`}>
                      {ACTION_LABELS[log.action] || log.action}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#EDEFF3] truncate">
                        {log.targetName || `User ${log.targetUserId}`}
                      </p>
                      <p className="text-xs text-[#8A94A6] truncate">
                        {log.reason || 'Auto security rule'}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-[#8A94A6] shrink-0 tabular-nums">
                    {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
