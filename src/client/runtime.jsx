import React from 'react';

const BOOL_ATTR = new Set([
  'disabled', 'checked', 'selected', 'required', 'readOnly', 'multiple',
  'autoFocus', 'hidden', 'open', 'controls', 'loop', 'muted', 'playsInline'
]);

const ATTR_MAP = {
  class: 'className',
  for: 'htmlFor',
  tabindex: 'tabIndex',
  readonly: 'readOnly',
  maxlength: 'maxLength',
  minlength: 'minLength',
  colspan: 'colSpan',
  rowspan: 'rowSpan',
  autocomplete: 'autoComplete',
  autofocus: 'autoFocus',
  inputmode: 'inputMode',
  nomodule: 'noModule',
  novalidate: 'noValidate',
  playsinline: 'playsInline',
  spellcheck: 'spellCheck',
  crossorigin: 'crossOrigin'
};

const EVENT_MAP = {
  onclick: 'onClick',
  oninput: 'onInput',
  onchange: 'onChange',
  onkeydown: 'onKeyDown',
  onkeyup: 'onKeyUp',
  onsubmit: 'onSubmit',
  onfocus: 'onFocus',
  onblur: 'onBlur'
};

function getPath(ctx, path) {
  if (!path) return undefined;
  const parts = path.split('.');
  let cur = ctx;
  for (const p of parts) {
    if (cur == null) return undefined;
    cur = cur[p];
  }
  return cur;
}

function interpolate(str, ctx) {
  if (str == null) return '';
  if (!str.includes('{{')) return str;
  const full = str.match(/^\{\{\s*([^}]+?)\s*\}\}$/);
  if (full) return getPath(ctx, full[1].trim());
  return str.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, p) => {
    const v = getPath(ctx, p.trim());
    if (v == null || v === false) return '';
    if (typeof v === 'function') return '';
    return String(v);
  });
}

function parseStyle(str, ctx) {
  const raw = interpolate(str, ctx);
  if (!raw || typeof raw !== 'string') return undefined;
  const out = {};
  raw.split(';').forEach(part => {
    const i = part.indexOf(':');
    if (i < 0) return;
    const k = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    if (!k) return;
    const camel = k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    out[camel] = v;
  });
  return out;
}

function truthy(v) {
  if (v == null || v === false || v === 0 || v === '') return false;
  if (v === 'false' || v === '0') return false;
  return true;
}

function childCtx(ctx, name, value) {
  const next = Object.create(ctx);
  next[name] = value;
  return next;
}

function nodeKey(item, i) {
  if (item && typeof item === 'object') {
    if (item.id != null) return String(item.id);
    if (item.k != null) return String(item.k);
    if (item.key != null) return String(item.key);
  }
  return String(i);
}

export function compileTemplate(html) {
  const doc = new DOMParser().parseFromString(`<div id="tpl-root">${html}</div>`, 'text/html');
  const root = doc.getElementById('tpl-root');
  return function render(data) {
    const kids = Array.from(root.childNodes).map((n, i) => walk(n, data, i));
    return kids.length === 1 ? kids[0] : React.createElement(React.Fragment, null, ...kids);
  };
}

function walk(node, ctx, idx) {
  if (node.nodeType === Node.TEXT_NODE) {
    const t = interpolate(node.textContent, ctx);
    if (t == null || t === '') return null;
    if (typeof t !== 'string' && typeof t !== 'number') return null;
    return t;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return null;

  const tag = node.tagName.toLowerCase();

  if (tag === 'sc-if') {
    const expr = (node.getAttribute('value') || '').replace(/^\{\{\s*|\s*\}\}$/g, '').trim();
    if (!truthy(getPath(ctx, expr))) return null;
    const kids = Array.from(node.childNodes).map((n, i) => walk(n, ctx, i)).filter(x => x != null);
    return kids.length === 1 ? kids[0] : React.createElement(React.Fragment, { key: idx }, ...kids);
  }

  if (tag === 'sc-for') {
    const listExpr = (node.getAttribute('list') || '').replace(/^\{\{\s*|\s*\}\}$/g, '').trim();
    const as = node.getAttribute('as') || 'item';
    const list = getPath(ctx, listExpr);
    if (!Array.isArray(list) || !list.length) return null;
    return React.createElement(
      React.Fragment,
      { key: 'for-' + idx },
      ...list.map((item, i) => {
        const next = childCtx(ctx, as, item);
        const kids = Array.from(node.childNodes).map((n, j) => walk(n, next, j)).filter(x => x != null);
        const inner = kids.length === 1 ? kids[0] : React.createElement(React.Fragment, null, ...kids);
        return React.createElement(React.Fragment, { key: 'i-' + i + '-' + nodeKey(item, i) }, inner);
      })
    );
  }

  const props = {};
  for (const attr of Array.from(node.attributes)) {
    const name = attr.name;
    const raw = attr.value;
    if (name === 'hint-placeholder-val' || name === 'hint-placeholder-count') continue;

    const low = name.toLowerCase();
    if (EVENT_MAP[low] || low.startsWith('on')) {
      const ev = EVENT_MAP[low] || name;
      const expr = raw.replace(/^\{\{\s*|\s*\}\}$/g, '').trim();
      const fn = getPath(ctx, expr);
      if (typeof fn === 'function') props[ev] = fn;
      continue;
    }

    if (low === 'style') {
      props.style = parseStyle(raw, ctx);
      continue;
    }

    const reactName = ATTR_MAP[low] || (name.startsWith('aria-') || name.startsWith('data-') ? name : name);
    const val = interpolate(raw, ctx);

    if (BOOL_ATTR.has(reactName) || BOOL_ATTR.has(low)) {
      if (truthy(val)) props[reactName] = true;
      continue;
    }

    if (low === 'value') {
      props.value = val == null ? '' : val;
      continue;
    }

    if (val == null || val === false) continue;
    if (typeof val === 'function') continue;
    props[reactName] = val === true ? '' : String(val);
  }

  const children = Array.from(node.childNodes).map((n, i) => walk(n, ctx, i));
  const flat = [];
  const flatten = arr => {
    arr.forEach(x => {
      if (Array.isArray(x)) flatten(x);
      else if (x != null && x !== false) flat.push(x);
    });
  };
  flatten(children);

  try {
    return React.createElement(tag, props, ...flat);
  } catch (e) {
    return React.createElement('div', props, ...flat);
  }
}
