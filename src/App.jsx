import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { MotionConfig } from 'framer-motion';
import { ShieldAlert, RefreshCw, Star, X, Crown } from 'lucide-react';
import { useTelegram } from './hooks/useTelegram';
import { I18nProvider, useI18n } from './hooks/useI18n';
import { api } from './api/client';
import { Header } from './components/Header';
import { TabBar } from './components/TabBar';
import { DashboardTab } from './components/DashboardTab';
import { GiveawaysTab } from './components/GiveawaysTab';
import { AnnouncementTab } from './components/AnnouncementTab';
import { ModerationTab } from './components/ModerationTab';
import { AnalyticsTab } from './components/AnalyticsTab';
import { SettingsTab } from './components/SettingsTab';
import { CreateGiveawayModal } from './components/CreateGiveawayModal';
import { QuickModModal } from './components/QuickModModal';
import { ParticipantsModal } from './components/ParticipantsModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { BotAdminModal } from './components/BotAdminModal';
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
  const [subscription, setSubscription] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [analyticsRange, setAnalyticsRange] = useState(7);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);
  const [isUpgradingPremium, setIsUpgradingPremium] = useState(false);
  const [upgradePromptMessage, setUpgradePromptMessage] = useState(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshingGroups, setIsRefreshingGroups] = useState(false);
  const [authError, setAuthError] = useState(null);

  const hasLoadedOnceRef = useRef(false);

  const [isCreateGiveawayOpen, setIsCreateGiveawayOpen] = useState(false);
  const [editingGiveaway, setEditingGiveaway] = useState(null);
  const [isQuickModOpen, setIsQuickModOpen] = useState(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [botAdminState, setBotAdminState] = useState(null);
  const [isBotAdminOpen, setIsBotAdminOpen] = useState(false);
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
    if (myRole === 'moderator') return ['dashboard', 'moderation', 'analytics'];
    if (myRole === 'giveaway_manager') return ['dashboard', 'giveaways', 'announcements', 'analytics'];
    return ['dashboard', 'giveaways', 'announcements', 'moderation', 'analytics', 'settings'];
  }, [myRole]);

  useEffect(() => {
    if (selectedChat && !allowedTabs.includes(activeTab)) {
      setActiveTab('dashboard');
    }
  }, [selectedChat, allowedTabs, activeTab]);

  const fetchChatData = useCallback(async (chatId, role = 'owner', days = analyticsRange) => {
    if (!chatId) return;
    const allowGw = ['owner', 'full_manager', 'giveaway_manager'].includes(role);
    const allowMod = ['owner', 'full_manager', 'moderator'].includes(role);
    const allowSet = ['owner', 'full_manager'].includes(role);
    const allowMgr = role === 'owner';

    try {
      const [gws, anns, logs, perms, flt, wlc, mgrs, sub] = await Promise.all([
        allowGw ? api.getGiveaways(chatId).catch(() => []) : Promise.resolve([]),
        allowGw ? api.getAnnouncements(chatId).catch(() => []) : Promise.resolve([]),
        allowMod ? api.getModerationLogs(chatId).catch(() => []) : Promise.resolve([]),
        api.getBotPermissions(chatId).catch(() => null),
        allowMod ? api.getFilters(chatId).catch(() => null) : Promise.resolve(null),
        allowSet ? api.getWelcome(chatId).catch(() => null) : Promise.resolve(null),
        allowMgr ? api.getManagers(chatId).catch(() => null) : Promise.resolve(null),
        api.getSubscription(chatId).catch(() => null)
      ]);
      setGiveaways(gws);
      setAnnouncements(anns);
      setModerationLogs(logs);
      setBotPermissions(perms);
      setFilters(flt);
      setWelcomeSettings(wlc);
      setManagersData(mgrs);
      setSubscription(sub);

      if (sub?.isPremium) {
        const stats = await api.getAnalytics(chatId, days).catch(() => null);
        setAnalytics(stats);
      } else {
        setAnalytics(null);
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [showToast, analyticsRange]);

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
      const [data, botAdminRes] = await Promise.all([
        api.getMyGroups(),
        api.getBotAdminMe().catch(() => null)
      ]);
      setChats(data);
      setBotAdminState(botAdminRes);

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
        setSubscription(null);
        setAnalytics(null);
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
    const isAnyModalOpen =
      isCreateGiveawayOpen ||
      isQuickModOpen ||
      isAdminPanelOpen ||
      isBotAdminOpen ||
      Boolean(viewingParticipantsGw);

    if (isAnyModalOpen) {
      showBackButton(() => {
        setIsCreateGiveawayOpen(false);
        setIsQuickModOpen(false);
        setIsAdminPanelOpen(false);
        setIsBotAdminOpen(false);
        setViewingParticipantsGw(null);
      });
    } else {
      hideBackButton();
    }
  }, [isCreateGiveawayOpen, isQuickModOpen, isAdminPanelOpen, isBotAdminOpen, viewingParticipantsGw, showBackButton, hideBackButton]);

  useEffect(() => {
    if (selectedChat && activeTab === 'giveaways' && !isCreateGiveawayOpen && !isBotAdminOpen) {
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
  }, [selectedChat, activeTab, isCreateGiveawayOpen, isBotAdminOpen, showMainButton, hideMainButton, t]);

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
      if (err.upgradeRequired) {
        setIsCreateGiveawayOpen(false);
        setUpgradePromptMessage(err.message);
      }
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

  const handleClaimPrize = async (giveawayId, winnerUserId, claimCode) => {
    haptic?.impact('light');
    try {
      await api.claimGiveawayPrize(giveawayId, { winnerUserId, claimCode });
      await fetchChatData(selectedChat.id, myRole);
      showToast('Sovrin topshirilgani belgilandi!', 'success');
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
      if (err.upgradeRequired) {
        setUpgradePromptMessage(err.message);
      }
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
      if (err.upgradeRequired) {
        setUpgradePromptMessage(err.message);
      }
      showToast(err.message, 'error');
      throw err;
    }
  };

  const handleChangeAnalyticsRange = async (days) => {
    setAnalyticsRange(days);
    if (!selectedChat?.id || !subscription?.isPremium) return;
    setIsLoadingAnalytics(true);
    try {
      const stats = await api.getAnalytics(selectedChat.id, days);
      setAnalytics(stats);
    } catch (err) {
      if (err.upgradeRequired) {
        setUpgradePromptMessage(err.message);
      }
      showToast(err.message, 'error');
    } finally {
      setIsLoadingAnalytics(false);
    }
  };

  const handleUpgradePremium = async () => {
    if (!selectedChat?.id) return;
    setIsUpgradingPremium(true);
    try {
      const { invoiceUrl } = await api.createPremiumInvoice(selectedChat.id);
      const tgWebApp = window.Telegram?.WebApp;

      if (tgWebApp && typeof tgWebApp.openInvoice === 'function') {
        tgWebApp.openInvoice(invoiceUrl, async (status) => {
          setIsUpgradingPremium(false);
          if (status === 'paid') {
            haptic?.notification('success');
            setUpgradePromptMessage(null);
            showToast('Premium obuna faollashtirildi!', 'success');
            await fetchChatData(selectedChat.id, myRole, analyticsRange);
          } else if (status === 'failed') {
            showToast('To\'lov amalga oshmadi, qayta urinib ko\'ring', 'error');
          }
        });
      } else {
        setIsUpgradingPremium(false);
        window.open(invoiceUrl, '_blank', 'noopener,noreferrer');
        showToast('Telegram Stars hisob-fakturasi ochildi', 'success');
      }
    } catch (err) {
      setIsUpgradingPremium(false);
      showToast(err.message, 'error');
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

  const handleAddAdmin = async (payload) => {
    if (!selectedChat?.id) return null;
    try {
      const res = await api.addManager(selectedChat.id, payload);
      const refreshed = await api.getManagers(selectedChat.id).catch(() => null);
      if (refreshed) setManagersData(refreshed);
      showToast(
        res.promotedInTelegram
          ? 'Foydalanuvchi Telegram va panel admini qilindi!'
          : 'Foydalanuvchi Mini App admini qilindi!',
        'success'
      );
      return res;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const handleUpdateManager = async (userId, payload) => {
    if (!selectedChat?.id) return null;
    try {
      const res = await api.updateManager(selectedChat.id, userId, payload);
      const refreshed = await api.getManagers(selectedChat.id).catch(() => null);
      if (refreshed) setManagersData(refreshed);
      if (res.customTitleWarning) {
        showToast(res.customTitleWarning, 'warning');
      } else {
        showToast(res.telegramUpdated ? 'Telegram huquqlari va rol yangilandi' : 'Admin roli yangilandi', 'success');
      }
      return res;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const handleRevokeInvite = async (inviteId) => {
    if (!selectedChat?.id) return;
    try {
      await api.revokeManagerInvite(selectedChat.id, inviteId);
      const refreshed = await api.getManagers(selectedChat.id).catch(() => null);
      if (refreshed) setManagersData(refreshed);
      showToast('Taklif havolasi bekor qilindi', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRemoveManager = async (userId, opts = {}) => {
    if (!selectedChat?.id) return;
    try {
      await api.removeManager(selectedChat.id, userId, opts);
      const refreshed = await api.getManagers(selectedChat.id).catch(() => null);
      if (refreshed) setManagersData(refreshed);
      showToast(
        opts.demoteInTelegram
          ? 'Admin Telegram va paneldan olib tashlandi'
          : 'Boshqaruvchi olib tashlandi',
        'success'
      );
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
        isBotAdmin={Boolean(botAdminState?.isBotAdmin)}
        onOpenBotAdmin={() => {
          haptic?.selection();
          setIsBotAdminOpen(true);
        }}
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
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => fetchGroups({ isManualRefresh: true })}
                disabled={isRefreshingGroups}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4FD1C5] text-[#11151C] text-xs font-semibold active:scale-95 transition-transform disabled:opacity-60 focus-ring"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingGroups ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>{isRefreshingGroups ? t('loading') : 'Yangilash'}</span>
              </button>

              {botAdminState?.isBotAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    haptic?.selection();
                    setIsBotAdminOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4FD1C5]/15 border border-[#4FD1C5]/30 text-[#4FD1C5] text-xs font-semibold focus-ring"
                >
                  <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Bot admin paneli</span>
                </button>
              )}
            </div>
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
                isOwner={isOwner}
                onOpenCreateGiveaway={() => {
                  setEditingGiveaway(null);
                  setIsCreateGiveawayOpen(true);
                }}
                onOpenQuickMod={() => setIsQuickModOpen(true)}
                onOpenAdminPanel={() => setIsAdminPanelOpen(true)}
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
                onClaimPrize={handleClaimPrize}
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

            {activeTab === 'analytics' && (
              <AnalyticsTab
                analytics={analytics}
                subscription={subscription}
                rangeDays={analyticsRange}
                onChangeRange={handleChangeAnalyticsRange}
                isLoading={isLoadingAnalytics}
                onUpgradeClick={() => setActiveTab('settings')}
                canSettings={canSettings}
                haptic={haptic}
              />
            )}

            {activeTab === 'settings' && canSettings && (
              <SettingsTab
                key={`set-${selectedChat.id}`}
                chat={selectedChat}
                welcomeSettings={welcomeSettings}
                managersData={managersData}
                subscription={subscription}
                onSaveSettings={handleSaveSettings}
                onSaveWelcome={handleSaveWelcome}
                onUnlinkLogChannel={handleUnlinkLogChannel}
                onOpenAdminPanel={() => setIsAdminPanelOpen(true)}
                onCreateInvite={handleCreateInvite}
                onRemoveManager={handleRemoveManager}
                onUpgradePremium={handleUpgradePremium}
                isUpgradingPremium={isUpgradingPremium}
                botPermissions={botPermissions}
                onRefreshPermissions={() => fetchChatData(selectedChat?.id, myRole, analyticsRange)}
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
        availableChannels={chats}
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

      <AdminPanelModal
        isOpen={isAdminPanelOpen}
        onClose={() => setIsAdminPanelOpen(false)}
        chat={selectedChat}
        managersData={managersData}
        onAddAdmin={handleAddAdmin}
        onUpdateManager={handleUpdateManager}
        onRemoveManager={handleRemoveManager}
        onCreateInvite={handleCreateInvite}
        onRevokeInvite={handleRevokeInvite}
        haptic={haptic}
      />

      <BotAdminModal
        isOpen={isBotAdminOpen}
        onClose={() => setIsBotAdminOpen(false)}
        botAdminMe={botAdminState?.admin}
        showToast={showToast}
        haptic={haptic}
        onRefreshGroups={() => fetchGroups({ isManualRefresh: false })}
      />

      {upgradePromptMessage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#11151C]/80 backdrop-blur-sm p-4"
        >
          <div className="hero-card w-full max-w-sm p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-[#4FD1C5]" aria-hidden="true" />
                <h2 className="text-base font-bold text-[#EDEFF3]">Premium kerak</h2>
              </div>
              <button
                type="button"
                onClick={() => setUpgradePromptMessage(null)}
                aria-label="Yopish"
                className="p-1 text-[#8A94A6] hover:text-[#EDEFF3] focus-ring rounded-lg"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs text-[#EDEFF3] leading-relaxed">
              {upgradePromptMessage}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setUpgradePromptMessage(null)}
                className="flex-1 py-2.5 px-3 rounded-xl bg-[#11151C] border border-[#2A3341] text-xs font-semibold text-[#8A94A6] focus-ring"
              >
                Keyinroq
              </button>
              {canSettings ? (
                <button
                  type="button"
                  onClick={handleUpgradePremium}
                  disabled={isUpgradingPremium}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-[#4FD1C5] text-[#11151C] text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50 focus-ring"
                >
                  <Star className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isUpgradingPremium ? 'Yuklanmoqda...' : "Premiumga o'tish"}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setUpgradePromptMessage(null)}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-[#4FD1C5] text-[#11151C] text-xs font-semibold focus-ring"
                >
                  Tushunarli
                </button>
              )}
            </div>
          </div>
        </div>
      )}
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
