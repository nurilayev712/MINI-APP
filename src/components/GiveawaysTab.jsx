import React, { useState } from 'react';
import {
  Gift,
  Plus,
  Users,
  Trophy,
  Clock,
  RotateCcw,
  XCircle,
  Link2,
  CalendarClock,
  Repeat,
  Pencil,
  Ticket,
  Zap,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { useI18n } from '../hooks/useI18n';

function StatusBadge({ gw, t }) {
  if (gw.status === 'ACTIVE') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-lg text-[#34D399] bg-[#34D399]/12 border border-[#34D399]/30">
        <span className="w-1.5 h-1.5 rounded-full bg-[#34D399] live-pulse" aria-hidden="true" />
        {t('statusActive')}
      </span>
    );
  }
  if (gw.status === 'SCHEDULED') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-lg text-[#F5B544] bg-[#F5B544]/12 border border-[#F5B544]/30">
        {t('statusScheduled')}
      </span>
    );
  }
  if (gw.status === 'COMPLETED') {
    return (
      <span className="inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-lg text-[#34D399] bg-[#34D399]/10 border border-[#34D399]/25">
        {t('statusCompleted')}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-lg text-[#F2545B] bg-[#F2545B]/12 border border-[#F2545B]/30">
      {t('statusCancelled')}
    </span>
  );
}

function GiveawayItemContent({
  gw,
  t,
  onEditGiveaway,
  onDrawWinners,
  onReRollWinner,
  onCancelGiveaway,
  onClaimPrize,
  onViewParticipants
}) {
  let winnersList = [];
  try {
    winnersList = gw.winners ? JSON.parse(gw.winners) : [];
  } catch (e) {}

  const participantCount = gw._count?.participants ?? 0;
  const isEditable = gw.status === 'SCHEDULED' || (gw.isRecurring && gw.status !== 'CANCELLED');

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h3 className="text-sm font-semibold text-[#EDEFF3] leading-snug">
            {gw.prize}
          </h3>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#8A94A6]">
            <span className="inline-flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-display font-semibold text-[#EDEFF3]">{gw.winnersCount}</span>
              <span>{t('winnersCount').toLowerCase()}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-display font-semibold text-[#EDEFF3]">
                {participantCount}{gw.maxParticipants ? `/${gw.maxParticipants}` : ''}
              </span>
              <span>{t('participants').toLowerCase()}</span>
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <StatusBadge gw={gw} t={t} />
          {gw.isRecurring && (
            <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-lg text-[#4FD1C5] bg-[#4FD1C5]/12 border border-[#4FD1C5]/25">
              <Repeat className="w-3 h-3" aria-hidden="true" />
              <span>{t('recurringBadge')}</span>
              <span className="font-display">({gw.recurrenceIntervalDays}d)</span>
            </span>
          )}
        </div>
      </div>

      {(gw.referralEnabled || gw.requireBoost || gw.antiFakeEnabled || gw.photoUrl) && (
        <div className="flex flex-wrap gap-1.5">
          {gw.referralEnabled && (
            <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-[#4FD1C5]/12 text-[#4FD1C5]">
              <Ticket className="w-3 h-3" aria-hidden="true" />
              Referal
            </span>
          )}
          {gw.requireBoost && (
            <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-[#F5B544]/12 text-[#F5B544]">
              <Zap className="w-3 h-3" aria-hidden="true" />
              Boost sharti
            </span>
          )}
          {gw.antiFakeEnabled && (
            <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-[#34D399]/12 text-[#34D399]">
              <ShieldCheck className="w-3 h-3" aria-hidden="true" />
              Anti-fake
            </span>
          )}
        </div>
      )}

      {gw.status === 'SCHEDULED' && gw.scheduledStartAt && (
        <div className="flex items-center gap-2 text-xs text-[#F5B544]">
          <CalendarClock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{t('startsAtLabel')}: {new Date(gw.scheduledStartAt).toLocaleString()}</span>
        </div>
      )}

      {gw.isRecurring && gw.nextRunAt && gw.status !== 'CANCELLED' && (
        <div className="flex items-center gap-2 text-xs text-[#8A94A6]">
          <Repeat className="w-3.5 h-3.5 text-[#4FD1C5] shrink-0" aria-hidden="true" />
          <span>{t('nextRunLabel')}: {new Date(gw.nextRunAt).toLocaleString()}</span>
        </div>
      )}

      {gw.requiredChannels && (
        <div className="flex items-center gap-2 text-xs text-[#8A94A6]">
          <Link2 className="w-3.5 h-3.5 text-[#4FD1C5] shrink-0" aria-hidden="true" />
          <span className="truncate">{t('requiredChannels')}: <span className="text-[#EDEFF3]">{gw.requiredChannels}</span></span>
        </div>
      )}

      {gw.status === 'COMPLETED' && winnersList.length > 0 && (
        <div className="p-2.5 rounded-xl bg-[#11151C] border border-[#2A3341] space-y-2">
          <span className="text-xs font-medium text-[#8A94A6] block">
            {t('winnersList')}
          </span>
          <div className="space-y-1.5">
            {winnersList.map((w, i) => (
              <div key={i} className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium px-2 py-0.5 rounded-lg bg-[#34D399]/12 text-[#34D399] border border-[#34D399]/25 truncate">
                  <span>{w.username ? `@${w.username}` : (w.firstName || `User ${w.userId}`)}</span>
                  {w.claimCode && <span className="text-[#8A94A6] font-mono">#{w.claimCode}</span>}
                </span>
                {w.claimed ? (
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#34D399] font-semibold shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Berildi
                  </span>
                ) : (
                  onClaimPrize && (
                    <button
                      type="button"
                      onClick={() => onClaimPrize(gw.id, w.userId, w.claimCode)}
                      className="px-2 py-0.5 rounded-md bg-[#4FD1C5]/15 text-[#4FD1C5] text-[11px] font-semibold shrink-0 focus-ring"
                    >
                      Sovrin berildi
                    </button>
                  )
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-[#8A94A6]">
        <div className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{new Date(gw.endsAt).toLocaleString()}</span>
        </div>
        {gw.status !== 'SCHEDULED' && (
          <button
            type="button"
            onClick={() => onViewParticipants(gw)}
            className="text-[#4FD1C5] hover:underline font-medium text-xs focus-ring rounded"
          >
            {t('participants')} ({participantCount})
          </button>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        {gw.status === 'ACTIVE' && (
          <button
            type="button"
            onClick={() => onDrawWinners(gw.id)}
            className="flex-1 py-2.5 px-3 rounded-xl bg-[#4FD1C5] text-[#11151C] font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform focus-ring"
          >
            <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('drawNow')}</span>
          </button>
        )}

        {isEditable && (
          <button
            type="button"
            onClick={() => onEditGiveaway(gw)}
            className="py-2.5 px-3 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#EDEFF3] hover:border-[#4FD1C5]/50 font-medium text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform focus-ring"
          >
            <Pencil className="w-3.5 h-3.5 text-[#4FD1C5]" aria-hidden="true" />
            <span>{t('edit')}</span>
          </button>
        )}

        {(gw.status === 'ACTIVE' || gw.status === 'SCHEDULED' || (gw.isRecurring && gw.status !== 'CANCELLED')) && (
          <button
            type="button"
            onClick={() => onCancelGiveaway(gw.id)}
            className="py-2.5 px-3 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#F2545B] hover:border-[#F2545B]/50 font-medium text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform focus-ring"
          >
            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('cancel')}</span>
          </button>
        )}

        {gw.status === 'COMPLETED' && winnersList.length > 0 && (
          <button
            type="button"
            onClick={() => onReRollWinner(gw.id, winnersList[0]?.userId)}
            className="w-full py-2.5 px-3 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#EDEFF3] hover:border-[#4FD1C5]/50 font-medium text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform focus-ring"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#4FD1C5]" aria-hidden="true" />
            <span>{t('reRoll')}</span>
          </button>
        )}
      </div>
    </div>
  );
}

export function GiveawaysTab({
  giveaways,
  onOpenCreateModal,
  onEditGiveaway,
  onDrawWinners,
  onReRollWinner,
  onCancelGiveaway,
  onClaimPrize,
  onViewParticipants
}) {
  const { t } = useI18n();
  const [filter, setFilter] = useState('ACTIVE');

  const activeList = giveaways.filter(g => g.status === 'ACTIVE');
  const scheduledList = giveaways.filter(
    g => g.status === 'SCHEDULED' || (g.isRecurring && g.status !== 'CANCELLED')
  );
  const completedList = giveaways.filter(
    g => g.status === 'COMPLETED' || g.status === 'CANCELLED'
  );

  const filteredGiveaways =
    filter === 'ACTIVE'
      ? activeList
      : filter === 'SCHEDULED'
      ? scheduledList
      : completedList;

  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between gap-3 px-0.5">
        <div>
          <h1 className="text-lg font-bold text-[#EDEFF3] flex items-center gap-2">
            <Gift className="w-5 h-5 text-[#4FD1C5]" aria-hidden="true" />
            {t('giveawaysTitle')}
          </h1>
          <p className="text-xs text-[#8A94A6]">
            {t('giveawaysSubtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCreateModal}
          className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#4FD1C5] text-[#11151C] font-semibold text-xs active:scale-95 transition-transform shrink-0 focus-ring"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{t('newGiveaway')}</span>
        </button>
      </div>

      {/* Segmented Filter */}
      <div className="p-1 rounded-xl bg-[#1A212C] border border-[#2A3341] flex gap-1">
        <button
          type="button"
          onClick={() => setFilter('ACTIVE')}
          className={`flex-1 py-2 px-2 text-xs font-medium rounded-lg transition-colors focus-ring ${
            filter === 'ACTIVE'
              ? 'bg-[#4FD1C5]/15 text-[#4FD1C5] font-semibold'
              : 'text-[#8A94A6] hover:text-[#EDEFF3]'
          }`}
        >
          {t('tabActive')} (<span className="font-display">{activeList.length}</span>)
        </button>
        <button
          type="button"
          onClick={() => setFilter('SCHEDULED')}
          className={`flex-1 py-2 px-2 text-xs font-medium rounded-lg transition-colors truncate focus-ring ${
            filter === 'SCHEDULED'
              ? 'bg-[#4FD1C5]/15 text-[#4FD1C5] font-semibold'
              : 'text-[#8A94A6] hover:text-[#EDEFF3]'
          }`}
        >
          {t('tabScheduled')} (<span className="font-display">{scheduledList.length}</span>)
        </button>
        <button
          type="button"
          onClick={() => setFilter('COMPLETED')}
          className={`flex-1 py-2 px-2 text-xs font-medium rounded-lg transition-colors focus-ring ${
            filter === 'COMPLETED'
              ? 'bg-[#4FD1C5]/15 text-[#4FD1C5] font-semibold'
              : 'text-[#8A94A6] hover:text-[#EDEFF3]'
          }`}
        >
          {t('tabCompleted')} (<span className="font-display">{completedList.length}</span>)
        </button>
      </div>

      {/* Content */}
      {filteredGiveaways.length === 0 ? (
        <div className="hero-card p-8 text-center text-[#8A94A6] space-y-2">
          <Gift className="w-7 h-7 text-[#8A94A6] mx-auto" aria-hidden="true" />
          <p className="text-sm font-medium text-[#EDEFF3]">{t('noGiveaways')}</p>
        </div>
      ) : filter === 'ACTIVE' ? (
        <div className="space-y-3">
          {filteredGiveaways.map((gw) => (
            <div key={gw.id} className="hero-card p-4">
              <GiveawayItemContent
                gw={gw}
                t={t}
                onEditGiveaway={onEditGiveaway}
                onDrawWinners={onDrawWinners}
                onReRollWinner={onReRollWinner}
                onCancelGiveaway={onCancelGiveaway}
                onClaimPrize={onClaimPrize}
                onViewParticipants={onViewParticipants}
              />
            </div>
          ))}
        </div>
      ) : (
        /* Secondary lists (Scheduled / Past) rendered as flat hairline-separated rows */
        <div className="flat-section divide-y divide-[#2A3341] overflow-hidden">
          {filteredGiveaways.map((gw) => (
            <div key={gw.id} className="p-4">
              <GiveawayItemContent
                gw={gw}
                t={t}
                onEditGiveaway={onEditGiveaway}
                onDrawWinners={onDrawWinners}
                onReRollWinner={onReRollWinner}
                onCancelGiveaway={onCancelGiveaway}
                onClaimPrize={onClaimPrize}
                onViewParticipants={onViewParticipants}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
