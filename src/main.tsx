import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

type BoundaryState = { hasError: boolean };

class AcademyErrorBoundary extends React.Component<React.PropsWithChildren, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('Academy interface render failed:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main dir="rtl" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: '#f4f7f6', color: '#102a35', fontFamily: 'system-ui, sans-serif' }}>
          <section style={{ maxWidth: 520, padding: 28, borderRadius: 18, background: '#fff', textAlign: 'center', boxShadow: '0 12px 36px #102a3518' }}>
            <h1 style={{ fontSize: 22 }}>حصل خطأ أثناء فتح الأكاديمية</h1>
            <p style={{ lineHeight: 1.9 }}>لم تُحمّل إحدى واجهات المنصة بشكل صحيح. جرّب إعادة تحميل الصفحة. لم يتم حذف بيانات حسابك.</p>
            <button onClick={() => window.location.reload()} style={{ border: 0, borderRadius: 10, padding: '12px 20px', background: '#087f8c', color: '#fff', fontWeight: 700 }}>إعادة تحميل الصفحة</button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}

// Register the project-scoped worker only in production. Using Vite's BASE_URL
// keeps the worker and its scope correct on GitHub Pages project sites.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    // Reset stale academy workers once so installed clients do not stay on an old shell.
    try {
      const resetKey = 'adel-sw-reset-v39';
      if (localStorage.getItem(resetKey) !== '1') {
        const registrations = await navigator.serviceWorker.getRegistrations();
        const oldRegistrations = registrations.filter((registration) => registration.scope.includes('adel-abbady'));
        if (oldRegistrations.length) {
          await Promise.all(oldRegistrations.map((registration) => registration.unregister()));
          const cacheKeys = await caches.keys();
          await Promise.all(cacheKeys.filter((key) => key.startsWith('adel-academy-')).map((key) => caches.delete(key)));
          localStorage.setItem(resetKey, '1');
          window.location.reload();
          return;
        }
        localStorage.setItem(resetKey, '1');
      }
    } catch {
      // Continue with normal registration when storage is unavailable.
    }

    const baseUrl = import.meta.env.BASE_URL;
    const serviceWorkerUrl = new URL('sw.js', new URL(baseUrl, window.location.origin)).toString();

    navigator.serviceWorker.register(serviceWorkerUrl, {
      scope: baseUrl,
      updateViaCache: 'none',
    }).then((registration) => {
      // Check immediately, then whenever an installed app returns to the foreground.
      // The browser downloads and installs a changed worker in the background.
      const checkForUpdate = () => {
        if (navigator.onLine) {
          void registration.update().catch((error: unknown) => {
            console.warn('Academy update check will retry later:', error);
          });
        }
      };

      checkForUpdate();
      window.addEventListener('focus', checkForUpdate);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') checkForUpdate();
      });

      // Do not reload on first install. Reload existing tabs once when a new
      // worker takes control so every open client starts using the same release.
      let hadController = Boolean(navigator.serviceWorker.controller);
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (hadController) {
          window.location.reload();
          return;
        }
        hadController = true;
      });
    }).catch((error: unknown) => {
      console.error('Academy offline support could not be enabled:', error);
    });
  });
}

// A new deploy gives every section chunk a new file name. A tab that is still
// running the previous release would fail to import those chunks ("the section
// does not open"). Vite reports it as `vite:preloadError`; reload once so the
// student lands on the current release instead of an error card.
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    try {
      if (sessionStorage.getItem('adel-chunk-recovery') === '1') return;
      sessionStorage.setItem('adel-chunk-recovery', '1');
    } catch {
      /* التخزين مقفول — إعادة التحميل مرة واحدة على الأقل */
    }
    window.location.reload();
  });
  window.addEventListener('load', () => {
    try {
      sessionStorage.removeItem('adel-chunk-recovery');
    } catch {
      /* ignore */
    }
  });
}

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <React.StrictMode>
      <AcademyErrorBoundary>
        <App />
      </AcademyErrorBoundary>
    </React.StrictMode>
  );
}

// Load the standalone sharing helper without forcing Vite to bundle a public asset.
const shareScript = document.createElement('script');
shareScript.src = new URL('share-system.js', new URL(import.meta.env.BASE_URL, window.location.origin)).toString();
shareScript.defer = true;
document.body.appendChild(shareScript);
