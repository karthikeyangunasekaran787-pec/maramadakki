/* Public browser client for the Maramadakki Supabase project.
 * This publishable key is designed for browser use. Never put a secret/service_role key here.
 * Database access remains controlled by PostgreSQL grants and Row Level Security.
 */
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://vrcitjefafdpigcsebiv.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_O_8Vafm12atS38AbjB21Eg_X0QfGOIv';

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
window.maramadakkiSupabase = supabase;

const status = document.getElementById('supabaseConnectionStatus');
async function checkConnection() {
  if (!status) return;
  status.textContent = 'Database: checking connection…';
  status.dataset.state = 'checking';

  try {
    // A zero-row HEAD query verifies the public Data API and RLS path without exposing data.
    const { error } = await supabase.from('routes').select('id', { head: true, count: 'exact' });
    if (error) throw error;
    status.textContent = 'Database: connected';
    status.dataset.state = 'connected';
    window.dispatchEvent(new CustomEvent('maramadakki:supabase-ready', { detail: { supabase } }));
  } catch (error) {
    console.error('Maramadakki database connection check failed:', error);
    status.textContent = 'Database: connection unavailable';
    status.dataset.state = 'error';
  }
}

checkConnection();
