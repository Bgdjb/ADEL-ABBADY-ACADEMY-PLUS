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
          <p>باقي المنصة شغّالة عادي وبياناتك في أمان. جرّب تحميل القسم تاني، ولو المشكلة فضلت حدّث الصفحة.</p>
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
    return (
      <SectionBoundary key={attempt} onRetry={() => setAttempt((value) => value + 1)}>
        <Suspense fallback={<div className="academy-media-state" role="status">جارٍ تحميل القسم…</div>}>
          <Component {...props} />
        </Suspense>
      </SectionBoundary>
    );
  };
}
