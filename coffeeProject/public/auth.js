
  window.Auth = (() => {
    const KEY_USER = 'userProfile';
    const KEY_LOGIN = 'loggedIn';

    function getUser() {
      try { return JSON.parse(localStorage.getItem(KEY_USER) || 'null'); }
      catch { return null; }
    }
    function safeUser(u){ if(!u) return null; const {password, ...rest}=u; return rest; }

    function signup({ firstName, lastName, email, password }) {
      if (!firstName || !lastName || !email || !password)
        return { ok: false, message: 'All fields are required.' };
      const existing = getUser();
      if (existing && existing.email === email)
        return { ok: false, message: 'User already exists. Please log in.' };
      localStorage.setItem(KEY_USER, JSON.stringify({ firstName, lastName, email, password }));
      localStorage.removeItem(KEY_LOGIN);
      return { ok: true, message: 'Signup saved.' };
    }

    function login({ email, password }) {
      const saved = getUser();
      if (!saved) return { ok: false, message: 'No user found. Please sign up.' };
      if (saved.email === email && saved.password === password) {
        localStorage.setItem(KEY_LOGIN, 'true');
        return { ok: true, message: 'Login success.', user: safeUser(saved) };
      }
      return { ok: false, message: 'Invalid email or password.' };
    }

    function isLoggedIn(){ return localStorage.getItem(KEY_LOGIN) === 'true'; }
    function logout(){ localStorage.removeItem(KEY_LOGIN); }

    return { signup, login, isLoggedIn, logout, getUser };
  })();

