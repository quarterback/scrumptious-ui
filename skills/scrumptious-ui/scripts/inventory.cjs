// Runs inside each frame. Never include control text, values or destinations in the inventory.
async function inventory({ components, facts }) {
  const controls = [];
  const elements = [];
  function visit(root) {
    for (const el of root.querySelectorAll('*')) {
      if (el.shadowRoot) visit(el.shadowRoot);
      if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      elements.push(el);
    }
  }
  visit(document);
  function roleOf(el) {
    const role = el.getAttribute('role')?.split(' ')[0];
    if (
      role &&
      /^(button|link|checkbox|switch|tab|radio|menuitem|menuitemcheckbox|menuitemradio|textbox|combobox|listbox|slider|spinbutton|searchbox|option|treeitem)$/.test(
        role
      )
    )
      return role;
    if (el.matches('a[href],area[href]')) return 'link';
    if (el.matches('button,summary')) return 'button';
    if (el.matches('select')) return el.multiple || el.size > 1 ? 'listbox' : 'combobox';
    if (el.matches('textarea,[contenteditable=true]')) return 'textbox';
    if (!el.matches('input:not([type=hidden])')) return null;
    if (['submit', 'reset', 'image', 'button', 'file', 'color'].includes(el.type)) return 'button';
    return (
      { radio: 'radio', checkbox: 'checkbox', range: 'slider', number: 'spinbutton', search: 'searchbox' }[
        el.type
      ] || 'textbox'
    );
  }
  // Validate selectors even if there are no rendered elements.
  const groups = Object.entries(components);
  for (const selector of [...Object.values(components), ...Object.values(facts)]) document.querySelector(selector);
  const fingerprints = [];
  for (const el of elements) {
    const role = roleOf(el);
    if (!role) continue;
    const label = groups.find(([, selector]) => el.matches(selector))?.[0];
    const selector =
      el.localName +
      (el.id
        ? '#' + CSS.escape(el.id)
        : [...el.classList]
            .slice(0, 2)
            .map((c) => '.' + CSS.escape(c))
            .join(''));
    const box = el.getBoundingClientRect();
    // Match repeated controls without saving the label or URL. A renamed control needs review.
    const words =
      el.getAttribute('aria-label') ||
      el.getAttribute('aria-labelledby') ||
      (el.labels?.length ? [...el.labels].map((l) => l.textContent).join(' ') : '') ||
      (el.matches('input,textarea,select') ? el.name : el.textContent) ||
      '';
    const identity = [words.trim().replace(/\s+/g, ' '), el.getAttribute('href')];
    const bytes = new TextEncoder().encode(JSON.stringify(identity));
    fingerprints.push(
      crypto.subtle
        ? crypto.subtle
            .digest('SHA-256', bytes)
            .then((buffer) => [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join(''))
        : null
    );
    controls.push({
      role,
      component: label || selector,
      example: selector,
      width: Math.round(box.width),
      height: Math.round(box.height),
      disabled: !!el.closest(':disabled,[aria-disabled=true],[inert]'),
      expanded: el.matches('summary') ? el.parentElement.open : el.getAttribute('aria-expanded'),
    });
  }
  // Use the nearest visible instance of each fact. A summary can repeat details further down.
  const positions = Object.entries(facts).map(([name, selector]) => {
    const matches = elements.filter((el) => el.matches(selector));
    const bottom = matches.length
      ? Math.ceil(Math.min(...matches.map((el) => el.getBoundingClientRect().bottom + scrollY)))
      : null;
    return { name, bottom };
  });
  (await Promise.all(fingerprints)).forEach((value, i) => {
    controls[i].fingerprint = value;
  });
  return { controls, positions };
}
module.exports = inventory;
