export async function api(url, { method = 'GET', body, raw } = {}) {
  let res;
  try {
    res = await fetch(`/api${url}`, {
      method,
      headers: raw ? { 'content-type': raw.type } : body ? { 'content-type': 'application/json' } : undefined,
      body: raw ?? (body && JSON.stringify(body)),
    });
  } catch {
    throw Object.assign(new Error('Connexion impossible. Vérifiez votre réseau et réessayez.'), { errors: {} });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error ?? 'Une erreur est survenue. Réessayez.'), { status: res.status, errors: data.errors ?? {} });
  return data;
}
