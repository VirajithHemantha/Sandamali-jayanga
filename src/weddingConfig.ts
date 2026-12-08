export const WEDDING = {
  groomName: 'Jayanga',
  brideName: 'Sandamali',
  siteUrl: 'https://sandamali-jayanga-wedding.vercel.app',
};

export const PREFIXES = ['Mr.', 'Mrs.', 'Miss', 'Mr. & Mrs.', 'Family', 'Dear'] as const;

/** Guest name as shown on the site. "Dear" adds nothing: the greeting already starts with "Dear". */
export const getDisplayName = (prefix: string, name: string) => {
  const n = name.trim();
  if (!n) return '';
  switch (prefix) {
    case 'Family': return `${n} and Family`;
    case 'Dear':
    case '': return n;
    default: return `${prefix} ${n}`;
  }
};

/** Display name of the invited guest, read from the personalised link (/{name}?prefix=...). */
export const getGuestFromUrl = () => {
  const params = new URLSearchParams(window.location.search);
  const prefix = params.get('prefix') || '';
  const path = window.location.pathname.slice(1).replace(/\/+$/, '');
  let name = params.get('name') || '';
  if (path && path !== 'admin') {
    try { name = decodeURIComponent(path); } catch { name = path; }
  }
  return getDisplayName(prefix, name);
};
