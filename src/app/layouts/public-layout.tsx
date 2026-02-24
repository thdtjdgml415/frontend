import { Outlet } from 'react-router-dom';

export function PublicLayout() {
  return (
    <div className="min-h-dvh bg-app text-foreground">
      <Outlet />
    </div>
  );
}
