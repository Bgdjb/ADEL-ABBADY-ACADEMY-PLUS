import { Component, Suspense, lazy, useMemo, useState } from 'react';
import type { ComponentProps, ComponentType, ReactNode } from 'react';

/**
 * Section-level safety net.
 *
 * A failing lazy chunk (stale service-worker cache, flaky mobile network, an
 * error thrown while a section boots) used to bubble up to the root boundary
 * and replace the whole academy with an error page — students read that as
 * "the section does not open". Here the damage stays inside the section: the
 * rest of the platform keeps working and the student gets a retry button.
 */
type BoundaryProps = { children: ReactNode; onRetry: () => void };
type BoundaryState = { failed: boolean };

class SectionBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { failed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('Academy section failed to render:', error);
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="academy-media-state academy-section-error" role="alert" dir="rtl">
          <b>القسم ده مش قادر يفتح دلوقتي</b>
          <p>غالبًا المنصة اتحدّثت والمتصفح لسه على النسخة القديمة. اضغط «تحديث» وهيفتح فورًا — بياناتك في أمان.</p>
          <div className="academy-section-error-actions">
            <button type="button" onClick={this.props.onRetry}>إعادة المحاولة</button>
            <button type="button" onClick={() => { if (typeof window !== 'undefined') window.location.reload(); }}>تحديث الصفحة</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function lazyAcademy<T extends ComponentType<any>>(loader: () => Promise<{ default: T }>) {
  return function LazyAcademy(props: ComponentProps<T>) {
    const [attempt, setAttempt] = useState(0);
    // A failed lazy import stays cached, so build a fresh one for every retry.
    const Component = useMemo(() => lazy(loader), [attempt]);
    // A cached failed module cannot be retried in place, so the second failure
    // reloads the page and picks up the current release from the server.
    const retry = () => {
      if (attempt >= 1 && typeof window !== 'undefined') {
        window.location.reload();
        return;
      }
      setAttempt((value) => value + 1);
    };
    return (
      <SectionBoundary key={attempt} onRetry={retry}>
        <Suspense
          fallback={
            <div className="academy-section-skeleton" role="status" aria-live="polite" dir="rtl">
              <div className="sk-head"><span className="sk-dot" /><span className="sk-line w40" /><span className="sk-line w20" /></div>
              <div className="sk-grid">
                {Array.from({ length: 6 }).map((_, index) => <span key={index} className="sk-card" />)}
              </div>
              <small>بنحمّل القسم… لحظة واحدة 👌</small>
            </div>
          }
        >
          <Component {...props} />
        </Suspense>
      </SectionBoundary>
    );
  };
}
