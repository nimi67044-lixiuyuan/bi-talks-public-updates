(function installGoogleVoiceTranslation() {
  if(!document.documentElement){document.addEventListener('DOMContentLoaded',installGoogleVoiceTranslation,{once:true});return;}
  if (location.hostname !== 'voice.google.com' || location.protocol !== 'https:') return;
  if (window.__biTalksGoogleVoiceTranslationInstalled) return;
  window.__biTalksGoogleVoiceTranslationInstalled = true;

  const state = {
    sequence: 0,
    scheduled: false,
    pending: new Map(),
    outgoingPending: null,
    outgoingAttempt: null,
    composing: false,
    allowProgrammaticSend: false,
    unreadScheduled: false,
    lastUnread: -1,
    lastUnreadReport: '',
    lastTrustedUnreadInteraction: 0,
    trustedUnreadCeiling: undefined,
    unreadCandidate: -1,
    unreadCandidateSince: 0,
    unreadStabilityTimer: undefined,
    preferences: { enabled: true, color: '#d8ff00', size: 15 }
  };
  const translationSelector = '[data-bi-talks-google-voice-translation="true"]';
  const hanPattern = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;
  const observedRoots = new WeakSet();
  const translationCache = new Map();
  const composerSelector = 'textarea[aria-label*="message" i],textarea[placeholder*="message" i],textarea[aria-label*="消息"],textarea[placeholder*="消息"],[contenteditable="true"][role="textbox"][aria-label*="message" i],[contenteditable="true"][role="textbox"][aria-label*="消息"]';

  function roots() {
    const result = [document];
    for (let index = 0; index < result.length; index += 1) {
      const root = result[index];
      root.querySelectorAll('*').forEach((element) => {
        if (element.shadowRoot && !result.includes(element.shadowRoot)) result.push(element.shadowRoot);
      });
    }
    return result;
  }

  function queryAll(selector) {
    const result = [];
    roots().forEach((root) => result.push(...root.querySelectorAll(selector)));
    return result;
  }

  function visibleRect(element) {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return null;
    if (rect.width < 18 || rect.height < 16 || rect.bottom <= 0 || rect.top >= innerHeight) return null;
    return rect;
  }

  function composerRect() {
    const candidates = queryAll('textarea,input[type="text"],input[type="search"],input:not([type]),[contenteditable="true"],[role="textbox"]')
      .map((element) => ({ element, rect: visibleRect(element) }))
      .filter((entry) => entry.rect && entry.rect.top > innerHeight * 0.55);
    candidates.sort((left, right) => right.rect.bottom - left.rect.bottom);
    return candidates[0]?.rect || {
      left: innerWidth * 0.42,
      top: innerHeight - 72,
      right: innerWidth - 12,
      bottom: innerHeight - 12,
      width: innerWidth * 0.56,
      height: 60
    };
  }

  function composerFromTarget(target) {
    if (!(target instanceof Element)) return null;
    const element = target.closest(composerSelector);
    if (!(element instanceof HTMLElement) || element.closest('[role="search"],nav,[role="dialog"]')) return null;
    return visibleRect(element) ? element : null;
  }

  function findComposer() {
    return queryAll(composerSelector).find(element => composerFromTarget(element)) || null;
  }
  function composerText(composer) {
    if (composer instanceof HTMLInputElement || composer instanceof HTMLTextAreaElement) return composer.value.trim();
    return (composer.innerText || composer.textContent || '').replace(/\u00a0/g, ' ').trim();
  }

  let outgoingStatusTimer;

  function showOutgoingStatus(message, tone = 'progress', duration = 0) {
    const id = 'bi-talks-google-voice-outgoing-status';
    let status = document.getElementById(id);
    if (!status) {
      status = document.createElement('div');
      status.id = id;
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      status.dataset.biTalksGoogleVoiceUi = 'true';
      Object.assign(status.style, {
        position: 'fixed', zIndex: '2147483647', right: '22px', bottom: '76px',
        maxWidth: 'min(320px, calc(100vw - 44px))', padding: '9px 13px', borderRadius: '9px',
        boxShadow: '0 8px 26px rgba(0,0,0,.32)', font: '600 13px/1.35 system-ui, sans-serif',
        color: '#fff', pointerEvents: 'none', transition: 'opacity .16s ease'
      });
      document.body?.appendChild(status);
    }
    status.textContent = message;
    status.style.background = tone === 'success' ? '#137333' : tone === 'error' ? '#b3261e' : '#365fc9';
    status.style.opacity = '1';
    if (outgoingStatusTimer) clearTimeout(outgoingStatusTimer);
    if (duration > 0) {
      outgoingStatusTimer = setTimeout(() => {
        status?.remove();
        outgoingStatusTimer = undefined;
      }, duration);
    }
  }

  function setComposerText(composer, text) {
    composer.focus();
    if (composer instanceof HTMLTextAreaElement || composer instanceof HTMLInputElement) {
      const prototype = composer instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
      if (setter) setter.call(composer, text);
      else composer.value = text;
    } else {
      composer.textContent = text;
    }
    try {
      composer.dispatchEvent(new InputEvent('input', {
        bubbles: true,
        composed: true,
        inputType: 'insertText',
        data: text
      }));
    } catch {
      composer.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    }
    composer.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }

  function buttonLabel(button) {
    return [
      button.getAttribute('aria-label'),
      button.getAttribute('title'),
      button.getAttribute('data-tooltip'),
      button.textContent
    ].filter(Boolean).join(' ').trim();
  }

  function isSendButton(button, composer) {
    if (!(button instanceof HTMLElement) || !composer) return false;
    const buttonRect = visibleRect(button);
    const inputRect = visibleRect(composer);
    if (!buttonRect || !inputRect) return false;
    const label = buttonLabel(button);
    if (/^(?:send\b|发送)/i.test(label)) return buttonRect.top >= inputRect.top - 90 && buttonRect.bottom <= inputRect.bottom + 90;
    return false;
  }

  function findSendButton(composer) {
    const candidates = queryAll('button,[role="button"]')
      .filter((element) => isSendButton(element, composer));
    candidates.sort((left, right) => {
      const leftLabel = /\b(?:send|submit)\b|发送/i.test(buttonLabel(left)) ? 1 : 0;
      const rightLabel = /\b(?:send|submit)\b|发送/i.test(buttonLabel(right)) ? 1 : 0;
      return rightLabel - leftLabel;
    });
    return candidates[0] instanceof HTMLElement ? candidates[0] : null;
  }

  function sendTranslatedComposer() { return false; }

  window.__biTalksGoogleVoiceCanSend = id => {
    const attempt = state.outgoingAttempt;
    const active = document.activeElement;
    return Boolean(attempt && attempt.id === id && preferencesEnabled() && location.href === attempt.url && composerFromTarget(attempt.composer) && composerText(attempt.composer) === attempt.translated && (active === attempt.composer || attempt.composer.contains(active)));
  };
  function preferencesEnabled() { return state.preferences.enabled && location.hostname === 'voice.google.com'; }
  window.__biTalksGoogleVoiceSendResult = (id, dispatched) => {
    const attempt = state.outgoingAttempt;
    if (!attempt || attempt.id !== id) return;
    clearTimeout(attempt.timer);
    state.outgoingAttempt = null;
    state.allowProgrammaticSend = false;
    showOutgoingStatus(dispatched ? '已触发发送，请查看 Google Voice 的消息发送状态。' : '未能确认发送，请检查输入框和消息状态后重试。', dispatched ? 'progress' : 'error', 3500);
  };

  function requestOutgoingTranslation(composer) {
    if (!preferencesEnabled() || !composerFromTarget(composer)) return false;
    const text = composerText(composer);
    if (!text || !hanPattern.test(text)) return false;
    if (state.outgoingPending) return true;
    const id = 'gvs' + Date.now().toString(36) + (++state.sequence).toString(36);
    const request = { kind: 'outgoing', composer, text, url: location.href };
    state.outgoingPending = request;
    state.pending.set(id, request);
    request.timer = setTimeout(() => window.__biTalksGoogleVoiceTranslationError(id), 45000);
    showOutgoingStatus('正在翻译中…');
    try { window.chrome.webview.postMessage('translate\t' + id + '\ten\t' + btoa(unescape(encodeURIComponent(text)))); }
    catch { window.__biTalksGoogleVoiceTranslationError(id); }
    return true;
  }
  function backgroundIsVisible(style) {
    const value = style.backgroundColor || '';
    if (!value || value === 'transparent') return false;
    const alpha = value.match(/rgba?\([^)]*(?:,|\/)\s*([\d.]+)\s*\)$/i);
    return !alpha || Number(alpha[1]) > 0.08;
  }

  function radius(style) {
    return Math.max(
      Number.parseFloat(style.borderTopLeftRadius) || 0,
      Number.parseFloat(style.borderTopRightRadius) || 0,
      Number.parseFloat(style.borderBottomLeftRadius) || 0,
      Number.parseFloat(style.borderBottomRightRadius) || 0
    );
  }

  function originalText(bubble) {
    const clone = bubble.cloneNode(true);
    clone.querySelectorAll(translationSelector).forEach((node) => node.remove());
    return (clone.innerText || clone.textContent || '')
      .replace(/\u00a0/g, ' ')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function likelyMessageBubble(element, rect, composer) {
    if (!(element instanceof HTMLElement)) return false;
    if (element.matches('button,input,textarea,[role="button"],[role="menuitem"],[role="tab"],[role="textbox"]')) return false;
    if (element.closest('header,nav,[role="navigation"],[role="dialog"],[role="menu"]')) return false;
    if (rect.top < 95 || rect.bottom >= composer.top + 3) return false;
    if (rect.left < Math.max(composer.left - 90, innerWidth * 0.39)) return false;
    if (rect.width > innerWidth * 0.76 || rect.height > Math.max(520, innerHeight * 0.7)) return false;
    const style = getComputedStyle(element);
    if (!backgroundIsVisible(style) || radius(style) < 8) return false;
    const text = originalText(element);
    if (!text || text.length > 6000) return false;
    if (/^(?:\d{1,2}:\d{2}\s*(?:AM|PM)?|(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun).*)$/i.test(text)) return false;
    return true;
  }

  function findBubbles() {
    const explicit = queryAll('.message-row .subject-content-container.bubble')
      .filter((element) => element instanceof HTMLElement && visibleRect(element) && originalText(element));
    if (explicit.length) return explicit;

    const composer = composerRect();
    const fallback = [];
    queryAll('.message-row .bubble').forEach((element) => {
      const rect = visibleRect(element);
      if (!rect || !likelyMessageBubble(element, rect, composer)) return;
      fallback.push(element);
    });
    return fallback;
  }

  function applyTranslation(bubble, translated, sourceKey) {
    if (!bubble.isConnected || !state.preferences.enabled) return false;
    const currentText = originalText(bubble);
    if (currentText !== sourceKey) return false;
    let node = bubble.querySelector(translationSelector);
    if (!(node instanceof HTMLElement)) {
      node = document.createElement('div');
      node.dataset.biTalksGoogleVoiceTranslation = 'true';
      node.style.boxSizing = 'border-box';
      node.style.display = 'block';
      node.style.flex = '0 0 100%';
      node.style.width = '100%';
      node.style.maxWidth = '100%';
      node.style.marginTop = '6px';
      node.style.padding = '6px 8px';
      node.style.borderTop = '1px solid rgba(255,255,255,.18)';
      node.style.borderRadius = '7px';
      node.style.background = 'rgba(0,0,0,.84)';
      node.style.lineHeight = '1.35';
      node.style.whiteSpace = 'pre-wrap';
      node.style.overflowWrap = 'anywhere';
      node.style.userSelect = 'text';
      const bubbleStyle = getComputedStyle(bubble);
      if (bubbleStyle.display === 'flex' || bubbleStyle.display === 'inline-flex') bubble.style.flexWrap = 'wrap';
      bubble.appendChild(node);
    }
    node.style.color = state.preferences.color;
    node.style.fontSize = `${state.preferences.size}px`;
    if (node.textContent !== translated) node.textContent = translated;
    bubble.dataset.biTalksGoogleVoiceSource = sourceKey;
    bubble.dataset.biTalksGoogleVoiceState = 'done';
    return true;
  }

  function requestTranslation(bubble) {
    if (!state.preferences.enabled) return;
    const cachedText = originalText(bubble);
    if (translationCache.has(cachedText)) { applyTranslation(bubble, translationCache.get(cachedText), cachedText); return; }
    if (Number(bubble.dataset.biTalksRetryAfter || 0) > Date.now()) return;
    if (Number(bubble.dataset.biTalksFailures || 0) >= 3) return;
    if (Array.from(state.pending.values()).filter(request => request.kind === 'incoming').length >= 2) return;
    const text = originalText(bubble);
    if (!/\p{L}/u.test(text) || /^(?:this message was deleted|message deleted|删除了此消息|这条消息已删除|photo|video|sticker)[.!。]?$/iu.test(text)) return;
    if (bubble.dataset.biTalksGoogleVoiceState === 'pending' && bubble.dataset.biTalksGoogleVoiceSource === text) return;
    if (bubble.dataset.biTalksGoogleVoiceState === 'done' && bubble.dataset.biTalksGoogleVoiceSource === text && bubble.querySelector(translationSelector)) return;
    const id = `gv${Date.now().toString(36)}${(++state.sequence).toString(36)}`;
    bubble.dataset.biTalksGoogleVoiceState = 'pending';
    bubble.dataset.biTalksGoogleVoiceSource = text;
    state.pending.set(id, { kind: 'incoming', bubble, text, timer: setTimeout(() => window.__biTalksGoogleVoiceTranslationError(id), 45000) });
    applyTranslation(bubble, '正在翻译…', text);
    bubble.dataset.biTalksGoogleVoiceState = 'pending';
    const target = hanPattern.test(text) && !/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(text) ? 'en' : 'zh';
    const encoded = btoa(unescape(encodeURIComponent(text)));
    window.chrome.webview.postMessage(`translate\t${id}\t${target}\t${encoded}`);
  }

  function unreadValue(text) {
    const normalized = String(text || '').replace(/\s+/g, ' ').trim();
    const match = normalized.match(/(\d{1,4})\s*(?:unread|new)\s*(?:messages?|conversations?)?/i)
      || normalized.match(/(?:unread|new)\s*(\d{1,4})/i)
      || normalized.match(/(\d{1,4})\s*条(?:未读|新)消息/u)
      || normalized.match(/^[([]?(\d{1,4})[)\]]?$/);
    const value = Number(match?.[1] || 0);
    return Number.isFinite(value) ? Math.min(999, Math.max(0, Math.round(value))) : 0;
  }

  function titleUnreadCount() {
    const title = String(document.title || '').replace(/\s+/g, ' ').trim();
    const match = title.match(/^\((\d{1,4})\)\s*/)
      || title.match(/^\[(\d{1,4})\]\s*/)
      || title.match(/^(\d{1,4})\s+(?:unread|new)\b/i)
      || title.match(/(?:unread|new)\s+(\d{1,4})\b/i);
    return Math.min(999, Math.max(0, Number(match?.[1] || 0)));
  }

  function domUnreadCount() {
    const rowCounts = new Map();
    queryAll('[aria-label*="unread" i],[aria-label*="new message" i],[data-unread="true"],[data-is-unread="true"],[class~="unread"],[class*="unread-badge" i]')
      .forEach((marker) => {
        if (!(marker instanceof HTMLElement) || marker.closest('[data-bi-talks-google-voice-ui],[data-bi-talks-google-voice-translation]')) return;
        const rect = visibleRect(marker);
        if (!rect || rect.left > innerWidth * 0.52) return;
        const row = marker.closest('[role="listitem"],[role="row"],li,[data-thread-id],[class*="conversation" i]');
        // Google Voice also exposes page-level "Unread" controls. They are
        // filters/actions rather than unread conversations and must never
        // create an account badge on their own.
        if (!row) return;
        const signature = [marker.getAttribute('aria-label'), marker.getAttribute('title'), marker.textContent].filter(Boolean).join(' ');
        const value = unreadValue(signature) || 1;
        rowCounts.set(row, Math.max(rowCounts.get(row) || 0, value));
      });
    const rowTotal = [...rowCounts.values()].reduce((sum, value) => sum + value, 0);
    return Math.min(999, rowTotal);
  }

  function reportUnread() {
    if (window.__biTalksUnifiedUnreadInstalled) return;
    if (!location.hostname.endsWith('voice.google.com')) return;
    const now = Date.now();
    const titleCount = titleUnreadCount();
    const domCount = domUnreadCount();
    const trustedWindow = now - state.lastTrustedUnreadInteraction < 3500;
    if (!trustedWindow) state.trustedUnreadCeiling = undefined;
    const rawCount = Math.max(titleCount, domCount);
    const count = trustedWindow && state.trustedUnreadCeiling !== undefined
      ? Math.min(rawCount, state.trustedUnreadCeiling)
      : rawCount;
    if (count !== state.unreadCandidate) {
      state.unreadCandidate = count;
      state.unreadCandidateSince = now;
      if (state.unreadStabilityTimer) clearTimeout(state.unreadStabilityTimer);
      state.unreadStabilityTimer = undefined;
    }
    const stableFor = state.lastUnread < 0 ? 700
      : count < state.lastUnread ? (trustedWindow ? 80 : 650)
        : count > state.lastUnread ? 220 : 0;
    const remaining = stableFor - (now - state.unreadCandidateSince);
    if (remaining > 0) {
      if (!state.unreadStabilityTimer) {
        state.unreadStabilityTimer = setTimeout(() => {
          state.unreadStabilityTimer = undefined;
          reportUnread();
        }, remaining + 20);
      }
      return;
    }
    if (state.unreadStabilityTimer) clearTimeout(state.unreadStabilityTimer);
    state.unreadStabilityTimer = undefined;
    const trustedDecrease = state.lastUnread >= 0 && count < state.lastUnread && trustedWindow;
    const key = `${titleCount}:${domCount}:${count}:${trustedDecrease}`;
    if (key === state.lastUnreadReport) return;
    state.lastUnreadReport = key;
    state.lastUnread = count;
    window.chrome.webview.postMessage(`unread\t${count}\t${trustedDecrease ? 'true' : 'false'}`);
  }

  function scheduleUnread() {
    if (state.unreadScheduled) return;
    state.unreadScheduled = true;
    setTimeout(() => {
      state.unreadScheduled = false;
      reportUnread();
    }, 120);
  }

  function scan() {
    state.scheduled = false;
    if (!state.preferences.enabled || document.visibilityState !== 'visible' || !location.hostname.endsWith('voice.google.com')) return;
    const bubbles = findBubbles();
    for (const [id, request] of state.pending) {
      if (request.kind === 'incoming' && (!request.bubble.isConnected || originalText(request.bubble) !== request.text)) { clearTimeout(request.timer); state.pending.delete(id); }
    }
    bubbles.sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom).forEach(requestTranslation);
  }

  function scheduleScan() {
    if (state.scheduled) return;
    state.scheduled = true;
    setTimeout(scan, 220);
  }

  function observeRoots() {
    roots().forEach((root) => {
      if (observedRoots.has(root)) return;
      observedRoots.add(root);
      new MutationObserver(() => {
        observeRoots();
        scheduleScan();
        scheduleUnread();
      }).observe(root, { childList: true, subtree: true });
    });
  }

  window.__biTalksGoogleVoiceTranslationResult = (id, encoded, partial = false) => {
    if (id==="gvOpenThread") { window.__biVoiceOpen?.(atob(encoded)); return; }
    const request = state.pending.get(id);
    if (partial || !request) return;
    let translated;
    try { translated = decodeURIComponent(escape(atob(encoded))).trim(); } catch { window.__biTalksGoogleVoiceTranslationError(id); return; }
    if (!translated) { window.__biTalksGoogleVoiceTranslationError(id); return; }
    clearTimeout(request.timer); state.pending.delete(id); scheduleScan();
    if (request.kind === 'outgoing') {
      if (state.outgoingPending === request) state.outgoingPending = null;
      if (!sendTranslatedComposer(request.composer, translated, request.text, request.url))
        showOutgoingStatus('输入内容或聊天已变化，未自动发送。', 'progress', 2600);
      return;
    }
    translationCache.set(request.text, translated);
    if (translationCache.size > 2000) translationCache.delete(translationCache.keys().next().value);
    if (originalText(request.bubble) === request.text) {
      request.bubble.dataset.biTalksFailures = '0';
      applyTranslation(request.bubble, translated, request.text);
    }
  };
  window.__biTalksGoogleVoiceTranslationError = (id) => {
    const request = state.pending.get(id);
    clearTimeout(request?.timer);
    state.pending.delete(id);
    if (request?.kind === 'outgoing') {
      if (state.outgoingPending === request) state.outgoingPending = null;
      showOutgoingStatus('翻译失败，消息未发送。', 'error', 2600);
    } else if (request?.bubble && originalText(request.bubble) === request.text) {
      request.bubble.dataset.biTalksGoogleVoiceState = '';
      request.bubble.querySelector(translationSelector)?.remove();
      const failures = Number(request.bubble.dataset.biTalksFailures || 0) + 1;
      request.bubble.dataset.biTalksFailures = String(failures);
      request.bubble.dataset.biTalksRetryAfter = String(Date.now() + 10000 * failures);
      if (failures >= 3) {
        applyTranslation(request.bubble, '翻译失败，点击重试', request.text);
        const node = request.bubble.querySelector(translationSelector);
        if (node) { node.style.cursor = 'pointer'; node.onclick = () => { node.remove(); request.bubble.dataset.biTalksFailures = '0'; request.bubble.dataset.biTalksRetryAfter = '0'; request.bubble.dataset.biTalksGoogleVoiceState = ''; scheduleScan(); }; }
      }
    }
  };


  const installTwoStepTranslation = function installTwoStepTranslation(options) {
  (function installReview(options) {
  if (document.getElementById('bi-translation-review-anchor')) return;
  const anchor = document.createElement('div');
  anchor.id = 'bi-translation-review-anchor';
  document.documentElement.append(anchor);
  const root = anchor.attachShadow({mode:'closed'});
  const style = document.createElement('style');
  style.textContent = ':host{all:initial}section{position:fixed;z-index:2147483647;right:18px;bottom:76px;max-width:min(430px,85vw);max-height:60vh;overflow:auto;background:#172131;color:white;font:14px/1.5 system-ui;padding:10px;border-radius:8px;box-shadow:0 4px 20px #0005}button,select{font:inherit;margin:2px;padding:3px 8px;cursor:pointer}p{white-space:pre-wrap;overflow-wrap:anywhere;margin:6px}';
  root.append(style);
  let panel, revision = 0;
  const close = () => { revision++; panel?.remove(); panel = undefined; };
  const chatKey = () => {
    const wa = document.querySelector('#main [data-id*="@"]')?.getAttribute('data-id')?.match(/^(?:true|false)_([^_]+)_/);
    const selected = document.querySelector('[aria-selected=true][data-conversation-id],[aria-current=true][data-peer-id]');
    const id = wa?.[1] || selected?.getAttribute('data-conversation-id') || selected?.getAttribute('data-peer-id') ||
      (location.hash.length > 1 ? location.hash : /\/(?:room|space|messages|conversation)\/[^/]+/i.test(location.pathname) ? location.pathname : '');
    return id ? 'bi-review-language:'+options.platform+':'+id : '';
  };
  const preferred=()=>{try{return localStorage.getItem(chatKey())||'auto';}catch{return 'auto';}};
  window.__biReviewSourceLanguage=preferred;
  const add = (tag, label) => { const n=document.createElement(tag); n.textContent=label;panel.append(n);return n; };
  document.addEventListener('pointerup', e => {
    if (e.composedPath().includes(anchor)) return;
    close();
    if (!options.enabled() || e.target?.closest?.('input,textarea,[contenteditable=true]')) return;
    const sel = document.getSelection(), source = sel?.toString().trim();
    if (!source || source.length>12000 || !/\p{L}/u.test(source)) return;
    const key=chatKey(), focus=sel.focusNode, url=location.href;
    const valid=()=>focus?.isConnected && location.href===url && chatKey()===key && options.enabled();
    panel=document.createElement('section');root.append(panel);
    const open=add('button','对照翻译'), cancel=add('button','关闭');cancel.onclick=close;
    open.onpointerdown=e=>e.preventDefault();
    open.onclick=()=>{
      if(!valid()){close();return;}
      open.remove();
      const lang=add('select','');lang.setAttribute('aria-label','原文语言');
      for(const [id,name] of Object.entries({auto:'自动识别',en:'英语',es:'西班牙语',fr:'法语',de:'德语',pt:'葡萄牙语',ru:'俄语',ja:'日语',ko:'韩语',ar:'阿拉伯语',zh:'中文'})){const opt=document.createElement('option');opt.value=id;opt.textContent=name;lang.append(opt);}
      try{lang.value=(key && localStorage.getItem(key))||'auto';}catch{}
      const retry=add('button','重新翻译');add('p','原文 · '+source);
      const result=add('p','');result.setAttribute('role','status');
      const run=async()=>{
        if(!valid()){close();return;}
        const seq=++revision;result.textContent='正在翻译…';
        try{const value=await options.translate('__BI_REVIEW_ZH_V1__'+JSON.stringify([source,lang.value]));
          if(seq===revision && valid())result.textContent='译文 · '+value;
        }catch{if(seq===revision)result.textContent='翻译失败，可点击重新翻译。';}
      };
      lang.onchange=()=>{try{if(key)localStorage.setItem(key,lang.value);}catch{}void run();};
      retry.onclick=run;void run();
    };
  });
  document.addEventListener('selectionchange',()=>{if(panel && !document.getSelection()?.toString() && !root.activeElement && panel.querySelector('button')?.textContent==='对照翻译')close();});
  window.addEventListener('hashchange', close);
})(options);
  const version = options.platform === 'telegram' ? 'two-step-context-v12' : 'two-step-han-v13';
  const old = window.__biTalksTwoStepTranslation;
  if (old?.version === version) return old;
  old?.destroy();
  const abort = new AbortController();
  const drafts = new Map();
  let composing = false, enterHeld = false, blockEnterCycle = false, pointerBlocked = false;
  let sequence = 0, statusTimer, statusEditor;
  const positionStatus = () => {
    const node=document.getElementById('bi-talks-two-step-status');
    if(!node || !statusEditor?.isConnected)return;
    const rect=statusEditor.getBoundingClientRect();
    node.style.left=(rect.left+rect.width/2)+'px';
    node.style.top=(rect.top-10)+'px';
    node.style.maxWidth=Math.max(80,rect.width-16)+'px';
  };
  const statusResizeObserver=new ResizeObserver(positionStatus);
  const sendTimers = new Set();
  const emptyAfterSend = editor => !editor.isConnected || !textOf(editor).replace(/[\s\u200b\u200c\u200d\ufeff]/gu,'');
  const clearStatus = () => { clearTimeout(statusTimer); statusResizeObserver.disconnect();statusEditor=undefined; document.getElementById('bi-talks-two-step-status')?.remove(); };
  const normalize = text => String(text || '').replace(/\r\n?/g, '\n');
  const textOf = editor => {
    if ('value' in editor) return normalize(editor.value);
    const inline = node => {
      if (node.nodeType === 3) return node.nodeValue;
      if (node.nodeType !== 1) return '';
      if (node.tagName === 'BR') return '\n';
      if (node.tagName === 'IMG') return node.getAttribute('alt') || '';
      return [...node.childNodes].map(inline).join('');
    };
    const blocks = [...editor.childNodes];
    if (blocks.length && blocks.every(n => n.nodeType === 1 && /^(P|DIV|LI)$/.test(n.tagName))) {
      return normalize(blocks.map(block => {
        if (block.childNodes.length === 1 && block.firstChild.nodeName === 'BR') return '';
        return inline(block);
      }).join('\n'));
    }
    return normalize(inline(editor));
  };
  // English letters plus numbers, punctuation, whitespace and emoji need no translation.
  const isEnglish = text => /[A-Za-z]/u.test(text) && !/[^\p{Script=Latin}\p{Number}\p{Punctuation}\p{Symbol}\p{Separator}\p{Mark}\s\u200d\ufe0f]/u.test(text);
  const translatePreservingLayout = async (source, valid) => {
    if(!valid())throw Error('输入内容或聊天已变化');
    const result=await options.translate('__BITALKS_LAYOUT_CONTEXT_V2__'+JSON.stringify(source),valid);
    if(!valid())throw Error('输入内容或聊天已变化');
    return String(result);
  };
  const suppress = event => { event.preventDefault(); event.stopImmediatePropagation(); event.stopPropagation(); };
  const origin = event => event.composedPath?.().find(item => item instanceof Element) || event.target;
  const visible = editor => editor.isConnected && editor.getBoundingClientRect().width > 0 && editor.getBoundingClientRect().height > 0;
  const editorFor = element => {
    if (!(element instanceof Element)) return null;
    const editor = element.closest('textarea,input,[contenteditable="true"],[contenteditable="plaintext-only"],[role="textbox"]');
    if (!editor || !visible(editor)) return null;
    const label = [editor.getAttribute('aria-label'),editor.getAttribute('placeholder'),editor.getAttribute('data-testid'),editor.className,editor.id].join(' ');
    if (/search|password|email|username|搜索|查找|密码|账号|用户名|备注/i.test(label)) return null;
    if (editor.matches('input') && !/message|caption|消息|说明/i.test(label)) return null;
    if (options.platform === 'whatsapp' && !editor.closest('#main,[role="dialog"],[data-animate-modal-popup="true"],[data-testid*="media" i],[class*="caption" i]')) return null;
    if (options.platform === 'signal' && !editor.closest('[class*="Composition" i],[class*="composer" i],[class*="caption" i],[role="dialog"],[class*="attachment" i]') && !/message|消息|caption|说明|compose/i.test(label)) return null;
    if (options.platform === 'telegram' && !editor.closest('.chat-input,.input-message-container,[class*="composer" i],[class*="caption" i],[class*="popup" i]') && !/message|caption|消息|说明/i.test(label)) return null;
    if (options.platform === 'zoom' && !editor.closest('[class*="chat" i],[role="dialog"]') && !/message|chat|消息|聊天/i.test(label)) return null;
    if (/^google/.test(options.platform) && !/message|消息|caption|说明/i.test(label) && !editor.matches('[contenteditable="true"][role="textbox"],[g_editable="true"]')) return null;
    return editor;
  };
  const sendControl = element => {
    const button = element?.closest?.('button,[role="button"],input[type="submit"]');
    if (!button) return null;
    const icon = button.querySelector('[data-icon],[data-testid]');
    const label = [button.getAttribute('aria-label'),button.getAttribute('title'),button.getAttribute('data-testid'),button.getAttribute('data-tooltip'),button.className,icon?.getAttribute('data-icon'),icon?.getAttribute('data-testid'),button.textContent].join(' ');
    return /(?:^|[\s_-])send(?:$|[\s_-])|sendbutton|sendmessage|发送/i.test(label) && !/schedule|定时/i.test(label) ? button : null;
  };
  const activeEditor = button => {
    const focused = editorFor(document.activeElement);
    if (focused) return focused;
    const editors = [...document.querySelectorAll('textarea,[contenteditable="true"],[contenteditable="plaintext-only"],[role="textbox"]')].map(editorFor).filter(Boolean);
    if (!button) return editors.length === 1 ? editors[0] : null;
    const rect = button.getBoundingClientRect();
    return editors.sort((a,b) => Math.abs(a.getBoundingClientRect().bottom-rect.bottom)-Math.abs(b.getBoundingClientRect().bottom-rect.bottom))[0] || null;
  };
  const context = editor => {
    const scope = editor.closest('[data-conversation-id],[data-peer-id],[data-thread-id],[data-space-id]');
    const header = document.querySelector('#main header,.module-conversation-header,.ChatHeader,.chat-info-wrapper,[data-conversation-id][aria-selected="true"]');
    return location.href + '|' + (scope?.getAttribute('data-conversation-id') || scope?.getAttribute('data-peer-id') || scope?.getAttribute('data-thread-id') || scope?.getAttribute('data-space-id') || '') + '|' + (header?.textContent || '');
  };
  const status = (message, editor) => {
    clearTimeout(statusTimer);
    statusResizeObserver.disconnect();statusEditor=editor;
    if(editor)statusResizeObserver.observe(editor);
    let node = document.getElementById('bi-talks-two-step-status');
    if (!node) {
      node = document.createElement('div');node.id='bi-talks-two-step-status';node.setAttribute('role','status');
      Object.assign(node.style,{position:'fixed',transform:'translate(-50%, -100%)',textAlign:'center',boxSizing:'border-box',width:'max-content',zIndex:'2147483647',padding:'9px 13px',background:'#365fc9',color:'#fff',borderRadius:'9px',font:'600 13px system-ui',pointerEvents:'none'});
      document.body?.appendChild(node);
    }
    node.textContent=message;
    positionStatus();
  };
  const current = job => drafts.get(job.editor) === job && job.editor.isConnected && context(job.editor) === job.context && options.enabled();
  const select = editor => {
    editor.focus();
    if ('value' in editor) editor.select();
    else { const range=document.createRange();range.selectNodeContents(editor);const selection=window.getSelection();selection?.removeAllRanges();selection?.addRange(range); }
  };
  const defaultWrite = async (editor, translated, valid) => {
    if (!valid()) return false;
    select(editor);
    if ('value' in editor) {
      const proto = editor instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto,'value').set.call(editor,translated);
      editor.dispatchEvent(new InputEvent('input',{bubbles:true,composed:true,inputType:'insertText',data:translated}));
    } else {
      const escaped = translated.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/ /g,'&nbsp;').replace(/\n/g,'<br>');
      const structured = editor.matches('[data-lexical-editor="true"],.ProseMirror,.ql-editor') || [...editor.children].some(n => n.tagName === 'P');
      const html = structured ? escaped.split('<br>').map(line => '<p>'+(line || '<br>')+'</p>').join('') : escaped;
      if (!document.execCommand('insertHTML',false,html)) return false;
    }
    await new Promise(resolve=>setTimeout(resolve,40));
    return textOf(editor).replace(/\u00a0/g,' ') === normalize(translated).replace(/\u00a0/g,' ');
  };
  const begin = (editor, previous) => {
    const job={editor,source:textOf(editor),context:context(editor),phase:'translating',id:++sequence,translated:'',writing:false};
    drafts.set(editor,job);status('正在翻译，请稍候…',editor);
    let timer;
    const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('翻译超时')),45000);});
    void Promise.race([Promise.resolve().then(()=>translatePreservingLayout(job.source,()=>current(job)&&textOf(editor)===job.source)),timeout]).then(async result=>{
      const translated=normalize(result);
      if (!current(job) || textOf(editor)!==job.source) return;
      if (!translated) throw Error('译文为空');
      if (strictChinese && containsChinese(translated)) throw Error('译文仍含中文，请修改后重试');
      job.translated=translated;job.phase='inserting';job.writing=true;
      const valid=()=>current(job) && textOf(editor)===job.source;
      const ok=await (options.write || defaultWrite)(editor,translated,valid,select);
      job.writing=false;
      if (!current(job)) return;
      if (!ok || textOf(editor).replace(/\u00a0/g,' ')!==translated.replace(/\u00a0/g,' ')) throw Error('译文未完整写入输入框');
      job.translated=textOf(editor);
      job.phase='ready';status((function numericPreview(source, translation) {
  const tokens = value => {
    const normalized = String(value).normalize('NFKC').replace(/(?<=\d),(?=\d{3}(?:\D|$))/g, '');
    const units = normalized.replace(/美元|美金|\bUSD\b|\bUS dollars?\b|\bdollars?\b/gi,'$').replace(/欧元|\bEUR\b|\beuros?\b/gi,'€').replace(/人民币|\bCNY\b|\bRMB\b|\byuan\b/gi,'¥').replace(/英镑|\bGBP\b/gi,'£');
    const matches=units.match(/\b(?=[A-Za-z\d_-]*\d)(?=[A-Za-z\d_-]*[A-Za-z])[A-Za-z\d]+(?:[-_][A-Za-z\d]+)*\b|[+-]?\d+(?:[./:-]\d+)*(?:\s*%)?|[$€£¥]/g)||[];
    const values=matches.map(x=>x.replace(/\s/g,''));
    return values.filter(x=>!/^[$€£¥]$/.test(x)).concat(values.filter(x=>/^[$€£¥]$/.test(x)).sort());
  };
  const before = tokens(source), after = tokens(translation);
  if (JSON.stringify(before) === JSON.stringify(after)) return '已翻译，请确认译文，再按一次回车发送。';
  return '请核对数字或编号：原文 ' + (before.join('、') || '无') + '；译文 ' + (after.join('、') || '无') + '。确认后再发送。';
})(job.source,job.translated),editor);
    }).catch(error=>{
      if (!current(job)) return;
      job.phase='failed';job.writing=false;status((error?.message || '翻译失败')+'，未发送。请再次按回车重试。',editor);
    }).finally(()=>clearTimeout(timer));
  };
  const strictChinese = options.platform !== 'telegram';
  const containsChinese = text => /\p{Script=Han}/u.test(text);
  let imeEnter = false;
  const attempt = editor => {
    if (!syncPreferences()) return false;
    const text=textOf(editor);if(!text.trim())return false;
    const job=drafts.get(editor);
    if(job && !current(job)) drafts.delete(editor);
    const active=drafts.get(editor);
    if(active && ['translating','inserting','sending'].includes(active.phase)) return true;
    if(active?.phase==='ready' && text===active.translated && (!strictChinese || !containsChinese(text))) {
      active.phase='sending';status('已提交发送，请以聊天窗口的发送状态为准。',editor);
      const started=Date.now();
      const timer=setInterval(()=>{
        if(drafts.get(editor)!==active) {clearInterval(timer);sendTimers.delete(timer);return;}
        if(emptyAfterSend(editor) || context(editor)!==active.context) {
          drafts.delete(editor);clearStatus();clearInterval(timer);sendTimers.delete(timer);return;
        }
        if(Date.now()-started>=8000) {
          active.phase='ready';clearStatus();clearInterval(timer);sendTimers.delete(timer);
        }
      },100);
      sendTimers.add(timer);
      return false;
    }
    // A previously translated but edited draft must be reviewed again, including English edits.
    if (isEnglish(text)) { drafts.delete(editor); return false; }
    begin(editor,active);return true;
  };
  const on = (type,handler) => window.addEventListener(type,handler,{capture:true,signal:abort.signal});
  on('resize',positionStatus);on('scroll',positionStatus);
  on('compositionstart',()=>{composing=true;});on('compositionend',()=>{composing=false;});
  on('keydown',event=>{
    if (!syncPreferences()) return;
    if(event.key!=='Enter')return;
    const editor=editorFor(origin(event));
    if(event.isComposing || composing || event.keyCode===229){if(strictChinese && editor){imeEnter=true;event.stopImmediatePropagation();event.stopPropagation();}return;}
    if(imeEnter){imeEnter=false;}
    if(event.shiftKey)return;
    if(!editor)return;
    if(enterHeld || event.repeat){if(blockEnterCycle || drafts.has(editor) || (options.enabled() && textOf(editor)))suppress(event);return;}
    enterHeld=true;
    blockEnterCycle=attempt(editor);
    if(blockEnterCycle)suppress(event);
  });
  on('keypress',event=>{if(strictChinese && imeEnter && event.key==='Enter'){event.stopImmediatePropagation();event.stopPropagation();return;}if(syncPreferences() && event.key==='Enter' && blockEnterCycle)suppress(event);});
  on('keyup',event=>{if(strictChinese && imeEnter && event.key==='Enter'){imeEnter=false;enterHeld=false;blockEnterCycle=false;event.stopImmediatePropagation();event.stopPropagation();return;}if(!syncPreferences())return;if(event.key==='Enter'){if(blockEnterCycle)suppress(event);enterHeld=false;blockEnterCycle=false;}});
  on('pointerdown',event=>{
    const button=sendControl(origin(event));pointerBlocked=false;
    if(button){const editor=activeEditor(button);if(editor){const j=drafts.get(editor);pointerBlocked=options.enabled() && (!!j || !!textOf(editor));if(pointerBlocked)suppress(event);}return;}
    const target=origin(event);
    for(const [editor,job] of drafts){if(!editor.contains(target) && target!==editor){drafts.delete(editor);}}
  });
  on('click',event=>{
    const button=sendControl(origin(event));if(!button)return;
    const editor=activeEditor(button);if(!editor){if(pointerBlocked)suppress(event);pointerBlocked=false;return;}
    // The actual click is the single intent; pointerdown never starts or confirms a request.
    if(attempt(editor))suppress(event);pointerBlocked=false;
  });
  on('input',event=>{
    const editor=editorFor(origin(event)),job=drafts.get(editor);if(!job || job.writing)return;
    if(job.phase==='sending') {
      if(emptyAfterSend(editor)){drafts.delete(editor);clearStatus();return;}
      if(textOf(editor)===job.translated)return;
      clearStatus();
    }
    drafts.set(editor,{editor,context:context(editor),phase:'edited'});
  });
  const cancel=()=>{drafts.clear();pointerBlocked=false;for(const timer of sendTimers)clearInterval(timer);sendTimers.clear();clearStatus();};
  on('blur',event=>{if(event.target===window)cancel();});on('hashchange',cancel);on('pagehide',cancel);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')cancel();},{signal:abort.signal});
  let lastEnabled=!!options.enabled();
  const syncPreferences=()=>{const enabled=!!options.enabled();if(!enabled || enabled!==lastEnabled){cancel();enterHeld=false;blockEnterCycle=false;pointerBlocked=false;}lastEnabled=enabled;return enabled;};
  const preferenceObserver=new MutationObserver(syncPreferences);
  preferenceObserver.observe(document.documentElement,{attributes:true,attributeFilter:['style']});
  const preferenceTimer=setInterval(syncPreferences,100);
  const controller={version,platform:options.platform,syncPreferences,destroy(){preferenceObserver.disconnect();clearInterval(preferenceTimer);abort.abort();cancel();document.getElementById('bi-talks-two-step-status')?.remove();},inspect(){return [...drafts.values()].map(j=>({phase:j.phase}));}};
  window.__biTalksTwoStepTranslation=controller;
  return controller;
};
  const twoStepRequests = new Map(); let twoStepSequence = 0;
  const oldResult = window.__biTalksGoogleVoiceTranslationResult;
  const oldError = window.__biTalksGoogleVoiceTranslationError;
  window.__biTalksGoogleVoiceTranslationResult = (id,encoded,partial=false) => {
    if (!String(id).startsWith('gvtwostep')) return oldResult?.(id,encoded,partial);
    if (partial) return;
    const request=twoStepRequests.get(id);if(!request)return;
    clearTimeout(request.timer);clearInterval(request.watch);twoStepRequests.delete(id);
    try { request.resolve(decodeURIComponent(escape(atob(encoded)))); } catch(error) {request.reject(error);}
  };
  window.__biTalksGoogleVoiceTranslationError = id => {
    if (!String(id).startsWith('gvtwostep')) return oldError?.(id);
    const request=twoStepRequests.get(id);if(!request)return;
    clearTimeout(request.timer);clearInterval(request.watch);twoStepRequests.delete(id);request.reject(new Error('翻译失败'));
  };
  installTwoStepTranslation({platform:'googlevoice',enabled:()=>preferencesEnabled(),translate:(text,valid)=>new Promise((resolve,reject)=>{
    if(valid && !valid()){reject(new Error("输入内容或聊天已变化"));return;}
    const id='gvtwostep'+Date.now()+'x'+(++twoStepSequence);
    const cancel = message => {
      clearTimeout(timer);clearInterval(watch);twoStepRequests.delete(id);
      try {window.chrome.webview.postMessage('translate\t'+id+'\ten\t'+btoa('__BITALKS_CANCEL_DRAFT_V1__'));} catch {}
      reject(new Error(message));
    };
    const timer=setTimeout(()=>cancel('翻译超时'),40000);
    const watch=valid ? setInterval(()=>{if(!valid())cancel('输入内容或聊天已变化');},100) : undefined;
    twoStepRequests.set(id,{resolve,reject,timer,watch});
    try {window.chrome.webview.postMessage('translate\t'+id+'\ten\t'+btoa(unescape(encodeURIComponent(text))));}
    catch(error){clearTimeout(timer);clearInterval(watch);twoStepRequests.delete(id);reject(error);}
  })});
  addEventListener('pointerdown', (event) => {
    const origin = event.composedPath().find((item) => item instanceof Element);
    const row = origin?.closest?.('[role="listitem"],[role="row"],li,[data-thread-id],[class*="conversation" i]');
    const markers = row?.querySelectorAll?.('[aria-label*="unread" i],[aria-label*="new message" i],[data-unread="true"],[data-is-unread="true"],[class~="unread"],[class*="unread-badge" i]');
    if (!markers?.length) return;
    const clickedUnread = Math.max(1, ...[...markers].map((marker) => unreadValue([
      marker.getAttribute?.('aria-label'), marker.getAttribute?.('title'), marker.textContent
    ].filter(Boolean).join(' ')) || 1));
    state.lastTrustedUnreadInteraction = Date.now();
    const current = state.lastUnread >= 0 ? state.lastUnread : Math.max(titleUnreadCount(), domUnreadCount());
    state.trustedUnreadCeiling = Math.max(0, current - clickedUnread);
    state.unreadCandidate = -1;
    scheduleUnread();
    setTimeout(scheduleUnread, 420);
  }, true);

  window.__biTalksGoogleVoiceTranslationPreferences = (enabled, color, size) => {
    state.preferences.enabled = Boolean(enabled);
    window.__biTalksTwoStepTranslation?.syncPreferences?.();
    if(!state.preferences.enabled){translationCache.clear();state.pending.forEach(item=>clearTimeout(item.timer));state.pending.clear();state.outgoingPending=null;}
    state.preferences.color = typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color) ? color : '#d8ff00';
    state.preferences.size = Math.max(10, Math.min(24, Number(size) || 15));
    queryAll(translationSelector).forEach((node) => {
      if (!state.preferences.enabled) {
        node.remove();
        return;
      }
      node.style.color = state.preferences.color;
      node.style.fontSize = `${state.preferences.size}px`;
    });
    if (state.preferences.enabled) scheduleScan();
  };

  observeRoots();
  addEventListener('scroll', scheduleScan, true);
  addEventListener('resize', scheduleScan, { passive: true });
  scheduleScan();
  scheduleUnread();
  setInterval(reportUnread, 1400);
  setInterval(scheduleScan, 2000);
  setTimeout(scheduleScan, 6500);
})();

;function startWorkspaceWallpaper() {
  if (!document.body) return;
  const host=location.hostname;
  const googleLogin=host==='accounts.google.com' && /^\/(?:v[0-9]+\/)?(?:signin|ServiceLogin)(?:[/?]|$)/i.test(location.pathname);
  if (location.protocol!=='https:' || !(googleLogin || host==='voice.google.com')) return;
  const scanRegions=function scanWallpaperRegions(platform, retain=false){
  const regions={
    whatsapp:[['#main','[data-testid="conversation-panel-wrapper"]','#app'],['#side','#pane-side']],
    telegram:[['#MiddleColumn','#column-center','.MiddleColumn','.chat'],['#LeftColumn','#column-left','.LeftColumn','.sidebar-left-section']],
    zoom:[['#wc-container-right','.chat-message-pane','.welcome-container','#wc-container','main','#root'],['#wc-container-left']],
    teams:[['[data-tid="message-pane"]','[data-tid="app-layout-area--main"]','#app-container'],['[data-tid="chat-pane-list"]','[data-tid="app-layout-area--navigation"]']],
    googlevoice:[['gv-thread-view','gv-message-thread','gv-voicemail-view','gv-call-history','[role="main"]','gv-app'],['gv-conversations-list','gv-thread-list','gv-side-nav']],
    googlechat:[['[data-is-chat-pane]','.aia','c-wiz[role="main"]','[role="main"]','#app'],['[role="navigation"]']]
  }[platform];
  const surfaces=new Set(), art=new Set();
  if(!regions)return {surfaces,art};
  // Telegram Web K mounts its global wallpaper beside #page-chats rather than inside a column.
  if(platform==='telegram' && document.querySelector('#page-chats')?.getClientRects().length){
    const roots=document.querySelectorAll('body > div[aria-hidden="true"] > div[class*="_Layer_"]');
    for(const element of roots){
      if(!element.querySelector(':scope > div[class*="_Slot_"]'))continue;
      const box=element.getBoundingClientRect();
      if(box.width<innerWidth*.75 || box.height<innerHeight*.75)continue;
      if(getComputedStyle(element).visibility==='visible' || (retain && element.hasAttribute('data-bi-wallpaper-region-art')))art.add(element);
    }
  }
  const protectedArea='form,button,input,textarea,dialog,[role="button"],[role="dialog"],[role="alertdialog"],[role="menu"],[contenteditable="true"],video,audio,iframe,object,embed,[data-message-id],[data-testid="msg-container"],.message-in,.message-out,.bubble,.Message,.module-message,[data-testid="intro-card"],[data-tid="chat-pane-message"],[data-tid*="video"],[data-tid*="screen-share"],[data-testid*="screen-share"],[data-testid*="video-player"],[class*="video-player"],[class*="share-screen"]';
  const excluded=platform==='googlevoice'
    ? protectedArea+',.cdk-overlay-container,[role="search"],[role="listitem"],[data-thread-id],gv-thread-item,gv-conversation-list-item,gv-dialpad,gv-call-controls,gv-active-call'
    : protectedArea;
  const marker='data-bi-wallpaper-region';
  const artMarker='data-bi-wallpaper-region-art';
  const visiblePaint=css=>{
    if(css.backgroundImage!=='none')return true;
    const color=css.backgroundColor;
    if(color==='transparent')return false;
    const alpha=color.match(/(?:\/\s*|^rgba\([^,]+,[^,]+,[^,]+,\s*)([\d.]+)(%)?\)$/);
    return !alpha || Number(alpha[1])>=(alpha[2]?90:.9);
  };
  for(const [index,selectors] of regions.entries()){
    const candidates=selectors.map(selector=>document.querySelector(selector));
    const host=platform==='googlevoice'
      ? candidates.find(node=>node && !node.closest(excluded) && node.getBoundingClientRect().height>=180)
      : candidates.find(Boolean);
    if(!host || host.closest(excluded))continue;
    const frame=host.getBoundingClientRect();
    let sideEdge=platform==='whatsapp' && host.id==='app'
      ? document.querySelector('#side')?.getBoundingClientRect().right : undefined;
    if(platform==='googlevoice' && index===0 && host.matches('gv-app,[role="main"]')){
      const list=host.querySelector('gv-conversations-list,gv-thread-list,[role="list"]');
      const listBounds=list?.getBoundingClientRect();
      if(listBounds?.height && listBounds.right>frame.left && listBounds.right<frame.left+frame.width*.62)
        sideEdge=listBounds.right;
    }
    // The app-wide WhatsApp fallback is only for the welcome pane beside its contact list.
    if(platform==='whatsapp' && host.id==='app' && !sideEdge)continue;
    const left=Math.max(0,sideEdge??frame.left), right=Math.min(innerWidth,frame.right);
    const top=Math.max(0,frame.top), bottom=Math.min(innerHeight,frame.bottom);
    const width=right-left,height=bottom-top;
    if(width<(index?110:180) || height<180)continue;
    const nodes=[[host,0]];
    for(let n=0;n<nodes.length && n<125;n++){
      const [node,depth]=nodes[n];
      if(node.matches(excluded) || node.hasAttribute('data-bi-native-wallpaper'))continue;
      const box=node.getBoundingClientRect();
      const overlapX=Math.min(right,box.right)-Math.max(left,box.left);
      const overlapY=Math.min(bottom,box.bottom)-Math.max(top,box.top);
      const broad=overlapX>=width*.76 && overlapY>=height*.65;
      const geometryUnknown=node===host || (!box.width && !box.height && depth<3);
      if(!broad && !geometryUnknown)continue;
      const css=getComputedStyle(node);
      if(css.display==='none')continue;
      const decorative=node.matches('svg,canvas,img') && (node.hasAttribute('aria-hidden') || css.pointerEvents==='none');
      if(decorative){
        if(broad && ((css.visibility==='visible' && Number(css.opacity)>0) || (retain && node.hasAttribute(artMarker))))art.add(node);
        continue;
      }
      if(node.matches('svg,canvas,img') || node.querySelector(':scope > video,:scope > canvas:not([aria-hidden]),:scope > iframe'))continue;
      if(broad && css.visibility==='visible' && Number(css.opacity)>0){
        const pseudo=['::before','::after'].some(which=>{
          const style=getComputedStyle(node,which);
          return style.content!=='none' && style.content!=='normal' && visiblePaint(style);
        });
        if(visiblePaint(css) || pseudo || (retain && node.hasAttribute(marker)))surfaces.add(node);
      }
      if(depth<8){
        for(const child of node.children){
          if(nodes.length>=150)break;
          nodes.push([child,depth+1]);
        }
      }
    }
  }
  return {surfaces,art};
};
  const css=googleLogin ? "html[data-bi-wallpaper-active],html[data-bi-wallpaper-active] body,html[data-bi-wallpaper-active] body > div#initialView,html[data-bi-wallpaper-active] body > div[role=\"presentation\"],html[data-bi-wallpaper-active] #view_container{background-color:transparent!important;background-image:none!important}" :
    "html[data-bi-wallpaper-active],html[data-bi-wallpaper-active] body,html[data-bi-wallpaper-active] gv-app:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] gv-side-nav:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] gv-conversations-list:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] gv-thread-view:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] gv-thread-details:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] gv-message-thread:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] gv-thread-list:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] .thread-list:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] .conversation-list:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] .message-list:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] .messages:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] mat-sidenav-container:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] mat-sidenav-content:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] .mat-drawer-container:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] .mat-drawer-content:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] [role=\"main\"]:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] [role=\"navigation\"]:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *){background-color:transparent!important;background-image:none!important}html[data-bi-wallpaper-active] gv-side-nav:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] gv-conversations-list:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *){text-shadow:0 1px 3px #000,0 0 3px #000}html[data-bi-wallpaper-active] :is([role=\"dialog\"],[role=\"menu\"],[contenteditable=\"true\"]){text-shadow:none}html[data-bi-wallpaper-active] gv-app > div:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] gv-app > main:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] gv-page:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] gv-thread-view > div:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] [data-bi-wallpaper-surface]:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *){background-color:transparent!important;background-image:none!important}html[data-bi-wallpaper-active] [data-bi-wallpaper-region],html[data-bi-wallpaper-active] [data-bi-wallpaper-region]::before,html[data-bi-wallpaper-active] [data-bi-wallpaper-region]::after{background-color:transparent!important;background-image:none!important}html[data-bi-wallpaper-active] [data-bi-wallpaper-region-art]{visibility:hidden!important}html[data-bi-wallpaper-active] gv-side-nav,html[data-bi-wallpaper-active] gv-conversations-list,html[data-bi-wallpaper-active] gv-thread-list{background-color:transparent!important;background-image:none!important;backdrop-filter:none!important}html[data-bi-wallpaper-active] gv-side-nav:not(:is(dialog,[role=\"dialog\"],[role=\"menu\"],[aria-modal=\"true\"],.cdk-overlay-container,gv-active-call),:is(dialog,[role=\"dialog\"],[role=\"menu\"],[aria-modal=\"true\"],.cdk-overlay-container,gv-active-call) *),html[data-bi-wallpaper-active] gv-sidenav:not(:is(dialog,[role=\"dialog\"],[role=\"menu\"],[aria-modal=\"true\"],.cdk-overlay-container,gv-active-call),:is(dialog,[role=\"dialog\"],[role=\"menu\"],[aria-modal=\"true\"],.cdk-overlay-container,gv-active-call) *),html[data-bi-wallpaper-active] gv-call-history:not(:is(dialog,[role=\"dialog\"],[role=\"menu\"],[aria-modal=\"true\"],.cdk-overlay-container,gv-active-call),:is(dialog,[role=\"dialog\"],[role=\"menu\"],[aria-modal=\"true\"],.cdk-overlay-container,gv-active-call) *),html[data-bi-wallpaper-active] gv-voicemail-list:not(:is(dialog,[role=\"dialog\"],[role=\"menu\"],[aria-modal=\"true\"],.cdk-overlay-container,gv-active-call),:is(dialog,[role=\"dialog\"],[role=\"menu\"],[aria-modal=\"true\"],.cdk-overlay-container,gv-active-call) *),html[data-bi-wallpaper-active] gv-contact-details:not(:is(dialog,[role=\"dialog\"],[role=\"menu\"],[aria-modal=\"true\"],.cdk-overlay-container,gv-active-call),:is(dialog,[role=\"dialog\"],[role=\"menu\"],[aria-modal=\"true\"],.cdk-overlay-container,gv-active-call) *),html[data-bi-wallpaper-active] gv-settings-page:not(:is(dialog,[role=\"dialog\"],[role=\"menu\"],[aria-modal=\"true\"],.cdk-overlay-container,gv-active-call),:is(dialog,[role=\"dialog\"],[role=\"menu\"],[aria-modal=\"true\"],.cdk-overlay-container,gv-active-call) *){background-color:transparent!important;background-image:none!important;text-shadow:0 1px 3px #000}html[data-bi-wallpaper-active] gv-conversations-list [aria-selected=\"true\"],html[data-bi-wallpaper-active] gv-thread-list [aria-current=\"true\"],html[data-bi-wallpaper-active] gv-side-nav [aria-current=\"page\"]{background-color:rgba(205,225,255,.24)!important;background-image:none!important;box-shadow:inset 0 0 0 1px rgba(223,236,255,.40);backdrop-filter:blur(9px) saturate(1.13)!important}html[data-bi-wallpaper-active] gv-conversations-list [aria-selected=\"true\"]:focus-visible,html[data-bi-wallpaper-active] gv-thread-list [aria-current=\"true\"]:focus-visible,html[data-bi-wallpaper-active] gv-side-nav [aria-current=\"page\"]:focus-visible{outline:2px solid rgba(191,214,251,.90);outline-offset:-2px;}html[data-bi-wallpaper-active] gv-message-thread [class*=\"message-bubble\"],html[data-bi-wallpaper-active] gv-text-message [class*=\"bubble\"]{background-image:none!important;backdrop-filter:blur(5px);background-color:rgba(27,33,46,.78)!important;}html[data-bi-wallpaper-active] gv-message-thread [class*=\"message-bubble\"][class*=\"outgoing\"],html[data-bi-wallpaper-active] gv-text-message [class*=\"bubble\"][class*=\"outgoing\"]{background-image:none!important;backdrop-filter:blur(5px);background-color:rgba(25,70,111,.78)!important;}html[data-bi-wallpaper-active] :is(gv-app > *,gv-page,gv-main,gv-header,gv-app-header,gv-page-header,gv-thread-view,gv-voicemail-view,gv-call-history,gv-empty-state,[role=\"banner\"],[role=\"main\"],.empty-state,.empty-thread,.conversation-container,.thread-container):not(:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call),:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call) *){background-color:transparent!important;background-image:none!important;color:#f3f6fd}html[data-bi-wallpaper-active] :is(gv-conversations-list,gv-thread-list) :is(gv-thread-item,gv-conversation-list-item,[data-thread-id],[role=\"listitem\"],[role=\"row\"]):not(:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call),:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call) *){color:#f3f6fd;background-color:rgba(17,24,36,.40)!important;background-image:none!important;border-color:transparent!important}html[data-bi-wallpaper-active] :is(gv-conversations-list,gv-thread-list) :is(gv-thread-item,gv-conversation-list-item,[data-thread-id],[role=\"listitem\"],[role=\"row\"]):not(:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call),:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call) *) > :is(a:first-child,button:first-child,.thread-content,.row-content){background-color:transparent!important}html[data-bi-wallpaper-active] :is(gv-conversations-list,gv-thread-list) :is(gv-thread-item,gv-conversation-list-item,[data-thread-id],[role=\"listitem\"],[role=\"row\"]) :is(.name,.title,.snippet,.subtitle,.preview,.timestamp):not(:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call),:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call) *){color:inherit!important}html[data-bi-wallpaper-active] :is(gv-conversations-list,gv-thread-list) :is(gv-thread-item,gv-conversation-list-item,[data-thread-id],[role=\"listitem\"],[role=\"row\"]):not(:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call),:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call) *):is(:hover,:focus-within,[aria-selected=\"true\"],[aria-current=\"true\"],.selected,.active){background-color:rgba(48,68,97,.72)!important;box-shadow:inset 0 0 0 1px #b6c8ea66}html[data-bi-wallpaper-active] :is(gv-message-thread,gv-thread-view) :is(.message-row .bubble,gv-text-message [class*=\"bubble\"],gv-message-thread [class*=\"message-bubble\"]):not(:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call),:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call) *){color:#f5f7fc;background-color:rgba(20,31,49,.74)!important;background-image:none!important;backdrop-filter:blur(4px)}html[data-bi-wallpaper-active] :is(gv-message-thread,gv-thread-view) :is(.message-row .bubble,gv-text-message [class*=\"bubble\"],gv-message-thread [class*=\"message-bubble\"]):not(:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call),:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call) *).outgoing,html[data-bi-wallpaper-active] .message-row.outgoing :is(.message-row .bubble,gv-text-message [class*=\"bubble\"],gv-message-thread [class*=\"message-bubble\"]):not(:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call),:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call) *){background-color:rgba(25,70,111,.78)!important}html[data-bi-wallpaper-active] :is(gv-search-box,gv-search-bar,gv-message-composer,[role=\"search\"]):not(form):not(:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call),:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call) *){background-color:rgba(20,28,40,.76)!important;color:#f3f6fd;border-radius:9px}html[data-bi-wallpaper-active] :is(gv-empty-state,.empty-state,.empty-thread):not(:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call),:is(.cdk-overlay-container,dialog,[role=\"dialog\"],[role=\"menu\"],gv-dialpad,gv-call-controls,gv-active-call) *){color:#fff;text-shadow:0 1px 4px #000,0 0 7px #000}";
  const apply=(function installNativeWallpaper(css, watchSurface, platform, scanRegions) {
  let picture, layer, sheet, bitmap, frame, raster, imageKey, decoding, watcher;
  let generation=0,resizeFrame,drawnViewport;
  function onResize() {
    if (resizeFrame!==undefined) return;
    resizeFrame=requestAnimationFrame(()=>{
      resizeFrame=undefined;
      draw();
      if (platform==='signal' && typeof window.__biTalksSignalWallpaperViewport==='function') window.__biTalksSignalWallpaperViewport('resize');
    });
  }
  function draw() {
    if (!bitmap || !frame || !document.body) return false;
    const ratio = window.devicePixelRatio || 1;
    const [width,height,anchorLeft,anchorTop,x,y,contain=0,outerWidth,outerHeight,insets] = frame;
    let left=anchorLeft,top=anchorTop;
    if (![width,height,left,top,x,y].every(Number.isFinite) || width<=0 || height<=0) return false;
    const viewportWidth=Math.max(1,Math.round(window.innerWidth*ratio));
    const viewportHeight=Math.max(1,Math.round(window.innerHeight*ratio));
    if (platform==='signal' && Number.isFinite(outerWidth) && Number.isFinite(outerHeight)) {
      const matches=(a,b)=>Math.abs(a-b)<=3;
      const isMenuHeight=delta=>delta>0 && delta<=Math.round(56*ratio);
      const usableInsets=insets && matches(insets[2],viewportWidth) && matches(insets[4],outerWidth) && matches(insets[5],outerHeight);
      if (drawnViewport && layer?.isConnected && raster && !usableInsets &&
          (drawnViewport[0]!==outerWidth || drawnViewport[1]!==outerHeight) &&
          drawnViewport[2]===viewportWidth && drawnViewport[3]===viewportHeight) {
        return true; // The native viewport has not applied the pending host size yet.
      }
      if (usableInsets && (matches(insets[3],viewportHeight) || isMenuHeight(insets[3]-viewportHeight))) {
        left+=insets[0];
        top+=insets[1];
        const embeddedMenu=insets[3]-viewportHeight;
        if (embeddedMenu>3) top+=embeddedMenu;
      } else if (matches(viewportWidth,outerWidth)) {
        // Native menus take height from the top of the client viewport. Apply the
        // resize immediately, then prefer the measured Win32 origin when it arrives.
        const menuHeight=outerHeight-viewportHeight;
        if (isMenuHeight(menuHeight)) top+=menuHeight;
      }
      drawnViewport=[outerWidth,outerHeight,viewportWidth,viewportHeight];
    }
    const cropWidth=Math.min(viewportWidth,Math.max(1,Math.round(width-left)));
    const cropHeight=Math.min(viewportHeight,Math.max(1,Math.round(height-top)));
    // Treat at most two device pixels as rounding at the Signal client edge.
    // The image scale and the intentional bars in contain mode stay as drawn.
    const coverSignal=platform==='signal' && !contain;
    const extraRight=coverSignal && viewportWidth-cropWidth<=2 ? viewportWidth-cropWidth : 0;
    const extraBottom=coverSignal && viewportHeight-cropHeight<=2 ? viewportHeight-cropHeight : 0;
    const viewWidth=cropWidth+extraRight;
    const viewHeight=cropHeight+extraBottom;
    if(viewWidth*viewHeight>40000000)return false;
    if (!layer?.isConnected) {
      layer=document.createElement('div');
      Object.assign(layer.style,{position:'fixed',inset:'0',overflow:'hidden',backgroundColor:'#000',pointerEvents:'none',zIndex:'-2147483647'});
      layer.setAttribute('aria-hidden','true');
      layer.setAttribute('data-bi-native-wallpaper','');
      picture=document.createElement('canvas');
      Object.assign(picture.style,{position:'absolute',pointerEvents:'none'});
      layer.attachShadow({mode:'closed'}).append(picture);
      document.body.prepend(layer);
      window.addEventListener('resize',onResize);
      raster=undefined;
    }
    if (!sheet) {
      sheet=new CSSStyleSheet();
      sheet.replaceSync(googleLogin ? css : css + "html[data-bi-wallpaper-active] gv-app :is(gv-conversations-list,gv-conversation-list,gv-thread-list,gv-voicemail-list,gv-call-history,gv-search-results,gv-contact-list,gv-message-list-pane):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){background-color:transparent!important;background-image:none!important;box-shadow:none!important;border-color:transparent!important;scrollbar-color:#ffffff66 transparent;scrollbar-width:thin}\nhtml[data-bi-wallpaper-active] gv-app :is(gv-conversations-list,gv-conversation-list,gv-thread-list,gv-voicemail-list,gv-call-history,gv-search-results,gv-contact-list,gv-message-list-pane) :is(div,section,ul,li,mat-list,mat-nav-list,cdk-virtual-scroll-viewport,gv-thread-list-item,gv-thread-item,gv-conversation-list-item,button,a,[role=button]):not([class*=avatar i],[class*=badge i],[class*=photo i],[class*=icon i],[class*=image i],[class*=unread-count i]):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){background-color:transparent!important;background-image:none!important;box-shadow:none!important;border-color:transparent!important;color:#fafbff!important;text-shadow:0 1px 3px #000b!important}\nhtml[data-bi-wallpaper-active] gv-app :is(gv-conversations-list,gv-conversation-list,gv-thread-list,gv-voicemail-list,gv-call-history,gv-search-results,gv-contact-list,gv-message-list-pane) :is(div,cdk-virtual-scroll-viewport):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){scrollbar-width:thin;scrollbar-color:#ffffff66 transparent}\nhtml[data-bi-wallpaper-active] gv-app :is(gv-app-header,gv-header,gv-page-header,header,[role=banner]) :is(button,[role=button],input,form,[role=search],.mat-mdc-text-field-wrapper,.mat-mdc-form-field-flex,[class*=search i]):not([class*=avatar i]):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){background-color:transparent!important;background-image:none!important;box-shadow:none!important;border-color:transparent!important;color:#fafbff!important;text-shadow:0 1px 3px #000b!important}\nhtml[data-bi-wallpaper-active] gv-app :is(gv-app-header,gv-header,gv-page-header,header,[role=banner]) :is(mat-icon,svg,button,a,[role=button],span):not([class*=avatar i]):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){color:#fafbff!important;text-shadow:0 1px 3px #000b!important}\nhtml[data-bi-wallpaper-active] gv-app :is(gv-settings-page,gv-contact-details,gv-thread-details,gv-voicemail-view,gv-call-history,gv-search-results) :is(section,mat-card,.mat-mdc-card,.settings-section,.panel):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){background-color:transparent!important;background-image:none!important;box-shadow:none!important;border-color:transparent!important;color:#fafbff!important;text-shadow:0 1px 3px #000b!important}\nhtml[data-bi-wallpaper-active] gv-app :is(gv-search-box,gv-search-bar,[role=search],gv-message-composer,gv-message-input,gv-dialpad,gv-call-receiving,gv-new-conversation,gv-send-new-message):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){background:rgba(17,24,36,.35)!important;backdrop-filter:blur(8px)!important;color:#fff!important}\nhtml[data-bi-wallpaper-active] gv-app :is(gv-search-box,gv-search-bar,[role=search],gv-message-composer,gv-message-input,gv-dialpad,gv-call-receiving,gv-new-conversation,gv-send-new-message) :is(input,textarea,button,[role=button],[contenteditable=true],.mat-mdc-text-field-wrapper,.mat-mdc-form-field-flex,form):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){background-color:transparent!important;background-image:none!important;box-shadow:none!important;border-color:transparent!important;color:#fafbff!important;text-shadow:0 1px 3px #000b!important}\nhtml[data-bi-wallpaper-active] gv-app :is(gv-app-header,gv-header,gv-page-header,header,[role=banner]) :is([aria-haspopup=listbox],[aria-label*=\"receiving\" i],[aria-label*=\"接听\"],[role=combobox],button:has(mat-icon + span)):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){background:rgba(17,24,36,.35)!important;backdrop-filter:blur(8px)!important;color:#fff!important}\nhtml[data-bi-wallpaper-active] gv-app :is(gv-send-new-message,[aria-label*=\"new message\" i],[aria-label*=\"新短信\"],[gv-test-id*=\"new-message\"]):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){background:rgba(17,24,36,.35)!important;backdrop-filter:blur(8px)!important;color:#fff!important}\nhtml[data-bi-wallpaper-active] gv-app :is(:is(gv-app-header,gv-header,gv-page-header,header,[role=banner]),:is(gv-search-box,gv-search-bar,[role=search],gv-message-composer,gv-message-input,gv-dialpad,gv-call-receiving,gv-new-conversation,gv-send-new-message)) input:not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *)::placeholder{color:#fff!important;opacity:.87!important}\nhtml[data-bi-wallpaper-active] gv-app :is(gv-conversations-list,gv-conversation-list,gv-thread-list,gv-voicemail-list,gv-call-history,gv-search-results,gv-contact-list,gv-message-list-pane) :is(gv-thread-item,gv-thread-list-item,gv-conversation-item,gv-conversation-list-item,gv-call-item,gv-voicemail-item,gv-contact-item,[data-thread-id],[data-conversation-id],.mat-mdc-list-item,[role=listitem],[role=row],[role=option]) :is(.name,.title,.snippet,.time,.subtitle,.preview,span:not([class*=badge i],[class*=avatar i],[class*=count i],.material-icons)):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){color:#fafbff!important;text-shadow:0 1px 3px #000b!important}\nhtml[data-bi-wallpaper-active] gv-app :is(:is(gv-conversations-list,gv-conversation-list,gv-thread-list,gv-voicemail-list,gv-call-history,gv-search-results,gv-contact-list,gv-message-list-pane) :is(gv-thread-item,gv-thread-list-item,gv-conversation-item,gv-conversation-list-item,gv-call-item,gv-voicemail-item,gv-contact-item,[data-thread-id],[data-conversation-id],.mat-mdc-list-item,[role=listitem],[role=row],[role=option]),gv-thread-item,gv-conversation-list-item,gv-thread-list-item):not(:is(gv-thread-item,gv-thread-list-item,gv-conversation-item,gv-conversation-list-item,gv-call-item,gv-voicemail-item,gv-contact-item,[data-thread-id],[data-conversation-id],.mat-mdc-list-item,[role=listitem],[role=row],[role=option]) *) :is(button,a,[role=button],.mat-mdc-list-item,.mdc-list-item__content,.thread-item,.thread-content):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){background-color:transparent!important;background-image:none!important;box-shadow:none!important;border-color:transparent!important;color:#fafbff!important;text-shadow:0 1px 3px #000b!important}\nhtml[data-bi-wallpaper-active] gv-app :is(gv-app-header,gv-header,gv-page-header,header,[role=banner]) input[type=search]:not([role=search] *):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){background:rgba(17,24,36,.35)!important;backdrop-filter:blur(8px)!important;color:#fff!important}\nhtml[data-bi-wallpaper-active] gv-app :is(gv-app-header,gv-header,gv-page-header,header,[role=banner]) :is(form:has(input[type=search]),form:has(input[aria-label*=\"Google Voice\"]),button:has([class*=receiving i]),[class*=receiving-calls i]):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){background:rgba(17,24,36,.35)!important;backdrop-filter:blur(8px)!important;color:#fff!important}\nhtml[data-bi-wallpaper-active] gv-app :is(gv-new-message-button,gv-make-call-button,gv-send-new-message-button,gv-compose-button,gv-send-message-button):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){background:rgba(17,24,36,.35)!important;backdrop-filter:blur(8px)!important;color:#fff!important}\nhtml[data-bi-wallpaper-active] gv-app :is(gv-new-message-button,gv-make-call-button,gv-send-new-message-button,gv-compose-button,gv-send-message-button) :is(div,button,a):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){background-color:transparent!important;background-image:none!important;box-shadow:none!important;border-color:transparent!important;color:#fafbff!important;text-shadow:0 1px 3px #000b!important}\nhtml[data-bi-wallpaper-active] gv-app :is(:is(gv-conversations-list,gv-conversation-list,gv-thread-list,gv-voicemail-list,gv-call-history,gv-search-results,gv-contact-list,gv-message-list-pane) :is(gv-thread-item,gv-thread-list-item,gv-conversation-item,gv-conversation-list-item,gv-call-item,gv-voicemail-item,gv-contact-item,[data-thread-id],[data-conversation-id],.mat-mdc-list-item,[role=listitem],[role=row],[role=option]),gv-thread-item,gv-conversation-list-item,gv-thread-list-item):not(:is(gv-thread-item,gv-thread-list-item,gv-conversation-item,gv-conversation-list-item,gv-call-item,gv-voicemail-item,gv-contact-item,[data-thread-id],[data-conversation-id],.mat-mdc-list-item,[role=listitem],[role=row],[role=option]) *) :is(mat-card,mat-list-item,mat-action-list,gv-thread-item-content,.mdc-list-item,.mat-mdc-card,.mdc-card,.mat-mdc-button-persistent-ripple):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){background-color:transparent!important;background-image:none!important;box-shadow:none!important;border-color:transparent!important;color:#fafbff!important;text-shadow:0 1px 3px #000b!important}\nhtml[data-bi-wallpaper-active] gv-app :is(:is(gv-conversations-list,gv-conversation-list,gv-thread-list,gv-voicemail-list,gv-call-history,gv-search-results,gv-contact-list,gv-message-list-pane) :is(gv-thread-item,gv-thread-list-item,gv-conversation-item,gv-conversation-list-item,gv-call-item,gv-voicemail-item,gv-contact-item,[data-thread-id],[data-conversation-id],.mat-mdc-list-item,[role=listitem],[role=row],[role=option]),gv-thread-item,gv-conversation-list-item,gv-thread-list-item):not(:is(gv-thread-item,gv-thread-list-item,gv-conversation-item,gv-conversation-list-item,gv-call-item,gv-voicemail-item,gv-contact-item,[data-thread-id],[data-conversation-id],.mat-mdc-list-item,[role=listitem],[role=row],[role=option]) *) :is(button,a,.mdc-list-item):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *)::before{background-color:transparent!important;background-image:none!important;box-shadow:none!important;border-color:transparent!important}\nhtml[data-bi-wallpaper-active] gv-app :is(gv-conversations-list,gv-conversation-list,gv-thread-list,gv-voicemail-list,gv-call-history,gv-search-results,gv-contact-list,gv-message-list-pane) :is(button,a,[role=button]):focus-visible:not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){outline:2px solid #a8d5ff!important;outline-offset:-2px!important}\nhtml[data-bi-wallpaper-active] gv-app :is(gv-conversations-list,gv-conversation-list,gv-thread-list,gv-voicemail-list,gv-call-history,gv-search-results,gv-contact-list,gv-message-list-pane) :is(button,[role=button],a,input,textarea,[contenteditable=true]):hover:not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){box-shadow:inset 0 0 0 1px #ffffff44!important}\nhtml[data-bi-wallpaper-active] gv-app :is(:is(gv-conversations-list,gv-conversation-list,gv-thread-list,gv-voicemail-list,gv-call-history,gv-search-results,gv-contact-list,gv-message-list-pane) :is(gv-thread-item,gv-thread-list-item,gv-conversation-item,gv-conversation-list-item,gv-call-item,gv-voicemail-item,gv-contact-item,[data-thread-id],[data-conversation-id],.mat-mdc-list-item,[role=listitem],[role=row],[role=option]),gv-thread-item,gv-conversation-list-item,gv-thread-list-item):not(:is(gv-thread-item,gv-thread-list-item,gv-conversation-item,gv-conversation-list-item,gv-call-item,gv-voicemail-item,gv-contact-item,[data-thread-id],[data-conversation-id],.mat-mdc-list-item,[role=listitem],[role=row],[role=option]) *):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){background:rgba(17,24,36,.15)!important;box-shadow:inset 0 0 0 1px #ffffff14!important;color:#fafbff!important;text-shadow:0 1px 3px #000b!important}\nhtml[data-bi-wallpaper-active] gv-app :is(:is(gv-conversations-list,gv-conversation-list,gv-thread-list,gv-voicemail-list,gv-call-history,gv-search-results,gv-contact-list,gv-message-list-pane) :is(gv-thread-item,gv-thread-list-item,gv-conversation-item,gv-conversation-list-item,gv-call-item,gv-voicemail-item,gv-contact-item,[data-thread-id],[data-conversation-id],.mat-mdc-list-item,[role=listitem],[role=row],[role=option]),gv-thread-item,gv-conversation-list-item,gv-thread-list-item):not(:is(gv-thread-item,gv-thread-list-item,gv-conversation-item,gv-conversation-list-item,gv-call-item,gv-voicemail-item,gv-contact-item,[data-thread-id],[data-conversation-id],.mat-mdc-list-item,[role=listitem],[role=row],[role=option]) *):hover:not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){background:rgba(17,24,36,.25)!important}\nhtml[data-bi-wallpaper-active] gv-app :is(:is(gv-conversations-list,gv-conversation-list,gv-thread-list,gv-voicemail-list,gv-call-history,gv-search-results,gv-contact-list,gv-message-list-pane) :is(gv-thread-item,gv-thread-list-item,gv-conversation-item,gv-conversation-list-item,gv-call-item,gv-voicemail-item,gv-contact-item,[data-thread-id],[data-conversation-id],.mat-mdc-list-item,[role=listitem],[role=row],[role=option]),gv-thread-item,gv-conversation-list-item,gv-thread-list-item):not(:is(gv-thread-item,gv-thread-list-item,gv-conversation-item,gv-conversation-list-item,gv-call-item,gv-voicemail-item,gv-contact-item,[data-thread-id],[data-conversation-id],.mat-mdc-list-item,[role=listitem],[role=row],[role=option]) *):is(:focus-within,[aria-selected=true],[aria-current=true],[aria-current=page],.selected,.active,:has([aria-selected=true])):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){background:rgba(17,24,36,.35)!important;backdrop-filter:blur(8px)!important;color:#fff!important;box-shadow:inset 0 0 0 1px #c7deff77!important}\nhtml[data-bi-wallpaper-active] gv-app :is(:is(gv-conversations-list,gv-conversation-list,gv-thread-list,gv-voicemail-list,gv-call-history,gv-search-results,gv-contact-list,gv-message-list-pane) :is(gv-thread-item,gv-thread-list-item,gv-conversation-item,gv-conversation-list-item,gv-call-item,gv-voicemail-item,gv-contact-item,[data-thread-id],[data-conversation-id],.mat-mdc-list-item,[role=listitem],[role=row],[role=option]),gv-thread-item,gv-conversation-list-item,gv-thread-list-item):not(:is(gv-thread-item,gv-thread-list-item,gv-conversation-item,gv-conversation-list-item,gv-call-item,gv-voicemail-item,gv-contact-item,[data-thread-id],[data-conversation-id],.mat-mdc-list-item,[role=listitem],[role=row],[role=option]) *):is(.unread,[data-unread=true]) :is(.name,.title,.gvThreadLabel):not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){font-weight:700!important}\nhtml[data-bi-wallpaper-active] gv-app :is(gv-thread-view,gv-message-thread) .message-row .subject-content-container.bubble:not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){background:rgba(24,33,49,.58)!important;backdrop-filter:blur(6px)!important}\nhtml[data-bi-wallpaper-active] gv-app :is(gv-thread-view,gv-message-thread) .message-row.outgoing .subject-content-container.bubble:not(:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation),:is(dialog,[role=dialog],[role=alertdialog],[role=menu],.cdk-overlay-container,gv-active-call,gv-call-controls,[data-bi-talks-google-voice-translation],.translation) *){background:rgba(25,70,111,.62)!important}\n" + "html[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(header form:has(input),gv-availability-chip button.chip):not(dialog *,[role=alertdialog] *,gv-active-call *){background:rgba(15,24,37,0.32)!important;color:#f8faff!important;text-shadow:0 1px 3px #000b!important;backdrop-filter:blur(9px)!important;}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(header form input,gv-make-call-panel input,gv-thread-details .header input,gv-message-entry textarea):not(dialog *,[role=alertdialog] *,gv-active-call *){background:transparent!important;color:#f8faff!important;text-shadow:0 1px 3px #000b!important;caret-color:white!important}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(header [role=button],header [role=button] *,header form *,header a,header span,header svg,gv-availability-chip *,gv-side-nav *,gv-sidenav *,mat-sidenav *,mat-nav-list *,gv-settings-view :is(h1,h2,h3,span,p,div,a,button,mat-icon),gv-thread-details .header *,gv-message-entry :is(button,mat-icon,svg),gv-make-call-panel *,gv-availability-view *,gv-cca-banner *):not(dialog *,[role=alertdialog] *,gv-active-call *){color:#f8faff!important;text-shadow:0 1px 3px #000b!important;}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(header svg:not([viewBox=\"0 0 48 48\"]),gv-message-entry svg,gv-thread-details .header svg):not(dialog *,[role=alertdialog] *,gv-active-call *){fill:currentColor!important}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(gv-thread-details .header,gv-message-entry .message-input-container,gv-message-entry .button-container button,gv-call-as-banner,gv-make-call-panel .input-row,gv-make-call-panel .dialpad-container,gv-make-call-panel gv-dialpad-toggle button,gv-settings-section .block):not(dialog *,[role=alertdialog] *,gv-active-call *){background:rgba(15,24,37,0.38)!important;color:#f8faff!important;text-shadow:0 1px 3px #000b!important;backdrop-filter:blur(9px)!important;}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(gv-thread-details .message-entry-container,gv-message-entry>.root,gv-make-call-panel gv-dialpad,gv-make-call-panel .dialpad-button-container,.contact-list-overlay-panel,gv-thread-details .header .mat-mdc-text-field-wrapper):not(dialog *,[role=alertdialog] *,gv-active-call *){background:transparent!important;color:#f8faff!important;text-shadow:0 1px 3px #000b!important;}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(gv-cca-banner .cca-banner-container):not(dialog *,[role=alertdialog] *,gv-active-call *){background:rgba(121,34,30,0.64)!important;color:#f8faff!important;text-shadow:0 1px 3px #000b!important;backdrop-filter:blur(9px)!important;}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(gv-availability-view,.contact-list-overlay-panel gv-contact-list section.root,gv-settings-view mat-list-item.active,mat-sidenav .mat-drawer-inner-container):not(dialog *,[role=alertdialog] *,gv-active-call *){background:rgba(15,24,37,0.64)!important;color:#f8faff!important;text-shadow:0 1px 3px #000b!important;backdrop-filter:blur(9px)!important;}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(gv-availability-view .dnd-status,gv-make-call-panel button:disabled):not(dialog *,[role=alertdialog] *,gv-active-call *){background:rgba(15,24,37,0.25)!important;color:#f8faff!important;text-shadow:0 1px 3px #000b!important;}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(gv-thread-details .message-row .subject-content-container.bubble):not(dialog *,[role=alertdialog] *,gv-active-call *){background:rgba(15,24,37,0.48)!important;color:#f8faff!important;text-shadow:0 1px 3px #000b!important;backdrop-filter:blur(5px)!important}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(gv-thread-details .message-row.outgoing .subject-content-container.bubble):not(dialog *,[role=alertdialog] *,gv-active-call *){background:rgba(25,78,134,0.55)!important;color:#f8faff!important;text-shadow:0 1px 3px #000b!important;}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(gv-thread-details .bubble :is(span,div,p,pre,bdi):not([data-bi-talks-google-voice-translation],[data-bi-talks-google-voice-translation] *),gv-thread-details :is(time,.timestamp,.date,.date-separator,.message-time)):not(dialog *,[role=alertdialog] *,gv-active-call *){color:#f8faff!important;text-shadow:0 1px 3px #000b!important;}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(gv-thread-details .bubble [data-bi-talks-google-voice-translation]):not(dialog *,[role=alertdialog] *,gv-active-call *){background:rgba(0,0,0,.25)!important;text-shadow:0 1px 3px black!important}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(gv-thread-details,gv-thread-details *,gv-settings-view,gv-settings-view *):not(dialog *,[role=alertdialog] *,gv-active-call *){scrollbar-color:#ffffff77 transparent!important;scrollbar-width:thin!important}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(header form input,gv-message-entry textarea,gv-thread-details input,gv-make-call-panel input)::placeholder{color:#f3f6ff!important;opacity:.88!important}html[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(gv-settings-section .block :is(h1,h2,h3,h4,h5,h6,strong,label,small,b,dt,dd,address,li,mat-list-item,[role=heading]),gv-settings-section .block > *,header mat-icon,header button,header button *):not(dialog *,[role=alertdialog] *,gv-active-call *){color:#f8faff!important;text-shadow:0 1px 3px #000b!important;}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(gv-settings-view mat-nav-list mat-list-item):not(dialog *,[role=alertdialog] *,gv-active-call *){background:rgba(15,24,37,0.34)!important;color:#f8faff!important;text-shadow:0 1px 3px #000b!important;}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(gv-settings-view mat-nav-list mat-list-item:is(:hover,.selected,.active,[aria-current],[aria-selected=true])):not(dialog *,[role=alertdialog] *,gv-active-call *){background:rgba(41,71,109,0.62)!important;color:#f8faff!important;text-shadow:0 1px 3px #000b!important;}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(header svg path[fill=\"currentColor\"],header button svg path,header [role=button] svg path):not(dialog *,[role=alertdialog] *,gv-active-call *){fill:#fafbff!important}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme) :is(gv-make-call-panel button:disabled,gv-message-entry button:disabled):not(dialog *,[role=alertdialog] *,gv-active-call *){opacity:.62!important}\n" + "html[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme):not(#disabled) header form:has(input){border-radius:999px!important}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme):not(#disabled) header form svg [fill=\"none\"],html[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme):not(#disabled) header form svg[fill=\"none\"]{fill:none!important}\nhtml[data-bi-wallpaper-active] body.gv-root:not(#bi-voice-no-theme):not(#disabled) :is(gv-send-new-message,gv-new-message-button,gv-send-new-message-button,gv-compose-button,[aria-label*=\"new message\" i],gv-thread-details .header,gv-message-entry .message-input-container,gv-make-call-panel .dialpad-container,gv-call-as-banner){border-radius:16px!important}\nhtml[data-bi-wallpaper-active] body.gv-root :is(gv-thread-list,gv-conversations-list,gv-call-history,gv-voicemail-list) *{scrollbar-color:#ffffff66 transparent;scrollbar-width:thin}\r\n");
    }
    if(!document.adoptedStyleSheets.includes(sheet))document.adoptedStyleSheets=[...document.adoptedStyleSheets,sheet];
    if(!document.documentElement.hasAttribute('data-bi-wallpaper-active'))
      document.documentElement.setAttribute('data-bi-wallpaper-active','');
    const key=[width,height,left,top,cropWidth,cropHeight,extraRight,extraBottom,ratio,x,y,contain].join(',');
    if (key===raster) return true;
    raster=undefined;
    Object.assign(picture.style,{width:viewWidth/ratio+'px',height:viewHeight/ratio+'px',left:'0',top:'0'});
    if(picture.width!==viewWidth)picture.width=viewWidth;
    if(picture.height!==viewHeight)picture.height=viewHeight;
    const scale=(contain?Math.min:Math.max)(width/bitmap.width,height/bitmap.height);
    const imageWidth=bitmap.width*scale,imageHeight=bitmap.height*scale;
    const context=picture.getContext('2d');
    context.clearRect(0,0,viewWidth,viewHeight);
    context.drawImage(bitmap,(width-imageWidth)*x/100-left,(height-imageHeight)*y/100-top,imageWidth,imageHeight);
    if (extraRight || extraBottom) {
      context.save();
      context.globalCompositeOperation='source-over';
      context.imageSmoothingEnabled=false;
      if (extraRight) {
        context.clearRect(cropWidth,0,extraRight,cropHeight);
        context.drawImage(picture,cropWidth-1,0,1,cropHeight,cropWidth,0,extraRight,cropHeight);
      }
      if (extraBottom) {
        context.clearRect(0,cropHeight,viewWidth,extraBottom);
        context.drawImage(picture,0,cropHeight-1,viewWidth,1,0,cropHeight,viewWidth,extraBottom);
      }
      context.restore();
    }
    raster=key;
    if(!watcher && watchSurface)watcher=watchSurface(platform,draw,scanRegions);
    return true;
  }
  return (nextImage,nextFrame,verify=false)=>{
    if (nextImage === null) {
      generation++;
      watcher?.stop();
      watcher=undefined;
      layer?.remove();
      bitmap?.close();
      if(sheet) document.adoptedStyleSheets=document.adoptedStyleSheets.filter(item=>item!==sheet);
      layer=sheet=picture=bitmap=frame=raster=imageKey=decoding=undefined;
      document.documentElement.removeAttribute('data-bi-wallpaper-active');
      window.removeEventListener('resize',onResize);
      if (resizeFrame!==undefined) cancelAnimationFrame(resizeFrame);
      resizeFrame=undefined;
      drawnViewport=undefined;
      return true;
    }
    if (Array.isArray(nextFrame)) frame=nextFrame;
    if (typeof nextImage==='string' && imageKey!==nextImage) {
      const separator=nextImage.indexOf(',');
      if (separator<0 || !/^data:image\/(?:png|jpeg|webp);base64$/.test(nextImage.slice(0,separator))) return false;
      const payload=nextImage.slice(separator+1);
      let bytes;
      try {
        bytes=typeof Uint8Array.fromBase64==='function'
          ? Uint8Array.fromBase64(payload)
          : Uint8Array.from(atob(payload),character=>character.charCodeAt(0));
      } catch { return false; }
      const id=++generation;
      imageKey=nextImage;
      decoding=createImageBitmap(new Blob([bytes])).then(next=>{
        if(id!==generation){next.close();return false;}
        bitmap?.close();
        bitmap=next;
        raster=undefined;
        return draw();
      }).catch(()=>{if(id===generation)imageKey=undefined;return false;}).finally(()=>{
        if(id===generation)decoding=undefined;
      });
    }
    const drawn=decoding || draw();
    if(verify && watcher)watcher.refresh();
    return drawn;
  };
})(css,function watchWallpaperSurface(platform, repair, scanRegions) {
  const root=document.documentElement;
  const active='data-bi-wallpaper-active';
  const layer='data-bi-wallpaper-surface';
  const anchors={
    whatsapp:'#side,#main,[data-testid="conversation-panel-wrapper"]',
    telegram:'#LeftColumn,#MiddleColumn,#column-left,#column-center,.sidebar-left-section,.chat-background',
    zoom:'#wc-container-left,#wc-container-right,.welcome-page,.welcome-container,.chat-message-pane',
    teams:'[data-tid="app-layout-area--main"],[data-tid="chat-pane-list"],[data-tid="message-pane"]',
    signal:'.Inbox,.ConversationView,.module-timeline,.module-left-pane',
    googlevoice:'gv-app,gv-page,gv-side-nav,gv-conversations-list,gv-thread-list,gv-thread-view,gv-message-thread,gv-voicemail-view,gv-call-history,[role="main"]',
    googlechat:'[data-is-chat-pane],[data-message-list],c-wiz[role="main"]'
  }[platform];
  const telegramPanels=platform==='telegram'
    ? '#page-chats,#column-left,#column-center,#column-right,.sidebar-slider,.sidebar-slider-item,.sidebar-left-section,.tabs-container,.tabs-tab,.chat'
    : '';
  const marked=new Set();
  const regionMarkers=new Map();
  let queued=0;
  let watchedBody;
  const inactiveChatLayers=new Set();
  const inactiveChatMarker='data-bi-wa-inactive-chat';
  let whatsAppCallsHeading;
  let whatsAppCallsTimer;
  const callsPending='data-bi-wa-calls-opening';
  function finishWhatsAppCallsOpening(){
    clearTimeout(whatsAppCallsTimer);
    whatsAppCallsTimer=undefined;
    root.removeAttribute(callsPending);
  }
  let newCallPending, newCallPicker, newCallCloseTimer;
  let callPaneSurfaces=new Set();
  let whatsAppSideBounds;
  const newCallMode='data-bi-wa-new-call';
  const newCallClosing='data-bi-wa-call-picker-closing';
  const newCallPickerMarker='data-bi-wa-call-picker';
  const newCallTitle=/^(?:新通话|新通話|new call)$/iu;
  const callsDrawer='[aria-label="通话抽屉菜单"],[aria-label="通話抽屜選單"],[aria-label="Calls drawer menu" i]';
  function finishNewCallClose() {
    clearTimeout(newCallCloseTimer);
    newCallCloseTimer=undefined;
    root.removeAttribute(newCallClosing);
  }
  function beginNewCallClose() {
    if(!newCallPicker || newCallCloseTimer!==undefined)return;
    root.setAttribute(newCallClosing,'');
    newCallCloseTimer=setTimeout(()=>{
      finishNewCallClose();
      schedule();
    },360);
    schedule();
  }
  function clearNewCallTransition(){
    clearTimeout(newCallPending);
    newCallPending=undefined;
    newCallPicker?.removeAttribute(newCallPickerMarker);
    newCallPicker=undefined;
    root.removeAttribute(newCallMode);
  }
  function refreshNewCallPicker(){
    if(!newCallPending && !newCallPicker)return;
    const layout=document.querySelector('#side,#pane-side');
    const measured=layout?.getBoundingClientRect();
    const bounds=measured?.width>=100?measured:whatsAppSideBounds;
    let picker;
    if(bounds?.width>=100){
      const titles=document.querySelectorAll('h1,h2,h3,[role="heading"],header span');
      for(const title of titles){
        if(!newCallTitle.test(title.textContent.trim()) || title.closest('[hidden],[aria-hidden="true"],[inert]'))continue;
        for(let node=title.parentElement;node&&node!==document.body&&node.id!=='app';node=node.parentElement){
          const frame=node.getBoundingClientRect();
          if(frame.width>bounds.width+50 || frame.left<bounds.left-24 ||
            frame.left>bounds.right-40 || frame.top>bounds.top+100)break;
          if(frame.height>=Math.min(bounds.height,innerHeight)*.60 &&
            node.querySelector('[role="textbox"],input,[contenteditable="true"],[aria-label="关闭"],[aria-label="Close" i]')){
            picker=node;
            break;
          }
        }
        if(picker)break;
      }
    }
    if(picker){
      if(newCallPicker!==picker)newCallPicker?.removeAttribute(newCallPickerMarker);
      newCallPicker=picker;
      if(!picker.hasAttribute(newCallPickerMarker))picker.setAttribute(newCallPickerMarker,'');
      if(newCallPending){clearTimeout(newCallPending);newCallPending=undefined;}
      root.setAttribute(newCallMode,'');
    } else if(!newCallPending)clearNewCallTransition();
  }

  function separateWhatsAppCalls(){
    const next=new Set();
    const app=document.querySelector('#app');
    const list=Array.from(document.querySelectorAll('#pane-side,[data-testid="chat-list"],[aria-label="聊天列表"],[aria-label="Chat list"]')).find(element=>element.getBoundingClientRect().height>=80)
      || document.querySelector('#side');
    const dock=document.querySelector('[aria-label="通话抽屉菜单"],[aria-label="通話抽屜選單"],[aria-label="Calls drawer menu" i]');
    if(dock?.getClientRects().length && !dock.closest('[hidden],[aria-hidden="true"],[inert]')){
      root.setAttribute('data-bi-wa-calls','');
      finishWhatsAppCallsOpening();
    } else root.removeAttribute('data-bi-wa-calls');
    if(list){
      const bounds=list.getBoundingClientRect();
      const callsTitle=/^(?:通话|通話|通话记录|通話記錄|calls|call history)$/iu;
      const callPanel='[aria-label="通话抽屉菜单"],[aria-label="通話抽屜選單"],[aria-label="Calls drawer menu" i],[data-testid="calls-panel"],[data-testid="calls-tab-panel"],[data-testid="call-history-panel"],[data-testid="calls-list"]';
      // WhatsApp can mount the drawer in a portal outside #app.
      const anchors=document.querySelectorAll(callPanel+',[role="group"][aria-labelledby],h1,h2,[role="heading"],#app header span,#app header div,#app span[dir="auto"]');
      for(const anchor of anchors){
        const labelIds=anchor.getAttribute('aria-labelledby')?.split(/\s+/)||[];
        const labelledDrawer=labelIds.some(id=>/^(?:通[话話]抽[屉屜](?:菜[单單]|選單)|calls drawer menu)$/iu.test(document.getElementById(id)?.textContent.trim()||''));
        const isDrawer=anchor.matches(callPanel)||labelledDrawer;
        if(list.contains(anchor)||(!isDrawer&&!callsTitle.test(anchor.textContent.trim())))continue;
        if(anchor.closest('[hidden],[aria-hidden="true"],[inert]') || (!isDrawer && anchor.closest('[role="dialog"],[role="menu"],#main')))continue;
        const heading=anchor.getBoundingClientRect();
        if(heading.width<8||heading.height<8||heading.bottom<0||heading.left>bounds.right||
          heading.right<bounds.left||(!isDrawer && heading.top>bounds.top+90)||getComputedStyle(anchor).visibility!=='visible')continue;
        const hit=document.elementFromPoint(heading.left+heading.width/2,heading.top+Math.min(10,heading.height/2));
        if(!isDrawer&&(!hit||(!anchor.contains(hit)&&!hit.contains(anchor))))continue;
        // Keep both native routes mounted. Suppress only the overlapping chat list and its own header.
        if(bounds.width<100||bounds.height<80)break;
        let stale=list;
        for(let parent=stale.parentElement;parent&&parent!==app&&!parent.contains(anchor);parent=parent.parentElement){
          const frame=parent.getBoundingClientRect();
          if(frame.width>bounds.width+24||frame.left<bounds.left-16||parent.querySelector('nav,[role="tablist"][aria-orientation="vertical"]'))break;
          stale=parent;
        }
        next.add(stale);
        if(isDrawer){
          const chatControls=app.querySelectorAll('[data-icon="wa-wordmark"],[aria-label="聊天筛选条件"],[aria-label="Chat filters" i],[aria-label="搜索或开始新聊天"],[aria-label="Search or start a new chat" i]');
          for(const item of chatControls){
            if(anchor.contains(item))continue;
            const zone=item.closest('header')||item;
            if(!zone.contains(anchor))next.add(zone);
          }
        }
        whatsAppCallsHeading=anchor;
        break;
      }
    }
    if(!next.size)whatsAppCallsHeading=undefined;
    for(const node of inactiveChatLayers){
      if(!next.has(node)){node.removeAttribute(inactiveChatMarker);inactiveChatLayers.delete(node);}
    }
    for(const node of next){
      if(!node.hasAttribute(inactiveChatMarker))node.setAttribute(inactiveChatMarker,'');
      inactiveChatLayers.add(node);
    }
  }

  const selfMarks=new Map();
  function markWhatsAppSelfCard(){
    const list=document.querySelector('#pane-side');
    const next=new Map();
    if(list){
      const labelSuffix=/[（(]\s*(?:自己|你自己|您自己|您|你|you|yourself)\s*[）)]\s*$/iu;
      const titles=list.querySelectorAll('[data-testid="cell-frame-title"],span[title]');
      for(const title of titles){
        const label=title.getAttribute('title')||title.textContent?.trim()||'';
        if(!labelSuffix.test(label))continue;
        const row=title.closest('[role="row"],[data-testid="cell-frame-container"],[data-testid="cell-frame-wrapper"]');
        if(!row || !list.contains(row))continue;
        const headline=row.querySelector('[data-testid="cell-frame-title"]')||row.querySelector('span[title]');
        if(headline!==title && !headline?.contains(title))continue;
        let card=row.closest('[role="row"]')||row;
        const rowBox=card.getBoundingClientRect();
        for(let depth=0;depth<2 && card.parentElement && card.parentElement!==list;depth++){
          const parent=card.parentElement;
          const bounds=parent.getBoundingClientRect();
          if(parent.children.length!==1 || bounds.height>rowBox.height+14 || bounds.width>rowBox.width+22)break;
          card=parent;
        }
        const box=card.getBoundingClientRect();
        if(box.width<100 || box.height<26 || box.height>125)continue;
        next.set(card,'data-bi-wa-self-card');
        const children=card.querySelectorAll(':scope > div,:scope > div > div,:scope > div > div > div,:scope > div > div > div > div');
        for(const child of children){
          if(child.matches('[role="menu"],[role="menuitem"],[aria-haspopup],img,svg'))continue;
          const bounds=child.getBoundingClientRect();
          if(bounds.width>=box.width*.76 && bounds.height>=box.height*.70)next.set(child,'data-bi-wa-self-surface');
        }
        break;
      }
    }
    for(const [element,attribute] of selfMarks){
      if(next.get(element)!==attribute){element.removeAttribute(attribute);selfMarks.delete(element);}
    }
    for(const [element,attribute] of next){
      if(!element.hasAttribute(attribute))element.setAttribute(attribute,'');
      selfMarks.set(element,attribute);
    }
  }

  function markWhatsAppSurfaces(next){
    const app=document.querySelector('#app');
    if(!app)return;
    const side=app.querySelector('#side,#pane-side');
    const measured=side?.getBoundingClientRect();
    if(measured?.width>=100 && measured.height>=100)whatsAppSideBounds=measured;
    const sideBox=measured?.width>=100 && measured.height>=100?measured:
      (root.hasAttribute(newCallMode) || root.hasAttribute(newCallClosing)?whatsAppSideBounds:undefined);
    const appBox=app.getBoundingClientRect();
    if(appBox.width<200 || !sideBox)return;
    const chat=app.querySelector('#main');
    const pane=chat?.getBoundingClientRect();
    const right=Math.min(appBox.right,innerWidth);
    const bottom=Math.min(appBox.bottom,innerHeight);
    const paneLeft=pane?.width>160?pane.left:sideBox.right;
    const paneWidth=right-paneLeft;
    const contentHeight=bottom-appBox.top;
    const controls='form,button,a,input,textarea,[role="button"],[role="dialog"],[role="menu"],[contenteditable="true"],[data-testid="msg-container"],.message-in,.message-out';
    const protectedMedia='video,audio,iframe,[data-testid*="screen-share"],[data-testid*="video-player"],[class*="video-player"]';
    const isSurface=node=>node instanceof HTMLElement && app.contains(node) &&
      !node.closest(controls+','+protectedMedia) &&
      !node.querySelector(':scope > video,:scope > iframe');
    function sample(x,y,belongs){
      if(x<0 || x>=innerWidth || y<0 || y>=innerHeight)return;
      for(const node of document.elementsFromPoint(x,y)){
        if(isSurface(node) && belongs(node,node.getBoundingClientRect()))next.add(node);
      }
    }
    // The welcome pane can lack #main. Match only the broad surfaces along its outer edges.
    if(paneWidth>=160 && contentHeight>=180){
      const nextCallPaneSurfaces=new Set();
      const coversPane=(node,box)=>!side?.contains(node) && !(side && node.contains(side)) &&
        box.left>=paneLeft-12 && box.width>=paneWidth*.76 && box.height>=contentHeight*.64;
      if(root.hasAttribute(newCallClosing)){
        for(const node of callPaneSurfaces){
          if(isSurface(node) && coversPane(node,node.getBoundingClientRect()))nextCallPaneSurfaces.add(node);
        }
      }
      for(const x of [paneLeft+paneWidth*.08,paneLeft+paneWidth*.91]){
        for(const y of [appBox.top+contentHeight*.16,appBox.top+contentHeight*.81]){
          sample(x,y,(node,box)=>{
            if(!coversPane(node,box))return false;
            nextCallPaneSurfaces.add(node);
            return true;
          });
        }
      }
      for(const node of nextCallPaneSurfaces)next.add(node);
      callPaneSurfaces=nextCallPaneSurfaces;
    }
    if(chat && pane?.width>=160){
      const decorations=chat.querySelectorAll('svg[aria-hidden="true"],canvas[aria-hidden="true"],:scope > div,:scope > div > div,:scope > div > div > div');
      for(const pattern of decorations){
        if(pattern.closest(controls))continue;
        const box=pattern.getBoundingClientRect();
        if(box.width<pane.width*.8 || box.height<pane.height*.7)continue;
        if(pattern.matches('svg,canvas') || getComputedStyle(pattern).pointerEvents==='none')next.add(pattern);
      }
    }
    // Contact header and narrow app rail are separate from the list background.
    for(const headerY of [appBox.top+24,sideBox.top+Math.min(24,sideBox.height/8)]){
      sample(sideBox.left+sideBox.width*.15,headerY,(_node,box)=>
        box.left>=sideBox.left-4 && box.right<=sideBox.right+4 && box.top<sideBox.top+105 &&
        box.width>=sideBox.width*.75 && box.height>=22 && box.height<=155);
    }
    if(sideBox.left-appBox.left>=24){
      sample(sideBox.left-14,appBox.top+contentHeight*.55,(_node,box)=>
        box.right<=sideBox.left+3 && box.width>=24 && box.width<=105 && box.height>=contentHeight*.7);
    }
  }

  function restyle() {
    queued=0;
    if(!root.hasAttribute(active))root.setAttribute(active,'');
    repair?.();
    if(watchedBody!==document.body){
      themeObserver.disconnect();
      themeObserver.observe(root,{attributes:true,attributeFilter:['class','style','data-theme',active]});
      watchedBody=document.body;
      if(watchedBody) themeObserver.observe(watchedBody,{attributes:true,attributeFilter:['class','style','data-theme']});
    }
    if(!anchors || !document.body) return;
    const next=new Set();
    for(const anchor of document.querySelectorAll(anchors)){
      for(let node=anchor.parentElement,depth=0;node&&node!==document.body&&depth<6;node=node.parentElement,depth++){
        if(node.matches('dialog,[role="dialog"],[role="menu"],form,article,[role="listitem"]')) break;
        next.add(node);
      }
    }
    if(platform==='whatsapp'){
      markWhatsAppSurfaces(next);
      markWhatsAppSelfCard();
      refreshNewCallPicker();
      separateWhatsAppCalls();
    }
    if(scanRegions){
      const {surfaces,art}=scanRegions(platform,true);
      const regions=new Map([
        ...Array.from(surfaces,node=>[node,'data-bi-wallpaper-region']),
        ...Array.from(art,node=>[node,'data-bi-wallpaper-region-art'])
      ]);
      for(const [node,attribute] of regionMarkers){
        if(regions.get(node)!==attribute){node.removeAttribute(attribute);regionMarkers.delete(node);}
      }
      for(const [node,attribute] of regions){
        if(!node.hasAttribute(attribute))node.setAttribute(attribute,'');
        regionMarkers.set(node,attribute);
      }
    }
    for(const node of marked) if(!next.has(node)){node.removeAttribute(layer);marked.delete(node);}
    for(const node of next){
      if(!node.hasAttribute(layer))node.setAttribute(layer,'');
      marked.add(node);
    }
  }
  function schedule(){
    if(!queued)queued=requestAnimationFrame(restyle);
  }
  function refreshVisibleSurface(){
    if(!document.hidden)schedule();
  }
  document.addEventListener('visibilitychange',refreshVisibleSurface);
  const themeObserver=new MutationObserver(records=>{
    if(!root.hasAttribute(active) || records.some(record=>record.attributeName!==active))schedule();
  });
  const structureObserver=new MutationObserver(records=>{
    for(const {target,addedNodes,removedNodes} of records){
      if(target.nodeType===1 && target.closest('[contenteditable="true"],[data-message-id],.message-in,.message-out,.module-message,.bubble'))continue;
      if(platform==='whatsapp' && target.nodeType===1 && root.hasAttribute(newCallClosing) &&
        (target.closest('#app') || target===document.body ||
          (newCallPicker && (target.contains(newCallPicker) || newCallPicker.contains(target))))) {
        // Handle the replacement surface in this DOM commit, before it can paint its native background.
        if(queued)cancelAnimationFrame(queued);
        restyle();
        return;
      }
      if(platform==='whatsapp' && target.nodeType===1 &&
        ((whatsAppCallsHeading && target.contains(whatsAppCallsHeading)) ||
          target.matches('#side,#pane-side,[role="tabpanel"],[role="tab"],[data-testid*="calls-panel"],[aria-label="通话抽屉菜单"],[aria-label="Calls drawer menu" i]') ||
          (addedNodes.length && Array.from(addedNodes).some(node=>node.nodeType===1 &&
            (node.matches('h1,h2,[role="heading"],[data-testid*="calls-panel"]') ||
             node.querySelector('h1,h2,[role="heading"],[data-testid*="calls-panel"]')))))){
        schedule();break;
      }
      if(telegramPanels && target.nodeType===1 && target.matches(telegramPanels)){
        schedule();break;
      }
      if(platform==='whatsapp' && target instanceof HTMLElement &&
        (target.matches('[data-bi-wallpaper-surface]') ||
          (target.closest('#pane-side') && [...addedNodes,...removedNodes].some(node=>node.nodeType===1)))){

        schedule();break;
      }

      const relevant=node=>node.nodeType===1 && (node===watchedBody || node.hasAttribute('data-bi-native-wallpaper') ||
        (anchors && (node.matches(anchors)||node.querySelector(anchors))));
      if([...addedNodes,...removedNodes].some(relevant) ||
        (scanRegions && target.nodeType===1 && (target.matches('[data-bi-wallpaper-surface],[data-bi-wallpaper-region]') ||
          (anchors && target.closest(anchors))) && [...addedNodes,...removedNodes].some(node=>node.nodeType===1))){
        schedule();break;
      }
    }
  });
  const watchTabs=telegramPanels || platform==='whatsapp';
  structureObserver.observe(root,watchTabs
    ? {childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden','aria-hidden','aria-selected','aria-current']}
    : {childList:true,subtree:true});
  function onWhatsAppNavigation(event){
    if(!(event.target instanceof Element))return;
    const button=event.target.closest(':is([role="tab"],button,[role="button"])');
    if(!button || (!button.closest('#app') && !newCallPicker?.contains(button)))return;
    const actionLabel=button.getAttribute('aria-label')||button.getAttribute('title')||button.getAttribute('data-tooltip-content')||button.textContent.trim();
    const newCallIcon=button.querySelector('[data-icon]')?.getAttribute('data-icon')||'';
    const inCalls=button.closest(callsDrawer) || root.hasAttribute('data-bi-wa-calls');
    if(inCalls && (newCallTitle.test(actionLabel.trim()) || /^(?:new-call|call-plus|phone-plus)$/i.test(newCallIcon))){
      finishNewCallClose();
      root.setAttribute(newCallMode,'');
      clearTimeout(newCallPending);
      newCallPending=setTimeout(clearNewCallTransition,2600);
      schedule();
      return;
    }
    if(newCallPicker?.contains(button) &&
      (/^(?:关闭|關閉|返回|close|back)$/iu.test(actionLabel.trim()) || /^(?:x|close|back|arrow-left)$/iu.test(newCallIcon))){
      beginNewCallClose();
      return;
    }
    const side=document.querySelector('#side,#pane-side');
    const buttonBounds=button.getBoundingClientRect();
    const sideBounds=side?.getBoundingClientRect();
    const appLeft=document.querySelector('#app')?.getBoundingClientRect().left??0;
    const rail=button.closest('nav,[role="tablist"][aria-orientation="vertical"]') ||
      (sideBounds && buttonBounds.left<sideBounds.left && buttonBounds.right<=sideBounds.left+3 && buttonBounds.left-appLeft<=90);
    if(!rail)return;
    const label=[button.getAttribute('aria-label'),button.getAttribute('title'),
      button.getAttribute('data-tooltip-content'),button.textContent].filter(Boolean).map(value=>value.trim());
    const icon=button.querySelector('[data-icon]')?.getAttribute('data-icon')||'';
    const calls=label.some(value=>/^(?:通话|通話|calls)$/iu.test(value)) ||
      /^(?:calls?|phone|telephone)(?:-(?:outline|filled|active|tab|menu))?$/i.test(icon);
    if(calls && !root.hasAttribute('data-bi-wa-calls')){
      root.setAttribute(callsPending,'');
      clearTimeout(whatsAppCallsTimer);
      whatsAppCallsTimer=setTimeout(()=>{finishWhatsAppCallsOpening();schedule();},2800);
    } else if(!calls){
      finishWhatsAppCallsOpening();
      finishNewCallClose();
    }
    schedule();
  }
  const onWhatsAppKey=event=>{
    if(event.key==='Escape' && !event.isComposing)beginNewCallClose();
  };
  if(platform==='whatsapp'){
    document.addEventListener('click',onWhatsAppNavigation,true);
    document.addEventListener('keydown',onWhatsAppKey,true);
  }
  if(telegramPanels){
    window.addEventListener('hashchange',schedule);
    window.addEventListener('popstate',schedule);
    window.addEventListener('pageshow',schedule);
  }
  if(platform==='whatsapp'||scanRegions)window.addEventListener('resize',schedule);
  restyle();
  return {
    refresh:schedule,
    refreshNow(){
      if(queued)cancelAnimationFrame(queued);
      restyle();
    },
    stop(){
      if(queued)cancelAnimationFrame(queued);
      document.removeEventListener('visibilitychange',refreshVisibleSurface);
      structureObserver.disconnect();
      if(telegramPanels){
        window.removeEventListener('hashchange',schedule);
        window.removeEventListener('popstate',schedule);
        window.removeEventListener('pageshow',schedule);
      }
      if(platform==='whatsapp'||scanRegions)window.removeEventListener('resize',schedule);
      for(const [node,attribute] of regionMarkers)node.removeAttribute(attribute);
      regionMarkers.clear();
      for(const [element,attribute] of selfMarks)element.removeAttribute(attribute);
      selfMarks.clear();
      if(platform==='whatsapp'){
        document.removeEventListener('click',onWhatsAppNavigation,true);
        document.removeEventListener('keydown',onWhatsAppKey,true);
        finishNewCallClose();
        callPaneSurfaces.clear();
        finishWhatsAppCallsOpening();
        clearNewCallTransition();
      }
      for(const element of inactiveChatLayers)element.removeAttribute(inactiveChatMarker);
      inactiveChatLayers.clear();
      if(platform==='whatsapp')root.removeAttribute('data-bi-wa-calls');
      themeObserver.disconnect();
      for(const node of marked)node.removeAttribute(layer);
      marked.clear();
      root.removeAttribute(active);
    }
  };
},googleLogin?null:"googlevoice",googleLogin?undefined:scanRegions);
  const translate=window.__biTalksGoogleVoiceTranslationResult;
  let parts=[],image,transferRevision='0';
  const maximum=11185000;
  let collected=0;
  window.__biTalksGoogleVoiceTranslationResult=(id,encoded,partial)=>{
    if (!id.startsWith('biwallpaper')) return translate?.(id,encoded,partial);
    if (partial) return;
    try {
      switch(id) {
        case 'biwallpaperbegin': parts=[];collected=0;break;
        case 'biwallpaperchunk': {
          const part=atob(encoded);
          collected+=part.length;
          if (collected<=maximum) parts.push(part);
          break;
        }
        case 'biwallpaperimage':
          transferRevision=atob(encoded);
          if (collected<=maximum) image=parts.join('');
          parts=[];collected=0;break;
        case 'biwallpaperframe': {
          const frame=JSON.parse(atob(encoded));
          if (Array.isArray(frame) && (frame.length===6 || frame.length===7) && frame.every(Number.isFinite)) {
            const nextImage=image, revision=transferRevision;
            image=undefined;
            if (nextImage) {
              void Promise.resolve(apply(nextImage,frame)).then(ok=>{
                let state=ok?'ok':'failed';
                if(ok && !googleLogin){
                  const remaining=scanRegions("googlevoice");
                  if(remaining.surfaces.size || remaining.art.size)state='covered';
                }
                try { window.chrome.webview.postMessage('translate\tbiwallpaperstatus\ten\t'+btoa(revision+':'+state)); } catch {}
              });
            } else apply(undefined,frame,true);
          }
          break;
        }
        case 'biwallpaperclear': image=undefined;parts=[];collected=0;apply(null,null);break;
      }
    } catch {}
  };
  try { window.chrome.webview.postMessage('translate\tbiwallpaperinit\ten\t'+btoa('wallpaper-ready')); } catch {}
}
if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',startWorkspaceWallpaper,{once:true});
else startWorkspaceWallpaper();
