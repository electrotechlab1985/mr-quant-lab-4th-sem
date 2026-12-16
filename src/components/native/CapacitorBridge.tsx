import React, { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Keyboard } from '@capacitor/keyboard';
import { SplashScreen } from '@capacitor/splash-screen';

interface CapacitorBridgeProps {
  mobileOpen: boolean;
  closeMobile: () => void;
  accountOpen: boolean;
  closeAccount: () => void;
}

export const CapacitorBridge: React.FC<CapacitorBridgeProps> = ({
  mobileOpen,
  closeMobile,
  accountOpen,
  closeAccount
}) => {
  const location = useLocation();
  const navigate = useNavigate();

  const stateRef = useRef({
    pathname: location.pathname,
    key: location.key,
    mobileOpen,
    accountOpen
  });
  stateRef.current = {
    pathname: location.pathname,
    key: location.key,
    mobileOpen,
    accountOpen
  };

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    SplashScreen.hide().catch(() => {});

    const backPromise = CapApp.addListener('backButton', ({ canGoBack }) => {
      const cur = stateRef.current;
      if (cur.accountOpen) {
        closeAccount();
        return;
      }
      if (cur.mobileOpen) {
        closeMobile();
        return;
      }
      if (cur.pathname !== '/') {
        if (canGoBack && cur.key !== 'default') {
          navigate(-1);
        } else {
          navigate('/', { replace: true });
        }
        return;
      }
      void CapApp.exitApp();
    });

    const scrollFocusedIntoView = () => {
      const active = document.activeElement as HTMLElement | null;
      if (!active) return;
      const tag = active.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        window.setTimeout(() => {
          active.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }, 120);
      }
    };

    const kbShowPromise = Keyboard.addListener('keyboardDidShow', () => {
      document.body.classList.add('mq-keyboard-open');
      scrollFocusedIntoView();
    });

    const kbHidePromise = Keyboard.addListener('keyboardDidHide', () => {
      document.body.classList.remove('mq-keyboard-open');
    });

    const onFocusIn = () => {
      if (document.body.classList.contains('mq-keyboard-open')) {
        scrollFocusedIntoView();
      }
    };
    document.addEventListener('focusin', onFocusIn);

    return () => {
      document.body.classList.remove('mq-keyboard-open');
      document.removeEventListener('focusin', onFocusIn);
      void backPromise.then((h) => h.remove());
      void kbShowPromise.then((h) => h.remove());
      void kbHidePromise.then((h) => h.remove());
    };
  }, [navigate, closeMobile, closeAccount]);

  return null;
};
