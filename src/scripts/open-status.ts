// Badge d'ouverture à l'heure de Dakar (DESIGN_SPEC 2.11, tableau 14).
export type OpenState = 'open' | 'today' | 'tomorrow' | 'saturday';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const OPEN = 14 * 60;
const CLOSE = 18 * 60;

/** Fonction pure : jour court anglais (Sat, Sun...) et minutes depuis minuit. */
export function openState(weekday: string, minutes: number): OpenState {
  const isSat = weekday === 'Sat';
  const isSun = weekday === 'Sun';
  if (isSat || isSun) {
    if (minutes < OPEN) return 'today';
    if (minutes < CLOSE) return 'open';
    if (isSat) return 'tomorrow';
  }
  return 'saturday';
}

/** Jour et minutes à Dakar (Africa/Dakar, UTC+0 sans heure d'été). */
export function dakarNow(date: Date = new Date()): { weekday: string; minutes: number } {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Dakar', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(date);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '0';
    return { weekday: get('weekday'), minutes: Number(get('hour')) * 60 + Number(get('minute')) };
  } catch {
    // Repli : Dakar est en UTC+0 toute l'année.
    return { weekday: DAYS[date.getUTCDay()], minutes: date.getUTCHours() * 60 + date.getUTCMinutes() };
  }
}

function update(): void {
  const { weekday, minutes } = dakarNow();
  const state = openState(weekday, minutes);
  document.querySelectorAll<HTMLElement>('[data-open-badge]').forEach((el) => {
    const text = el.dataset[`text${state.charAt(0).toUpperCase()}${state.slice(1)}`];
    if (!text) return;
    el.dataset.state = state;
    const target = el.querySelector('[data-open-badge-text]');
    if (target && target.textContent !== text) target.textContent = text;
  });
}

if (typeof document !== 'undefined') {
  update();
  setInterval(update, 60_000);
}
