import React from 'react';
import { ChevronDown, Globe, RefreshCw, MessageSquare, Crown } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';

export function Header({
  chats,
  selectedChat,
  onSelectChat,
  onRefreshGroups,
  isRefreshing,
  user,
  isBotAdmin = false,
  onOpenBotAdmin
}) {
  const { lang, setLang } = useI18n();

  return (
    <header className="sticky top-0 z-30 px-4 py-3 bg-[#11151C]/95 backdrop-blur-md border-b border-[#2A3341]">
      <div className="flex items-end justify-between gap-2.5">
        {/* Chat Switcher */}
        <div className="relative flex-1 min-w-0">
          <label
            htmlFor="chat-switcher"
            className="flex items-center gap-1.5 text-xs font-medium text-[#8A94A6] mb-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#4FD1C5]" aria-hidden="true" />
            <span>Guruh yoki kanal</span>
          </label>
          <div className="flex items-center gap-1.5">
            <div className="relative flex-1 min-w-0">
              {chats.length > 0 ? (
                <>
                  <select
                    id="chat-switcher"
                    value={selectedChat?.id || ''}
                    onChange={(e) => {
                      const found = chats.find(c => c.id === e.target.value);
                      if (found) onSelectChat(found);
                    }}
                    className="w-full appearance-none bg-[#1A212C] text-[#EDEFF3] font-semibold text-sm pl-3 pr-8 py-2 rounded-xl border border-[#2A3341] focus-ring truncate cursor-pointer"
                  >
                    {chats.map(chat => (
                      <option key={chat.id} value={chat.id} className="bg-[#1A212C] text-[#EDEFF3]">
                        {chat.title || chat.chat_title} ({chat.memberCount ?? 0})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#8A94A6] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                </>
              ) : (
                <div className="bg-[#1A212C] text-[#8A94A6] font-medium text-xs px-3 py-2.5 rounded-xl border border-[#2A3341] truncate">
                  Guruhlar topilmadi
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onRefreshGroups}
              disabled={isRefreshing}
              aria-label="Yangilash"
              className="p-2 rounded-xl bg-[#1A212C] border border-[#2A3341] text-[#8A94A6] hover:text-[#4FD1C5] active:scale-95 transition-transform disabled:opacity-50 shrink-0 focus-ring"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#4FD1C5]' : ''}`} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Bot Admin, Language Toggle & User Initial */}
        <div className="flex items-center gap-1.5 shrink-0">
          {isBotAdmin && onOpenBotAdmin && (
            <button
              type="button"
              onClick={onOpenBotAdmin}
              aria-label="Bot admin paneli"
              className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-[#4FD1C5]/15 border border-[#4FD1C5]/30 text-xs font-semibold text-[#4FD1C5] hover:bg-[#4FD1C5]/25 transition-colors focus-ring"
            >
              <Crown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Bot admin</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setLang(lang === 'uz' ? 'en' : 'uz')}
            aria-label="Tilni almashtirish"
            className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-[#1A212C] border border-[#2A3341] text-xs font-semibold text-[#EDEFF3] hover:border-[#4FD1C5]/50 transition-colors focus-ring"
          >
            <Globe className="w-3.5 h-3.5 text-[#4FD1C5]" aria-hidden="true" />
            <span>{lang === 'uz' ? "O'z" : 'En'}</span>
          </button>

          <div
            aria-hidden="true"
            className="w-8 h-8 rounded-full bg-[#1A212C] border border-[#2A3341] flex items-center justify-center text-[#4FD1C5] font-display font-bold text-xs"
          >
            {user?.first_name ? user.first_name[0] : 'T'}
          </div>
        </div>
      </div>
    </header>
  );
}
