import { initAuth, login, logout } from './auth.js';
import { initContentManager, showListForType } from './content-manager.js';
import { initFaqManager, loadFaqs, showFaqList } from './faq-manager.js';

const loginView = document.getElementById('admin-login');
const appView = document.getElementById('admin-app');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const logoutButton = document.getElementById('logout-button');
const notice = document.getElementById('admin-notice');
let managerStarted = false;
let authState = 'checking';

function showLogin(source = 'missing') {
  if (source === 'missing' && (authState === 'authenticated' || authState === 'logging-in')) return;
  if (source === 'session-missing' && authState === 'logging-in') return;
  authState = 'unauthenticated';
  loginView.hidden = false;
  appView.hidden = true;
}

function showApp() {
  authState = 'authenticated';
  loginView.hidden = true;
  appView.hidden = false;
  if (!managerStarted) {
    managerStarted = true;
    initContentManager({ notice });
    initFaqManager();
  }
}

loginForm.addEventListener('submit', async event => {
  event.preventDefault();
  loginError.textContent = '';
  const submit = loginForm.querySelector('button[type=submit]');
  authState = 'logging-in';
  submit.disabled = true;
  try {
    await login(document.getElementById('login-email').value.trim(), document.getElementById('login-password').value);
    showApp();
  } catch (error) {
    authState = 'unauthenticated';
    loginError.textContent = error.name === 'AuthError' ? error.message : 'Login failed. Check the email and password.';
  } finally {
    submit.disabled = false;
  }
});

logoutButton.addEventListener('click', async () => {
  authState = 'unauthenticated';
  try {
    await logout();
  } catch (error) {
    notice.textContent = `Logout failed: ${error.message}`;
    notice.className = 'admin-notice admin-notice-error';
  }
});

document.querySelectorAll('.admin-tabs [role=tab]').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.admin-tabs [role=tab]').forEach(other => {
      const selected = other === tab;
      other.setAttribute('aria-selected', selected);
      other.tabIndex = selected ? 0 : -1;
      document.getElementById(other.getAttribute('aria-controls')).hidden = !selected;
    });
    if (tab.id === 'tab-faqs') {
      showFaqList();
      loadFaqs();
      return;
    }
    const type = tab.id === 'tab-project-images' ? 'image' : tab.id === 'tab-videos' ? 'video' : tab.id === 'tab-brochures' ? 'brochure' : 'technical_report';
    showListForType(type);
  });
});

// The tabs and message stay at the top while scrolling. Each list heading stays just below them.
const top = document.getElementById('admin-top');
new ResizeObserver(() => appView.style.setProperty('--admin-top', `${top.offsetHeight}px`)).observe(top);

initAuth({
  onAuthenticated: showApp,
  onUnauthenticated: showLogin,
  onRejected: message => { loginError.textContent = message; }
}).catch(error => {
  loginError.textContent = `Supabase connection failed: ${error.message}`;
});