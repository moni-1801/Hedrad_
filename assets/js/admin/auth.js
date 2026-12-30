import { supabase, ADMIN_EMAIL, ADMIN_UUID } from './supabase-client.js';

function validateAdmin(user) {
  if (!user || user.email?.toLowerCase() !== ADMIN_EMAIL || user.id !== ADMIN_UUID) {
    const error = new Error('This account is not authorised for Hedrad content management.');
    error.name = 'AuthError';
    throw error;
  }
}

export async function initAuth({ onAuthenticated, onUnauthenticated, onRejected }) {
  const result = await supabase.auth.getSession();
  if (result.error) throw result.error;
  let session = result.data.session;
  if (session) {
    try {
      validateAdmin(session.user);
      onAuthenticated(session.user);
    } catch (error) {
      await supabase.auth.signOut();
      onRejected(error.message);
      onUnauthenticated('unauthorized');
    }
  } else {
    onUnauthenticated('missing');
  }
  supabase.auth.onAuthStateChange((event, currentSession) => {
    if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') return;
    if (!currentSession) return onUnauthenticated(event === 'SIGNED_OUT' ? 'signed-out' : 'session-missing');
    try {
      validateAdmin(currentSession.user);
      onAuthenticated(currentSession.user);
    } catch (error) {
      supabase.auth.signOut();
      onRejected(error.message);
      onUnauthenticated('unauthorized');
    }
  });
}

export async function login(email, password) {
  const result = await supabase.auth.signInWithPassword({ email, password });
  if (result.error) throw result.error;
  try {
    validateAdmin(result.data.user);
    return result.data.user;
  } catch (error) {
    await supabase.auth.signOut();
    throw error;
  }
}

export async function logout() {
  const result = await supabase.auth.signOut();
  if (result.error) throw result.error;
}