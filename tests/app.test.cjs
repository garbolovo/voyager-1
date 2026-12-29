const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

// Small DOM fixture for interaction logic. Layout needs a real browser check.
function boot(date = '2026-12-30T00:00:00Z') {
  class Element {
    constructor(id, dataset = {}) {
      this.id = id; this.dataset = dataset; this.textContent = '';
      this.attributes = {}; this.listeners = {}; this.style = {};
      this.classList = { toggle: (name, value) => { this[name] = value; } };
    }
    setAttribute(name, value) { this.attributes[name] = value; }
    addEventListener(name, callback) { this.listeners[name] = callback; }
    fire(name, event = {}) { this.listeners[name]?.(event); }
    replaceChildren(...children) { this.textContent = children.join(''); }
    append(child) { this.textContent += child.textContent; }
    focus() { this.focused = true; }
  }
  const ids = ['stage-index', 'stage-date', 'stage-title', 'stage-description', 'stage-source', 'next-stage', 'distance', 'distance-value', 'one-way', 'round-trip', 'record-content', 'mission-age', 'mission-days'];
  const elements = Object.fromEntries(ids.map(id => [id, new Element(id)]));
  elements.distance.value = '165';
  const stops = Array.from({ length: 5 }, (_, i) => new Element(`stop-${i}`, { stage: String(i) }));
  const tabs = ['hello', 'world', 'map'].map(key => new Element(`tab-${key}`, { record: key }));
  const document = {
    getElementById: id => elements[id],
    querySelectorAll: selector => selector === '[data-stage]' ? stops : tabs,
    createElement: () => new Element(),
    createTextNode: value => value
  };
  const NativeDate = Date;
  class Clock extends NativeDate { constructor(...args) { super(...(args.length ? args : [date])); } }
  const context = vm.createContext({ document, Date: Clock, setInterval() {} });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8'), context);
  return { elements, stops, tabs };
}

test('all mission stops select their content and exactly one pressed state', () => {
  const { elements, stops } = boot();
  const expected = ['Путешествие начинается', 'Встреча с Юпитером', 'Мир колец и спутников', 'Бледная голубая точка', 'По ту сторону гелиопаузы'];
  stops.forEach((stop, i) => {
    stop.fire('click');
    assert.equal(elements['stage-title'].textContent, expected[i]);
    assert.equal(stops.filter(item => item.attributes['aria-pressed'] === 'true').length, 1);
  });
  elements['next-stage'].fire('click');
  assert.equal(elements['stage-title'].textContent, expected[0]);
});

test('signal calculator produces independently checked times at 1, 165 and 250 AU', () => {
  const { elements } = boot();
  for (const [au, one, round] of [[1, '0 ч 08 мин', '0 ч 17 мин'], [165, '22 ч 52 мин', '45 ч 45 мин'], [250, '34 ч 39 мин', '69 ч 18 мин']]) {
    elements.distance.value = String(au);
    elements.distance.fire('input');
    assert.equal(elements['one-way'].textContent, one);
    assert.equal(elements['round-trip'].textContent, round);
    assert.equal(elements['distance-value'].textContent, `${au} а.е.`);
  }
});

test('record tabs switch text and support keyboard navigation', () => {
  const { elements, tabs } = boot();
  tabs[1].fire('click');
  assert.match(elements['record-content'].textContent, /Гром/);
  assert.equal(elements['record-content'].attributes['aria-labelledby'], 'tab-world');
  tabs[1].fire('keydown', { key: 'End', preventDefault() {} });
  assert.equal(tabs[2].attributes['aria-selected'], 'true');
  assert.equal(tabs[2].tabIndex, 0);
  assert.equal(tabs[1].tabIndex, -1);
  assert.equal(tabs[2].focused, true);
  tabs[2].fire('keydown', { key: 'ArrowRight', preventDefault() {} });
  assert.match(elements['record-content'].textContent, /55/);
});

test('mission anniversary is counted at the exact UTC launch time', () => {
  assert.equal(boot('2026-09-05T12:56:00Z').elements['mission-age'].textContent, '48 лет');
  assert.equal(boot('2026-09-05T12:56:01Z').elements['mission-age'].textContent, '49 лет');
  assert.equal(boot('2028-09-05T12:56:01Z').elements['mission-age'].textContent, '51 год');
});
