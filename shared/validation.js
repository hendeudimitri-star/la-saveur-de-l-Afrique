export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());

export const isPhone = (v) => {
  const s = String(v).trim();
  const digits = s.replace(/\D/g, '');
  return /^\+?[\d\s().-]+$/.test(s) && digits.length >= 8 && digits.length <= 15;
};

export const isDate = (v) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};

export const isTime = (v) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
export const isImage = (v) => /^\/(photo|uploads)\/[\w./-]+\.(webp|png|jpe?g)$/.test(v) && !v.includes('..');

export const isUrl = (v) => {
  try {
    return new URL(v).protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * Nettoie une saisie selon une liste de champs (voir schema.js).
 * Utilisé par l'API ; le back-office affiche les erreurs renvoyées.
 */
export function clean(fields, input = {}) {
  const value = {};
  const errors = {};
  for (const f of fields) {
    const raw = input?.[f.key];
    const fail = (message) => { errors[f.key] = message; };

    if (f.type === 'list') {
      const rows = Array.isArray(raw) ? raw.slice(0, f.max ?? 50) : [];
      value[f.key] = rows.map((row, i) => {
        const r = clean(f.fields, row);
        for (const [k, m] of Object.entries(r.errors)) errors[`${f.key}.${i}.${k}`] = m;
        return r.value;
      });
      continue;
    }
    if (f.type === 'tags') {
      value[f.key] = Array.isArray(raw) ? f.options.map((o) => o.value).filter((o) => raw.includes(o)) : [];
      continue;
    }
    if (f.type === 'bool') { value[f.key] = raw === true; continue; }
    if (f.type === 'number') {
      if (raw === '' || raw === null || raw === undefined) {
        value[f.key] = null;
        if (f.required) fail('Champ requis');
        continue;
      }
      const n = Number(raw);
      value[f.key] = n;
      if (!Number.isInteger(n)) fail('Nombre entier attendu');
      else if (n < (f.min ?? 0) || n > (f.max ?? 100000000)) fail(`Entre ${f.min ?? 0} et ${f.max ?? 100000000}`);
      continue;
    }

    const text = typeof raw === 'string' ? raw.trim() : raw === undefined || raw === null ? '' : String(raw);
    value[f.key] = text;
    if (!text) { if (f.required) fail('Champ requis'); continue; }
    const limit = f.max ?? (f.type === 'textarea' ? 4000 : 200);
    if (text.length > limit) fail(`${limit} caractères maximum`);
    else if (f.type === 'email' && !isEmail(text)) fail('Adresse email invalide');
    else if (f.type === 'tel' && !isPhone(text)) fail('Numéro invalide');
    else if (f.type === 'url' && !isUrl(text)) fail('Adresse complète attendue, commençant par https://');
    else if (f.type === 'date' && !isDate(text)) fail('Date invalide');
    else if (f.type === 'time' && !isTime(text)) fail('Heure invalide');
    else if (f.type === 'image' && !isImage(text)) fail('Image invalide');
    else if (f.type === 'select' && f.options && !f.options.some((o) => String(o.value) === text)) fail('Choix invalide');
  }
  return { value, errors };
}
