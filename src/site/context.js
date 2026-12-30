import { createContext, use, useEffect } from 'react';

export const SiteContext = createContext(null);
export const useSite = () => use(SiteContext);

export function useTitle(title) {
  const { settings } = useSite();
  useEffect(() => { document.title = `${title} | ${settings.name}`; }, [title, settings.name]);
}
