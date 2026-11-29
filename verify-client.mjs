import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('./client.js', import.meta.url), 'utf8');
const instrumented = source.replace(
  "return { name: 'dsh-budget-view', inject, apply };",
  "return { name: 'dsh-budget-view', inject, apply, __test: { sessionCost, costFromDays, isPeakAt, isCnHoliday, isWeekendKey, CN_HOLIDAYS, mergePricing, costDisplay, kindFor, normalizeSettings, publishSettings, BudgetPill, HeroBudget, zh, en } };",
);

let module;
let budgetState = { data: null, error: false };
const react = {
  createElement: (type, props, ...children) => ({ type, props: props || {}, children }),
  useSyncExternalStore: (_subscribe, snapshot) => snapshot(),
  useState: () => [budgetState, () => {}],
  useEffect: () => {},
};
const sandbox = {
  window: {
    __ModuleLoader__: {
      load({ factory }) {
        module = factory(() => react);
      },
    },
  },
  console,
  URL,
};
vm.runInNewContext(instrumented, sandbox, { filename: 'client.js' });
assert.ok(module?.__test, 'client test hook missing');

const { sessionCost, costFromDays, isPeakAt, isCnHoliday, isWeekendKey, CN_HOLIDAYS, mergePricing, costDisplay } = module.__test;
const settings = { useOffpeakPricing: true, cnHolidays: [], pricing: {} };
const table = { models: mergePricing({}) };
const at = iso => Date.parse(`${iso}+08:00`);
const million = 1_000_000;
const bucket = { uncached: million, cacheRead: million, cacheWrite: 0, output: million };

// Peak calendar: holidays, weekends, make-up workdays, lunch, and normal weekdays.
assert.equal(CN_HOLIDAYS.size, 61);
assert.equal(isPeakAt(at('2026-10-01T10:00:00'), settings), false);
assert.equal(isPeakAt(at('2026-10-08T10:00:00'), settings), true);
assert.equal(isPeakAt(at('2026-10-10T10:00:00'), settings), false);
assert.equal(isPeakAt(at('2026-02-17T10:00:00'), settings), false);
assert.equal(isPeakAt(at('2026-02-24T10:00:00'), settings), true);
assert.equal(isPeakAt(at('2025-10-06T10:00:00'), settings), false);
assert.equal(isPeakAt(at('2025-10-09T10:00:00'), settings), true);
assert.equal(isPeakAt(at('2026-10-22T10:00:00'), settings), true);
assert.equal(isPeakAt(at('2026-10-22T12:30:00'), settings), false);
assert.equal(isCnHoliday('2026-01-02', settings), true);
assert.equal(isCnHoliday('2026-01-04', settings), false);
assert.equal(isWeekendKey('2026-10-10'), true);
assert.equal(isWeekendKey('2026-10-09'), false);

const dayCost = (day, period = 'peak') => ({
  [day]: { cost: { 'deepseek-official': { 'deepseek-flash': { [period]: bucket } } } },
});

const holiday = costFromDays(dayCost('2026-10-01'), settings, table);
assert.ok(holiday);
assert.equal(holiday.cny.toFixed(2), '5.02');
assert.equal(holiday.peakCny.toFixed(2), '0.00');
assert.equal(holiday.offCny.toFixed(2), '5.02');

const normal = costFromDays(dayCost('2026-10-08'), settings, table);
assert.ok(normal);
assert.equal(normal.cny.toFixed(2), '10.04');
assert.equal(normal.peakCny.toFixed(2), '10.04');

const noOffpeak = costFromDays(dayCost('2026-10-01'), { ...settings, useOffpeakPricing: false }, table);
assert.equal(noOffpeak.cny.toFixed(2), '10.04');
assert.equal(noOffpeak.offCny, 0);

const custom = costFromDays(dayCost('2027-01-04'), { ...settings, cnHolidays: ['2027-01-04'] }, table);
assert.ok(custom);
assert.equal(custom.cny.toFixed(2), '5.02');

const timeline = { 'deepseek-official': { 'deepseek-flash': { peak: bucket, off: bucket } } };
const price = {
  key: 'deepseek-flash',
  offpeakActive: false,
  peak: { input: 2, cacheRead: 0.04, output: 8 },
  offpeak: { input: 1, cacheRead: 0.02, output: 4 },
};
const activityCost = sessionCost(dayCost('2026-10-01'), timeline, null, settings, table, price, 'deepseek-flash');
assert.equal(activityCost.cny.toFixed(2), '5.02');
assert.equal(activityCost.source, 'context');

const aggregateCost = sessionCost(null, timeline, null, settings, table, price, 'deepseek-flash');
assert.equal(aggregateCost.cny.toFixed(2), '15.06');

const usage = { uncachedInputTokens: million, cacheReadTokens: million, cacheWriteTokens: 0, outputTokens: million };
const fallbackCost = sessionCost(null, null, usage, settings, table, price, 'deepseek-flash');
assert.equal(fallbackCost.cny.toFixed(2), '10.04');
assert.equal(fallbackCost.source, 'tokenUsage');

const cny = costDisplay(15.06, { costCurrency: 'CNY' }, 'CNY', 6.6761);
const usd = costDisplay(15.06, { costCurrency: 'USD' }, 'CNY', 6.6761);
assert.equal(cny.text, '¥15.06');
assert.equal(usd.text, '$2.26');

console.log('client checks passed:', {
  holidays: CN_HOLIDAYS.size,
  holidayCost: holiday.cny.toFixed(2),
  normalCost: normal.cny.toFixed(2),
  fallback: fallbackCost.source,
});

const { kindFor, normalizeSettings, publishSettings, BudgetPill, HeroBudget, zh, en } = module.__test;
assert.equal(kindFor({ provider: 'opencode-go', model: 'deepseek-v4-pro' }), 'opencode-go');
assert.equal(kindFor({ provider: 'opencode-go', model: 'kimi-k2.7' }), 'opencode-go');
assert.equal(kindFor({ provider: 'openai-codex', model: 'gpt-5' }), 'codex');
assert.equal(kindFor({ provider: 'deepseek-official', model: 'deepseek-flash' }), 'deepseek');
assert.equal(normalizeSettings({ heroMode: 'opencode-go' }).heroMode, 'opencode-go');

const quota = {
  available: true,
  fiveHour: { remainingPercent: 69, resetAt: '2026-10-22T10:00:00Z' },
  weekly: { remainingPercent: 95, resetAt: '2026-10-29T10:00:00Z' },
};
const current = { provider: 'opencode-go', model: 'deepseek-v4-pro' };
const props = {
  rpc: {}, directory: { getSnapshot: () => ({ current, status: 'ready' }) },
  load() {}, useProjection: () => null,
};
const textOf = node => typeof node === 'string' ? node : node?.children?.map(textOf).join('') || '';
const find = (node, predicate) => node && typeof node === 'object'
  ? predicate(node) ? node : node.children?.map(child => find(child, predicate)).find(Boolean)
  : undefined;
for (const messages of [zh, en]) {
  props.t = (key, vars = {}) => (messages[key] || key).replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '');
  publishSettings({ heroMode: 'current' });
  budgetState = { data: { kind: 'opencode-go', opencodeGo: quota }, error: false };
  const pill = BudgetPill(props);
  assert.equal(pill.props['data-budget-kind'], 'opencode-go');
  assert.match(textOf(pill), /OpenCode Go · 5h 69% · 7d 95%/);
  assert.match(pill.props.title, /OpenCode Go/);
  assert.ok(!pill.props.title.includes('Codex'));

  for (const mode of ['both', 'current', 'opencode-go']) {
    for (const style of ['chips', 'plain']) {
      publishSettings({ heroMode: mode, heroStyle: style, showBalance: false });
      budgetState = { data: mode === 'both'
        ? { kind: 'summary', opencodeGo: quota, codex: quota }
        : { kind: 'opencode-go', opencodeGo: quota }, error: false };
      const hero = HeroBudget(props);
      assert.match(textOf(hero), /OpenCode Go.*5h 69%.*7d 95%/);
      if (style === 'chips') {
        const chip = find(hero, node => node.props['data-hero-provider'] === 'opencode-go');
        assert.ok(chip);
        assert.match(chip.props['aria-label'], /OpenCode Go 5h 69% · 7d 95%/);
      }
    }
  }
  publishSettings({ heroMode: 'opencode-go', heroShowIcons: false });
  budgetState = { data: { kind: 'opencode-go', opencodeGo: {
    available: false, error: { message: 'Authentication is not configured' },
  } }, error: false };
  assert.match(textOf(BudgetPill(props)), /OpenCode Go · 5h — · 7d —/);
  assert.match(HeroBudget(props).props.title, /Authentication is not configured/);
  budgetState = { data: null, error: true };
  assert.match(textOf(HeroBudget(props)), /OpenCode Go.*5h —.*7d —/);
  publishSettings({ heroMode: 'current' });
  budgetState = { data: { kind: 'opencode-go', opencodeGo: {
    available: false, error: { code: 'gateway-key-held', message: 'The gateway key is limited' },
  } }, error: false };
  const held = BudgetPill(props);
  assert.match(textOf(held), /OpenCode Go · 5h — · 7d —/);
  assert.match(held.props.title, messages === zh ? /网关密钥受限/ : /gateway key is limited/);
}
console.log('OpenCode Go client checks passed: provider routing, dock, hero modes, styles, locales, failures, held-key error');

for (const route of ['magpie', 'magpie-responses', 'magpie-anthropic', 'magpie-api', 'magpie-gateway']) {
  assert.equal(kindFor({ provider: route, model: 'opencode-go/deepseek-v4-pro' }), 'opencode-go');
  assert.equal(kindFor({ provider: route, model: 'codex/gpt-5' }), 'codex');
  assert.equal(kindFor({ provider: route, model: 'deepseek/deepseek-v4-pro' }), 'deepseek');
  assert.equal(kindFor({ provider: route, model: 'deepseek-ai/deepseek-v4-pro' }), 'deepseek');
  assert.equal(kindFor({ provider: route, model: 'openrouter/deepseek/deepseek-v4-pro' }), null);
  assert.equal(kindFor({ provider: route, model: 'group/deepseek' }), null);
}
// A custom route need not carry the word magpie; the model id still names the
// upstream whose allowance is spent.
assert.equal(kindFor({ provider: 'custom-gateway', model: 'codex/gpt-5' }), 'codex');
assert.equal(kindFor({ provider: 'custom-gateway', model: 'opencode-go/deepseek-v4-pro' }), 'opencode-go');
assert.equal(kindFor({ provider: 'custom-gateway', model: 'deepseek-ai/deepseek-v4-pro' }), 'deepseek');
assert.equal(kindFor({ provider: 'custom-gateway', model: 'gpt-5' }), null);
assert.equal(normalizeSettings({ budgetSource: 'magpie', magpieBaseUrl: ' http://localhost:3425/v1 ' }).magpieBaseUrl, 'http://localhost:3425/v1');
assert.equal(normalizeSettings({ budgetSource: 'invalid' }).budgetSource, 'auto');
const magpieDays = { '2026-10-08': { cost: {
  magpie: {
    'deepseek/deepseek-v4-pro': { peak: bucket },
    'opencode-go/deepseek-v4-pro': { peak: bucket },
  },
} } };
assert.equal(costFromDays(magpieDays, settings, table).cny, 36.3, 'only direct DeepSeek upstream tokens are charged at its official rates');

for (const messages of [zh, en]) {
  props.t = (key, vars = {}) => (messages[key] || key).replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '');
  for (const [upstream, kind, field] of [['opencode-go', 'opencode-go', 'opencodeGo'], ['codex', 'codex', 'codex'], ['deepseek', 'deepseek', 'deepseek']]) {
    props.directory = { getSnapshot: () => ({ current: { provider: 'magpie-responses', model: `${upstream}/deepseek-v4-pro` }, status: 'ready' }) };
    const value = kind === 'deepseek'
      ? { balance: { currency: 'CNY', totalBalance: '6.45' }, pricing: price, pricingTable: table }
      : quota;
    const reading = { ...value, source: 'magpie', readAt: '2026-11-05T12:00:00Z', stale: true };
    for (const mode of ['both', 'current', kind]) {
      for (const style of ['chips', 'plain']) {
        publishSettings({ heroMode: mode, heroStyle: style });
        budgetState = { data: { kind, [field]: reading }, error: false };
        const pill = BudgetPill(props);
        budgetState = { data: { kind: mode === 'both' ? 'summary' : kind, [field]: reading }, error: false };
        const hero = HeroBudget(props);
        assert.equal(pill.props['data-budget-kind'], kind);
        assert.match(pill.props.title, /Magpie/);
        assert.match(hero.props.title, /Magpie/);
        assert.match(textOf(pill), kind === 'deepseek' ? /6.45/ : /5h 69%.*7d 95%/);
        assert.match(textOf(hero), kind === 'deepseek' ? /6.45/ : /5h 69%.*7d 95%/);
      }
    }
  }
}
// A gateway key held to a budget cannot read model quota cards; its own
// allowance from /v1/magpie/limit takes their place.
const heldKeyQuota = {
  key: 'held-gateway-key',
  quotas: false,
  limits: [
    { period: 'hours', hours: 5, remainingPercent: 62, resetAt: '2099-11-05T23:00:00Z' },
    { period: 'week', remainingPercent: 80, resetAt: '2099-11-08T00:00:00Z' },
  ],
};
const heldReading = (kind) => kind === 'deepseek'
  ? { balance: null, keyQuota: heldKeyQuota, error: null, pricing: price, pricingTable: table }
  : { available: false, fiveHour: null, weekly: null, keyQuota: heldKeyQuota, error: null, source: 'magpie' };
const count = (node, predicate) => node && typeof node === 'object'
  ? (predicate(node) ? 1 : 0) + (node.children?.reduce((sum, child) => sum + count(child, predicate), 0) ?? 0)
  : 0;
for (const messages of [zh, en]) {
  props.t = (key, vars = {}) => (messages[key] || key).replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '');
  const keyWord = messages['keyQuota.label'];
  for (const [kind, field, provider] of [['opencode-go', 'opencodeGo', 'magpie-api'], ['codex', 'codex', 'magpie-api'], ['deepseek', 'deepseek', 'magpie-api']]) {
    props.directory = { getSnapshot: () => ({ current: { provider, model: `${kind === 'deepseek' ? 'deepseek-ai' : kind}/deepseek-v4-pro` }, status: 'ready' }) };
    publishSettings({ heroMode: 'current', heroStyle: 'chips', showBalance: true });
    budgetState = { data: { kind, [field]: heldReading(kind) }, error: false };
    const pill = BudgetPill(props);
    assert.match(textOf(pill), new RegExp(`${keyWord} 5h 62%`));
    assert.match(pill.props.title, /held-gateway-key/);
    assert.match(pill.props.title, /Quotas/);

    publishSettings({ heroMode: 'both', heroStyle: 'chips', showBalance: true });
    budgetState = { data: {
      kind: 'summary', keyQuota: heldKeyQuota,
      codex: heldReading('codex'), opencodeGo: heldReading('opencode-go'), deepseek: heldReading('deepseek'),
    }, error: false };
    const hero = HeroBudget(props);
    // The chip label and its value are separate spans, so no space between.
    assert.match(textOf(hero), new RegExp(`${keyWord}\\s*5h 62%`));
    assert.equal(count(hero, node => node.props?.['data-hero-provider'] === 'magpie-key'), 1, 'one key chip, not one per provider');
    assert.match(hero.props.title, /held-gateway-key/);
  }
}
console.log('Magpie client checks passed: upstream routing, custom routes, quota and balance UI, held-key allowance, source labels, pricing isolation, locales');
