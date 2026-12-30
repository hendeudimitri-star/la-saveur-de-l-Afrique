import { createContext, use, useCallback, useEffect, useState } from 'react';
import { api } from '../api';

export const SessionContext = createContext(null);
export const useSession = () => use(SessionContext);
export const ShellContext = createContext(null);
/** { notify(message, isError), overview, refreshOverview } */
export const useShell = () => use(ShellContext);

/** Appelle l'API d'administration et ramène à la connexion si la session a expiré. */
export function useAdmin() {
  const { refresh } = useSession();
  return useCallback(async (url, options) => {
    try { return await api(`/admin${url}`, options); } catch (e) {
      if (e.status === 401) refresh();
      throw e;
    }
  }, [refresh]);
}

export function useLoad(url) {
  const call = useAdmin();
  const [state, setState] = useState({ data: null, error: '' });
  const reload = useCallback(() => call(url).then((data) => setState({ data, error: '', url }), (e) => setState((s) => ({ ...s, error: e.message }))), [call, url]);
  useEffect(() => { reload(); }, [reload]);
  return { ...state, data: state.url === url ? state.data : null, reload, setData: (data) => setState({ data, error: '', url }) };
}

/** Valeurs vides d'un formulaire. */
export const blank = (fields) => Object.fromEntries(fields.map((f) => [f.key, f.default ?? (f.type === 'bool' ? false : f.type === 'tags' || f.type === 'list' ? [] : '')]));

/** Retire les erreurs des champs qui viennent d'être modifiés. */
export const keepErrors = (errors, before, after) =>
  Object.fromEntries(Object.entries(errors).filter(([path]) => { const key = path.split('.')[0]; return before[key] === after[key]; }));
