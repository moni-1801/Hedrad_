import { supabase, FIRST_ADMIN_ID } from './supabase-client.js';

function authError(message, denied) {
  const error = new Error(message);
  error.name = 'AuthError';
  error.denied = denied;
  return error;
}

// The database decides who is an admin (supabase/setup.sql).
async function validateAdmin(user) {
  let allowed = false;
  if (user) {
    const result = await supabase.rpc('is_hedrad_admin');
    if (!result.error) allowed = result.data === true;
    else if (result.error.code === 'PGRST202') allowed = user.id === FIRST_ADMIN_ID;
    else throw authError('Could not check this account. Check the internet connection and try again.', false);
  }
  if (!allowed) throw authError('This account is not authorised for Hedrad content management.', true);
}

export async function initAuth({ onAuthenticated, onUnauthenticated, onRejected }) {
  const result = await supabase.auth.getSession();
  if (result.error) throw result.error;
  const session = result.data.session;
  if (session) {
    try {
      await validateAdmin(session.user);
      onAuthenticated(session.user);
    } catch (error) {
      if (error.denied) await supabase.auth.signOut();
      onRejected(error.message);
      onUnauthenticated('unauthorized');
    }
  } else {
    onUnauthenticated('missing');
  }
  supabase.auth.onAuthStateChange((event, currentSession) => {
    if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') return;
    if (!currentSession) return onUnauthenticated(event === 'SIGNED_OUT' ? 'signed-out' : 'session-missing');
    // Supabase calls must not run inside this callback, so the check starts just after it.
    setTimeout(async () => {
      try {
        await validateAdmin(currentSession.user);
      } catch (error) {
        if (!error.denied) return;
        await supabase.auth.signOut();
        onRejected(error.message);
        onUnauthenticated('unauthorized');
      }
    }, 0);
  });
}

export async function login(email, password) {
  const result = await supabase.auth.signInWithPassword({ email, password });
  if (result.error) throw result.error;
  try {
    await validateAdmin(result.data.user);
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
