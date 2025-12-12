import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Context
const RouterContext = createContext<{
  path: string;
  push: (path: string) => void;
  replace: (path: string) => void;
} | null>(null);

// Provider
export const RouterProvider = ({ children }: { children?: ReactNode }) => {
  const [path, setPath] = useState<string>('/login');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setPath(window.location.pathname === '/' ? '/login' : window.location.pathname);
      
      const onPopState = () => setPath(window.location.pathname);
      window.addEventListener('popstate', onPopState);
      return () => window.removeEventListener('popstate', onPopState);
    }
  }, []);

  const push = (newPath: string) => {
    window.history.pushState({}, '', newPath);
    setPath(newPath);
  };

  const replace = (newPath: string) => {
    window.history.replaceState({}, '', newPath);
    setPath(newPath);
  };

  return (
    <RouterContext.Provider value={{ path, push, replace }}>
      {children}
    </RouterContext.Provider>
  );
};

// Hooks
export const useRouter = () => {
  const context = useContext(RouterContext);
  if (!context) throw new Error('useRouter must be used within RouterProvider');
  return context;
};

export const usePathname = () => {
  const context = useContext(RouterContext);
  if (!context) throw new Error('usePathname must be used within RouterProvider');
  return context.path;
};

export const redirect = (path: string) => {
  if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', path);
  }
};

// Components
export const Link = ({ href, children, className }: { href: string, children?: ReactNode, className?: string }) => {
  const { push } = useRouter();
  return (
    <a 
      href={href} 
      className={className}
      onClick={(e) => {
        e.preventDefault();
        push(href);
      }}
    >
      {children}
    </a>
  );
};