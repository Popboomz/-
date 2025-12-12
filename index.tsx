
import React from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider, useRouter, usePathname } from './lib/router';
import RootLayout from './app/layout';

// Import Pages
import HomePage from './app/page';
import LoginPage from './app/login/page';
import TodayPage from './app/today/page';
import WeekPage from './app/week/page';
import SettingsPage from './app/settings/page';

const App = () => {
  const pathname = usePathname();

  let Component;
  switch (pathname) {
    case '/':
      Component = HomePage;
      break;
    case '/login':
      Component = LoginPage;
      break;
    case '/today':
      Component = TodayPage;
      break;
    case '/week':
      Component = WeekPage;
      break;
    case '/settings':
      Component = SettingsPage;
      break;
    default:
      Component = LoginPage;
  }

  return (
    <RootLayout>
      <Component />
    </RootLayout>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <RouterProvider>
      <App />
    </RouterProvider>
  </React.StrictMode>
);
    