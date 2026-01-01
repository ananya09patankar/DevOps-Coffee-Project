
import { expect } from 'chai'; 

// --- Minimal localStorage + window mocks so auth.js can attach window.Auth ---
class LocalStorageMock {
  constructor() { this._store = {}; }
  getItem(key) { return Object.prototype.hasOwnProperty.call(this._store, key) ? this._store[key] : null; }
  setItem(key, value) { this._store[key] = String(value); }
  removeItem(key) { delete this._store[key]; }
  clear() { this._store = {}; }
}

before(async () => {
  globalThis.localStorage = new LocalStorageMock();

  globalThis.window = {
    localStorage: globalThis.localStorage,
  };

  // Import auth.js as an ES module (side-effect import)
  await import('../public/auth.js');
});

beforeEach(() => {
  globalThis.localStorage = {
    store: {},
    setItem(key, value) { this.store[key] = String(value); },
    getItem(key) { return this.store[key] || null; },
    removeItem(key) { delete this.store[key]; },
    clear() { this.store = {}; },
  };
});

// Helpers for common payloads
const validUser = () => ({
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@example.com',
  password: 's3cret'
});

describe('Auth API (signup/login)', () => {
  it('signup: stores user in localStorage and does not log in yet', () => {
    const res = window.Auth.signup(validUser());
    expect(res.ok).to.equal(true);

    const raw = localStorage.getItem('userProfile');
    expect(raw).to.be.a('string');

    const saved = JSON.parse(raw);
    expect(saved.firstName).to.equal('Ada');
    expect(saved.lastName).to.equal('Lovelace');
    expect(saved.email).to.equal('ada@example.com');
    expect(saved.password).to.equal('s3cret');

    // Not logged in yet after signup
    expect(window.Auth.isLoggedIn()).to.equal(false);
  });

  it('signup: fails when required fields are missing', () => {
    const res = window.Auth.signup({ firstName: 'Ada' }); // missing others
    expect(res.ok).to.equal(false);
    expect(res.message).to.match(/required/i);
    expect(localStorage.getItem('userProfile')).to.equal(null);
  });

  it('signup: fails if user already exists with same email', () => {
    const user = validUser();
    expect(window.Auth.signup(user).ok).to.equal(true);
    const again = window.Auth.signup(user);
    expect(again.ok).to.equal(false);
    expect(again.message).to.match(/already exists/i);
  });

  it('login: succeeds with correct credentials and sets loggedIn flag', () => {
    const user = validUser();
    window.Auth.signup(user);

    const res = window.Auth.login({ email: user.email, password: user.password });
    expect(res.ok).to.equal(true);
    expect(res.message).to.match(/success/i);
    expect(window.Auth.isLoggedIn()).to.equal(true);
  });

  it('login: fails with wrong password', () => {
    const user = validUser();
    window.Auth.signup(user);

    const res = window.Auth.login({ email: user.email, password: 'wrong' });
    expect(res.ok).to.equal(false);
    expect(res.message).to.match(/invalid/i);
    expect(window.Auth.isLoggedIn()).to.equal(false);
  });

  it('login: fails when no user is signed up yet', () => {
    const res = window.Auth.login({ email: 'x@y.z', password: 'p' });
    expect(res.ok).to.equal(false);
    expect(res.message).to.match(/no user/i);
  });

  it('logout: clears logged-in state', () => {
    const user = validUser();
    window.Auth.signup(user);
    window.Auth.login({ email: user.email, password: user.password });
    expect(window.Auth.isLoggedIn()).to.equal(true);

    window.Auth.logout();
    expect(window.Auth.isLoggedIn()).to.equal(false);
  });
});
