import { createBrowserRouter } from 'react-router-dom';
import { LoginPage } from '@/pages/login/ui/login-page';
import { MainPage } from '@/pages/main/ui/main-page';
import { VoicePage } from '@/pages/voice/ui/voice-page';
import { NotFoundPage } from '@/pages/not-found/ui/not-found-page';
import { ProtectedLayout } from '@/app/layouts/protected-layout';
import { PublicLayout } from '@/app/layouts/public-layout';

export const appRouter = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      {
        index: true,
        element: <LoginPage />,
      },
    ],
  },
  {
    path: '/main',
    element: <ProtectedLayout />,
    children: [
      {
        index: true,
        element: <MainPage />,
      },
      {
        path: 'voice',
        element: <VoicePage />,
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
