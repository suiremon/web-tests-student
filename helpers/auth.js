import { baseURL } from '../configs/environment.js';

export async function login(request, credentials) {
  const response = await request.post('/api/v1/auth/login', {
    data: credentials,
  });
  if (!response.ok()) {
    throw new Error(`Вход через API не удался: HTTP ${response.status()}`);
  }
  const auth = await response.json();
  if (!auth.token || !auth.user) {
    throw new Error('Ответ входа через API не содержит token или user');
  }
  return auth;
}

export async function applyAuthToLocalStorage(page, auth) {
  await page.addInitScript(({ origin, token, user }) => {
    if (window.location.origin !== origin) {
      return;
    }
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth-storage', JSON.stringify({
      state: { user, token },
      version: 0,
    }));
  }, { origin: new URL(baseURL).origin, token: auth.token, user: auth.user });
}
