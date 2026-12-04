(() => {
  let picked = null;
  let autoAttempted = false;
  let observer, timer;
  const panels = '[role="dialog"],[role="tooltip"],.popover,.popup,.glide_overlay,#reference_popup,#popup,.reference-popup';
  const visible = el => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
  const read = el => (el?.value || el?.textContent || '').trim();
  const key = s => s.toLowerCase().replace(/[:*]/g, '').replace(/\s*\/\s*/g, ' / ').replace(/\s+/g, ' ').trim();
  const keys = {latitude:'latitude',longitude:'longitude','time zone':'zone',timezone:'zone',time_zone:'zone',state:'state','state / province':'state',province:'state',country:'country',name:'name',location:'name'};
  function fields(root) {
    const result = {};
    for (const label of root.querySelectorAll('label,dt,th,td,.label-text')) {
      const field = keys[key(read(label))];
      if (!field) continue;
      const group = label.closest('.form-group');
      const cell = label.closest('td,th')?.nextElementSibling;
      const controls = 'input:not([type=hidden]),select,textarea,.form-control-static';
      const value = label.control || (label.htmlFor && root.querySelector('#'+CSS.escape(label.htmlFor))) ||
        cell?.querySelector(controls) || cell || group?.querySelector(controls) || label.nextElementSibling;
      if (read(value)) result[field] = read(value);
    }
    for (const el of root.querySelectorAll('input:not([type=hidden]),select,textarea')) {
      const field = keys[key((el.name || el.id).split('.').pop())];
      if (field && read(el)) result[field] = el.selectedOptions?.[0]?.textContent.trim() || read(el);
    }
    return result;
  }
  document.addEventListener('click', event => {
    if (!event.isTrusted) return;
    const button = event.composedPath().find(el => el.matches?.('a,button,[role=button]'));
    if (!button) return;
    const description = [button.id,button.title,button.getAttribute('aria-label'),button.getAttribute('onclick')].join(' ');
    const group = button.closest('.form-group,[id^="element."]');
    if (!/viewr[._]|reference|preview|show.*record/i.test(description) ||
        !/\blocation\b/i.test(description+' '+(group?.querySelector('label')?.textContent || ''))) return;
    const display = group?.querySelector('input[id^="sys_display."],input:not([type=hidden])') ||
      document.getElementById(button.id.replace(/^viewr\./,'sys_display.'));
    autoAttempted = false;
    picked = {click:crypto.randomUUID(), name:read(display), url:location.href};
    chrome.runtime.sendMessage({type:'picked'});
    observer?.disconnect();
    clearTimeout(timer);
    const before = new Map([...document.querySelectorAll(panels)].filter(visible).map(el => [el,el.innerHTML]));
    function scan() {
      for (const panel of document.querySelectorAll(panels)) {
        if (!visible(panel) || before.get(panel) === panel.innerHTML) continue;
        Object.assign(picked,fields(panel));
      }
    }
    observer = new MutationObserver(scan);
    observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true});
    timer = setTimeout(() => {scan();observer.disconnect()},15000);
  },true);
  function insertNote(text) {
    const editors = [...document.querySelectorAll('textarea')].filter(field => {
      if (!visible(field) || field.disabled || field.readOnly) return false;
      const labels = [field.getAttribute('aria-label'), field.placeholder,
        ...Array.from(field.labels || [], label => label.textContent)];
      const ids = [field.name, field.id].filter(Boolean);
      if (ids.some(id => /(?:^|[._])comments$/i.test(id))) return false;
      return ids.some(id => /(?:^|[._])work_notes$/i.test(id)) ||
        labels.some(label => /^work notes(?:\s*\(internal\))?$/i.test((label || '').trim()));
    });
    if (editors.length !== 1) return 'Open the Work notes editor on this ticket and try again.';
    const field = editors[0];
    if (field.value.trimEnd().split('\n').pop() === text) return 'Already in Work notes.';
    field.value += (field.value && !field.value.endsWith('\n') ? '\n' : '') + text;
    field.dispatchEvent(new Event('input', {bubbles:true}));
    field.dispatchEvent(new Event('change', {bubbles:true}));
    return 'Inserted in Work notes.';
  }
  chrome.runtime.onMessage.addListener((m,s,reply) => {
    if (m.type === 'autoNote' || m.type === 'insertNote') {
      if (!picked || picked.url !== location.href || m.click !== picked.click) return reply(null);
      if (m.type === 'autoNote' && autoAttempted) return reply(null);
      autoAttempted = true;
      return reply(insertNote(m.text));
    }
    if (m.type === 'read') reply(picked?.url === location.href ? picked : null);
  });
})();
