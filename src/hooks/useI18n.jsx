import { useState, createContext, useContext } from 'react';

const translations = {
  uz: {
    // Navigation
    navDashboard: "Asosiy",
    navGiveaways: "Konkurslar",
    navAnnouncements: "E'lon",
    navModeration: "Himoya",
    navAnalytics: "Statistika",
    navSettings: "Sozlamalar",

    // Dashboard
    overviewTitle: "Guruhlar sharhi",
    totalMembers: "A'zolar",
    activeGiveaways: "Konkurslar",
    recentActions: "Harakatlar",
    botStatus: "Bot holati",
    botActive: "Faol va himoyalangan",
    quickActions: "Tezkor harakatlar",
    newGiveaway: "Yangi Konkurs",
    punishUser: "Foydalanuvchini jazolash",
    antiSpamSetting: "Anti-Spam sozlash",

    // Giveaways
    giveawaysTitle: "Konkurslar & Giveaway",
    giveawaysSubtitle: "A'zolarni jalb qilish va faollikni oshirish",
    createGiveawayBtn: "Yangi Giveaway yaratish",
    tabActive: "Faol",
    tabScheduled: "Rejada",
    tabCompleted: "Tugagan",
    noGiveaways: "Hozircha hech qanday konkurs mavjud emas",
    prize: "Sovrin",
    winnersCount: "G'oliblar soni",
    endsIn: "Tugash vaqti",
    participants: "Ishtirokchilar",
    drawNow: "G'oliblarni aniqlash",
    reRoll: "Qayta tanlash",
    edit: "Tahrirlash",
    cancel: "Bekor qilish",
    requiredChannels: "Majburiy kanallar",
    statusActive: "Faol",
    statusScheduled: "Rejalashtirilgan",
    statusCompleted: "Yakunlangan",
    statusCancelled: "Bekor qilingan",
    recurringBadge: "Takrorlanuvchi",
    everyNDays: "Har {days} kunda",
    startsAtLabel: "Boshlanish vaqti",
    nextRunLabel: "Keyingi ishga tushish",
    winnersList: "G'oliblar ro'yxati",

    // Create Giveaway Modal
    createModalTitle: "Yangi Giveaway yaratish",
    editModalTitle: "Konkursni tahrirlash",
    prizePlaceholder: "Masalan: Telegram Premium (3 oy)",
    durationHours: "Davomiyligi (soat)",
    startNowOption: "Hozir",
    startScheduleOption: "Vaqt tanlash",
    recurringToggle: "Takrorlanadigan konkurs",
    recurringIntervalLabel: "Takrorlanish oralig'i (kun)",
    requiredChannelsHint: "Vergul bilan ajrating (masalan: @kanal1, @kanal2)",
    createSubmitBtn: "Konkursni boshlash",
    scheduleSubmitBtn: "Rejaga qo'shish",

    // Announcements
    announceTitle: "Guruhga E'lon (Broadcast)",
    announceSubtitle: "Guruhga matn yoki rasmli e'lon yuborish va pin qilish",
    announceTextLabel: "E'lon matni (Markdown qo'llab-quvvatlanadi)",
    announcePlaceholder: "*Muhim yangilik!* Bugun soat 20:00 da jonli efir...",
    announceImageLabel: "Rasm biriktirish (ixtiyoriy)",
    announcePinToggle: "Xabarni pin qilish",
    announceSubmitBtn: "Yuborish",
    announceHistory: "So'nggi yuborilgan e'lonlar",
    noAnnouncements: "Hozircha hech qanday e'lon yuborilmagan",
    pinnedBadge: "Pin qilingan",

    // Moderation
    moderationTitle: "Anti-Spam & Moderatsiya",
    moderationSubtitle: "Chat xavfsizligi va qat'iy nazorat",
    antiSpamSensitivity: "Anti-Spam sezgirligi",
    sensitivityLow: "Past",
    sensitivityMedium: "O'rta",
    sensitivityHigh: "Yuqori",
    sensitivityLowDesc: "Faqat kuchli flood va ochiq firibgarlik xabarlarini to'sadi",
    sensitivityMediumDesc: "Tavsiya etiladi: O'rtacha flood, takroriy xabarlar va reklamalarni to'sadi",
    sensitivityHighDesc: "Qat'iy: Barcha havolalar, forwardlar va shubhali xabarlar darhol o'chiriladi",
    togglesTitle: "Avtomatik himoya qoidalari",
    autoDeleteSpam: "Spam xabarlarni avto-o'chirish",
    blockLinks: "Havolalarni (link) taqiqlash",
    blockForwards: "Boshqa kanallardan forwardni to'sish",
    warnLimitTitle: "Ogohlantirishlar chegarasi",
    warnActionTitle: "Chegaraga yetgandagi jazo",
    actionMute: "Mute (24 soat)",
    actionKick: "Guruhdan chiqarish (Kick)",
    actionBan: "Butunlay bloklash (Ban)",
    quickModBtn: "Chora ko'rish",
    moderationLogs: "Moderatsiya jurnali (Audit Log)",
    noLogs: "Hech qanday moderatsiya harakatlari qayd etilmagan",

    // Quick Mod Modal
    quickModTitle: "Foydalanuvchiga jazo qo'llash",
    targetUserPlaceholder: "Telegram ID yoki @username",
    modActionType: "Chora turi",
    muteDuration: "Mute muddati (daqiqalarda)",
    modReasonPlaceholder: "Sabab (masalan: reklama, haqorat)",
    executeActionBtn: "Chora ko'rish",

    // Settings
    settingsTitle: "Tizim sozlamalari",
    selectLanguage: "Tilni tanlang (Language)",
    notificationsTitle: "Xabarnomalar",
    notificationsDesc: "Konkurs natijalari va spam ogohlantirishlari haqida xabar olish",
    botPermissionsTitle: "Bot huquqlarini tekshirish",
    botPermissionsDesc: "Bot guruhda admin va kerakli ruxsatlarga ega ekanligini tasdiqlash",
    checkPermissionsBtn: "Huquqlarni tekshirish",
    permAdmin: "Administrator huquqi",
    permDelete: "Xabarlarni o'chirish",
    permRestrict: "Foydalanuvchilarni cheklash",

    // Common
    saveChanges: "O'zgarishlarni saqlash",
    savedSuccess: "Muvaffaqiyatli saqlandi!",
    errorOccurred: "Xatolik yuz berdi",
    loading: "Yuklanmoqda...",
    selectChat: "Guruhni tanlang",
    noChatsFound: "Guruhlar topilmadi. Botni avval guruhingizga admin qilib qo'shing."
  },
  en: {
    // Navigation
    navDashboard: "Dashboard",
    navGiveaways: "Giveaways",
    navAnnouncements: "Broadcast",
    navModeration: "Moderation",
    navAnalytics: "Stats",
    navSettings: "Settings",

    // Dashboard
    overviewTitle: "Chat Overview",
    totalMembers: "Total Members",
    activeGiveaways: "Active Giveaways",
    recentActions: "Recent Actions",
    botStatus: "Bot Status",
    botActive: "Active & Protected",
    quickActions: "Quick Actions",
    newGiveaway: "New Giveaway",
    punishUser: "Punish User",
    antiSpamSetting: "Anti-Spam Settings",

    // Giveaways
    giveawaysTitle: "Giveaways & Contests",
    giveawaysSubtitle: "Engage your community and boost channel growth",
    createGiveawayBtn: "Create Giveaway",
    tabActive: "Active",
    tabScheduled: "Scheduled",
    tabCompleted: "Completed",
    noGiveaways: "No giveaways found yet",
    prize: "Prize",
    winnersCount: "Winners Count",
    endsIn: "Ends At",
    participants: "Participants",
    drawNow: "Draw Winners Now",
    reRoll: "Re-roll Winner",
    edit: "Edit",
    cancel: "Cancel",
    requiredChannels: "Required Channels",
    statusActive: "Active",
    statusScheduled: "Scheduled",
    statusCompleted: "Completed",
    statusCancelled: "Cancelled",
    recurringBadge: "Recurring",
    everyNDays: "Every {days} days",
    startsAtLabel: "Starts at",
    nextRunLabel: "Next run",
    winnersList: "Winners List",

    // Create Giveaway Modal
    createModalTitle: "Launch New Giveaway",
    editModalTitle: "Edit Giveaway",
    prizePlaceholder: "e.g. Telegram Premium (3 Months)",
    durationHours: "Duration (hours)",
    startNowOption: "Now",
    startScheduleOption: "Schedule",
    recurringToggle: "Recurring Giveaway",
    recurringIntervalLabel: "Repeat every (days)",
    requiredChannelsHint: "Comma-separated (e.g. @channel1, @channel2)",
    createSubmitBtn: "Launch Giveaway",
    scheduleSubmitBtn: "Save Schedule",

    // Announcements
    announceTitle: "Group Broadcast / E'lon",
    announceSubtitle: "Send formatted text or image posts directly to the group",
    announceTextLabel: "Message text (Markdown supported)",
    announcePlaceholder: "*Big news!* Join our live stream tonight at 8 PM...",
    announceImageLabel: "Attach image (optional)",
    announcePinToggle: "Pin this message",
    announceSubmitBtn: "Send Broadcast",
    announceHistory: "Recent Announcements",
    noAnnouncements: "No announcements sent yet",
    pinnedBadge: "Pinned",

    // Moderation
    moderationTitle: "Anti-Spam & Moderation",
    moderationSubtitle: "Keep your community clean and secure",
    antiSpamSensitivity: "Anti-Spam Sensitivity",
    sensitivityLow: "Low",
    sensitivityMedium: "Medium",
    sensitivityHigh: "High",
    sensitivityLowDesc: "Blocks heavy flooding and blatant crypto/casino spam",
    sensitivityMediumDesc: "Recommended: balanced rate-limits, repeats and ads detection",
    sensitivityHighDesc: "Strict: instantly removes links, forwards and suspicious phrases",
    togglesTitle: "Automated Protection Rules",
    autoDeleteSpam: "Auto-delete detected spam",
    blockLinks: "Block links & invites",
    blockForwards: "Block forwarded messages",
    warnLimitTitle: "Warning Limit",
    warnActionTitle: "Action on Limit Exceeded",
    actionMute: "Mute (24 hours)",
    actionKick: "Kick from chat",
    actionBan: "Ban permanently",
    quickModBtn: "Moderate User",
    moderationLogs: "Moderation Audit Log",
    noLogs: "No moderation events logged yet",

    // Quick Mod Modal
    quickModTitle: "Execute Moderation Action",
    targetUserPlaceholder: "Telegram ID or @username",
    modActionType: "Action Type",
    muteDuration: "Mute duration (minutes)",
    modReasonPlaceholder: "Reason (e.g. spamming, insults)",
    executeActionBtn: "Apply Action",

    // Settings
    settingsTitle: "Chat & App Settings",
    selectLanguage: "Select Language",
    notificationsTitle: "Notifications",
    notificationsDesc: "Receive alerts about winners and critical spam events",
    botPermissionsTitle: "Bot Permission Checker",
    botPermissionsDesc: "Verify the bot has administrator status and rights in the chat",
    checkPermissionsBtn: "Verify Rights",
    permAdmin: "Administrator Status",
    permDelete: "Delete Messages",
    permRestrict: "Restrict Users",

    // Common
    saveChanges: "Save Changes",
    savedSuccess: "Successfully saved!",
    errorOccurred: "An error occurred",
    loading: "Loading...",
    selectChat: "Select Chat",
    noChatsFound: "No managed chats found. Add the bot as an admin to your chat first."
  }
};

const I18nContext = createContext();

export function I18nProvider({ children, initialLang = 'uz' }) {
  const [lang, setLang] = useState(initialLang);

  const t = (key) => {
    return translations[lang]?.[key] || translations.en?.[key] || key;
  };

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
