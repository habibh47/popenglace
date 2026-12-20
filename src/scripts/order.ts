// Logique du composeur « Compose ton pot » (cahier 4.5). Indépendant de motion.ts :
// sans GSAP, l'état final est affiché directement.
import { buildOrderMessage, potsToSend, estimate, undeliverable, formatAmount, type OrderState, type Pot, type OrderJson, type FlavorLite, type Lang } from './order-message';
import { waLink } from '../lib/whatsapp';

interface Config {
  lang: Lang;
  order: OrderJson;
  flavors: FlavorLite[];
  texts: Record<string, string>;
}

const STORAGE_KEY = 'pg-order-v1';
const TOPPING_POS = [
  'translate(100 44) scale(1) translate(-97 0)',
  'translate(100 44) scale(1) translate(-97 0)',
  'translate(100 6) scale(0.9) translate(-97 0)',
  'translate(100 -28) scale(0.8) translate(-97 0)',
];

function init(root: HTMLElement): void {
  const cfgEl = root.querySelector<HTMLScriptElement>('[data-order-config]');
  const form = root.querySelector<HTMLFormElement>('[data-order-form]');
  if (!cfgEl || !form) return;
  const cfg = JSON.parse(cfgEl.textContent || '{}') as Config;
  const { lang, order, flavors } = cfg;
  const tx = (k: string, vars?: Record<string, string | number>) => {
    let s = cfg.texts[k] ?? k;
    if (vars) for (const v of Object.keys(vars)) s = s.split(`{${v}}`).join(String(vars[v]));
    return s;
  };
  const flavorName = (id: string) => flavors.find((f) => f.id === id)?.name[lang] ?? id;
  const capacity = (fmt: string) => order.formats.find((f) => f.id === fmt)?.scoops ?? 1;
  const motionOn = () => document.documentElement.classList.contains('motion-ready');
  const emit = (name: string, detail: Record<string, unknown> = {}) =>
    root.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));

  const $ = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel);
  const $$ = <T extends Element = HTMLElement>(sel: string) => Array.from(root.querySelectorAll<T>(sel));
  const live = $('[data-live]')!;
  const preview = $('[data-pot-preview]')!;
  const counter = $('[data-counter]')!;
  const help = $('[data-help]');
  const picked = $('[data-picked]')!;
  const potLists = $$('[data-pot-list]');
  const potsCount = $('[data-pots-count]');
  const addPotBtn = $<HTMLButtonElement>('[data-add-pot]');
  const addressField = $('[data-address-field]')!;
  const addressInput = form.elements.namedItem('address') as HTMLInputElement;
  const nameInput = form.elements.namedItem('name') as HTMLInputElement;
  const noteInput = form.elements.namedItem('note') as HTMLTextAreaElement;
  const daysBox = $('[data-days]')!;
  const totalEl = $('[data-total]');
  const totalNote = $('[data-total-note]');
  const slots = [0, 1, 2].map((i) => preview.querySelector<SVGGElement>(`[data-slot="${i}"]`)!);
  const toppingWrap = preview.querySelector<SVGGElement>('[data-toppings]');

  const emptyPot = (): Pot => ({ format: order.defaultFormat, scoops: [], toppings: [] });
  let state: OrderState = {
    pots: [],
    current: emptyPot(),
    fulfillment: 'retrait',
    address: '',
    day: '',
    name: '',
    note: '',
  };

  // ---------------------------------------------------------------- jours
  function upcomingDays(): string[] {
    const wanted = order.days; // ['sat', 'sun']
    const parts = (d: Date) => {
      const f = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Dakar', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
      }).formatToParts(d);
      const g = (t: string) => f.find((p) => p.type === t)?.value ?? '';
      return { wd: g('weekday').toLowerCase().slice(0, 3), y: g('year'), m: g('month'), d: g('day'), h: Number(g('hour')) };
    };
    const out: string[] = [];
    const now = new Date();
    for (let i = 0; i < 21 && out.length < order.daysOffered; i++) {
      const d = new Date(now.getTime() + i * 86400000);
      const p = parts(d);
      if (!wanted.includes(p.wd)) continue;
      if (i === 0 && p.h >= 17) continue;
      out.push(`${p.y}-${p.m}-${p.d}`);
    }
    return out;
  }
  const dayFmt = new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Dakar',
  });
  const days = upcomingDays();
  daysBox.innerHTML = '';
  days.forEach((iso, i) => {
    const [y, m, d] = iso.split('-').map(Number);
    const label = document.createElement('label');
    label.className = 'chip day-chip';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'day';
    input.value = iso;
    input.className = 'chip__input';
    if (i === 0) input.setAttribute('aria-describedby', `${root.id}-err-day`);
    label.append(input, document.createTextNode(dayFmt.format(new Date(Date.UTC(y, m - 1, d, 12)))));
    daysBox.append(label);
  });

  // ---------------------------------------------------------------- persistance
  function save(): void {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* stockage indisponible */
    }
  }
  function restore(): void {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const s = JSON.parse(raw) as Partial<OrderState>;
      const okPot = (p: Pot) =>
        p && order.formats.some((f) => f.id === p.format) && Array.isArray(p.scoops) && Array.isArray(p.toppings);
      const fix = (p: Pot): Pot => ({
        format: p.format,
        scoops: p.scoops.filter((id) => flavors.some((f) => f.id === id)).slice(0, capacity(p.format)),
        toppings: p.toppings.filter((id) => order.toppings.some((t) => t.id === id)),
      });
      state = {
        pots: (s.pots ?? []).filter(okPot).map(fix).slice(0, order.maxPots),
        current: s.current && okPot(s.current) ? fix(s.current) : emptyPot(),
        fulfillment: order.fulfillment.some((f) => f.id === s.fulfillment) ? s.fulfillment! : 'retrait',
        address: String(s.address ?? ''),
        day: days.includes(String(s.day)) ? String(s.day) : '',
        name: String(s.name ?? ''),
        note: String(s.note ?? ''),
      };
    } catch {
      /* état corrompu : on repart de zéro */
    }
  }

  // ---------------------------------------------------------------- rendu
  const announce = (msg: string) => {
    live.textContent = '';
    window.setTimeout(() => (live.textContent = msg), 30);
  };

  function renderSlots(): void {
    const sc = state.current.scoops;
    slots.forEach((g, i) => {
      if (!g) return;
      const id = sc[i];
      if (id) {
        g.dataset.flavor = id;
        g.style.setProperty('--scoop', `var(--flavor-${id})`);
        g.style.setProperty('--scoop-deep', `var(--flavor-${id}-deep)`);
        g.removeAttribute('hidden');
      } else {
        g.dataset.flavor = '';
        g.setAttribute('hidden', '');
      }
    });
    if (toppingWrap) {
      toppingWrap.setAttribute('transform', TOPPING_POS[Math.min(sc.length, 3)]);
      toppingWrap.querySelectorAll<SVGGElement>('[data-topping]').forEach((g) => {
        const on = sc.length > 0 && state.current.toppings.includes(g.dataset.topping!);
        if (on) g.removeAttribute('hidden');
        else g.setAttribute('hidden', '');
      });
    }
  }

  function renderCounter(): void {
    const max = capacity(state.current.format);
    counter.textContent = tx('order.counter', { n: state.current.scoops.length, max });
    root.toggleAttribute('data-full', state.current.scoops.length >= max);
    if (help) help.textContent = tx('order.step2.help', { max });
    const sendable = potsToSend(state);
    const total = sendable.length;
    const est = estimate(sendable, state.fulfillment, order);
    if (totalEl) {
      totalEl.replaceChildren();
      if (est.total != null) {
        const mk = (cls: string, text: string) => {
          const sp = document.createElement('span');
          sp.className = cls;
          sp.textContent = text;
          return sp;
        };
        totalEl.append(
          mk('composer__total-label', tx('order.total.label')),
          mk('composer__total-sep', lang === 'fr' ? ' : ' : ': '),
          mk('composer__total-amount', formatAmount(est.total, lang, order.currency)),
        );
      } else totalEl.textContent = tx('order.price');
    }
    if (totalNote) totalNote.hidden = !(est.total != null && est.toppingsUnpriced);
    if (potsCount) {
      potsCount.hidden = total < 2;
      potsCount.textContent = tx('order.potsCount', { n: total });
    }
  }

  function renderPicked(): void {
    picked.innerHTML = '';
    state.current.scoops.forEach((id, i) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip chip--remove';
      b.dataset.removeIndex = String(i);
      b.setAttribute('style', `--scoop: var(--flavor-${id});`);
      b.setAttribute('aria-label', tx('order.remove', { flavor: flavorName(id) }));
      b.innerHTML = '<span class="chip__dot" aria-hidden="true"></span><span aria-hidden="true"></span><span class="chip__x" aria-hidden="true">✕</span>';
      (b.children[1] as HTMLElement).textContent = flavorName(id);
      li.append(b);
      picked.append(li);
    });
  }

  function potSummary(p: Pot): string {
    const fmt = order.formats.find((f) => f.id === p.format);
    const counts = new Map<string, number>();
    p.scoops.forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1));
    const names = [...counts].map(([id, n]) => (n > 1 ? `${flavorName(id)} x${n}` : flavorName(id))).join(', ');
    const tops = p.toppings.map((id) => order.toppings.find((t) => t.id === id)?.label[lang] ?? id).join(', ');
    const sep = lang === 'fr' ? ' : ' : ': ';
    return `${fmt?.label[lang] ?? p.format}${sep}${names}${tops ? ` + ${tops}` : ''}`;
  }

  function renderPotList(): void {
    potLists.forEach((list) => {
      list.innerHTML = '';
      state.pots.forEach((p, i) => {
        const li = document.createElement('li');
        li.className = 'pot-item';
        li.dataset.potIndex = String(i);
        const title = document.createElement('p');
        title.className = 'pot-item__title';
        title.textContent = tx('order.potN', { n: i + 1 });
        const desc = document.createElement('p');
        desc.className = 'pot-item__desc';
        desc.textContent = potSummary(p);
        const actions = document.createElement('div');
        actions.className = 'pot-item__actions';
        const edit = document.createElement('button');
        edit.type = 'button';
        edit.className = 'pot-item__btn';
        edit.dataset.editPot = String(i);
        edit.textContent = tx('order.edit');
        edit.setAttribute('aria-label', `${tx('order.edit')} : ${tx('order.potN', { n: i + 1 })}`);
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'pot-item__btn';
        del.dataset.deletePot = String(i);
        del.textContent = tx('order.delete');
        del.setAttribute('aria-label', `${tx('order.delete')} : ${tx('order.potN', { n: i + 1 })}`);
        actions.append(edit, del);
        li.append(title, desc, actions);
        list.append(li);
      });
      list.hidden = state.pots.length === 0;
    });
    const full = state.pots.length >= order.maxPots - 1;
    if (addPotBtn) {
      addPotBtn.disabled = full;
      const err = $('[data-error="maxPots"]');
      if (err) err.hidden = !full;
    }
  }

  function syncInputs(): void {
    $$<HTMLInputElement>('input[name="format"]').forEach((r) => (r.checked = r.value === state.current.format));
    $$<HTMLInputElement>('input[name="topping"]').forEach((c) => (c.checked = state.current.toppings.includes(c.value)));
    $$<HTMLInputElement>('input[name="fulfillment"]').forEach((r) => (r.checked = r.value === state.fulfillment));
    $$<HTMLInputElement>('input[name="day"]').forEach((r) => (r.checked = r.value === state.day));
    addressInput.value = state.address;
    nameInput.value = state.name;
    noteInput.value = state.note;
    addressField.hidden = state.fulfillment === 'retrait';
    syncDeliveryRules();
  }

  function renderAll(): void {
    renderSlots();
    renderCounter();
    renderPicked();
    renderPotList();
    root.dataset.format = state.current.format;
    emit('pg:format-changed', { format: state.current.format, scoops: capacity(state.current.format), silent: true });
  }

  // ---------------------------------------------------------------- livraison : pas de cornet
  const deliverable = (fmt: string) => order.formats.find((f) => f.id === fmt)?.deliverable !== false;
  const firstDeliverable = () => order.formats.find((f) => f.deliverable !== false)?.id ?? order.defaultFormat;
  function syncDeliveryRules(): void {
    const delivery = state.fulfillment !== 'retrait';
    $$<HTMLInputElement>('input[name="format"]').forEach((r) => (r.disabled = delivery && !deliverable(r.value)));
    root.toggleAttribute('data-delivery', delivery);
    const bad = undeliverable(state.pots, state.fulfillment, order).length > 0;
    const err = $('[data-error="cornet"]');
    if (err) err.hidden = !bad;
  }
  /** En livraison, le cornet courant devient un pot (même nombre de boules, la capacité du pot est supérieure). */
  async function enforceDelivery(): Promise<void> {
    syncDeliveryRules();
    if (state.fulfillment !== 'retrait' && !deliverable(state.current.format)) {
      await setFormat(firstDeliverable());
      syncInputs();
      announce(tx('order.switched'));
    }
  }

  // ---------------------------------------------------------------- erreurs
  function clearError(name: string): void {
    const err = $(`[data-error="${name}"]`);
    if (err) err.hidden = true;
    const fields: Record<string, () => HTMLElement[]> = {
      scoops: () => $$('.flavor-chip'),
      day: () => $$('input[name="day"]'),
      address: () => [addressInput],
      name: () => [nameInput],
      cornet: () => $$('input[name="fulfillment"]'),
    };
    fields[name]?.().forEach((f) => f.removeAttribute('aria-invalid'));
  }
  function showError(name: string, field: HTMLElement): void {
    const err = $(`[data-error="${name}"]`);
    if (err) err.hidden = false;
    field.setAttribute('aria-invalid', 'true');
    field.focus();
    emit('pg:invalid', { field });
  }

  // ---------------------------------------------------------------- actions
  function addScoop(id: string, source?: string): boolean {
    if (!flavors.some((f) => f.id === id)) return false;
    const max = capacity(state.current.format);
    if (state.current.scoops.length >= max) {
      announce(tx('order.step2.full'));
      emit('pg:pot-full');
      return false;
    }
    state.current.scoops.push(id);
    const slot = state.current.scoops.length - 1;
    clearError('scoops');
    renderSlots();
    renderCounter();
    renderPicked();
    save();
    announce(source === 'showcase' ? tx('flavors.sheet.added') : tx('order.added', { flavor: flavorName(id) }));
    emit('pg:scoop-added', { slot, flavorId: id, el: slots[slot] });
    return true;
  }

  async function removeScoop(index: number, message?: string): Promise<void> {
    const id = state.current.scoops[index];
    if (!id) return;
    const el = slots[Math.min(index, 2)];
    if (motionOn() && el) {
      let resolve!: () => void;
      const done = new Promise<void>((r) => (resolve = r));
      emit('pg:scoop-removed', { slot: index, flavorId: id, el, done, resolve });
      await Promise.race([done, new Promise((r) => window.setTimeout(r, 800))]);
    } else {
      emit('pg:scoop-removed', { slot: index, flavorId: id, el });
    }
    state.current.scoops.splice(index, 1);
    renderSlots();
    renderCounter();
    renderPicked();
    save();
    announce(message ?? tx('order.removed', { flavor: flavorName(id) }));
  }

  async function setFormat(fmt: string): Promise<void> {
    if (fmt === state.current.format) return;
    state.current.format = fmt;
    const max = capacity(fmt);
    while (state.current.scoops.length > max) {
      const last = state.current.scoops.length - 1;
      const id = state.current.scoops[last];
      await removeScoop(last, tx('order.trimmed', { flavor: flavorName(id) }));
    }
    root.dataset.format = fmt;
    renderCounter();
    save();
    emit('pg:format-changed', { format: fmt, scoops: max });
  }

  function toggleTopping(id: string, checked: boolean): void {
    const set = new Set(state.current.toppings);
    if (checked) set.add(id);
    else set.delete(id);
    // ordre stable, celui de order.json
    state.current.toppings = order.toppings.map((t) => t.id).filter((t) => set.has(t));
    renderSlots();
    renderCounter();
    save();
    const el = toppingWrap?.querySelector<SVGGElement>(`[data-topping="${id}"]`);
    emit('pg:topping-changed', { id, checked, el });
  }

  function savePot(): void {
    if (state.current.scoops.length === 0) {
      showError('scoops', $$('.flavor-chip')[0]);
      return;
    }
    if (state.pots.length >= order.maxPots - 1) {
      announce(tx('order.err.maxPots'));
      return;
    }
    state.pots.push(state.current);
    state.current = emptyPot();
    const index = state.pots.length - 1;
    syncInputs();
    renderAll();
    save();
    announce(tx('order.saved', { n: index + 1 }));
    emit('pg:pot-saved', { index });
  }

  function editPot(i: number): void {
    const p = state.pots[i];
    if (!p) return;
    state.pots.splice(i, 1);
    if (state.current.scoops.length > 0) state.pots.push(state.current);
    state.current = p;
    syncInputs();
    renderAll();
    void enforceDelivery();
    save();
    announce(`${tx('order.edit')} : ${tx('order.potN', { n: i + 1 })}`);
    $$<HTMLInputElement>('input[name="format"]').find((r) => r.checked)?.focus();
  }

  function deletePot(i: number): void {
    state.pots.splice(i, 1);
    renderPotList();
    renderCounter();
    syncDeliveryRules();
    save();
    announce(`${tx('order.delete')} : ${tx('order.potN', { n: i + 1 })}`);
    addPotBtn?.focus();
  }

  function submit(): void {
    const pots = potsToSend(state);
    if (pots.length === 0) return showError('scoops', $$('.flavor-chip')[0]);
    clearError('scoops');
    if (!state.day) return showError('day', $$<HTMLInputElement>('input[name="day"]')[0] ?? daysBox);
    clearError('day');
    state.address = addressInput.value;
    state.name = nameInput.value;
    state.note = noteInput.value;
        if (undeliverable(pots, state.fulfillment, order).length)
      return showError('cornet', $$<HTMLInputElement>('input[name="fulfillment"]').find((r) => r.checked) ?? addressInput);
    clearError('cornet');
    if (state.fulfillment !== 'retrait' && !state.address.trim()) return showError('address', addressInput);
    clearError('address');
    if (!state.name.trim()) return showError('name', nameInput);
    clearError('name');
    const message = buildOrderMessage(state, lang, { order, flavors });
    const url = waLink(message);
    emit('pg:order-sent', { flavors: pots.flatMap((p) => p.scoops) });
    announce(tx('order.opened'));
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* rien */
    }
    const win = window.open(url, '_blank', 'noopener');
    if (!win) window.location.href = url;
  }

  // ---------------------------------------------------------------- écouteurs
  root.addEventListener('click', (e) => {
    const target = e.target as Element;
    const chip = target.closest<HTMLElement>('.flavor-chip');
    if (chip) return void addScoop(chip.dataset.flavor!);
    const rm = target.closest<HTMLElement>('[data-remove-index]');
    if (rm) {
      const i = Number(rm.dataset.removeIndex);
      void removeScoop(i).then(() => {
        const btns = $$('[data-remove-index]');
        (btns[Math.min(i, btns.length - 1)] ?? $$('.flavor-chip')[0])?.focus();
      });
      return;
    }
    if (target.closest('[data-add-pot]')) return savePot();
    const ed = target.closest<HTMLElement>('[data-edit-pot]');
    if (ed) return editPot(Number(ed.dataset.editPot));
    const del = target.closest<HTMLElement>('[data-delete-pot]');
    if (del) return deletePot(Number(del.dataset.deletePot));
  });

  form.addEventListener('change', (e) => {
    const el = e.target as HTMLInputElement;
    if (el.name === 'format') void setFormat(el.value);
    else if (el.name === 'topping') toggleTopping(el.value, el.checked);
    else if (el.name === 'fulfillment') {
      state.fulfillment = el.value;
      addressField.hidden = el.value === 'retrait';
      if (el.value === 'retrait') clearError('address');
      void enforceDelivery().then(() => {
        renderCounter();
        save();
      });
    } else if (el.name === 'day') {
      state.day = el.value;
      clearError('day');
      save();
    }
  });
  form.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement;
    if (el === addressInput) { state.address = el.value; if (el.value.trim()) clearError('address'); }
    else if (el === nameInput) { state.name = el.value; if (el.value.trim()) clearError('name'); }
    else if (el === noteInput) state.note = el.value;
    else return;
    save();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    submit();
  });
  document.addEventListener('pg:add-flavor', (e) => {
    const id = (e as CustomEvent<{ id: string; source?: string }>).detail?.id;
    if (id) addScoop(id, (e as CustomEvent<{ source?: string }>).detail?.source);
  });

  restore();
  syncInputs();
  renderAll();
  void enforceDelivery();
  root.classList.add('is-ready');
}

function boot(): void {
  document.querySelectorAll<HTMLElement>('[data-composer]').forEach(init);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
else boot();
