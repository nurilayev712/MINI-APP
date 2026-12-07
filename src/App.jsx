import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { MotionConfig } from 'framer-motion';
import { ShieldAlert, RefreshCw } from 'lucide-react';
import { useTelegram } from './hooks/useTelegram';
import { I18nProvider, useI18n } from './hooks/useI18n';
import { api } from './api/client';
import { Header } from './components/Header';
import { TabBar } from './components/TabBar';
import { DashboardTab } from './components/DashboardTab';
import { GiveawaysTab } from './components/GiveawaysTab';
import { AnnouncementTab } from './components/AnnouncementTab';
import { ModerationTab } from './components/ModerationTab';
import { SettingsTab } from './components/SettingsTab';
import { CreateGiveawayModal } from './components/CreateGiveawayModal';
import { QuickModModal } from './components/QuickModModal';
import { ParticipantsModal } from './components/ParticipantsModal';
import { Toast } from './components/Toast';

function LoadingSkeleton() {
  return (
    <div className="space-y-5">
      <div className="h-32 rounded-[20px] bg-[#1A212C] border border-[#2A3341]" />
      <div className="h-20 rounded-[14px] bg-[#1A212C] border border-[#2A3341]" />
      <div className="grid grid-cols-3 gap-2.5">
        <div className="h-20 rounded-[14px] bg-[#1A212C] border border-[#2A3341]" />
        <div className="h-20 rounded-[14px] bg-[#1A212C] border border-[#2A3341]" />
        <div className="h-20 rounded-[14px] bg-[#1A212C] border border-[#2A3341]" />
      </div>
      <div className="h-44 rounded-[14px] bg-[#1A212C] border border-[#2A3341]" />
    </div>
  );
}

function AppContent() {
  const {
    user,
    haptic,
    showBackButton,
    hideBackButton,
    showMainButton,
    hideMainButton
  } = useTelegram();

  const { setLang, t } = useI18n();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [giveaways, setGiveaways] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [moderationLogs, setModerationLogs] = useState([]);
  const [botPermissions, setBotPermissions] = useState(null);
  const [filters, setFilters] = useState(null);
  const [welcomeSettings, setWelcomeSettings] = useState(null);
  const [managersData, setManagersData] = useState(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshingGroups, setIsRefreshingGroups] = useState(false);
  const [authError, setAuthError] = useState(null);

  const hasLoadedOnceRef = useRef(false);

  const [isCreateGiveawayOpen, setIsCreateGiveawayOpen] = useState(false);
  const [editingGiveaway, setEditingGiveaway] = useState(null);
  const [isQuickModOpen, setIsQuickModOpen] = useState(false);
  const [viewingParticipantsGw, setViewingParticipantsGw] = useState(null);
  const [participantsList, setParticipantsList] = useState([]);
  const [isLoadingParticipants, setIsLoadingParticipants] = useState(false);

  const [toast, setToast] = useState(null);
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const myRole = selectedChat?.myRole || 'owner';
  const canGiveaway = ['owner', 'full_manager', 'giveaway_manager'].includes(myRole);
  const canModerate = ['owner', 'full_manager', 'moderator'].includes(myRole);
  const canSettings = ['owner', 'full_manager'].includes(myRole);
  const isOwner = myRole === 'owner';

  const allowedTabs = useMemo(() => {
    if (myRole === 'moderator') return ['dashboard', 'moderation'];
    if (myRole === 'giveaway_manager') return ['dashboard', 'giveaways', 'announcements'];
    return ['dashboard', 'giveaways', 'announcements', 'moderation', 'settings'];
  }, [myRole]);

  useEffect(() => {
    if (selectedChat && !allowedTabs.includes(activeTab)) {
      setActiveTab('dashboard');
    }
  }, [selectedChat, allowedTabs, activeTab]);

  const fetchChatData = useCallback(async (chatId, role = 'owner') => {
    if (!chatId) return;
    const allowGw = ['owner', 'full_manager', 'giveaway_manager'].includes(role);
    const allowMod = ['owner', 'full_manager', 'moderator'].includes(role);
    const allowSet = ['owner', 'full_manager'].includes(role);
    const allowMgr = role === 'owner';

    try {
      const [gws, anns, logs, perms, flt, wlc, mgrs] = await Promise.all([
        allowGw ? api.getGiveaways(chatId).catch(() => []) : Promise.resolve([]),
        allowGw ? api.getAnnouncements(chatId).catch(() => []) : Promise.resolve([]),
        allowMod ? api.getModerationLogs(chatId).catch(() => []) : Promise.resolve([]),
        api.getBotPermissions(chatId).catch(() => null),
        allowMod ? api.getFilters(chatId).catch(() => null) : Promise.resolve(null),
        allowSet ? api.getWelcome(chatId).catch(() => null) : Promise.resolve(null),
        allowMgr ? api.getManagers(chatId).catch(() => null) : Promise.resolve(null)
      ]);
      setGiveaways(gws);
      setAnnouncements(anns);
      setModerationLogs(logs);
      setBotPermissions(perms);
      setFilters(flt);
      setWelcomeSettings(wlc);
      setManagersData(mgrs);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [showToast]);

  const fetchGroups = useCallback(async ({ isManualRefresh = false } = {}) => {
    if (!hasLoadedOnceRef.current) {
      setIsInitialLoading(true);
    } else {
      setIsRefreshingGroups(true);
    }
    if (isManualRefresh) {
      haptic?.selection();
    }
    setAuthError(null);

    try {
      const data = await api.getMyGroups();
      setChats(data);

      setSelectedChat(prev => {
        if (data.length === 0) return null;
        const stillExists = prev && data.find(c => c.id === prev.id);
        const chosen = stillExists || data[0];
        if (chosen.language) setLang(chosen.language);
        return chosen;
      });

      if (data.length === 0) {
        setGiveaways([]);
        setAnnouncements([]);
        setModerationLogs([]);
        setBotPermissions(null);
        setFilters(null);
        setWelcomeSettings(null);
        setManagersData(null);
      }
    } catch (err) {
      setAuthError(err.message);
      if (isManualRefresh) {
        showToast(err.message, 'error');
      }
    } finally {
      hasLoadedOnceRef.current = true;
      setIsInitialLoading(false);
      setIsRefreshingGroups(false);
    }
  }, [setLang, haptic, showToast]);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  useEffect(() => {
    if (selectedChat?.id) {
      fetchChatData(selectedChat.id, selectedChat.myRole || 'owner');
    }
  }, [selectedChat?.id, selectedChat?.myRole, fetchChatData]);

  useEffect(() => {
    const isAnyModalOpen = isCreateGiveawayOpen || isQuickModOpen || Boolean(viewingParticipantsGw);

    if (isAnyModalOpen) {
      showBackButton(() => {
        setIsCreateGiveawayOpen(false);
        setIsQuickModOpen(false);
        setViewingParticipantsGw(null);
      });
    } else {
      hideBackButton();
    }
  }, [isCreateGiveawayOpen, isQuickModOpen, viewingParticipantsGw, showBackButton, hideBackButton]);

  useEffect(() => {
    if (selectedChat && activeTab === 'giveaways' && !isCreateGiveawayOpen) {
      showMainButton({
        text: t('createGiveawayBtn'),
        onClick: () => {
          setEditingGiveaway(null);
          setIsCreateGiveawayOpen(true);
        }
      });
    } else {
      hideMainButton();
    }
  }, [selectedChat, activeTab, isCreateGiveawayOpen, showMainButton, hideMainButton, t]);

  const handleSaveGiveaway = async (payload, editId) => {
    if (!selectedChat?.id) return;
    try {
      if (editId) {
        const updated = await api.updateGiveaway(editId, payload);
        setGiveaways(prev => prev.map(g => (g.id === updated.id ? updated : g)));
        showToast(t('savedSuccess'), 'success');
      } else {
        const newGw = await api.createGiveaway({
          ...payload,
          chatId: selectedChat.id
        });
        setGiveaways(prev => [newGw, ...prev]);
        showToast(
          newGw.status === 'SCHEDULED' ? 'Konkurs rejalashtirildi!' : t('savedSuccess'),
          'success'
        );
      }
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const handleSendAnnouncement = async (payload) => {
    if (!selectedChat?.id) return;
    try {
      const res = await api.sendAnnouncement({
        ...payload,
        chatId: selectedChat.id
      });
      if (res.announcement) {
        setAnnouncements(prev => [res.announcement, ...prev].slice(0, 10));
      }
      showToast('E\'lon guruhga muvaffaqiyatli yuborildi!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const handleDrawWinners = async (giveawayId) => {
    haptic?.impact('heavy');
    try {
      await api.drawGiveaway(giveawayId);
      await fetchChatData(selectedChat.id, myRole);
      showToast('G\'oliblar muvaffaqiyatli aniqlandi va e\'lon qilindi!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleReRollWinner = async (giveawayId, oldWinnerId) => {
    haptic?.impact('medium');
    try {
      await api.reRollGiveaway(giveawayId, oldWinnerId);
      await fetchChatData(selectedChat.id, myRole);
      showToast('Yangi g\'olib tanlandi va guruhga yuborildi!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCancelGiveaway = async (giveawayId) => {
    haptic?.impact('medium');
    try {
      await api.cancelGiveaway(giveawayId);
      await fetchChatData(selectedChat.id, myRole);
      showToast('Konkurs bekor qilindi', 'warning');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleViewParticipants = async (gw) => {
    setViewingParticipantsGw(gw);
    setIsLoadingParticipants(true);
    try {
      const data = await api.getParticipants(gw.id);
      setParticipantsList(data);
    } catch (err) {
      setParticipantsList([]);
      showToast(err.message, 'error');
    } finally {
      setIsLoadingParticipants(false);
    }
  };

  const handleQuickModSubmit = async (payload) => {
    if (!selectedChat?.id) return;
    try {
      const res = await api.executeModAction({
        ...payload,
        chatId: selectedChat.id
      });
      if (res.log) {
        setModerationLogs(prev => [res.log, ...prev]);
      }
      showToast(`${payload.action} muvaffaqiyatli qo'llandi!`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const handleSaveSettings = async (settings) => {
    if (!selectedChat?.id) return;
    try {
      const updated = await api.updateSettings(selectedChat.id, settings);
      setSelectedChat(prev => (prev ? { ...prev, ...updated, myRole: prev.myRole } : updated));
      setChats(prev => prev.map(c => (c.id === updated.id ? { ...c, ...updated, myRole: c.myRole } : c)));
      showToast(t('savedSuccess'), 'success');
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const handleSaveFilters = async (filterPayload) => {
    if (!selectedChat?.id) return;
    try {
      const updated = await api.updateFilters(selectedChat.id, filterPayload);
      setFilters(updated);
      setSelectedChat(prev => (prev ? { ...prev, linkFilterMode: updated.linkFilterMode } : prev));
      setChats(prev => prev.map(c => (c.id === selectedChat.id ? { ...c, linkFilterMode: updated.linkFilterMode } : c)));
      showToast(t('savedSuccess'), 'success');
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const handleSaveWelcome = async (welcomePayload) => {
    if (!selectedChat?.id) return;
    try {
      const updated = await api.updateWelcome(selectedChat.id, welcomePayload);
      setWelcomeSettings(updated);
      showToast(t('savedSuccess'), 'success');
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const handleUnlinkLogChannel = async () => {
    if (!selectedChat?.id) return;
    try {
      await api.unlinkLogChannel(selectedChat.id);
      setSelectedChat(prev => (prev ? { ...prev, logChannelId: null, logChannelTitle: null } : prev));
      setChats(prev => prev.map(c => (c.id === selectedChat.id ? { ...c, logChannelId: null, logChannelTitle: null } : c)));
      showToast('Log kanali uzildi', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateInvite = async (role) => {
    if (!selectedChat?.id) return null;
    try {
      const invite = await api.createManagerInvite(selectedChat.id, role);
      const refreshed = await api.getManagers(selectedChat.id).catch(() => null);
      if (refreshed) setManagersData(refreshed);
      showToast('Taklif havolasi yaratildi', 'success');
      return invite;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const handleRemoveManager = async (userId) => {
    if (!selectedChat?.id) return;
    try {
      await api.removeManager(selectedChat.id, userId);
      const refreshed = await api.getManagers(selectedChat.id).catch(() => null);
      if (refreshed) setManagersData(refreshed);
      showToast('Boshqaruvchi olib tashlandi', 'success');
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  return (
    <div className="min-h-screen bg-[#11151C] text-[#EDEFF3] flex flex-col font-sans max-w-lg mx-auto relative">
      <Toast toast={toast} onClose={() => setToast(null)} />

      <Header
        chats={chats}
        selectedChat={selectedChat}
        onSelectChat={(c) => {
          setSelectedChat(c);
          if (c.language) setLang(c.language);
        }}
        onRefreshGroups={() => fetchGroups({ isManualRefresh: true })}
        isRefreshing={isRefreshingGroups}
        user={user}
      />

      <main className="flex-1 px-4 pt-4 pb-20">
        {isInitialLoading ? (
          <LoadingSkeleton />
        ) : authError ? (
          <div className="hero-card p-6 text-center space-y-3 mt-4">
            <ShieldAlert className="w-9 h-9 text-[#F2545B] mx-auto" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#EDEFF3]">{t('errorOccurred')}</h2>
            <p className="text-xs text-[#8A94A6]">{authError}</p>
            <button
              type="button"
              onClick={() => fetchGroups({ isManualRefresh: true })}
              disabled={isRefreshingGroups}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4FD1C5] text-[#11151C] text-xs font-semibold disabled:opacity-50 focus-ring"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingGroups ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{isRefreshingGroups ? t('loading') : 'Qayta urinish'}</span>
            </button>
          </div>
        ) : !selectedChat ? (
          <div className="hero-card p-6 text-center space-y-3 mt-4">
            <ShieldAlert className="w-9 h-9 text-[#4FD1C5] mx-auto" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#EDEFF3]">Guruhlar topilmadi</h2>
            <p className="text-xs text-[#8A94A6]">
              Botni avval guruhingizga admin qilib qo'shing
            </p>
            <button
              type="button"
              onClick={() => fetchGroups({ isManualRefresh: true })}
              disabled={isRefreshingGroups}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4FD1C5] text-[#11151C] text-xs font-semibold active:scale-95 transition-transform disabled:opacity-60 focus-ring"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingGroups ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{isRefreshingGroups ? t('loading') : 'Yangilash'}</span>
            </button>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <DashboardTab
                chat={selectedChat}
                giveaways={giveaways}
                moderationLogs={moderationLogs}
                canGiveaway={canGiveaway}
                canModerate={canModerate}
                onOpenCreateGiveaway={() => {
                  setEditingGiveaway(null);
                  setIsCreateGiveawayOpen(true);
                }}
                onOpenQuickMod={() => setIsQuickModOpen(true)}
                onNavigateTab={(tab) => setActiveTab(tab)}
              />
            )}

            {activeTab === 'giveaways' && canGiveaway && (
              <GiveawaysTab
                giveaways={giveaways}
                onOpenCreateModal={() => {
                  setEditingGiveaway(null);
                  setIsCreateGiveawayOpen(true);
                }}
                onEditGiveaway={(gw) => {
                  setEditingGiveaway(gw);
                  setIsCreateGiveawayOpen(true);
                }}
                onDrawWinners={handleDrawWinners}
                onReRollWinner={handleReRollWinner}
                onCancelGiveaway={handleCancelGiveaway}
                onViewParticipants={handleViewParticipants}
              />
            )}

            {activeTab === 'announcements' && canGiveaway && (
              <AnnouncementTab
                announcements={announcements}
                onSendAnnouncement={handleSendAnnouncement}
                haptic={haptic}
              />
            )}

            {activeTab === 'moderation' && canModerate && (
              <ModerationTab
                key={`mod-${selectedChat.id}`}
                chat={selectedChat}
                moderationLogs={moderationLogs}
                filters={filters}
                onSaveSettings={handleSaveSettings}
                onSaveFilters={handleSaveFilters}
                onOpenQuickMod={() => setIsQuickModOpen(true)}
                haptic={haptic}
              />
            )}

            {activeTab === 'settings' && canSettings && (
              <SettingsTab
                key={`set-${selectedChat.id}`}
                chat={selectedChat}
                welcomeSettings={welcomeSettings}
                managersData={managersData}
                onSaveSettings={handleSaveSettings}
                onSaveWelcome={handleSaveWelcome}
                onUnlinkLogChannel={handleUnlinkLogChannel}
                onCreateInvite={handleCreateInvite}
                onRemoveManager={handleRemoveManager}
                botPermissions={botPermissions}
                onRefreshPermissions={() => fetchChatData(selectedChat?.id, myRole)}
                haptic={haptic}
              />
            )}
          </>
        )}
      </main>

      <TabBar
        activeTab={activeTab}
        allowedTabs={allowedTabs}
        onChangeTab={setActiveTab}
        haptic={haptic}
      />

      <CreateGiveawayModal
        isOpen={isCreateGiveawayOpen}
        onClose={() => {
          setIsCreateGiveawayOpen(false);
          setEditingGiveaway(null);
        }}
        onSubmit={handleSaveGiveaway}
        initialData={editingGiveaway}
        haptic={haptic}
      />

      <QuickModModal
        isOpen={isQuickModOpen}
        onClose={() => setIsQuickModOpen(false)}
        onSubmit={handleQuickModSubmit}
        haptic={haptic}
      />

      <ParticipantsModal
        isOpen={Boolean(viewingParticipantsGw)}
        onClose={() => setViewingParticipantsGw(null)}
        giveaway={viewingParticipantsGw}
        participants={participantsList}
        isLoading={isLoadingParticipants}
      />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <I18nProvider initialLang="uz">
        <AppContent />
      </I18nProvider>
    </MotionConfig>
  );
}
