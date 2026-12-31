import { HI, PATTERNS } from './hindi.js';

const saved = () => { try { return localStorage.getItem('lang'); } catch { return ''; } };
export const LANG = saved() === 'hi' ? 'hi' : 'en';
export const t = text => (LANG === 'hi' && HI[text]) || text;
export function switchLang() {
  try { localStorage.setItem('lang', LANG === 'hi' ? 'en' : 'hi'); } catch { return; }
  window.location.reload(); // reload se wapas English me aana aasaan hai
}

function translate(value) {
  const key = value.trim().replace(/\s+/g, ' ');
  if (!key) return value;
  let out = HI[key];
  if (!out) {
    const found = PATTERNS.find(([re]) => re.test(key));
    if (found) out = found[1](key.match(found[0]));
  }
  return out ? value.replace(value.trim(), () => out) : value;
}

const ATTRS = ['placeholder', 'aria-label', 'title'];
function walk(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    const parent = node.parentElement;
    // bina value wale <option> ka text hi server ko jata hai, use mat badlo
    if (!parent || parent.closest('textarea, script, style, .me') || (parent.tagName === 'OPTION' && !parent.hasAttribute('value'))) return;
    const next = translate(node.nodeValue);
    if (next !== node.nodeValue) node.nodeValue = next;
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  for (const name of ATTRS) {
    const value = node.getAttribute(name);
    if (value) { const next = translate(value); if (next !== value) node.setAttribute(name, next); }
  }
  node.childNodes.forEach(walk);
}

// Hindi chuni ho to screen par jo bhi naya aaye use badalte raho
export function startHindi() {
  if (LANG !== 'hi') return;
  document.documentElement.lang = 'hi';
  walk(document.body);
  new MutationObserver(list => list.forEach(change => {
    if (change.type === 'childList') change.addedNodes.forEach(walk);
    else walk(change.target);
  })).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
