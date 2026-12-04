const el = id => document.getElementById(id);
const selector = el('zone');
function stamp(t,z,opts) {
  return new Intl.DateTimeFormat('en-US',{timeZone:z,...opts}).format(t);
}
function render() {
  const z = selector.value;
  el('result').hidden = !z;
  el('zoneHint').hidden = Boolean(z);
  if (!z) return;
  const now = new Date();
  const clock = {hour:'numeric',minute:'2-digit'};
  const day = {weekday:'short',month:'short',day:'numeric'};
  el('localDay').textContent = stamp(now,z,day);
  el('indiaDay').textContent = stamp(now,india,day);
  el('local').textContent = stamp(now,z,clock);
  el('indian').textContent = stamp(now,india,clock);
  const custom = el('custom').open;
  const pair = schedule(now,z,custom ? el('time').value : '09:00',custom && el('direction').value === 'india');
  el('insert').disabled = el('copy').disabled = Boolean(pair.error);
  if (pair.error) {
    el('pair').textContent = '';
    el('date').textContent = pair.error;
    return;
  }
  el('date').textContent = 'Local '+stamp(pair.instant,z,{dateStyle:'medium'})+' · India '+stamp(pair.instant,india,{dateStyle:'medium'});
  el('pair').textContent = pair.text;
}
async function init() {
  const [tab] = await chrome.tabs.query({active:true,currentWindow:true});
  const id = (await chrome.storage.session.get(String(tab.id)))[tab.id];
  if (!id) return;
  const p = await chrome.tabs.sendMessage(tab.id,{type:'read'},{documentId:id}).catch(()=>null);
  if (!p) return;
  await loadRegions();
  let auto = resolve(p);
  el('place').textContent = [...new Set([p.name,p.state,p.country].filter(Boolean))].join(', ') || 'Location preview';
  selector.add(new Option('Choose a time zone',''));
  for (const z of [...new Set([auto,'UTC',india,...zones].filter(Boolean))].sort()) selector.add(new Option(z.replaceAll('_',' '),z));
  selector.value = auto;
  el('controls').hidden = false;
  el('insert').onclick = async () => {
    render();
    const message = {type:'insertNote', click:p.click, text:el('pair').textContent};
    const result = await chrome.tabs.sendMessage(tab.id,message,{documentId:id}).catch(() => null);
    el('feedback').textContent = result || 'Reopen Location on the current ticket.';
  };
  async function insertDefault() {
    if (!selector.value) return;
    const message = {type:'autoNote', click:p.click, text:schedule(new Date(),selector.value).text};
    const result = await chrome.tabs.sendMessage(tab.id,message,{documentId:id}).catch(()=>null);
    if (result) el('feedback').textContent = result;
  }
  insertDefault();
  let manual = false;
  selector.onchange = () => {manual = true;el('feedback').textContent='';render();insertDefault()};
  // A reference preview can finish loading after the toolbar popup opens.
  const refresh = setInterval(async () => {
    const updated = await chrome.tabs.sendMessage(tab.id,{type:'read'},{documentId:id}).catch(()=>null);
    if (!updated) return;
    el('place').textContent = [...new Set([updated.name,updated.state,updated.country].filter(Boolean))].join(', ') || 'Location preview';
    const resolved = resolve(updated);
    if (!manual && resolved !== auto) {
      auto = resolved;
      if (auto && !Array.from(selector.options).some(option => option.value === auto)) selector.add(new Option(auto,auto));
      selector.value = auto;
      render();
      insertDefault();
    }
  },500);
  setTimeout(() => clearInterval(refresh),15000);
  render();
  setInterval(render,1000);
}
el('copy').onclick = async () => {
  render();
  try {await navigator.clipboard.writeText(el('pair').textContent);el('feedback').textContent='Copied'}
  catch {el('feedback').textContent='Select the time pair above and copy it manually.'}
};
for (const id of ['time','direction','custom']) {
  el(id).addEventListener(id === 'custom' ? 'toggle' : 'input', () => {el('feedback').textContent='';render()});
}
init();
