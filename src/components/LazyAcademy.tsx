import { lazy, Suspense } from 'react';
import type { ComponentProps, ComponentType } from 'react';

export function lazyAcademy<T extends ComponentType<any>>(loader: () => Promise<{ default: T }>) {
  const Component = lazy(loader);
  return function LazyAcademy(props: ComponentProps<T>) {
    return <Suspense fallback={<div className="academy-media-state" role="status">جارٍ تحميل القسم…</div>}>
      <Component {...props} />
    </Suspense>;
  };
}
