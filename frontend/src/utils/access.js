/** Whether someone with these roles can open a protected path; mirrors the guards in AppRouter. */
export function canOpen(path, roles = []) {
  const has = (...allowed) => allowed.some((role) => roles.includes(role));
  if (path.startsWith('/admin')) return has('administrator');
  if (path.startsWith('/seller')) return has('seller');
  if (path === '/garage') return has('buyer');
  if (path === '/account/profile' || path === '/notifications') return true;
  if (/^\/(account|checkout|order-confirmation|orders|wishlist|requests)(\/|$)/.test(path)) return has('buyer', 'seller');
  return true;
}
