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


/* Load recurring schedules when verified records are entered by the administrator.
 * Until then, the existing timetable remains visible rather than showing fabricated data.
 */
const scheduleContainer = document.getElementById('databaseBusSchedules');
const staticScheduleGroups = Array.from(document.querySelectorAll('.bus-destination-group'));

function appendCell(row, value, heading = false) {
  const cell = document.createElement(heading ? 'th' : 'td');
  cell.textContent = value || '—';
  row.appendChild(cell);
}

function formatTime(value) {
  if (!value) return '—';
  const parts = value.split(':');
  const hour = Number(parts[0]);
  const minute = parts[1] || '00';
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minute} ${suffix}`;
}

function dayNames(days) {
  const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  if (!Array.isArray(days)) return 'Daily';
  if (days.length === 7) return 'Daily';
  return days.map((day) => labels[Number(day)]).filter(Boolean).join(', ') || '—';
}

function renderDatabaseSchedules(rows) {
  if (!scheduleContainer || !rows.length) return;

  const groups = new Map();
  rows.forEach((item) => {
    const route = item.routes;
    const bus = item.buses;
    if (!route || !bus) return;
    const key = route.id;
    if (!groups.has(key)) {
      groups.set(key, { route, items: [] });
    }
    groups.get(key).items.push(item);
  });

  if (!groups.size) return;
  scheduleContainer.replaceChildren();

  groups.forEach(({ route, items }) => {
    items.sort((a, b) => String(a.departure_time).localeCompare(String(b.departure_time)));
    const section = document.createElement('section');
    section.className = 'database-route-group bus-destination-group';
    section.dataset.destination = String(route.destination || '').toUpperCase();
    const heading = document.createElement('h3');
    heading.className = 'destination-title';
    heading.textContent = `${route.origin} to ${route.destination}`;
    section.appendChild(heading);

    const wrapper = document.createElement('div');
    wrapper.className = 'table-wrapper';
    const table = document.createElement('table');
    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    ['Bus', 'Departure', 'Via', 'Service days', 'Operator'].forEach((label) => appendCell(headRow, label, true));
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    items.forEach((item) => {
      const row = document.createElement('tr');
      const bus = item.buses || {};
      const operator = bus.bus_operators || {};
      const values = [
        bus.display_name || item.service_label || 'Bus',
        formatTime(item.departure_time),
        item.service_label || (Array.isArray(route.via_stops) ? route.via_stops.join(', ') : ''),
        dayNames(item.days_of_week),
        operator.name || (operator.operator_type === 'government' ? 'Government' : operator.operator_type === 'private' ? 'Private' : 'Not specified')
      ];
      values.forEach((value) => appendCell(row, value));
      row.dataset.searchText = values.join(' ').toLowerCase() + ' ' +
        [route.origin, route.destination, route.name].join(' ').toLowerCase();
      tbody.appendChild(row);
    });
    table.appendChild(tbody);
    wrapper.appendChild(table);
    section.appendChild(wrapper);
    scheduleContainer.appendChild(section);
  });

  if (!scheduleContainer.children.length) return;
  scheduleContainer.hidden = false;
  staticScheduleGroups.forEach((group) => { group.hidden = true; });

  const search = document.getElementById('busSearch');
  if (search) {
    search.addEventListener('input', () => {
      const term = search.value.trim().toLowerCase();
      scheduleContainer.querySelectorAll('.database-route-group').forEach((group) => {
        let visible = false;
        group.querySelectorAll('tbody tr').forEach((row) => {
          const match = !term || row.dataset.searchText.includes(term) ||
            group.textContent.toLowerCase().includes(term);
          row.hidden = !match;
          if (match) visible = true;
        });
        group.hidden = !visible;
      });
    });
  }
}

async function loadDatabaseSchedules() {
  if (!scheduleContainer) return;
  try {
    const { data, error } = await supabase
      .from('bus_schedules')
      .select('id, departure_time, arrival_time, days_of_week, service_label, buses!inner(display_name, bus_operators(name, operator_type)), routes!inner(id, name, origin, destination, via_stops)')
      .eq('is_active', true)
      .order('departure_time', { ascending: true });

    if (error) throw error;
    if (Array.isArray(data) && data.length) {
      renderDatabaseSchedules(data);
    } else {
      console.info('No database bus schedules yet; keeping the existing timetable visible.');
    }
  } catch (error) {
    console.error('Could not load database bus schedules:', error);
  }
}

loadDatabaseSchedules();


/* Public live-bus panel. Only recent positions are exposed by the database RLS policy. */
const liveBusHost = document.getElementById('liveBusTracking');
async function loadLiveBusPositions() {
  if (!liveBusHost) return;
  try {
    const cutoff = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { data, error } = await supabase
      .from('vehicle_positions')
      .select('id,latitude,longitude,speed_kmh,recorded_at,received_at,trips!inner(status,buses!inner(display_name),routes!inner(origin,destination))')
      .gt('received_at', cutoff)
      .order('received_at', { ascending: false })
      .limit(50);
    if (error) throw error;
    const positions = (data || []).filter(item => item.trips?.status === 'running');
    liveBusHost.replaceChildren();
    if (!positions.length) {
      const empty = document.createElement('p');
      empty.textContent = 'No buses are sharing a live GPS position right now. Check the published timetable below.';
      liveBusHost.appendChild(empty);
      return;
    }
    positions.forEach(item => {
      const trip = item.trips || {};
      const bus = trip.buses || {};
      const route = trip.routes || {};
      const ageMs = Date.now() - new Date(item.recorded_at).getTime();
      const isLive = ageMs >= -60000 && ageMs <= 120000;
      const card = document.createElement('article');
      card.className = 'live-bus-card';
      const heading = document.createElement('div');
      heading.className = 'live-bus-card-heading';
      const name = document.createElement('strong');
      name.textContent = bus.display_name || 'Bus';
      const state = document.createElement('span');
      state.className = isLive ? 'live-state live' : 'live-state stale';
      state.textContent = isLive ? 'LIVE' : 'STALE';
      heading.append(name, state);
      const routeText = document.createElement('p');
      routeText.textContent = (route.origin || 'Maramadakki') + ' → ' + (route.destination || 'Route');
      const detail = document.createElement('p');
      const ageSeconds = Math.max(0, Math.floor(ageMs / 1000));
      detail.textContent = (item.speed_kmh == null ? 'Speed unavailable' : Number(item.speed_kmh).toFixed(0) + ' km/h') +
        ' · Updated ' + (ageSeconds < 60 ? ageSeconds + ' sec ago' : Math.floor(ageSeconds / 60) + ' min ago');
      const map = document.createElement('a');
      map.href = 'https://www.openstreetmap.org/?mlat=' + encodeURIComponent(item.latitude) + '&mlon=' + encodeURIComponent(item.longitude) + '#map=16/' + encodeURIComponent(item.latitude) + '/' + encodeURIComponent(item.longitude);
      map.target = '_blank';
      map.rel = 'noopener noreferrer';
      map.textContent = 'View location map';
      card.append(heading, routeText, detail, map);
      liveBusHost.appendChild(card);
    });
  } catch (error) {
    console.error('Could not load live bus positions:', error);
    liveBusHost.textContent = 'Live bus locations are temporarily unavailable.';
  }
}
loadLiveBusPositions();
window.setInterval(loadLiveBusPositions, 30000);
