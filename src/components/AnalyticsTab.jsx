import React from 'react';
import { BarChart3, Users, MessageSquare, Gift, ShieldCheck, Star, Lock } from 'lucide-react';

function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}.${parts[1]}`;
}

function MemberLineChart({ series }) {
  const width = 340;
  const height = 132;
  const padX = 12;
  const padY = 14;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const values = series.map(d => d.memberCount || 0);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const span = Math.max(1, maxVal - minVal);

  const points = series.map((item, idx) => {
    const x = series.length <= 1
      ? padX + innerW / 2
      : padX + (idx / (series.length - 1)) * innerW;
    const y = padY + innerH - ((item.memberCount - minVal) / span) * innerH;
    return { x, y, item };
  });

  const polylinePoints = points.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = points.length > 0
    ? `M ${points[0].x.toFixed(1)},${(padY + innerH).toFixed(1)} ` +
      points.map(p => `L ${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') +
      ` L ${points[points.length - 1].x.toFixed(1)},${(padY + innerH).toFixed(1)} Z`
    : '';

  const firstDate = formatShortDate(series[0]?.date);
  const midDate = formatShortDate(series[Math.floor(series.length / 2)]?.date);
  const lastDate = formatShortDate(series[series.length - 1]?.date);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#8A94A6]">Oraliq min/max</span>
        <span className="font-display font-semibold text-[#EDEFF3]">
          {minVal.toLocaleString()} / {maxVal.toLocaleString()}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-36 overflow-visible"
        role="img"
        aria-label="A'zolar soni grafigi"
      >
        <defs>
          <linearGradient id="memberAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4FD1C5" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#4FD1C5" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((t) => {
          const y = padY + innerH * t;
          return (
            <line
              key={t}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="#2A3341"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          );
        })}
        {areaPath && <path d={areaPath} fill="url(#memberAreaGrad)" />}
        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="#4FD1C5"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />
        )}
        {points.length > 0 && (
          <circle
            cx={points[points.length - 1].x}
            cy={points[points.length - 1].y}
            r="3.8"
            fill="#4FD1C5"
            stroke="#11151C"
            strokeWidth="1.5"
          />
        )}
      </svg>
      <div className="flex items-center justify-between text-[11px] text-[#8A94A6] font-display">
        <span>{firstDate}</span>
        <span>{midDate}</span>
        <span>{lastDate}</span>
      </div>
    </div>
  );
}

function MessageBarChart({ series }) {
  const width = 340;
  const height = 132;
  const padX = 10;
  const padY = 14;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const maxMsgs = Math.max(1, ...series.map(d => d.messagesCount || 0));
  const totalMsgs = series.reduce((sum, d) => sum + (d.messagesCount || 0), 0);
  const slotW = innerW / Math.max(1, series.length);
  const barW = Math.max(2, Math.min(18, slotW * 0.65));

  const firstDate = formatShortDate(series[0]?.date);
  const midDate = formatShortDate(series[Math.floor(series.length / 2)]?.date);
  const lastDate = formatShortDate(series[series.length - 1]?.date);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#8A94A6]">Jami xabarlar</span>
        <span className="font-display font-semibold text-[#EDEFF3]">
          {totalMsgs.toLocaleString()}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-36"
        role="img"
        aria-label="Kunlik xabarlar faolligi grafigi"
      >
        {[0, 0.5, 1].map((t) => {
          const y = padY + innerH * t;
          return (
            <line
              key={t}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="#2A3341"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          );
        })}
        {series.map((item, idx) => {
          const ratio = (item.messagesCount || 0) / maxMsgs;
          const barH = Math.max(item.messagesCount > 0 ? 4 : 2, ratio * innerH);
          const x = padX + idx * slotW + (slotW - barW) / 2;
          const y = padY + innerH - barH;
          return (
            <rect
              key={item.date}
              x={x}
              y={y}
              width={barW}
              height={barH}
              rx={Math.min(3, barW / 2)}
              fill={item.messagesCount > 0 ? '#4FD1C5' : '#2A3341'}
              fillOpacity={item.messagesCount > 0 ? 0.85 : 0.6}
            />
          );
        })}
      </svg>
      <div className="flex items-center justify-between text-[11px] text-[#8A94A6] font-display">
        <span>{firstDate}</span>
        <span>{midDate}</span>
        <span>{lastDate}</span>
      </div>
    </div>
  );
}

export function AnalyticsTab({
  analytics,
  subscription,
  rangeDays,
  onChangeRange,
  isLoading,
  onUpgradeClick,
  canSettings,
  haptic
}) {
  const isPremium = Boolean(subscription?.isPremium);

  if (!isPremium) {
    return (
      <div className="space-y-4">
        <div className="hero-card p-6 text-center space-y-3 mt-2">
          <div className="w-11 h-11 rounded-2xl bg-[#4FD1C5]/15 border border-[#4FD1C5]/30 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5 text-[#4FD1C5]" aria-hidden="true" />
          </div>
          <h2 className="text-base font-bold text-[#EDEFF3]">Statistika paneli — Premium</h2>
          <p className="text-xs text-[#8A94A6] leading-relaxed">
            7, 30 va 90 kunlik a'zolar o'sishi, kunlik xabarlar faolligi va oylik moderatsiya statistikasi faqat Premium tarifda ochiladi.
          </p>
          {canSettings ? (
            <button
              type="button"
              onClick={() => {
                haptic?.impact('medium');
                onUpgradeClick?.();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4FD1C5] text-[#11151C] text-xs font-semibold active:scale-95 transition-transform focus-ring"
            >
              <Star className="w-4 h-4" aria-hidden="true" />
              <span>Premiumga o'tish</span>
            </button>
          ) : (
            <p className="text-xs text-[#F5B544]">
              Guruh egasidan Premium tarifni faollashtirishni so'rang.
            </p>
          )}
        </div>
      </div>
    );
  }

  const series = analytics?.series || [];
  const summary = analytics?.summary || {
    totalMembers: 0,
    netGrowthThisWeek: 0,
    giveawayParticipationCount: 0,
    totalModerationActionsThisMonth: 0
  };

  const growthSign = summary.netGrowthThisWeek > 0 ? '+' : '';
  const growthColor =
    summary.netGrowthThisWeek > 0
      ? 'text-[#34D399]'
      : summary.netGrowthThisWeek < 0
      ? 'text-[#F2545B]'
      : 'text-[#EDEFF3]';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#EDEFF3]">Statistika</h2>
          <p className="text-xs text-[#8A94A6]">Real vaqtdagi faollik ko'rsatkichlari</p>
        </div>
        <div className="flex rounded-xl bg-[#1A212C] border border-[#2A3341] p-0.5 text-xs font-medium">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                haptic?.selection();
                onChangeRange?.(d);
              }}
              className={`px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0 transition-colors focus-ring ${
                rangeDays === d
                  ? 'bg-[#4FD1C5]/15 text-[#4FD1C5] font-semibold'
                  : 'text-[#8A94A6] hover:text-[#EDEFF3]'
              }`}
            >
              {d} kun
            </button>
          ))}
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="flat-section p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-[#8A94A6]">
            <Users className="w-3.5 h-3.5 text-[#4FD1C5]" aria-hidden="true" />
            <span>Jami a'zolar</span>
          </div>
          <p className="font-display text-xl font-bold text-[#EDEFF3]">
            {(summary.totalMembers || 0).toLocaleString()}
          </p>
        </div>

        <div className="flat-section p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-[#8A94A6]">
            <BarChart3 className="w-3.5 h-3.5 text-[#4FD1C5]" aria-hidden="true" />
            <span>Haftalik o'sish</span>
          </div>
          <p className={`font-display text-xl font-bold ${growthColor}`}>
            {growthSign}{summary.netGrowthThisWeek}
          </p>
        </div>

        <div className="flat-section p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-[#8A94A6]">
            <Gift className="w-3.5 h-3.5 text-[#4FD1C5]" aria-hidden="true" />
            <span>Konkurs qatnashish</span>
          </div>
          <p className="font-display text-xl font-bold text-[#EDEFF3]">
            {(summary.giveawayParticipationCount || 0).toLocaleString()}
          </p>
        </div>

        <div className="flat-section p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-[#8A94A6]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#4FD1C5]" aria-hidden="true" />
            <span>Oylik moderatsiya</span>
          </div>
          <p className="font-display text-xl font-bold text-[#EDEFF3]">
            {(summary.totalModerationActionsThisMonth || 0).toLocaleString()}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flat-section p-6 text-center text-xs text-[#8A94A6]">
          Yuklanmoqda...
        </div>
      ) : (
        <>
          <section className="flat-section p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#EDEFF3]">A'zolar dinamikasi</h3>
              <span className="text-xs text-[#8A94A6] font-display">{rangeDays} kun</span>
            </div>
            {series.length > 0 ? (
              <MemberLineChart series={series} />
            ) : (
              <p className="text-xs text-[#8A94A6] py-4 text-center">Ma'lumotlar yig'ilmoqda</p>
            )}
          </section>

          <section className="flat-section p-4 space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#EDEFF3]">Kunlik xabarlar faolligi</h3>
            </div>
            {series.length > 0 ? (
              <MessageBarChart series={series} />
            ) : (
              <p className="text-xs text-[#8A94A6] py-4 text-center">Xabarlar qayd etilmagan</p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
