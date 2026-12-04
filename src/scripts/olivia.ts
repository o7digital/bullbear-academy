export {};
import { languageTags, speechTags, type Locale } from '../i18n/locales';
import { migrateLegacyAssistantMessage } from './chat-identity.mjs';
type Message = { role: 'user' | 'assistant' | 'operator'; content: string; id?: string };
type Lead = { firstName: string; lastName: string; email: string; phone: string; details: string };
type Session = { visitorId: string; consent: boolean; consentAt: string; open: boolean; language: Locale; siteLanguage: Locale; draft: string; messages: Message[];
  lead: Lead; leadOpen: boolean; leadStatus: string; leadSubmissionId: string; leadDismissed: boolean; interest: string; summary: string; contactConsent: boolean };
const emptyLead = (): Lead => ({ firstName: '', lastName: '', email: '', phone: '', details: '' });
const root = document.querySelector<HTMLElement>('[data-olivia]');
if (root) {
  const api = 'https://olivia.o7digitalgroup.com/bullbear-preview';
  const clientCode = 'bullbear';
  const storageKey = 'bullbear:olivia:3.5';
  const siteLanguage = root.dataset.language as Locale;
  const copies = JSON.parse(root.dataset.copy!);
  const panel = root.querySelector<HTMLDialogElement>('.olivia-panel')!;
  const launch = root.querySelector<HTMLButtonElement>('[data-olivia-open]')!;
  const close = root.querySelector<HTMLButtonElement>('[data-olivia-close]')!;
  const log = root.querySelector<HTMLElement>('[data-olivia-log]')!;
  const form = root.querySelector<HTMLFormElement>('[data-olivia-form]')!;
  const input = root.querySelector<HTMLTextAreaElement>('[data-olivia-input]')!;
  const consent = root.querySelector<HTMLInputElement>('[data-olivia-consent]')!;
  const send = root.querySelector<HTMLButtonElement>('[data-olivia-send]')!;
  const reset = root.querySelector<HTMLButtonElement>('[data-olivia-reset]')!;
  const mic = root.querySelector<HTMLButtonElement>('[data-olivia-mic]')!;
  const feedback = root.querySelector<HTMLElement>('[data-olivia-feedback]')!;
  const contact = root.querySelector<HTMLAnchorElement>('[data-olivia-contact]')!;
  const suggestions = [...root.querySelectorAll<HTMLButtonElement>('[data-olivia-prompt]')];
  const leadTemplate = root.querySelector<HTMLTemplateElement>('[data-olivia-lead-template]')!;
  let session: Session = { visitorId: crypto.randomUUID(), consent: false, consentAt: '', open: false, language: siteLanguage, siteLanguage, draft: '', messages: [],
    lead: emptyLead(), leadOpen: false, leadStatus: '', leadSubmissionId: '', leadDismissed: false, interest: '', summary: '', contactConsent: false };
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
    if (saved && /^[a-zA-Z0-9_-]{1,80}$/.test(saved.visitorId) && Array.isArray(saved.messages)) {
      session = { ...session, visitorId: saved.visitorId, consent: saved.consent === true, consentAt: typeof saved.consentAt === 'string' ? saved.consentAt : '', open: saved.open === true,
        language: siteLanguage,
        draft: typeof saved.draft === 'string' ? saved.draft.slice(0, 4000) : '',
        messages: saved.messages.filter((m: Message) => ['user', 'assistant', 'operator'].includes(m?.role) && typeof m.content === 'string' && m.content.trim() && m.content.length <= 12000).slice(-24).map(migrateLegacyAssistantMessage),
        lead: Object.fromEntries(Object.keys(emptyLead()).map(key => [key, typeof saved.lead?.[key] === 'string' ? saved.lead[key].slice(0, key === 'details' ? 4000 : 254) : ''])) as Lead,
        leadOpen: saved.leadOpen === true, leadStatus: saved.leadStatus === 'received' ? 'received' : '',
        leadSubmissionId: typeof saved.leadSubmissionId === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(saved.leadSubmissionId) ? saved.leadSubmissionId : '',
        leadDismissed: saved.leadDismissed === true, contactConsent: saved.contactConsent === true,
        interest: typeof saved.interest === 'string' ? saved.interest.slice(0, 200) : '', summary: typeof saved.summary === 'string' ? saved.summary.slice(0, 4000) : '',
      };
    }
  } catch { /* Session storage is optional. */ }
  let copy = copies[session.language];
  let busy = false;
  let leadBusy = false;
  let leadError = false;
  let polling = false;
  let identity = '';
  let identityExpires = 0;
  let activeRequest: AbortController | undefined;
  let recognition: any;
  let feedbackKey = '';
  function presence(state: 'online' | 'offline' | 'checking') {
    root!.dataset.availability = state;
    const label=root!.querySelector<HTMLElement>('[data-olivia-availability]');
    if(label)label.textContent=copy[state];
  }
  async function checkPresence() {
    try { const response=await fetch(api+'/health',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(10000)});const result=await response.json();presence(response.ok&&result.available===true&&result.version==='3.6.0'?'online':'offline'); }
    catch { presence('offline'); }
  }
  void checkPresence();
  const availabilityTimer=window.setInterval(()=>{if(!document.hidden)void checkPresence();},60000);
  window.addEventListener('pagehide',()=>clearInterval(availabilityTimer));
  function save() { try { sessionStorage.setItem(storageKey, JSON.stringify(session)); } catch { /* Keep chat usable without storage. */ } }
  function status(key = '', error = false) {
    feedbackKey = key;
    feedback.textContent = key ? copy[key] : '';
    feedback.dataset.error = String(error);
  }
  function append(message: Message) {
    const article = document.createElement('article');
    article.className = 'olivia-message'; article.dataset.role = message.role;
    const author = document.createElement('b'); author.textContent = message.role === 'user' ? copy.you : 'Charly';
    const paragraph = document.createElement('p'); paragraph.dir = 'auto';
    // Format only explicit bold and HTTP(S) links; model output never becomes HTML.
    const pattern = /\[[^\]\n]+\]\(https?:\/\/[^\s<>"\)]+\)|https?:\/\/[^\s<>"\]\)]+|\*\*[^*\n]+\*\*/g;
    let end = 0;
    for (const match of message.content.matchAll(pattern)) {
      paragraph.append(document.createTextNode(message.content.slice(end, match.index)));
      if (match[0].startsWith('**')) {
        const strong = document.createElement('strong'); strong.textContent = match[0].slice(2, -2); paragraph.append(strong);
      } else {
        const markdown = match[0].match(/^\[([^\]]+)\]\((https?:\/\/.+)\)$/);
        const link = document.createElement('a');
        link.href = markdown?.[2] || match[0]; link.textContent = markdown?.[1] || match[0];
        link.target = '_blank'; link.rel = 'noopener noreferrer'; paragraph.append(link);
      }
      end = match.index! + match[0].length;
    }
    paragraph.append(document.createTextNode(message.content.slice(end)));
    article.append(author, paragraph); log.append(article);
    log.scrollTop = log.scrollHeight;
  }
  function render() {
    log.replaceChildren(); append({ role: 'assistant', content: copy.greeting }); session.messages.forEach(append);
    root!.querySelector<HTMLElement>('.olivia-suggestions')!.hidden = session.messages.length > 0;
    renderLead();
  }
  function renderLead() {
    log.querySelectorAll('[data-olivia-lead], [data-lead-receipt]').forEach(node => node.remove());
    if (session.leadStatus === 'received') {
      const receipt = document.createElement('p'); receipt.className = 'olivia-lead-receipt'; receipt.dataset.leadReceipt = '';
      receipt.textContent = copy.leadSent; log.append(receipt); return;
    }
    if (!session.leadOpen) return;
    const leadForm = leadTemplate.content.firstElementChild!.cloneNode(true) as HTMLFormElement;
    leadForm.querySelectorAll<HTMLElement>('[data-olivia-text]').forEach(node => { node.textContent = copy[node.dataset.oliviaText!]; });
    for (const key of Object.keys(emptyLead()) as (keyof Lead)[]) {
      const field = leadForm.elements.namedItem(key) as HTMLInputElement | HTMLTextAreaElement;
      field.value = session.lead[key]; field.disabled = leadBusy;
      field.addEventListener('input', () => { field.setCustomValidity(''); session.lead[key] = field.value; save(); });
    }
    const agreement = leadForm.elements.namedItem('contactConsent') as HTMLInputElement;
    agreement.checked = session.contactConsent; agreement.disabled = leadBusy;
    agreement.addEventListener('change', () => { session.contactConsent = agreement.checked; save(); });
    leadForm.querySelector<HTMLElement>('[data-lead-feedback]')!.textContent = leadError ? copy.leadError : '';
    const submit = leadForm.querySelector<HTMLButtonElement>('[type="submit"]')!;
    submit.textContent = leadBusy ? copy.leadSubmitting : copy.leadSubmit;
    submit.disabled = busy || leadBusy || !session.consent;
    const cancel = leadForm.querySelector<HTMLButtonElement>('[data-lead-cancel]')!; cancel.disabled = leadBusy;
    cancel.addEventListener('click', () => { session.leadOpen = false; session.leadDismissed = true; save(); renderLead(); input.focus({ preventScroll: true }); });
    leadForm.addEventListener('submit', async event => {
      event.preventDefault();
      if (busy || leadBusy || !session.consent || !leadForm.reportValidity()) return;
      const phone = leadForm.elements.namedItem('phone') as HTMLInputElement;
      if (!/^[+\d\s().-]+$/.test(phone.value) || !/^\d{8,15}$/.test(phone.value.replace(/\D/g, ''))) {
        phone.setCustomValidity(copy.leadPhoneError); phone.reportValidity(); return;
      }
      session.leadSubmissionId ||= crypto.randomUUID(); save();
      leadBusy = true; leadError = false; renderLead(); controls();
      try {
        await identify();
        const result = await request('/api/widget/leads', 'POST', { clientCode, visitorId: session.visitorId,
          submissionId: session.leadSubmissionId, language: session.language, lead: session.lead, interest: session.interest,
          dataConsent: session.consent, contactConsent: session.contactConsent });
        if (result.received !== true || result.submissionId !== session.leadSubmissionId) throw new Error('Contact request not confirmed');
        if (result.lead) for (const key of Object.keys(emptyLead()) as (keyof Lead)[]) {
          if (typeof result.lead[key] === 'string') session.lead[key] = result.lead[key];
        }
        session.leadStatus = 'received'; session.leadOpen = false;
        session.messages.push({ role: 'user', content: `${copy.leadSubmission}\n${session.lead.firstName} ${session.lead.lastName}\n${session.lead.email}\n${session.lead.phone}\n${session.lead.details}` });
        session.messages = session.messages.slice(-24); save();
      } catch { leadError = true; }
      finally { leadBusy = false; render(); controls(); log.scrollTop = log.scrollHeight; }
    });
    log.append(leadForm);
  }
  function controls() {
    send.disabled = busy || leadBusy;
    reset.disabled = busy || leadBusy; input.readOnly = busy || leadBusy;
    mic.disabled = busy || leadBusy || !session.consent;
    suggestions.forEach(button => button.disabled = busy || leadBusy);
    const leadSubmit = log.querySelector<HTMLButtonElement>('[data-olivia-lead] [type="submit"]');
    if (leadSubmit) leadSubmit.disabled = busy || leadBusy || !session.consent;
    form.setAttribute('aria-busy', String(busy || leadBusy));
  }
  function translate() {
    copy = copies[session.language];
    root!.querySelectorAll<HTMLElement>('[data-olivia-text]').forEach(node => node.textContent = copy[node.dataset.oliviaText!]);
    panel.lang = languageTags[session.language];
    root!.dataset.currentLanguage = session.language;
    launch.setAttribute('aria-label', copy.open); close.setAttribute('aria-label', copy.close);
    input.placeholder = copy.placeholder; input.setAttribute('aria-label', copy.placeholder);
    send.setAttribute('aria-label', copy.send); mic.setAttribute('aria-label', copy.mic);
    status(feedbackKey, feedback.dataset.error === 'true');
    render(); controls();
  }
  function open() {
    if (!panel.open) panel.show();
    session.open = true; save(); launch.setAttribute('aria-expanded', 'true');
    input.focus({ preventScroll: true }); log.scrollTop = log.scrollHeight;
  }
  launch.addEventListener('click', () => panel.open ? panel.close() : open());
  close.addEventListener('click', () => panel.close());
  panel.addEventListener('close', () => { session.open = false; save(); recognition?.stop(); launch.setAttribute('aria-expanded', 'false'); launch.focus({ preventScroll: true }); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && panel.open) { event.preventDefault(); panel.close(); } });
  consent.checked = session.consent; input.value = session.draft;
  consent.addEventListener('change', () => { session.consent = consent.checked; session.consentAt = consent.checked ? new Date().toISOString() : ''; if (!consent.checked) recognition?.stop(); save(); controls(); });
  input.addEventListener('input', () => { session.draft = input.value; save(); input.style.height = '46px'; input.style.height = `${Math.min(input.scrollHeight, 115)}px`; });
  input.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); form.requestSubmit(); } });
  reset.addEventListener('click', () => {
    if (busy || leadBusy) return;
    session.messages = []; session.visitorId = crypto.randomUUID(); session.draft = ''; input.value = ''; contact.hidden = true;
    session.lead = emptyLead(); session.leadOpen = false; session.leadStatus = ''; session.leadSubmissionId = ''; session.leadDismissed = false;
    session.interest = ''; session.summary = ''; session.contactConsent = false; leadError = false;
    status(); save(); render(); input.focus({ preventScroll: true });
  });
  suggestions.forEach(button => button.addEventListener('click', () => { input.value = copy[button.dataset.oliviaPrompt!]; form.requestSubmit(); }));
  async function request(path: string, method = 'GET', payload?: unknown) {
    const controller = new AbortController(); activeRequest = controller;
    const timer = window.setTimeout(() => controller.abort(), 55000);
    try {
      const response = await fetch(api + path, {
        method, headers: { ...(method !== 'GET' ? { 'Content-Type': 'application/json' } : {}), ...(identity && !path.startsWith('/api/widget/identity') ? { 'X-Olivia-Widget-Identity': identity } : {}) },
        ...(payload ? { body: JSON.stringify(payload) } : {}), cache: 'no-store', credentials: 'omit', signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok) { if (response.status === 401) { identity = ''; identityExpires = 0; } throw new Error('Olivia request failed'); }
      return data;
    } finally { window.clearTimeout(timer); if (activeRequest === controller) activeRequest = undefined; }
  }
  async function identify() {
    if (identity && Date.now() < identityExpires) return;
    const data = await request('/api/widget/identity');
    if (data.clientCode !== clientCode || data.version !== '3.6.0' || typeof data.identity !== 'string') throw new Error('Unexpected client');
    identity = data.identity; identityExpires = Date.now() + 50 * 60 * 1000;
  }
  async function sync() {
    if (!panel.open || busy || leadBusy || polling || !session.consent || !session.messages.length || document.hidden) return;
    polling = true;
    try {
      await identify();
      const data = await request('/api/widget/conversations?' + new URLSearchParams({ clientCode, visitorId: session.visitorId }));
      if (data.status === 'manual') status('manual');
      else if (feedbackKey === 'manual') status();
      let changed = false;
      for (const message of data.messages || []) {
        if (message.role === 'operator' && typeof message.id === 'string' && typeof message.content === 'string' && !session.messages.some(m => m.id === message.id)) {
          session.messages.push({ role: 'operator', id: message.id, content: message.content }); changed = true;
        }
      }
      if (changed) { session.messages = session.messages.slice(-24); save(); render(); }
    } catch { /* A polling outage does not interrupt an existing conversation. */ }
    finally { polling = false; }
  }
  form.addEventListener('submit', async event => {
    event.preventDefault(); const message = input.value.trim();
    if (!message || busy || leadBusy) return;
    if (!session.consent) { status('consentRequired', true); consent.focus({ preventScroll: true }); return; }
    recognition?.stop(); busy = true; controls(); status('thinking'); contact.hidden = true;
    session.draft = message; save(); append({ role: 'user', content: message }); input.value = '';
    const language = session.language;
    const metadata = { language, pageUrl: location.href, pageTitle: document.title, pageContent: document.querySelector('main')?.textContent?.replace(/\s+/g, ' ').slice(0, 5000) || '', dataConsent: true, dataConsentAt: session.consentAt, consentVersion: 'bullbear-charly-3.6-2026-12-04',
      academyInterest: session.interest, academyRequestSummary: session.summary, handoffStage: session.leadDismissed ? 'declined' : '' };
    const common = { clientCode, visitorId: session.visitorId, language, source: 'website', metadata };
    try {
      await identify();
      const stored = await request('/api/widget/conversations', 'POST', { ...common, content: message }).catch(() => null);
      if (stored?.conversation?.status === 'manual') {
        session.messages.push({ role: 'user', content: message }); session.draft = ''; save(); status('manual'); return;
      }
      const answer = await request('/api/olivia/chat', 'POST', { ...common, message });
      if (answer.clientCode !== clientCode || answer.version !== '3.6.0' || answer.language !== language || !answer.model || typeof answer.reply !== 'string' || !answer.reply.trim()) throw new Error('Unexpected reply');
      presence('online');
      const previousSummary = session.summary;
      if (typeof answer.academyInterest === 'string') session.interest = answer.academyInterest;
      if (typeof answer.academyRequestSummary === 'string') session.summary = answer.academyRequestSummary;
      if (session.leadStatus !== 'received') {
        session.leadOpen = answer.action === 'show_lead_form';
        if (session.leadOpen) {
          session.leadDismissed = false;
          const values = answer.leadForm?.values || {};
          for (const key of ['firstName', 'lastName', 'email', 'phone'] as const) {
            if (!session.lead[key] && typeof values[key] === 'string') session.lead[key] = values[key];
          }
          if (!session.lead.details || session.lead.details === previousSummary) session.lead.details = answer.leadForm?.initialDetails || session.summary;
        }
      }
      session.messages.push({ role: 'user', content: message }, { role: 'assistant', content: answer.reply });
      session.messages = session.messages.slice(-24); session.draft = ''; save(); render(); status();
      contact.hidden = true;
      await request('/api/widget/conversations', 'PATCH', { ...common, content: answer.reply, model: answer.model }).catch(() => {});
    } catch {
      presence('offline'); render(); input.value = message; status('error', true); contact.hidden = false;
    } finally { busy = false; controls(); if (panel.open) input.focus({ preventScroll: true }); }
  });
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (SpeechRecognition) {
    mic.hidden = false;
    mic.addEventListener('click', () => {
      if (busy || !session.consent) return;
      if (mic.getAttribute('aria-pressed') === 'true') { recognition?.stop(); return; }
      recognition = new SpeechRecognition(); recognition.lang = speechTags[session.language];
      recognition.interimResults = false;
      recognition.onstart = () => { mic.setAttribute('aria-pressed', 'true'); status('listening'); };
      recognition.onend = () => { mic.setAttribute('aria-pressed', 'false'); if (feedbackKey === 'listening') status(); };
      recognition.onerror = () => { mic.setAttribute('aria-pressed', 'false'); status('micError', true); };
      recognition.onresult = (event: any) => { input.value = `${input.value} ${event.results[0][0].transcript}`.trim().slice(0, 4000); session.draft = input.value; save(); };
      try { recognition.start(); } catch { status('micError', true); }
    });
  }
  const pollTimer = window.setInterval(sync, 8000);
  window.addEventListener('pagehide', () => { activeRequest?.abort(); recognition?.stop(); window.clearInterval(pollTimer);  });
  translate(); save(); if (session.open) open();
}
