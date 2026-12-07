import { useEffect, useState, useCallback, useRef, useMemo } from 'react';

export function useTelegram() {
  const [tg, setTg] = useState(null);
  const [user, setUser] = useState(null);
  const [isReady, setIsReady] = useState(false);

  const mainButtonHandlerRef = useRef(null);
  const backButtonHandlerRef = useRef(null);

  useEffect(() => {
    document.documentElement.classList.add('dark');
    const webApp = window.Telegram?.WebApp;
    if (webApp) {
      webApp.ready();
      webApp.expand();
      try {
        webApp.setBackgroundColor?.('#11151C');
        webApp.setHeaderColor?.('#11151C');
      } catch (e) {}

      setTg(webApp);
      setUser(webApp.initDataUnsafe?.user || null);
    }
    setIsReady(true);
  }, []);

  const impact = useCallback((style = 'light') => {
    try {
      tg?.HapticFeedback?.impactOccurred(style);
    } catch (e) {}
  }, [tg]);

  const notification = useCallback((type = 'success') => {
    try {
      tg?.HapticFeedback?.notificationOccurred(type);
    } catch (e) {}
  }, [tg]);

  const selection = useCallback(() => {
    try {
      tg?.HapticFeedback?.selectionChanged();
    } catch (e) {}
  }, [tg]);

  const haptic = useMemo(() => ({
    impact,
    notification,
    selection
  }), [impact, notification, selection]);

  const showMainButton = useCallback(({ text, onClick, isProgress = false }) => {
    if (!tg?.MainButton) return;
    if (mainButtonHandlerRef.current) {
      tg.MainButton.offClick(mainButtonHandlerRef.current);
    }
    mainButtonHandlerRef.current = onClick;
    tg.MainButton.setParams?.({
      text,
      color: '#4FD1C5',
      text_color: '#11151C'
    });
    tg.MainButton.setText(text);
    tg.MainButton.onClick(onClick);
    if (isProgress) {
      tg.MainButton.showProgress();
    } else {
      tg.MainButton.hideProgress();
    }
    tg.MainButton.show();
  }, [tg]);

  const hideMainButton = useCallback(() => {
    if (!tg?.MainButton) return;
    if (mainButtonHandlerRef.current) {
      tg.MainButton.offClick(mainButtonHandlerRef.current);
      mainButtonHandlerRef.current = null;
    }
    tg.MainButton.hide();
  }, [tg]);

  const showBackButton = useCallback((onClick) => {
    if (!tg?.BackButton) return;
    if (backButtonHandlerRef.current) {
      tg.BackButton.offClick(backButtonHandlerRef.current);
    }
    backButtonHandlerRef.current = onClick;
    tg.BackButton.onClick(onClick);
    tg.BackButton.show();
  }, [tg]);

  const hideBackButton = useCallback(() => {
    if (!tg?.BackButton) return;
    if (backButtonHandlerRef.current) {
      tg.BackButton.offClick(backButtonHandlerRef.current);
      backButtonHandlerRef.current = null;
    }
    tg.BackButton.hide();
  }, [tg]);

  const close = useCallback(() => {
    tg?.close();
  }, [tg]);

  return {
    tg,
    user,
    isReady,
    initData: tg?.initData || '',
    themeParams: tg?.themeParams || {},
    colorScheme: 'dark',
    haptic,
    showMainButton,
    hideMainButton,
    showBackButton,
    hideBackButton,
    close
  };
}
