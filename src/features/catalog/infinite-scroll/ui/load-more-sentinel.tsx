import { useEffect, useRef } from 'react';

type LoadMoreSentinelProps = {
  enabled: boolean;
  onLoadMore: () => void;
};

export function LoadMoreSentinel({ enabled, onLoadMore }: LoadMoreSentinelProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!enabled || !ref.current) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          onLoadMore();
        }
      },
      {
        rootMargin: '200px',
      },
    );

    observer.observe(ref.current);

    return () => {
      observer.disconnect();
    };
  }, [enabled, onLoadMore]);

  return <div ref={ref} aria-hidden className="h-1 w-full" />;
}
