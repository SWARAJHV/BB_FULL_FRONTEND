// // All FE calls go to /api/* and include credentials (session cookie)
// export async function apiFetch(path, opts = {}) {
//   const res = await fetch(`/api${path}`, {
    
//     method: opts.method || 'GET',
//     headers: {
//       'Content-Type': 'application/json',
//       ...(opts.headers || {})
//     },
//     body: opts.body,
//     credentials: 'include',
//   });
//   console.log(" i am fetcher")
//   //Optional: auto redirect to login on 401
//   // if (res.status === 401 && !path.startsWith('/auth/')) {
//   //   window.location.href = '/login';
//   // }
//   return res;
// }
// fetcher.js
export async function apiFetch(path, opts = {}) {
  // DEBUG: log every call and the current location
  try { console.debug('[apiFetch]', path, 'from', window.location.pathname); } catch {}

  const res = await fetch(`/api${path}`, {
    method: opts.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(opts.headers || {})
    },
    body: opts.body,
    credentials: 'include',
  });

  // Don't bounce to /login if we're already on /login or calling /auth/*
  const isAuthPath = path.startsWith('/auth/');
  const isOnLogin = window.location.pathname.startsWith('/login');
  if (res.status === 401 && !isAuthPath && !isOnLogin) {
    window.location.href = '/login';
  }

  return res;
}
