(function installGoogleChatTranslation() {
  if (!document.documentElement) { addEventListener('DOMContentLoaded', installGoogleChatTranslation, { once: true }); return; }
  // Never inspect Google account/password pages or other Google products.
  const isChat = () => location.hostname === 'chat.google.com' ||
    (location.hostname === 'mail.google.com' && location.pathname.startsWith('/chat/'));
  if (!isChat() || window.__biTalksGoogleChatInstalled) return;
  window.__biTalksGoogleChatInstalled = true;
  const mark = '[data-bitalks-chat-translation]';
  const bodySelector = '[data-message-id] .DTp27d,[data-message-id] [data-message-text],.DTp27d';
  const composerSelector = '[contenteditable="true"][role="textbox"],[contenteditable="true"][g_editable="true"],textarea[aria-label*="message" i],textarea[aria-label*="消息"]';
  const han = /[\u3400-\u9fff]/;
  const pending = new Map();
  const cache = new Map();
  const nodes = new WeakMap();
  let preferences = { enabled: true, color: '#d8ff00', size: 15 };
  let sequence = 0, timer, composing = false, outgoing;
  const encode = text => btoa(unescape(encodeURIComponent(text)));
  const decode = text => decodeURIComponent(escape(atob(text)));
  const textOf = element => {
    const clone = element.cloneNode(true);
    clone.querySelectorAll(mark + ',[role="button"],button,time,img,video,audio').forEach(n => n.remove());
    return (clone.innerText || clone.textContent || '').replace(/\u00a0/g, ' ').trim();
  };
  const visible = element => {
    const rect = element.getBoundingClientRect();
    return element.isConnected && rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight && getComputedStyle(element).visibility !== 'hidden';
  };
  function status(text) {
    let node = document.getElementById('bitalks-chat-status');
    if (!node) {
      node = document.createElement('div');
      node.id = 'bitalks-chat-status';
      node.setAttribute('role', 'status');
      node.style.cssText = 'position:fixed;bottom:85px;right:24px;z-index:2147483647;background:#263447;color:white;padding:9px 14px;border-radius:9px;font:13px system-ui;pointer-events:none';
      document.body.append(node);
    }
    node.textContent = text;
    clearTimeout(node.dismissTimer);
    node.dismissTimer = setTimeout(() => node.remove(), 4500);
  }
  function render(element, text, source) {
    if (!element.isConnected || !preferences.enabled || textOf(element) !== source) return;
    let node = element.querySelector(mark);
    if (!node) {
      node = document.createElement('div');
      node.setAttribute('data-bitalks-chat-translation', 'true');
      node.style.cssText = 'display:block;margin-top:6px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.4';
      element.append(node);
    }
    if (node.textContent !== text) node.textContent = text;
    node.style.color = preferences.color;
    node.style.fontSize = preferences.size + 'px';
    nodes.set(element, source);
  }
  function request(item, target) {
    const id = 'gc' + Date.now().toString(36) + (++sequence).toString(36);
    item.url = location.href;
    item.timer = setTimeout(() => fail(id), 45000);
    pending.set(id, item);
    try { window.chrome.webview.postMessage('translate\t' + id + '\t' + target + '\t' + encode(item.text)); }
    catch { fail(id); }
  }
  const candidates = new Set(), dirty = new WeakSet(), sources = new WeakMap();
  let scanQueue = [], scanIndex = 0, scanning = false, rescan = false;
  function collect(root) {
    if (!(root instanceof Element) || root.closest(mark)) return;
    const parent = root.closest(bodySelector);
    if (parent) { candidates.add(parent); dirty.add(parent); }
    if (root.matches(bodySelector)) { candidates.add(root); dirty.add(root); }
    for (const node of root.querySelectorAll(bodySelector)) { candidates.add(node); dirty.add(node); }
  }
  function scan() {
    timer = undefined;
    if (!isChat() || !preferences.enabled || document.visibilityState !== 'visible') { scanning=false;scanQueue=[];return; }
    if (!scanning) { scanQueue=[...candidates].reverse();scanIndex=0;scanning=true; }
    const until=performance.now()+4;
    let count=[...pending.values()].filter(x=>x.kind==='incoming').length, processed=0;
    while(scanIndex<scanQueue.length && processed++<20 && performance.now()<until) {
      const element=scanQueue[scanIndex++];
      if(!element.isConnected){candidates.delete(element);continue;}
      if(!dirty.has(element) && nodes.has(element) && element.querySelector(mark)) continue;
      if(!visible(element) || element.closest('[contenteditable="true"],nav,[role="navigation"],[role="menu"],[role="toolbar"]'))continue;
      let text=sources.get(element);
      if(dirty.has(element)||text===undefined){text=textOf(element);sources.set(element,text);dirty.delete(element);}
      if(!/\p{L}/u.test(text) || /^(?:this message was deleted|message deleted|删除了此消息|这条消息已删除|photo|video|sticker)[.!。]?$/iu.test(text))continue;
      if(nodes.get(element)!==text)element.querySelector(mark)?.remove();
      if(cache.has(text)){render(element,cache.get(text),text);continue;}
      if(Number(element.dataset.bitalksRetry||0)>Date.now())continue;
      if(count>=2 || [...pending.values()].some(x=>x.text===text))continue;
      count++;request({kind:'incoming',element,text},han.test(text) && !/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(text) ? 'en' : 'zh');
    }
    if(scanIndex<scanQueue.length){timer=setTimeout(scan,16);return;}
    scanning=false;scanQueue=[];
    if(rescan){rescan=false;schedule();}
  }
  function schedule() { if(scanning){rescan=true;return;}if(!timer)timer=setTimeout(scan,120); }
  function composerFrom(target) {
    const element = target instanceof Element ? target.closest(composerSelector) : null;
    if (!element || !visible(element) || element.closest('[role="search"],nav')) return null;
    return element;
  }
  const composerText = element => (element instanceof HTMLTextAreaElement ? element.value : element.innerText || element.textContent || '').trim();
  function beginOutgoing(composer) {
    if (!preferences.enabled || !isChat()) return false;
    const text = composerText(composer);
    if (!text || !han.test(text)) return false;
    if (outgoing) return true;
    outgoing = { kind: 'outgoing', composer, text };
    status('正在翻译输入内容…');
    request(outgoing, 'en');
    return true;
  }
  function fail(id) {
    const item = pending.get(id);
    if (!item) return;
    clearTimeout(item.timer);
    pending.delete(id);
    if (item.kind === 'outgoing') {
      if (outgoing === item) outgoing = undefined;
      status('翻译失败，原文已保留，未发送。');
    } else if (item.element.isConnected) {
      item.element.dataset.bitalksRetry = String(Date.now() + 30000);
    }
    schedule();
  }
  // These callback names are the existing native host translation protocol.
  window.__biTalksGoogleVoiceTranslationResult = (id, encoded, partial = false) => {
    if (partial) return;
    const item = pending.get(id);
    if (!item) return;
    let translated;
    try { translated = decode(encoded).trim(); } catch { fail(id); return; }
    if (!translated) { fail(id); return; }
    clearTimeout(item.timer);
    pending.delete(id);
    if (item.kind === 'incoming') {
      cache.set(item.text, translated);
      if (cache.size > 2000) cache.delete(cache.keys().next().value);
      render(item.element, translated, item.text);
      schedule();
      return;
    }
    outgoing = undefined;
    const composer = item.composer;
    if (!preferences.enabled || !composer.isConnected || location.href !== item.url || composerText(composer) !== item.text) {
      status('输入内容已改变，未替换或发送。'); return;
    }
    composer.focus();
    if (composer instanceof HTMLTextAreaElement) {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(composer, translated);
      composer.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: translated }));
    } else {
      const range = document.createRange();
      range.selectNodeContents(composer);
      const selection = getSelection();
      selection.removeAllRanges(); selection.addRange(range);
      if (!document.execCommand('insertText', false, translated)) {
        composer.textContent = translated;
        composer.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: translated }));
      }
    }
    // Leave the translated draft for review; never send on a delayed network callback.
    status('已翻译为英文，确认后按 Enter 发送。');
  };
  window.__biTalksGoogleVoiceTranslationError = fail;
  window.__biTalksGoogleVoiceTranslationPreferences = (enabled, color, size) => {
    preferences = { enabled: Boolean(enabled), color: /^#[0-9a-f]{6}$/i.test(color) ? color : '#d8ff00', size: Math.max(10, Math.min(24, Number(size) || 15)) };
    window.__biTalksTwoStepTranslation?.syncPreferences?.();
    if(!preferences.enabled){cache.clear();pending.forEach(item=>clearTimeout(item.timer));pending.clear();outgoing=undefined;document.getElementById('bitalks-chat-status')?.remove();}
    document.querySelectorAll(mark).forEach(node => {
      if (!preferences.enabled) node.remove();
      else { node.style.color = preferences.color; node.style.fontSize = preferences.size + 'px'; }
    });
    schedule();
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
      // Plain-text editing keeps native input events and avoids TrustedHTML sinks.
      if (!document.execCommand('insertText', false, translated)) return false;
      // Chromium may create mixed text/DIV paragraphs. Canonicalize only when
      // the existing layout reader cannot round-trip the native edit exactly.
      if (textOf(editor).replace(/\u00a0/g, ' ') !== translated.replace(/\u00a0/g, ' ')) {
        const fragment = document.createDocumentFragment();
        translated.split('\n').forEach((line, index) => {
          if (index) fragment.appendChild(document.createElement('br'));
          fragment.appendChild(document.createTextNode(line));
        });
        editor.replaceChildren(fragment);
        const range = document.createRange(); range.selectNodeContents(editor); range.collapse(false);
        const selection = window.getSelection(); selection?.removeAllRanges(); selection?.addRange(range);
        editor.dispatchEvent(new InputEvent('input', {bubbles:true,composed:true,inputType:'insertText',data:translated}));
      }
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
  const syncPreferences=()=>{const enabled=!!options.enabled();if(enabled!==lastEnabled){cancel();enterHeld=false;blockEnterCycle=false;pointerBlocked=false;}lastEnabled=enabled;return enabled;};
  const preferenceObserver=new MutationObserver(syncPreferences);
  preferenceObserver.observe(document.documentElement,{attributes:true,attributeFilter:['style']});
  const preferenceTimer=setInterval(syncPreferences,1500);
  const controller={version,platform:options.platform,syncPreferences,destroy(){preferenceObserver.disconnect();clearInterval(preferenceTimer);abort.abort();cancel();document.getElementById('bi-talks-two-step-status')?.remove();},inspect(){return [...drafts.values()].map(j=>({phase:j.phase}));}};
  window.__biTalksTwoStepTranslation=controller;
  return controller;
};
  const twoStepRequests = new Map(); let twoStepSequence = 0;
  const oldResult = window.__biTalksGoogleVoiceTranslationResult;
  const oldError = window.__biTalksGoogleVoiceTranslationError;
  window.__biTalksGoogleVoiceTranslationResult = (id,encoded,partial=false) => {
    if (!String(id).startsWith('gctwostep')) return oldResult?.(id,encoded,partial);
    if (partial) return;
    const request=twoStepRequests.get(id);if(!request)return;
    clearTimeout(request.timer);clearInterval(request.watch);twoStepRequests.delete(id);
    try { request.resolve(decodeURIComponent(escape(atob(encoded)))); } catch(error) {request.reject(error);}
  };
  window.__biTalksGoogleVoiceTranslationError = id => {
    if (!String(id).startsWith('gctwostep')) return oldError?.(id);
    const request=twoStepRequests.get(id);if(!request)return;
    clearTimeout(request.timer);clearInterval(request.watch);twoStepRequests.delete(id);request.reject(new Error('翻译失败'));
  };
  installTwoStepTranslation({platform:'googlechat',enabled:()=>preferences.enabled,translate:(text,valid)=>new Promise((resolve,reject)=>{
    if(valid && !valid()){reject(new Error("输入内容或聊天已变化"));return;}
    const id='gctwostep'+Date.now()+'x'+(++twoStepSequence);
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
  function start() {
    collect(document.body);
    new MutationObserver(changes => {
      let changed=false;
      for(const change of changes){
        const target=change.target instanceof Element?change.target:change.target.parentElement;
        if(!target || target.closest(mark+',#bi-talks-two-step-status,#bitalks-chat-status,[contenteditable="true"]'))continue;
        if(change.type==='characterData'){
          const message=target.closest(bodySelector);if(message){dirty.add(message);candidates.add(message);changed=true;}continue;
        }
        const affected=[...change.addedNodes,...change.removedNodes];
        if(affected.length && affected.every(n=>n instanceof Element && n.matches(mark)))continue;
        const message=target.closest(bodySelector);
        if(message){dirty.add(message);candidates.add(message);changed=true;}
        for(const node of change.addedNodes){if(node instanceof Element){const size=candidates.size;collect(node);if(candidates.size!==size)changed=true;}}
      }
      if(changed)schedule();
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
    schedule();
  }
  if (document.body) start(); else addEventListener('DOMContentLoaded', start, { once: true });
  addEventListener('scroll', schedule, true);
  addEventListener('resize', schedule);
  addEventListener('visibilitychange', schedule);
  // Retry failures with a bounded cooldown even if the page stops mutating.
  setInterval(schedule, 5000);
})();

;function startWorkspaceWallpaper() {
  if (!document.body) return;
  const host=location.hostname;
  const googleLogin=host==='accounts.google.com' && /^\/(?:v[0-9]+\/)?(?:signin|ServiceLogin)(?:[/?]|$)/i.test(location.pathname);
  if (location.protocol!=='https:' || !(googleLogin || host==='chat.google.com'||(host==='mail.google.com'&&location.pathname.startsWith('/chat/')))) return;
  const scanRegions=function scanWallpaperRegions(platform, retain=false){
  const regions={
    whatsapp:[['#main','[data-testid="conversation-panel-wrapper"]','#app'],['#side','#pane-side']],
    telegram:[['#MiddleColumn','#column-center','.MiddleColumn','.chat'],['#LeftColumn','#column-left','.LeftColumn','.sidebar-left-section']],
    zoom:[['#wc-container-right','.chat-message-pane','.welcome-container','#wc-container','main','#root'],['#wc-container-left']],
    teams:[['[data-tid="message-pane"]','[data-tid="app-layout-area--main"]','#app-container'],['[data-tid="chat-pane-list"]','[data-tid="app-layout-area--navigation"]']],
    googlevoice:[['gv-thread-view','gv-message-thread','gv-app'],['gv-conversations-list','gv-thread-list','gv-side-nav']],
    googlechat:[['[data-is-chat-pane]','.aia','c-wiz[role="main"]','[role="main"]','#app'],['[role="navigation"]']]
  }[platform];
  const surfaces=new Set(), art=new Set();
  if(!regions)return {surfaces,art};
  const protectedArea='form,button,input,textarea,dialog,[role="button"],[role="dialog"],[role="alertdialog"],[role="menu"],[contenteditable="true"],video,audio,iframe,object,embed,[data-message-id],[data-testid="msg-container"],.message-in,.message-out,.bubble,.Message,.module-message,[data-testid="intro-card"],[data-tid="chat-pane-message"],[data-tid*="video"],[data-tid*="screen-share"],[data-testid*="screen-share"],[data-testid*="video-player"],[class*="video-player"],[class*="share-screen"]';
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
    const host=selectors.map(selector=>document.querySelector(selector)).find(Boolean);
    if(!host || host.closest(protectedArea))continue;
    const frame=host.getBoundingClientRect();
    const sideEdge=platform==='whatsapp' && host.id==='app'
      ? document.querySelector('#side')?.getBoundingClientRect().right : undefined;
    // The app-wide WhatsApp fallback is only for the welcome pane beside its contact list.
    if(platform==='whatsapp' && host.id==='app' && !sideEdge)continue;
    const left=Math.max(0,sideEdge??frame.left), right=Math.min(innerWidth,frame.right);
    const top=Math.max(0,frame.top), bottom=Math.min(innerHeight,frame.bottom);
    const width=right-left,height=bottom-top;
    if(width<(index?110:180) || height<180)continue;
    const nodes=[[host,0]];
    for(let n=0;n<nodes.length && n<125;n++){
      const [node,depth]=nodes[n];
      if(node.matches(protectedArea) || node.hasAttribute('data-bi-native-wallpaper'))continue;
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
  const apply=(function installNativeWallpaper(css, watchSurface, platform, scanRegions) {
  let picture, layer, sheet, bitmap, frame, raster, imageKey, decoding, watcher;
  let generation=0;
  function draw() {
    if (!bitmap || !frame || !document.body) return false;
    const ratio = window.devicePixelRatio || 1;
    const [width,height,left,top,x,y,contain=0] = frame;
    if (![width,height,left,top,x,y].every(Number.isFinite) || width<=0 || height<=0) return false;
    const viewportWidth=Math.max(1,Math.round(window.innerWidth*ratio));
    const viewportHeight=Math.max(1,Math.round(window.innerHeight*ratio));
    const viewWidth=Math.min(viewportWidth,Math.max(1,Math.round(width-left)));
    const viewHeight=Math.min(viewportHeight,Math.max(1,Math.round(height-top)));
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
      window.addEventListener('resize',draw);
      raster=undefined;
    }
    if (!sheet) {
      sheet=new CSSStyleSheet();
      sheet.replaceSync(css);
    }
    if(!document.adoptedStyleSheets.includes(sheet))document.adoptedStyleSheets=[...document.adoptedStyleSheets,sheet];
    if(!document.documentElement.hasAttribute('data-bi-wallpaper-active'))
      document.documentElement.setAttribute('data-bi-wallpaper-active','');
    const key=[width,height,left,top,viewWidth,viewHeight,ratio,x,y,contain].join(',');
    if (key===raster) return true;
    raster=key;
    Object.assign(picture.style,{width:viewWidth/ratio+'px',height:viewHeight/ratio+'px',left:'0',top:'0'});
    if(picture.width!==viewWidth)picture.width=viewWidth;
    if(picture.height!==viewHeight)picture.height=viewHeight;
    const scale=(contain?Math.min:Math.max)(width/bitmap.width,height/bitmap.height);
    const imageWidth=bitmap.width*scale,imageHeight=bitmap.height*scale;
    const context=picture.getContext('2d');
    context.clearRect(0,0,viewWidth,viewHeight);
    context.drawImage(bitmap,(width-imageWidth)*x/100-left,(height-imageHeight)*y/100-top,imageWidth,imageHeight);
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
      window.removeEventListener('resize',draw);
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
})((googleLogin?"html[data-bi-wallpaper-active],html[data-bi-wallpaper-active] body,html[data-bi-wallpaper-active] body > div#initialView,html[data-bi-wallpaper-active] body > div[role=\"presentation\"],html[data-bi-wallpaper-active] #view_container{background-color:transparent!important;background-image:none!important}":"html[data-bi-wallpaper-active],html[data-bi-wallpaper-active] body,html[data-bi-wallpaper-active] #app:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] #gb:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] [role=\"main\"]:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] [role=\"navigation\"]:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] [role=\"complementary\"]:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] [data-is-chat-pane]:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] .aia:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] .aeN:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] .nH:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] .bkK:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] .bAw:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] .aDP:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] .AD:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] .I5:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *){background-color:transparent!important;background-image:none!important}html[data-bi-wallpaper-active] [role=\"navigation\"]:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *){text-shadow:0 1px 3px #000,0 0 3px #000}html[data-bi-wallpaper-active] :is([role=\"dialog\"],[role=\"menu\"],[contenteditable=\"true\"]){text-shadow:none}html[data-bi-wallpaper-active] #app > div:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] c-wiz[role=\"main\"]:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] [data-is-chat-pane] > div:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *),html[data-bi-wallpaper-active] [data-bi-wallpaper-surface]:not(:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]),:is(form,dialog,[role=\"dialog\"],[role=\"alertdialog\"],[role=\"menu\"],video,audio,iframe,[data-tid*=\"screen-share\"],[data-testid*=\"screen-share\"],[data-testid*=\"video-player\"],[class*=\"video-player\"]) *){background-color:transparent!important;background-image:none!important}html[data-bi-wallpaper-active] [data-bi-wallpaper-region],html[data-bi-wallpaper-active] [data-bi-wallpaper-region]::before,html[data-bi-wallpaper-active] [data-bi-wallpaper-region]::after{background-color:transparent!important;background-image:none!important}html[data-bi-wallpaper-active] [data-bi-wallpaper-region-art]{visibility:hidden!important}html[data-bi-wallpaper-active] [role=\"navigation\"],html[data-bi-wallpaper-active] [data-is-chat-pane] [role=\"complementary\"]{background-color:transparent!important;background-image:none!important;backdrop-filter:none!important}html[data-bi-wallpaper-active] [role=\"navigation\"] [aria-selected=\"true\"],html[data-bi-wallpaper-active] [role=\"navigation\"] [aria-current=\"page\"],html[data-bi-wallpaper-active] [data-is-chat-pane] [aria-selected=\"true\"]{background-color:rgba(205,225,255,.24)!important;background-image:none!important;box-shadow:inset 0 0 0 1px rgba(223,236,255,.40);backdrop-filter:blur(9px) saturate(1.13)!important}html[data-bi-wallpaper-active] [data-message-id] [data-message-text],html[data-bi-wallpaper-active] [data-message-id] .DTp27d{background-image:none!important;backdrop-filter:blur(5px);background-color:rgba(27,33,46,.78)!important;}html[data-bi-wallpaper-active] [data-message-id][data-is-own-message=\"true\"] [data-message-text],html[data-bi-wallpaper-active] [data-message-id][data-is-own-message=\"true\"] .DTp27d{background-image:none!important;backdrop-filter:blur(5px);background-color:rgba(25,70,111,.78)!important;}"),function watchWallpaperSurface(platform, repair, scanRegions) {
  const root=document.documentElement;
  const active='data-bi-wallpaper-active';
  const layer='data-bi-wallpaper-surface';
  const anchors={
    whatsapp:'#side,#main,[data-testid="conversation-panel-wrapper"]',
    telegram:'#LeftColumn,#MiddleColumn,#column-left,#column-center,.sidebar-left-section,.chat-background',
    zoom:'#wc-container-left,#wc-container-right,.welcome-page,.welcome-container,.chat-message-pane',
    teams:'[data-tid="app-layout-area--main"],[data-tid="chat-pane-list"],[data-tid="message-pane"]',
    signal:'.Inbox,.ConversationView,.module-timeline,.module-left-pane',
    googlevoice:'gv-side-nav,gv-conversations-list,gv-thread-view,gv-message-thread',
    googlechat:'[data-is-chat-pane],[data-message-list],c-wiz[role="main"]'
  }[platform];
  const marked=new Set();
  const regionMarkers=new Map();
  let queued=0;
  let watchedBody;
  function markWhatsAppSurfaces(next){
    const app=document.querySelector('#app');
    const side=app?.querySelector('#side');
    if(!side)return;
    const appBox=app.getBoundingClientRect();
    const sideBox=side.getBoundingClientRect();
    if(appBox.width<200 || sideBox.width<100 || sideBox.height<100)return;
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
      for(const x of [paneLeft+paneWidth*.08,paneLeft+paneWidth*.91]){
        for(const y of [appBox.top+contentHeight*.16,appBox.top+contentHeight*.81]){
          sample(x,y,(node,box)=>!side.contains(node) && !node.contains(side) &&
            box.left>=paneLeft-12 && box.width>=paneWidth*.76 && box.height>=contentHeight*.64);
        }
      }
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
    if(platform==='whatsapp')markWhatsAppSurfaces(next);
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
  function schedule(){if(!queued)queued=requestAnimationFrame(restyle);}
  const themeObserver=new MutationObserver(records=>{
    if(!root.hasAttribute(active) || records.some(record=>record.attributeName!==active))schedule();
  });
  const structureObserver=new MutationObserver(records=>{
    for(const {target,addedNodes,removedNodes} of records){
      if(platform==='whatsapp' && target instanceof HTMLElement && target.matches('[data-bi-wallpaper-surface]')){
        schedule();break;
      }
      if(target.nodeType===1 && target.closest('[contenteditable="true"],[data-message-id],.message-in,.message-out,.module-message,.bubble'))continue;
      const relevant=node=>node.nodeType===1 && (node===watchedBody || node.hasAttribute('data-bi-native-wallpaper') ||
        (anchors && (node.matches(anchors)||node.querySelector(anchors))));
      if([...addedNodes,...removedNodes].some(relevant) ||
        (scanRegions && target.nodeType===1 && (target.matches('[data-bi-wallpaper-surface],[data-bi-wallpaper-region]') ||
          (anchors && target.closest(anchors))) && [...addedNodes,...removedNodes].some(node=>node.nodeType===1))){
        schedule();break;
      }
    }
  });
  structureObserver.observe(root,{childList:true,subtree:true});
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
      structureObserver.disconnect();
      if(platform==='whatsapp'||scanRegions)window.removeEventListener('resize',schedule);
      for(const [node,attribute] of regionMarkers)node.removeAttribute(attribute);
      regionMarkers.clear();
      themeObserver.disconnect();
      for(const node of marked)node.removeAttribute(layer);
      marked.clear();
      root.removeAttribute(active);
    }
  };
},googleLogin?null:"googlechat",googleLogin?undefined:scanRegions);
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
                  const remaining=scanRegions("googlechat");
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
