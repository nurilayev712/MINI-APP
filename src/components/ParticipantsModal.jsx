import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Users } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';

export function ParticipantsModal({ isOpen, onClose, giveaway, participants, isLoading }) {
  const { t } = useI18n();

  if (!isOpen || !giveaway) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#11151C]/80 backdrop-blur-sm">
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="participants-title"
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 60 }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          className="w-full max-w-lg rounded-t-[20px] sm:rounded-[20px] bg-[#1A212C] border border-[#2A3341] p-5 max-h-[85vh] flex flex-col"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#2A3341]">
            <div>
              <h2 id="participants-title" className="text-base font-bold text-[#EDEFF3] flex items-center gap-2">
                <Users className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
                <span>{t('participants')} (<span className="font-display">{participants.length}</span>)</span>
              </h2>
              <p className="text-xs text-[#8A94A6] truncate max-w-[260px] mt-0.5">
                {giveaway.prize}
              </p>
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

          <div className="flex-1 overflow-y-auto divide-y divide-[#2A3341] py-1">
            {isLoading ? (
              <div className="py-12 text-center text-[#8A94A6] text-sm">
                {t('loading')}
              </div>
            ) : participants.length === 0 ? (
              <div className="py-12 text-center text-[#8A94A6] text-sm">
                Ishtirokchilar mavjud emas
              </div>
            ) : (
              participants.map((p, idx) => (
                <div key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-[#11151C] border border-[#2A3341] flex items-center justify-center text-[#8A94A6] font-display font-bold text-xs shrink-0">
                      {idx + 1}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#EDEFF3] truncate">
                        {p.firstName} {p.lastName || ''}
                      </p>
                      <p className="text-xs text-[#4FD1C5] truncate">
                        {p.username ? `@${p.username}` : `ID: ${p.userId}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {(p.tickets || 1) > 1 && (
                      <span className="px-2 py-0.5 rounded-md bg-[#4FD1C5]/15 text-[#4FD1C5] font-display text-xs font-semibold">
                        {p.tickets} bilet
                      </span>
                    )}
                    <span className="text-xs text-[#8A94A6] tabular-nums">
                      {new Date(p.joinedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
