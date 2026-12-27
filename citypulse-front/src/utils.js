export function readToken(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    if (payload.exp * 1000 < Date.now()) return null;
    const roles = payload.roles || [];
    return {
      email: payload.username,
      isAdmin: roles.includes('ROLE_ADMIN'),
      isAgent: roles.includes('ROLE_AGENT') || roles.includes('ROLE_ADMIN'),
    };
  } catch {
    return null;
  }
}
export const STATUS = {
  EN_ATTENTE: { label: 'En attente', color: '#ba1a1a', bg: '#ffdad6' },
  VERIFIE: { label: 'Vérifié', color: '#005998', bg: '#d7e8f7' },
  EN_COURS: { label: 'En cours', color: '#8a5205', bg: '#ffeab8' },
  RESOLU: { label: 'Résolu', color: '#006d30', bg: '#b6f5c2' },
  REJETE: { label: 'Rejeté', color: '#5f5550', bg: '#e8e0dd' },
};

export const reference = (id) => `#CP-${String(id).padStart(4, '0')}`;

export function timeAgo(date) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(date)) / 60000));
  if (minutes < 60) return `il y a ${minutes} min`;
  if (minutes < 1440) return `il y a ${Math.floor(minutes / 60)} h`;
  return `il y a ${Math.floor(minutes / 1440)} j`;
}

export const cityName = (address = {}) =>
  address.city || address.town || address.village || address.municipality || address.county || '';