import { Navigate, Outlet } from 'react-router-dom';
import { useSessionQuery } from '@/features/auth/session-check/model/use-session-query';
import { Skeleton } from '@/shared/ui/skeleton';

export function ProtectedLayout() {
  const { data, isLoading, isError } = useSessionQuery();

  if (isLoading) {
    return (
      <div className="min-h-dvh bg-app px-4 py-8 text-foreground sm:px-8">
        <div className="mx-auto max-w-7xl space-y-3">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
    );
  }

  if (isError || !data?.steamId) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-dvh bg-app text-foreground">
      <Outlet />
    </div>
  );
}
