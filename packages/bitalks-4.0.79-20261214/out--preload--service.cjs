"use strict";
function splitChatLiteralParts(text) {
  const candidates = [];
  function collect(pattern, accept = () => true, trimUrl = false) {
    for (const match of text.matchAll(pattern)) {
      let value = match[0];
      if (trimUrl) {
        value = value.replace(/[.,!?;:]+$/u, "");
        for (const [open, close] of [["(", ")"], ["[", "]"], ["{", "}"]]) {
          const extraClosers = value.split(close).length - value.split(open).length;
          for (let i = 0; i < extraClosers && value.endsWith(close); i++) value = value.slice(0, -1);
        }
        value = value.replace(/[.,!?;:]+$/u, "");
      }
      if (value && accept(value)) candidates.push({ start: match.index, end: match.index + value.length });
    }
  }

  // Keep encoded, international, and bracketed URL components byte-for-byte.
  collect(/(?<![A-Za-z0-9_])(?:[a-z][a-z\d+.-]*:\/\/|(?:mailto|bitcoin|bitcoincash|bchtest|bchreg|ethereum|solana|tron|litecoin|dogecoin|monero|ton|cardano|kaspa|lightning):)[^\s<>"“”‘’\x60，。！？；、：）》】]+/giu, undefined, true);
  collect(/(?<![A-Za-z0-9@])\/\/(?:[A-Za-z0-9][^\s<>"“”‘’\x60，。！？；、：）》】]*|\[[a-f\d:]+\][^\s<>"“”‘’\x60，。！？；、：）》】]*)/giu,
    (value) => /^\/\/(?:[^/?#]*[.:]|\[)/u.test(value), true);
  collect(/(?<![\w.@+-])(?:[\w.!#$%&'*+/=?^_{}|~-]+|"[^"\r\n]+")@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:xn--[a-z0-9-]{2,59}|[a-z]{2,63})(?![\w-])/giu);
  const hasSuitableTld = (host) => {
    const tld = host.split(".").at(-1);
    return !(/[a-z]/iu.test(tld) && /[^\x00-\x7f]/u.test(tld));
  };
  collect(/(?<![\w.@+-])[\p{L}\p{N}._%+-]+@(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+[\p{L}][\p{L}\p{N}-]+/gu,
    (value) => /[^\x00-\x7f]/u.test(value) && hasSuitableTld(value.split("@").at(-1)));
  collect(/(?<![\w@.-])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:xn--[a-z0-9-]{2,59}|[a-z]{2,63})(?![\w-])(?::\d{1,5})?(?:[/?#][^\s<>"“”‘’\x60，。！？；、：）》】]*)?/giu,
    undefined, true);
  collect(/(?<![\p{L}\p{N}@.-])(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?\.)+[\p{L}][\p{L}\p{N}-]{1,62}(?![\p{L}\p{N}-])(?::\d{1,5})?(?:[/?#][^\s<>"“”‘’\x60，。！？；、：）》】]*)?/gu,
    (value) => {
      const host = value.split(/[:/?#]/u, 1)[0];
      return /[^\x00-\x7f]/u.test(host) && hasSuitableTld(host);
    }, true);
  collect(/(?<![\w.@])(?:\d{1,3}\.){3}\d{1,3}(?::\d{1,5})?(?:[/?#][^\s<>"“”‘’\x60，。！？；、：）》】]*)?/gu,
    (value) => /[:/?#]/u.test(value) && value.split(/[:/?#]/u, 1)[0].split(".").every((octet) => Number(octet) <= 255), true);
  collect(/\[[a-f\d:]+\](?::\d{1,5})?(?:[/?#][^\s<>"“”‘’\x60，。！？；、：）》】]*)?/giu,
    (value) => value.slice(0, value.indexOf("]")).includes(":"), true);
  collect(/(?<![\w-])(?:-1|0):[0-9a-f]{64}(?![\w-])/giu);

  function isWalletAddress(value) {
    if (/^0x(?:[0-9a-f]{40}|[0-9a-f]{64})$/iu.test(value)) return true;
    if (/^(?:bc|tb|bcrt|ltc|tltc|addr(?:_test)?|stake(?:_test)?|cosmos|osmo|juno|inj|terra|celestia|sei|neutron|bnb|noble|dydx|xion|kaspa)1[023456789acdefghjklmnpqrstuvwxyz]{11,112}$/iu.test(value)) return true;
    if (/^[qp][023456789acdefghjklmnpqrstuvwxyz]{41}$/iu.test(value)) return true;
    if (/^(?:[GE][A-Z2-7]{55}|M[A-Z2-7]{68}|[EUk0]Q[A-Za-z0-9_-]{46})$/u.test(value)) return true;
    if (/^(?:nano|xrb)_[13][13456789abcdefghijkmnopqrstuwxyz]{59}$/u.test(value)) return true;
    const base58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
    if (!/^[1-9A-HJ-NP-Za-km-z]+$/u.test(value)) return false;
    if (/^(?:[123mnLMDA][1-9A-HJ-NP-Za-km-z]{25,34}|r[1-9A-HJ-NP-Za-km-z]{24,34}|T[1-9A-HJ-NP-Za-km-z]{33}|[48][1-9A-HJ-NP-Za-km-z]{94}(?:[1-9A-HJ-NP-Za-km-z]{11})?|(?:tz[1-4]|KT1)[1-9A-HJ-NP-Za-km-z]{33})$/u.test(value)) return true;
    if (value.length < 32 || value.length > 44) return false;
    let decoded = 0n;
    for (const letter of value) decoded = decoded * 58n + BigInt(base58.indexOf(letter));
    const leadingZeroBytes = value.match(/^1*/u)[0].length;
    return leadingZeroBytes + (decoded === 0n ? 0 : Math.ceil(decoded.toString(16).length / 2)) === 32;
  }
  collect(/(?<![A-Za-z\d_])[A-Za-z\d][A-Za-z\d_-]{22,119}(?![A-Za-z\d_-])/gu, isWalletAddress);
  collect(/(?<![A-Za-z\d_])[A-Za-z\d]{23,120}(?![A-Za-z\d_])/gu, isWalletAddress);

  candidates.sort((left, right) => left.start - right.start || right.end - left.end);
  const parts = [];
  let offset = 0;
  for (const { start, end } of candidates) {
    if (start < offset) continue;
    if (start > offset) parts.push({ text: text.slice(offset, start), literal: false });
    parts.push({ text: text.slice(start, end), literal: true });
    offset = end;
  }
  if (offset < text.length) parts.push({ text: text.slice(offset), literal: false });
  return parts;
}

function hasChatProse(text) {
  if (/^(?:this message was deleted|message deleted|you deleted this message|删除了此消息|这条消息已删除)[.!。]?$/iu.test(text.trim())) return false;
  return splitChatLiteralParts(text).some((part) => !part.literal && /\p{L}/u.test(part.text.replace(/\p{Script=Han}/gu,'')));
}

const electron = require("electron");
const platform = process.argv.find((value) => value.startsWith("--service-platform="))?.split("=")[1] || "";
const accountId = process.argv.find((value) => value.startsWith("--service-account="))?.split("=")[1] || "";
electron.contextBridge.exposeInMainWorld("__biTalksReportUnread", (sample) => {
  if (sample && Number.isFinite(sample.count)) electron.ipcRenderer.send("service:unread", { ...sample, accountId });
});
const initialColor = process.argv.find((value) => value.startsWith("--translation-color="))?.slice("--translation-color=".length) || "#d8ff00";
const initialSize = Number(process.argv.find((value) => value.startsWith("--translation-size="))?.slice("--translation-size=".length) || "15");
const initialEnabled = process.argv.find((value) => value.startsWith("--translation-enabled="))?.slice("--translation-enabled=".length) !== "false";
if (platform === "whatsapp") {
  electron.contextBridge.executeInMainWorld({
    func: () => {
      const state = globalThis;
      if (state.__biTalksCachePutSerialized || typeof Cache === "undefined") return;
      state.__biTalksCachePutSerialized = true;
      const originalPut = Cache.prototype.put;
      const queues = /* @__PURE__ */ new WeakMap();
      Cache.prototype.put = function put(request, response) {
        let queue = queues.get(this);
        if (!queue) {
          queue = /* @__PURE__ */ new Map();
          queues.set(this, queue);
        }
        const key = typeof request === "string" ? new URL(request, location.href).href : request instanceof URL ? request.href : request.url;
        const previous = queue.get(key) || Promise.resolve();
        const operation = previous.catch(() => void 0).then(async () => {
          try {
            await originalPut.call(this, request, response);
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            if (!/Entry already exists/i.test(message)) throw error;
          }
        });
        const settled = operation.then(() => void 0, () => void 0);
        queue.set(key, settled);
        void settled.finally(() => {
          if (queue?.get(key) === settled) queue.delete(key);
        });
        return operation;
      };
    }
  });
}
let translationEngineGeneration=0;
const engineResetters=[];
let lastTranslationEngine=document.documentElement?.getAttribute('data-bi-translation-engine')||'';
function syncTranslationEngine(){const next=document.documentElement?.getAttribute('data-bi-translation-engine')||'';if(next===lastTranslationEngine)return;lastTranslationEngine=next;translationEngineGeneration++;for(const reset of engineResetters)reset();document.querySelectorAll('[data-unified-translation]').forEach(n=>n.remove());}
function watchTranslationEngine(){if(!document.documentElement){setTimeout(watchTranslationEngine,50);return;}new MutationObserver(syncTranslationEngine).observe(document.documentElement,{attributes:true,attributeFilter:['data-bi-translation-engine']});syncTranslationEngine();}
watchTranslationEngine();
const processed = /* @__PURE__ */ new WeakMap();
const retryAfter = /* @__PURE__ */ new WeakMap();
const translating = /* @__PURE__ */ new WeakMap();
const expanding = /* @__PURE__ */ new WeakSet();
const activeHosts = /* @__PURE__ */ new WeakSet();
const visibleHosts = /* @__PURE__ */ new WeakSet();
const pendingHosts = /* @__PURE__ */ new Set();
let scanTimer;
let scanRunning = false;
let translationsInFlight = 0;
const maxConcurrentTranslations = 2;
let messageVisibilityObserver;
const serviceWindow = window;
function translationEnabled() {
  const value = getComputedStyle(document.documentElement).getPropertyValue("--bi-talks-translation-enabled").trim();
  return value ? value !== "false" : initialEnabled;
}
function normalizeText(raw, maxLength = 0) {
  const normalized = raw.replace(/\u00a0/g, " ").split(/\r?\n/).map((line) => line.replace(/[ \t]+/g, " ").trim()).filter((line) => line && !/^(?:AM|PM)?\s*\d{1,2}:\d{2}\s*(?:AM|PM)?$/i.test(line)).filter((line) => !/^(?:上午|下午|早上|晚上|凌晨)?\s*\d{1,2}:\d{2}$/.test(line)).join("\n").trim();
  return maxLength > 0 ? normalized.slice(0, maxLength) : normalized;
}
function messageText(host) {
  const cleanNodeText = (source) => {
    const clone = source.cloneNode(true);
    clone.querySelectorAll('[data-unified-translation],[data-testid*="quoted" i],[data-testid*="reply-context" i]').forEach((node) => node.remove());
    clone.querySelectorAll('button,[role="button"],[data-testid*="read-more" i],[data-testid*="show-more" i],svg,img,input,textarea,time,[datetime],[data-testid*="timestamp" i],[data-testid*="msg-meta" i],[contenteditable="true"]').forEach((node) => node.remove());
    return normalizeText(clone instanceof HTMLElement && clone.innerText ? clone.innerText : clone.textContent || "");
  };
  const pieces = [];
  host.querySelectorAll('[data-testid="msg-text"],span.selectable-text,[data-testid*="caption" i]').forEach((node) => {
    if (node.closest('[data-unified-translation],[data-testid*="quoted" i],[data-testid*="reply-context" i]')) return;
    const value = cleanNodeText(node);
    if (!value || pieces.some((piece) => piece.includes(value))) return;
    for (let index = pieces.length - 1; index >= 0; index -= 1) {
      if (value.includes(pieces[index])) pieces.splice(index, 1);
    }
    pieces.push(value);
  });
  if (pieces.length) return normalizeText(pieces.join("\n"));
  return cleanNodeText(host);
}
function isEnglishOnly(text) {
  return text.length >= 2 && hasChatProse(text);
}
function collapsedMessageControl(host) {
  const candidates = host.querySelectorAll('button,[role="button"],[tabindex],[data-testid],span');
  for (const candidate of candidates) {
    if (candidate.closest("[data-unified-translation]")) continue;
    const visibleLabel = normalizeText(candidate.innerText || candidate.textContent || "", 80);
    const ariaLabel = normalizeText(candidate.getAttribute("aria-label") || "", 80);
    const label = (visibleLabel || ariaLabel).trim().toLowerCase();
    if (!/^(?:read more|show more|see more|more|查看更多|显示更多|展开更多)$/iu.test(label)) continue;
    const testId = (candidate.getAttribute("data-testid") || "").toLowerCase();
    const role = (candidate.getAttribute("role") || "").toLowerCase();
    const interactive = candidate instanceof HTMLButtonElement || role === "button" || candidate.tabIndex >= 0 || /read.?more|show.?more|see.?more/u.test(testId) || getComputedStyle(candidate).cursor === "pointer";
    if (interactive) return candidate;
  }
  return void 0;
}
async function expandCollapsedMessage(host) {
  const control = collapsedMessageControl(host);
  if (!control || expanding.has(host)) return;
  expanding.add(host);
  const before = messageText(host);
  try {
    control.click();
    for (let attempt = 0; attempt < 6; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 35));
      if (messageText(host) !== before || !collapsedMessageControl(host)) break;
    }
  } finally {
    expanding.delete(host);
  }
}
function chatIsReady() {
  if (platform !== "whatsapp" || !translationEnabled() || document.visibilityState !== "visible") return false;
  const host = location.hostname.toLowerCase();
  return (host === "whatsapp.com" || host.endsWith(".whatsapp.com")) && !!document.querySelector('#main,[data-testid="conversation-panel-messages"]');
}
function currentPreferences() {
  const styles = getComputedStyle(document.documentElement);
  const color = styles.getPropertyValue("--bi-talks-translation-color").trim() || initialColor;
  const size = Number.parseFloat(styles.getPropertyValue("--bi-talks-translation-size").trim() || "") || initialSize;
  return { color, size: Math.max(10, Math.min(24, Math.round(size))) };
}
function sourceKey(text) {
  let hash = 2166136261;
  const normalized = text.toLowerCase().replace(/\s+/g, " ").trim();
  for (let index = 0; index < normalized.length; index += 1) {
    hash ^= normalized.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `whatsapp:provider-v7:zh:${(hash >>> 0).toString(36)}:${normalized.length}`;
}
function existingTranslation(host) {
  return host.querySelector('[data-unified-translation="true"]') || void 0;
}
function translationPlacement(host) {
  const textCandidates = Array.from(host.querySelectorAll('[data-testid*="caption" i],[data-testid="msg-text"],span.selectable-text')).filter((node) => !node.closest('[data-unified-translation],[data-testid*="quoted" i],[data-testid*="reply-context" i]')).filter((node) => normalizeText(node.innerText || node.textContent || "").length > 0);
  const source = textCandidates.map((node) => ({ node, length: normalizeText(node.innerText || node.textContent || "").length })).sort((left, right) => right.length - left.length)[0]?.node;
  if (!source?.parentElement) return { container: host, insideBubble: false };
  const sourceBlock = source.closest('[data-testid*="caption" i],[data-testid="msg-text"]') || source;
  const sourceRect = sourceBlock.getBoundingClientRect();
  let bubble;
  let current = sourceBlock;
  while (current && host.contains(current)) {
    const style = getComputedStyle(current);
    const background = style.backgroundColor.replace(/\s+/g, "").toLowerCase();
    const opaqueBackground = !!background && background !== "transparent" && background !== "rgba(0,0,0,0)" && !background.endsWith(",0)");
    if (opaqueBackground && current.getBoundingClientRect().width >= Math.max(40, sourceRect.width - 4)) {
      bubble = current;
      break;
    }
    if (current === host) break;
    current = current.parentElement;
  }
  if (!bubble) return { container: sourceBlock.parentElement || host, width: sourceRect.width >= 80 ? Math.ceil(sourceRect.width) : void 0, insideBubble: true };
  const bubbleStyle = getComputedStyle(bubble);
  const horizontalPadding = (Number.parseFloat(bubbleStyle.paddingLeft) || 0) + (Number.parseFloat(bubbleStyle.paddingRight) || 0);
  const contentWidth = Math.max(0, bubble.clientWidth - horizontalPadding);
  return {
    container: bubble,
    width: contentWidth >= 40 ? Math.ceil(contentWidth) : void 0,
    insideBubble: true
  };
}
function appendTranslation(host, text, translated, key) {
  const existing = existingTranslation(host);
  if (existing?.dataset.sourceKey === key) {
    existing.textContent = translated;
    return;
  }
  existing?.remove();
  const prefs = currentPreferences();
  const node = document.createElement("div");
  node.dataset.unifiedTranslation = "true";
  node.dataset.sourceKey = key;
  node.dataset.sourceText = text;
  node.textContent = translated;
  const placement = translationPlacement(host);
  Object.assign(node.style, {
    marginTop: "4px",
    padding: "0 7px",
    borderTop: "none",
    borderRadius: "0",
    background: "transparent",
    color: `var(--bi-talks-translation-color, ${prefs.color})`,
    fontSize: `var(--bi-talks-translation-size, ${prefs.size}px)`,
    lineHeight: "1.45",
    whiteSpace: "pre-wrap",
    display: "block",
    width: placement.width ? `${placement.width}px` : placement.insideBubble ? "100%" : "auto",
    minWidth: placement.width ? `${placement.width}px` : "0",
    maxWidth: "100%",
    alignSelf: placement.insideBubble ? "stretch" : "auto",
    boxSizing: "border-box",
    overflowWrap: "anywhere",
    wordBreak: "break-word",
    contain: "content"
  });
  if (placement.insideBubble) {
    const containerDisplay = getComputedStyle(placement.container).display;
    if (containerDisplay.includes("flex")) {
      placement.container.style.flexWrap = "wrap";
      node.style.flexBasis = placement.width ? `${placement.width}px` : "100%";
      node.style.flexGrow = "0";
      node.style.flexShrink = "0";
    } else if (containerDisplay.includes("grid")) {
      node.style.gridColumn = "1 / -1";
    }
    placement.container.appendChild(node);
  } else {
    const display = getComputedStyle(host).display;
    if (display.includes("flex")) {
      host.style.flexDirection = "column";
      host.style.alignItems = host.style.alignItems || "flex-start";
    }
    host.style.overflow = "visible";
    host.appendChild(node);
  }
}
let deepLHealth=null;const recoveryHosts=new Set();
electron.ipcRenderer.on('translation-health',(_event,health)=>{
 const recovered=deepLHealth?.blocked&&!health.blocked;deepLHealth=health;
 if(recovered){for(const host of recoveryHosts){if(!host.isConnected)continue;retryAfter.delete(host);processed.delete(host);existingTranslation(host)?.remove();queueMessage(host);}recoveryHosts.clear();}
});
let whatsappNetworkBusy = false;
const whatsappMemory = new Map();
engineResetters.push(()=>{whatsappMemory.clear();setTimeout(()=>registerMessages(document),0);});
function rememberWhatsApp(text, own, language, value) {
  const key=JSON.stringify([text,own,language]);whatsappMemory.set(key,value);
  if(whatsappMemory.size>1000)whatsappMemory.delete(whatsappMemory.keys().next().value);
}
async function scan() {
  scanTimer=void 0;
  if(scanRunning||!chatIsReady())return;
  scanRunning=true;
  const engineGeneration=translationEngineGeneration;
  const started = performance.now();
  const language = window.__biReviewSourceLanguage?.() || "auto";
  const panel = document.querySelector('#main,[data-testid="conversation-panel-messages"]');
  try {
    const jobs=[];
    const ordered = [...pendingHosts].map(host => {
  const rect = host.getBoundingClientRect();
  return {host,bottom:rect.bottom,onScreen:rect.top<innerHeight && rect.bottom>0};
}).sort((a,b) => Number(b.onScreen)-Number(a.onScreen) || b.bottom-a.bottom);
for(const {host} of ordered) {
      if(jobs.length>=100)break;
      pendingHosts.delete(host);
      if(!host.isConnected){messageVisibilityObserver?.unobserve(host);continue;}
      if(!visibleHosts.has(host)||activeHosts.has(host)||(retryAfter.get(host)||0)>Date.now())continue;
      await expandCollapsedMessage(host);
      if(!host.isConnected||!chatIsReady())continue;
      const text=messageText(host),key=sourceKey(text)+':'+(window.__biReviewSourceLanguage?.()||'auto'),own=!!host.closest('.message-out');
      if(!text||!isEnglishOnly(text)){existingTranslation(host)?.remove();continue;}
      if(processed.get(host)===key&&existingTranslation(host)?.dataset.sourceKey===key)continue;
      const cached=whatsappMemory.get(JSON.stringify([text,own,language]));
      if(cached){appendTranslation(host,text,cached,key);processed.set(host,key);continue;}
      jobs.push({host,text,key,own});
    }
    if(!jobs.length)return;
    const current=j=>engineGeneration===translationEngineGeneration && j.host.isConnected && visibleHosts.has(j.host) && chatIsReady() &&
  panel === document.querySelector('#main,[data-testid="conversation-panel-messages"]') &&
  language === (window.__biReviewSourceLanguage?.() || "auto") && messageText(j.host) === j.text;
    const failed=(j,result)=>{
      if(!current(j))return;
      processed.delete(j.host);recoveryHosts.add(j.host);if(recoveryHosts.size>200)recoveryHosts.delete(recoveryHosts.values().next().value);
      const deferred=result?.status==='deferred';
      const actionRequired = ['missing-key','credentials','quota'].includes(deepLHealth?.phase);
      const failureMessage = actionRequired ? deepLHealth.message : deepLHealth?.blocked ? deepLHealth.message+'，恢复后自动补译' : '翻译暂未完成，稍后自动重试';
      appendTranslation(j.host,j.text,deferred?'等待翻译…':failureMessage,j.key);
      const notice=existingTranslation(j.host);
      const retry=()=>{if(!current(j))return;retryAfter.delete(j.host);processed.delete(j.host);notice?.remove();queueMessage(j.host);};
      if(notice){notice.style.cursor='pointer';notice.onclick=retry;}
      retryAfter.set(j.host,Date.now()+(deferred?1500:15000));
      setTimeout(()=>{if(current(j)&&existingTranslation(j.host)===notice&&notice?.onclick===retry){retryAfter.delete(j.host);existingTranslation(j.host)?.remove();processed.delete(j.host);queueMessage(j.host);}},deferred?1600:15100);
    };
    const render=(j,value)=>{
      if(engineGeneration!==translationEngineGeneration)return;
      if(typeof value!=='string'||!value.trim()){failed(j,value);return;}
      rememberWhatsApp(j.text,j.own,language,value);
      if(current(j)){appendTranslation(j.host,j.text,value,j.key);const node=existingTranslation(j.host);if(node){node.onclick=null;node.style.cursor='';}processed.set(j.host,j.key);}
    };
    const cached = await electron.ipcRenderer.invoke("viewport:translation-cache", jobs.map(j=>({text:j.text})), language);
    const missing=[];
    const cachedAt = performance.now();
    let painted = 0;
    jobs.forEach((j,i)=>{if(cached[i]){render(j,cached[i]); if(current(j))painted++;}else if(current(j))missing.push(j);});
    reportViewportPaint(painted,cachedAt,started);
    if (deepLHealth?.blocked) {
      missing.forEach(j => { recoveryHosts.add(j.host); if(recoveryHosts.size>200)recoveryHosts.delete(recoveryHosts.values().next().value); });
      return;
    }
    const batch = whatsappNetworkBusy ? [] : takeViewportBatch(missing);
    missing.forEach(j=>pendingHosts.add(j.host));
    if(batch.length){
      whatsappNetworkBusy=true;
      batch.forEach(j=>{activeHosts.add(j.host);appendTranslation(j.host,j.text,'正在翻译…',j.key);});
      const requestId = viewportRequestId();
      let cancelled = false;
      const watch = setInterval(() => {
        if (cancelled || batch.some(current)) return;
        cancelled = true;
        void electron.ipcRenderer.invoke("translate:cancel", requestId).catch(()=>{});
      }, 120);
      void electron.ipcRenderer.invoke("viewport:translation-batch",batch.map(j=>({text:j.text})),language,requestId).then(values => {
        if (cancelled) return;
        const received = performance.now();
        let painted = 0;
        batch.forEach((j,i) => { render(j,values[i]); if (values[i] && current(j)) painted++; });
        reportViewportPaint(painted,received,started);
      }).catch(() => { if (!cancelled) batch.forEach(j=>failed(j,{status:"error"})); }).finally(() => {
        clearInterval(watch);
        batch.forEach(j=>{activeHosts.delete(j.host); if(cancelled && current(j))queueMessage(j.host);});
        whatsappNetworkBusy=false;
        if(pendingHosts.size)scheduleScan(16);
      });
    }
  } catch { setTimeout(()=>{if(chatIsReady())registerMessages(document);},30000); }
  finally {scanRunning=false;if(pendingHosts.size&&!whatsappNetworkBusy)scheduleScan(24);}
}

function scheduleScan(delay = 30) {
  if (scanTimer || !chatIsReady()) return;
  scanTimer = setTimeout(scan, delay);
}

const viewportEncoder = new TextEncoder();
let viewportSequence = 0;
const viewportRequestId = () => "viewport-" + Date.now() + "-" + (++viewportSequence);
function takeViewportBatch(queue) {
  const batch = [];
  let bytes = 2;
  while (queue.length && batch.length < 12) {
    const current = queue[0];
    const size = viewportEncoder.encode(JSON.stringify(current.text)).length + 1;
    if (batch.length && bytes + size > 56000) break;
    queue.shift(); batch.push(current); bytes += size;
  }
  return batch;
}
function reportViewportPaint(messages, receivedAt, started) {
  if (messages) void electron.ipcRenderer.invoke("viewport:translation-painted", messages, performance.now()-receivedAt, performance.now()-started).catch(()=>{});
}

const incomingViewportQueue = [];
let incomingViewportTimer, incomingViewportRunning = false;
function translateIncoming(text) {
  if (!text || text.length > 12000 || incomingViewportQueue.length >= 64) return Promise.reject(Error("翻译文本无效"));
  return new Promise((resolve,reject) => {
    incomingViewportQueue.push({text,resolve,reject});
    if (!incomingViewportTimer && !incomingViewportRunning) incomingViewportTimer = setTimeout(flushIncomingViewport, 18);
  });
}
async function flushIncomingViewport() {
  incomingViewportTimer = undefined;
  incomingViewportRunning = true;
  const jobs = takeViewportBatch(incomingViewportQueue);
  try {
    const mode = deepLHealth?.blocked ? "viewport:translation-cache" : "viewport:translation-batch";
    const results = await electron.ipcRenderer.invoke(mode, jobs.map(({text}) => ({text})), "auto");
    jobs.forEach((job,index) => results[index] ? job.resolve(results[index]) : job.reject(Error(deepLHealth?.message || "翻译暂未完成")));
  } catch (error) { jobs.forEach(job => job.reject(error)); }
  finally {
    incomingViewportRunning = false;
    if (incomingViewportQueue.length) incomingViewportTimer = setTimeout(flushIncomingViewport,18);
  }
}

function queueMessage(host) {
  if (!host.isConnected || host.closest("[data-unified-translation]")) return;
  pendingHosts.add(host);
  scheduleScan(24);
}
function observeMessage(host) {
  messageVisibilityObserver?.observe(host);
}
function registerMessages(root) {
  if (root instanceof HTMLElement && root.matches('[data-testid="msg-container"]')) observeMessage(root);
  root.querySelectorAll('[data-testid="msg-container"]').forEach(observeMessage);
}
function mutationTouchesOnlyTranslations(record) {
  if (record.type !== "childList") return false;
  const changed = [...record.addedNodes, ...record.removedNodes];
  return changed.length > 0 && changed.every((node) => node instanceof Element && (node.matches("[data-unified-translation]") || !!node.closest("[data-unified-translation]")));
}
function handleMutations(records) {
  for (const record of records) {
    const targetElement = record.target instanceof Element ? record.target : record.target.parentElement;
    if (targetElement?.closest("[data-unified-translation]") || mutationTouchesOnlyTranslations(record)) continue;
    const targetHost = targetElement?.closest('[data-testid="msg-container"]');
    if (targetHost) {
      observeMessage(targetHost);
      if (visibleHosts.has(targetHost)) queueMessage(targetHost);
    }
    if (record.type === "childList") {
      record.addedNodes.forEach((node) => {
        if (!(node instanceof Element) || node.matches("[data-unified-translation]")) return;
        registerMessages(node);
      });
    }
  }
}
function whatsappComposer(element) {
  const editor = element.closest('[contenteditable="true"]');
  if (!editor) return void 0;
  const rect = editor.getBoundingClientRect();
  const signature = `${editor.getAttribute("aria-label") || ""} ${editor.getAttribute("data-testid") || ""} ${editor.className || ""}`.toLowerCase();
  if (/search|搜索|查找|filter|筛选|profile|个人资料|nickname|备注/u.test(signature)) return void 0;
  const inChat = !!document.querySelector("#main")?.contains(editor);
  const inAttachmentPreview = !!editor.closest('[role="dialog"],[data-animate-modal-popup="true"],[data-testid*="media" i],[class*="media" i],[class*="caption" i]');
  return rect.width >= 120 && rect.height >= 16 && rect.top >= (window.innerHeight || 800) * 0.42 && (inChat || inAttachmentPreview) ? editor : void 0;
}
function composerText(editor) {
  return normalizeText(editor.innerText || editor.textContent || "", 6e4);
}
let outgoingStatusTimer;
function showOutgoingStatus(message, tone = "progress", duration = 0) {
  const id = "bi-talks-outgoing-translation-status";
  let status = document.getElementById(id);
  if (!status) {
    status = document.createElement("div");
    status.id = id;
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    Object.assign(status.style, {
      position: "fixed",
      zIndex: "2147483647",
      right: "22px",
      bottom: "76px",
      maxWidth: "min(320px, calc(100vw - 44px))",
      padding: "9px 13px",
      borderRadius: "9px",
      boxShadow: "0 8px 26px rgba(0,0,0,.32)",
      font: "600 13px/1.35 system-ui, sans-serif",
      color: "#fff",
      pointerEvents: "none",
      transition: "opacity .16s ease"
    });
    document.body?.appendChild(status);
  }
  status.textContent = message;
  status.style.background = tone === "success" ? "#137333" : tone === "error" ? "#b3261e" : "#365fc9";
  status.style.opacity = "1";
  if (outgoingStatusTimer) clearTimeout(outgoingStatusTimer);
  if (duration > 0) {
    outgoingStatusTimer = setTimeout(() => {
      status?.remove();
      outgoingStatusTimer = void 0;
    }, duration);
  }
}
function installTwoStepTranslation(options) {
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
  if(options.platform === "teams") return; // Teams uses its own verified composer adapter.
  const version = options.platform === 'whatsapp' ? 'two-step-whatsapp-v14' : options.platform === 'telegram' ? 'two-step-context-v12' : 'two-step-han-v13';
  const whatsapp = options.platform === 'whatsapp';
  const old = window.__biTalksTwoStepTranslation;
  if (old?.version === version) return old;
  old?.destroy();
  const abort = new AbortController();
  const drafts = new Map();
  const whatsappConfirmations = new WeakMap();
  const whatsappSendTimers = new Set();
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
  const translatePreservingLayout = async (source, valid, signal) => {
    if(!valid())throw Error('输入内容或聊天已变化');
    const result=await (options.translateDraft || options.translate)('__BITALKS_LAYOUT_CONTEXT_V2__'+JSON.stringify(source),signal);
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
    const dialog = whatsapp && button?.closest('[role="dialog"],[data-animate-modal-popup="true"]');
    if (focused && (!dialog || dialog.contains(focused))) return focused;
    const editors = [...document.querySelectorAll('textarea,[contenteditable="true"],[contenteditable="plaintext-only"],[role="textbox"]')].map(editorFor).filter(Boolean);
    if (!button) return editors.length === 1 ? editors[0] : null;
    const eligible = dialog ? editors.filter(editor=>dialog.contains(editor)) : editors;
    const rect = button.getBoundingClientRect();
    return eligible.sort((a,b) => Math.abs(a.getBoundingClientRect().bottom-rect.bottom)-Math.abs(b.getBoundingClientRect().bottom-rect.bottom))[0] || null;
  };
  const context = editor => {
    const whatsappIdentity = whatsappRecovery?.context(editor);
    if (whatsappIdentity) return whatsappIdentity;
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
  const defaultWrite = async (editor, translated, valid, stillCurrent = () => editor.isConnected) => {
    if (!valid()) return false;
    select(editor);
    if ('value' in editor) {
      const proto = editor instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto,'value').set.call(editor,translated);
      editor.dispatchEvent(new InputEvent('input',{bubbles:true,composed:true,inputType:'insertText',data:translated}));
    } else if (options.platform === 'whatsapp' && editor.matches('[data-lexical-editor="true"]')) {
      // Let Lexical update its own state through its native plain-text paste handler.
      const clipboardData = new DataTransfer();
      clipboardData.setData('text/plain', translated);
      editor.dispatchEvent(new ClipboardEvent('paste', {clipboardData,bubbles:true,cancelable:true,composed:true}));
    } else {
      const escaped = translated.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/ /g,'&nbsp;').replace(/\n/g,'<br>');
      const structured = editor.matches('[data-lexical-editor="true"],.ProseMirror,.ql-editor') || [...editor.children].some(n => n.tagName === 'P');
      const html = structured ? escaped.split('<br>').map(line => '<p>'+(line || '<br>')+'</p>').join('') : escaped;
      if (!document.execCommand('insertHTML',false,html)) return false;
    }
    const expected=normalize(translated).replace(/\u00a0/g,' ');
    const deadline=performance.now()+200;
    while(stillCurrent()) {
      if(textOf(editor).replace(/\u00a0/g,' ')===expected)return true;
      if(performance.now()>=deadline)return false;
      await new Promise(resolve=>setTimeout(resolve,16));
    }
    return false;
  };
  const discardDraft = editor => { drafts.get(editor)?.request?.abort(); drafts.delete(editor); };
  const begin = (editor, previous) => {
    const request=new AbortController();
    const started=performance.now();
    const job={editor,request,source:textOf(editor),context:context(editor),phase:'translating',id:++sequence,translated:'',writing:false};
    drafts.set(editor,job);status('正在翻译，请稍候…',editor);
    let timer;
    const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>{reject(Error('翻译超时'));request.abort();},45000);});
    const keep = () => current(job) && textOf(editor)===job.source;
    const watch = setInterval(()=>{
      if(job.phase==='translating' && !keep()) {
        clearInterval(watch);
        if(drafts.get(editor)===job){discardDraft(editor);if(statusEditor===editor)clearStatus();}
      }
    },120);
    void Promise.race([Promise.resolve().then(()=>translatePreservingLayout(job.source,keep,request.signal)),timeout]).then(async result=>{
      const received=performance.now();
      const translated=normalize(result);
      if (!current(job) || textOf(editor)!==job.source) return;
      if (!translated) throw Error('译文为空');
      if (strictChinese && containsChinese(translated)) throw Error('译文仍含中文，请修改后重试');
      job.translated=translated;job.phase='inserting';job.writing=true;
      const valid=()=>current(job) && textOf(editor)===job.source;
      const ok=await (options.write ? options.write(editor,translated,valid,select) : defaultWrite(editor,translated,valid,()=>current(job)));
      job.writing=false;
      if (!current(job)) return;
      if (!ok || textOf(editor).replace(/\u00a0/g,' ')!==translated.replace(/\u00a0/g,' ')) throw Error('译文未完整写入输入框');
      job.translated=textOf(editor);
      options.reportDraftTiming?.(received-started,performance.now()-received);
      if (whatsapp) {
        whatsappConfirmations.set(editor, {text:job.translated, context:job.context});
        whatsappRecovery.editedTranslation(editor,job.translated);
      }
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
    }).finally(()=>{clearTimeout(timer);clearInterval(watch);});
  };
  const strictChinese = options.platform !== 'telegram';
  const containsChinese = text => /\p{Script=Han}/u.test(text);
  let imeEnter = false;
  const canSubmitWhatsApp = (editor, text) => {
    if (!whatsappRecovery.gate(editor,text)) return false;
    const previous = whatsappConfirmations.get(editor);
    if (previous?.text === text && (!whatsappRecovery.managed(editor) || previous.submittedAt === undefined)) {
      if (previous.submittedAt !== undefined) {
        status(Date.now() - previous.submittedAt < 8000
          ? '正在确认 WhatsApp 的发送结果，请勿重复提交。'
          : '发送结果未确认。请先查看聊天记录，如需重试请编辑草稿后再发送。', editor);
        return false;
      }
      if (previous.context !== context(editor)) {
        status('聊天已切换。请核对收件人并重新编辑草稿。', editor);
        return false;
      }
    }
    if (navigator.onLine === false) {
      status('网络已断开，草稿已保留。连接恢复后请再次确认发送。', editor);
      return false;
    }
    if (whatsappRecovery.managed(editor)) {
      whatsappRecovery.submitted(editor,text);
      status('已交给 WhatsApp 处理，请以聊天窗口的发送状态为准。',editor);
      return true;
    }
    const submission = {text, context:context(editor), submittedAt:Date.now()};
    whatsappConfirmations.set(editor, submission);
    status('已交给 WhatsApp 处理，请以聊天窗口的发送状态为准。', editor);
    const timer = setInterval(() => {
      const sameSubmission = whatsappConfirmations.get(editor) === submission;
      const empty = emptyAfterSend(editor);
      const switched = context(editor) !== submission.context;
      const expired = Date.now() - submission.submittedAt >= 8000;
      if (sameSubmission && !empty && !switched && !expired) return;
      clearInterval(timer);
      whatsappSendTimers.delete(timer);
      if (!sameSubmission) return;
      if (drafts.get(editor)?.phase === 'sending') drafts.delete(editor);
      if (empty) whatsappConfirmations.delete(editor);
      if (statusEditor !== editor) return;
      if (empty || switched) clearStatus();
      else status('发送结果未确认。请先查看聊天记录，如需重试请编辑草稿后再发送。', editor);
    }, 100);
    whatsappSendTimers.add(timer);
    return true;
  };
  const attempt = editor => {
    const enabled=syncPreferences();
    if (!enabled && !whatsapp) return false;
    const text=textOf(editor);if(!text.trim())return false;
    if (whatsapp && !enabled) return !canSubmitWhatsApp(editor,text);
    const confirmation = whatsapp && whatsappConfirmations.get(editor);
    if (confirmation?.text === text && (confirmation.submittedAt !== undefined || confirmation.context !== context(editor))) {
      return !canSubmitWhatsApp(editor, text);
    }
    const job=drafts.get(editor);
    if(job && !current(job)) discardDraft(editor);
    const active=drafts.get(editor);
    if(active && ['translating','inserting','sending'].includes(active.phase)) return true;
    if(active?.phase==='ready' && text===active.translated && (!strictChinese || !containsChinese(text))) {
      if (whatsapp && !canSubmitWhatsApp(editor, text)) return true;
      active.phase='sending';
      if (whatsapp) return false;
      status('已提交发送，请以聊天窗口的发送状态为准。',editor);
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
    if (isEnglish(text)) {
      if (whatsapp && !canSubmitWhatsApp(editor, text)) return true;
      drafts.delete(editor);
      return false;
    }
    begin(editor,active);return true;
  };
  const on = (type,handler) => window.addEventListener(type,handler,{capture:true,signal:abort.signal});
  on('resize',positionStatus);on('scroll',positionStatus);
  on('compositionstart',()=>{composing=true;});on('compositionend',()=>{composing=false;});
  on('keydown',event=>{
    const enabled=syncPreferences();
    if ((!enabled && !whatsapp) || event.key!=='Enter') return;
    const editor=editorFor(origin(event));
    if(event.isComposing || composing || event.keyCode===229){if(enabled && strictChinese && editor){imeEnter=true;event.stopImmediatePropagation();event.stopPropagation();}return;}
    if(imeEnter){imeEnter=false;}
    if(event.shiftKey)return;
    if(!editor)return;
    if(enterHeld || event.repeat){if(blockEnterCycle || drafts.has(editor) || ((whatsapp || options.enabled()) && textOf(editor)))suppress(event);return;}
    enterHeld=true;
    blockEnterCycle=attempt(editor);
    if(blockEnterCycle)suppress(event);
  });
  on('keypress',event=>{if(strictChinese && imeEnter && event.key==='Enter'){event.stopImmediatePropagation();event.stopPropagation();return;}if((syncPreferences() || whatsapp) && event.key==='Enter' && blockEnterCycle)suppress(event);});
  on('keyup',event=>{if(strictChinese && imeEnter && event.key==='Enter'){imeEnter=false;enterHeld=false;blockEnterCycle=false;event.stopImmediatePropagation();event.stopPropagation();return;}if(!syncPreferences() && !whatsapp)return;if(event.key==='Enter'){if(blockEnterCycle)suppress(event);enterHeld=false;blockEnterCycle=false;}});
  on('pointerdown',event=>{
    const button=sendControl(origin(event));pointerBlocked=false;
    if(button){const editor=activeEditor(button);if(editor){const j=drafts.get(editor);pointerBlocked=(options.enabled() || whatsapp) && (!!j || !!textOf(editor));if(pointerBlocked)suppress(event);}return;}
    const target=origin(event);
    for(const [editor,job] of drafts){if(!editor.contains(target) && target!==editor){discardDraft(editor);}}
  });
  on('click',event=>{
    const button=sendControl(origin(event));if(!button)return;
    const editor=activeEditor(button);if(!editor){if(pointerBlocked)suppress(event);pointerBlocked=false;return;}
    // The actual click is the single intent; pointerdown never starts or confirms a request.
    if(attempt(editor))suppress(event);pointerBlocked=false;
  });
  on('input',event=>{
    const editor=editorFor(origin(event)),job=drafts.get(editor);
    if (whatsapp && editor && !job?.writing) {
      whatsappRecovery.input(editor,textOf(editor));
      const confirmation = whatsappConfirmations.get(editor);
      if (confirmation && confirmation.text !== textOf(editor)) {
        whatsappConfirmations.delete(editor);
        if (statusEditor === editor && !job) clearStatus();
      }
    }
    if(!job || job.writing)return;
    if(job.phase==='sending') {
      if(emptyAfterSend(editor)){drafts.delete(editor);clearStatus();return;}
      if(textOf(editor)===job.translated)return;
      clearStatus();
    }
    if(job.phase==='translating' && textOf(editor)===job.source)return;
    job.request?.abort();
    if(job.phase==='translating' && statusEditor===editor)clearStatus();
    drafts.set(editor,{editor,context:context(editor),phase:'edited'});
  });
  const cancel=()=>{for(const editor of drafts.keys())discardDraft(editor);pointerBlocked=false;for(const timer of sendTimers)clearInterval(timer);sendTimers.clear();clearStatus();};
  on('blur',event=>{
    if(event.target!==window)return;
    cancel();
    if (whatsapp) { enterHeld=false;blockEnterCycle=false; }
  });
  on('hashchange',cancel);on('pagehide',cancel);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')cancel();},{signal:abort.signal});
  let lastEnabled=!!options.enabled();
  const syncPreferences=()=>{const enabled=!!options.enabled();if((!whatsapp && !enabled) || enabled!==lastEnabled){cancel();enterHeld=false;blockEnterCycle=false;pointerBlocked=false;}lastEnabled=enabled;return enabled;};
  const preferenceObserver=new MutationObserver(syncPreferences);
  preferenceObserver.observe(document.documentElement,{attributes:true,attributeFilter:['style']});
  const preferenceTimer=setInterval(syncPreferences,100);
  // Recovery is separate from translation. It hands confirmed actions back to WhatsApp's own composer.
  function createWhatsAppRecovery() {
    const records = new Map(), armed = new WeakMap(), lastContext = new WeakMap();
    const loaded = new Set(), loading = new Set(), observedHere = new WeakSet(), loggedUnconfirmed = new WeakSet();
    const recentSubmissions = new WeakSet(), modalIds = new WeakMap();
    let nextModalId=0;
    let toolbar, renderKey, timer, draftTimer, previousOffline, draftUpdate, pendingFocus;
    const io = (...args) => Promise.resolve(options.whatsappIO?.(...args)).catch(() => ({unavailable:true}));
    const event = name => { void io('event',name); };
    const parse = row => /^(?:true|false)_([\w.+-]{1,150}@[a-z0-9.]{1,45})_(.+)$/i.exec(row?.getAttribute('data-id') || '');
    const rows = main => [...(main?.querySelectorAll('[data-id^="true_"],[data-id^="false_"]') || [])].filter(row => parse(row));
    const chat = editor => {
      const main = editor?.closest('#main');
      if (!main || editor.closest('[role="dialog"],[data-animate-modal-popup="true"]')) return null;
      const header = main.querySelector('header');
      if (!header) return null;
      const row = document.querySelector('#pane-side [aria-selected="true"], #pane-side [aria-current="true"]');
      const idPattern = /^[\w.+-]{1,150}@[a-z0-9.]{1,45}$/i;
      const explicitId = [header.getAttribute('data-conversation-id'),row?.getAttribute('data-conversation-id'),
        row?.getAttribute('data-peer-id'),row?.getAttribute('data-jid')].find(value => idPattern.test(value || ''));
      const messageId = parse(rows(main).at(-1))?.[1];
      const id = explicitId && messageId && explicitId !== messageId ? null : explicitId || messageId;
      return id ? {id, main} : null;
    };
    const notices = () => [...document.querySelectorAll('[role="alert"],[role="status"],[data-testid="connection-status"],[role="alertdialog"]')]
      .filter(node => !node.closest('#main [data-id],#main [data-testid="msg-container"],#pane-side [role="row"],#bi-talks-two-step-status,[data-bi-wa-recovery]') && visible(node))
      .map(node => (node.textContent || '').trim().replace(/[.!。…]+$/u,''));
    const offline = () => navigator.onLine === false || notices().some(message =>
      /^(?:computer not connected|phone not connected|connecting to whatsapp|trying to connect|reconnecting|no internet connection|you(?:’|')re offline|电脑未连接|手机未连接|正在连接 WhatsApp|正在尝试连接|正在重新连接|无互联网连接|你已离线)$/iu.test(message));
    const restricted = () => notices().some(message =>
      /^(?:temporarily banned|your account is restricted|this account can(?:not|'t|’t) use whatsapp|账号受到限制|您的账号已受限|此账号无法使用 WhatsApp|暂时被封禁)$/iu.test(message));
    const currentEditor = () => {
      const footer = document.querySelector('#main footer') || document.querySelector('#main');
      const found = [...new Set([...(footer?.querySelectorAll('textarea,[contenteditable="true"],[contenteditable="plaintext-only"],[role="textbox"]') || [])].map(editorFor).filter(Boolean))];
      return found.length === 1 ? found[0] : null;
    };
    const save = (id, record) => {
      records.set(id,record);
      void io('save',id,record).then(result => { if (result?.unavailable) event('draft-storage-unavailable'); });
    };
    const remove = id => {
      records.delete(id);
      void io('remove',id);
    };
    const load = id => {
      if (loaded.has(id) || loading.has(id)) return;
      loading.add(id);
      void io('load',id).then(record => {
        loading.delete(id); loaded.add(id);
        if (record?.unavailable) event('draft-storage-unavailable');
        if (record?.kind && !records.has(id)) records.set(id,record);
        schedule();
      });
    };
    const flushDraft = () => {
      clearTimeout(draftTimer);
      if (!draftUpdate) return;
      const {id,text} = draftUpdate;
      draftUpdate = undefined;
      if (!loaded.has(id) && !records.has(id)) {
        if (loading.has(id)) {
          draftUpdate = {id,text};
          draftTimer = setTimeout(flushDraft,300);
        }
        return;
      }
      const existing = records.get(id);
      if (existing && existing.kind !== 'draft') {
        if (text !== existing.text && text !== (existing.draft || '')) save(id,{...existing,draft:text});
      } else if (text) save(id,{kind:'draft',text,anchor:''});
      else if (existing) remove(id);
    };
    const remember = (editor, text) => {
      if (text.length > 16000) return;
      const scope = chat(editor);
      if (!scope) return;
      if (draftUpdate?.id && draftUpdate.id !== scope.id) flushDraft();
      load(scope.id);
      draftUpdate = {id:scope.id,text:text.trim() ? text : ''};
      clearTimeout(draftTimer);
      draftTimer = setTimeout(flushDraft,300);
    };
    const findNewRow = (scope, record) => {
      if (!record.anchor || !record.submitted) return false;
      // Require the exact pre-send tail to remain visible. A matching older row is insufficient.
      const messages = rows(scope.main).filter(row => parse(row)?.[1] === scope.id);
      const index = messages.findIndex(row => row.getAttribute('data-id') === record.anchor);
      if (index < 0) return false;
      const expected = record.text.replace(/\s+/gu,' ').trim();
      return messages.slice(index + 1).some(row => {
        if (!row.getAttribute('data-id')?.startsWith('true_')) return false;
        const timestamp=Number(row.getAttribute('data-timestamp') || row.querySelector('[data-timestamp]')?.getAttribute('data-timestamp'));
        const ms=timestamp < 1e12 ? timestamp * 1000 : timestamp;
        if (!(recentSubmissions.has(record) && Date.now()-record.submitted < 30000) &&
            !(ms >= record.submitted-2000 && ms <= record.submitted+30000)) return false;
        const body = row.querySelector('[data-testid="msg-text"] .selectable-text, [data-testid="msg-container"] .selectable-text.copyable-text, .selectable-text.copyable-text');
        const value = body && textOf(body).replace(/\s+/gu,' ').trim();
        return value === expected;
      });
    };
    const clearToolbar = () => { toolbar?.remove(); toolbar=undefined; renderKey=undefined; };
    const show = (editor, key, label, action, callback) => {
      if (renderKey?.editor === editor && renderKey.key === key && toolbar?.isConnected) return;
      clearToolbar();
      toolbar = document.createElement('section');
      toolbar.dataset.biWaRecovery = '';
      toolbar.setAttribute('aria-label','WhatsApp 发送状态');
      const note = document.createElement('span');note.setAttribute('role','status');note.textContent=label;toolbar.append(note);
      Object.assign(toolbar.style,{display:'flex',gap:'8px',alignItems:'center',justifyContent:'center',padding:'5px 10px',font:'13px system-ui',background:'#263746',color:'#fff'});
      if (action) {
        const button=document.createElement('button');button.type='button';button.textContent=action;
        Object.assign(button.style,{color:'#fff',background:'#146456',border:'1px solid #71a597',borderRadius:'6px',padding:'3px 8px',cursor:'pointer'});
        button.addEventListener('click',event => {event.preventDefault();event.stopPropagation();callback();});
        toolbar.append(button);
      }
      const footer=editor.closest('footer') || editor.parentElement;
      footer.before(toolbar);
      renderKey={editor,key};
    };
    const writeIfEmpty = async (editor, id, text) => {
      const valid = () => editor.isConnected && chat(editor)?.id === id && emptyAfterSend(editor);
      if (!valid()) return false;
      pendingFocus=editor;
      try {return await defaultWrite(editor,text,valid);}
      finally {pendingFocus=undefined;schedule();}
    };
    const reconcile = () => {
      timer=undefined;
      if (document.visibilityState === 'hidden') return;
      const disconnected = offline();
      if (previousOffline !== disconnected) {
        if (disconnected) event('offline');
        else if (previousOffline) event('reconnected');
        previousOffline = disconnected;
      }
      const editor=currentEditor(), scope=chat(editor);
      if (!editor || !scope) {clearToolbar();return;}
      load(scope.id);
      const text=textOf(editor);
      let record=records.get(scope.id);
      if (record?.kind === 'observed' && !observedHere.has(record)) record=record.draft ? {...record,kind:'draft',text:record.draft} : undefined;
      if (record?.kind === 'pending' && findNewRow(scope,record)) {
        record={...record,kind:'observed'};
        observedHere.add(record);
        save(scope.id,record);
        event('row-found');
      }
      if (restricted()) {
        event('account-restricted');
        show(editor,'restricted','WhatsApp 显示账号受限。请在官方手机端查看详情或申请审核。');return;
      }
      if (disconnected) {show(editor,'offline','WhatsApp 连接中断，草稿已保留。恢复后请手动确认发送。');return;}
      if (!record) {clearToolbar();return;}
      if (record.kind === 'observed') {show(editor,'observed','原聊天已出现同文的新消息。发送和送达状态请看消息旁的勾标。');return;}
      if (record.kind === 'pending') {
        if (Date.now()-record.submitted < 8000) {show(editor,'pending','正在等待 WhatsApp 显示发送结果。');return;}
        if (armed.get(editor) === record) {show(editor,'armed','请核对草稿和收件人，再按回车或点 WhatsApp 的发送按钮。');return;}
        if (!loggedUnconfirmed.has(record)) {loggedUnconfirmed.add(record);event('unconfirmed');}
        const canRetry = text === record.text || emptyAfterSend(editor);
        show(editor,'unconfirmed-' + canRetry,'发送结果未确认。请先查看原聊天记录。',canRetry ? '准备重新提交' : null,async () => {
          if (chat(editor)?.id !== scope.id || records.get(scope.id) !== record || offline() || findNewRow(scope,record)) {schedule();return;}
          if (emptyAfterSend(editor) && !await writeIfEmpty(editor,scope.id,record.text)) return;
          if (chat(editor)?.id !== scope.id || textOf(editor) !== record.text || records.get(scope.id) !== record) return;
          armed.set(editor,record);event('retry-armed');schedule();
        });
        return;
      }
      if (emptyAfterSend(editor)) show(editor,'restore-' + record.text,'此聊天有一条本地草稿。','恢复草稿',async () => {
        if (chat(editor)?.id === scope.id && await writeIfEmpty(editor,scope.id,record.text)) event('draft-restored');
      });
      else clearToolbar();
    };
    const schedule = () => { if (timer === undefined) timer=setTimeout(reconcile,180); };
    const observer = new MutationObserver(schedule);
    observer.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,
      attributeFilter:['aria-selected','aria-current','data-id']});
    const statusTimer = setInterval(schedule,1000);
    on('online',schedule);on('offline',schedule);on('pageshow',schedule);on('pagehide',flushDraft);
    document.addEventListener('visibilitychange',schedule,{signal:abort.signal});
    schedule();
    return {
      context(editor) {
        const scope=chat(editor);
        const modal=editor.closest('[role="dialog"],[data-animate-modal-popup="true"]');
        const header=(editor.closest('#main') || (modal && document.querySelector('#main')))?.querySelector('header');
        const label=header?.querySelector('[data-testid="conversation-info-header-chat-title"],span[title]')?.getAttribute('title') ||
          header?.querySelector('[data-testid="conversation-info-header-chat-title"]')?.textContent;
        if (modal) {
          if (!modalIds.has(modal)) modalIds.set(modal,++nextModalId);
          const recipient=modal.querySelector('[data-conversation-id],[data-peer-id],header [title]');
          return 'media|' + modalIds.get(modal) + '|' + (recipient?.getAttribute('data-conversation-id') ||
            recipient?.getAttribute('data-peer-id') || recipient?.getAttribute('title') || label || header?.textContent || '');
        }
        return scope ? scope.id + '|' + (label || '') : null;
      },
      managed: editor => !!chat(editor),
      gate(editor,text) {
        if (restricted()) {event('account-restricted');status('WhatsApp 显示账号受限，请在官方手机端查看。',editor);return false;}
        if (offline()) {event('offline');status('网络已断开，草稿已保留。连接恢复后请再次确认发送。',editor);return false;}
        const scope=chat(editor);
        const identity=context(editor);
        const previous=lastContext.get(editor);
        if (previous?.text === text && previous.identity !== identity) {
          event('conversation-changed');status('聊天已切换。请核对收件人并重新编辑草稿。',editor);return false;
        }
        if (!scope) return true;
        load(scope.id);
        if (loading.has(scope.id) && !records.has(scope.id)) {
          status('正在核对本地发送状态，请稍后再次确认。',editor);
          return false;
        }
        const record=records.get(scope.id);
        if (record?.text === text && (record.kind === 'pending' || record.kind === 'observed')) {
          if (record.kind === 'observed' || armed.get(editor) !== record || findNewRow(scope,record)) {
            event('duplicate-blocked');
            if (record.kind === 'observed') status('聊天里已经出现该消息，请先核对再编辑草稿。',editor);
            schedule();return false;
          }
          armed.delete(editor);
        }
        return true;
      },
      submitted(editor,text) {
        const scope=chat(editor);
        if (!scope) return;
        if (draftUpdate?.id === scope.id) {clearTimeout(draftTimer);draftUpdate=undefined;}
        const anchor=rows(scope.main).filter(row => parse(row)?.[1] === scope.id).at(-1)?.getAttribute('data-id') || '';
        const record={kind:'pending',text,anchor,submitted:Date.now()};
        recentSubmissions.add(record);save(scope.id,record);
        schedule();
      },
      input(editor,text) {
        if (pendingFocus === editor) return;
        const scope=chat(editor);
        const record=scope && records.get(scope.id);
        if (record?.kind === 'observed' && (text !== record.text || lastContext.get(editor)?.text === '')) remove(scope.id);
        lastContext.set(editor,{text,identity:context(editor)});
        remember(editor,text);schedule();
      },
      editedTranslation(editor,text) {lastContext.set(editor,{text,identity:context(editor)});remember(editor,text);},
      tick: schedule,
      destroy() {flushDraft();clearTimeout(timer);clearTimeout(draftTimer);clearInterval(statusTimer);observer.disconnect();clearToolbar();}
    };
  }

  const whatsappRecovery = whatsapp ? createWhatsAppRecovery() : null;
  const controller={version,platform:options.platform,syncPreferences,destroy(){whatsappRecovery?.destroy();preferenceObserver.disconnect();clearInterval(preferenceTimer);abort.abort();cancel();for(const timer of whatsappSendTimers)clearInterval(timer);whatsappSendTimers.clear();document.getElementById('bi-talks-two-step-status')?.remove();},inspect(){return [...drafts.values()].map(j=>({phase:j.phase}));}};
  window.__biTalksTwoStepTranslation=controller;
  return controller;
}

function installZoomMessageTranslation() {
  if (platform !== 'zoom' || window.__biTalksZoomMessages) return;
  window.__biTalksZoomMessages = {version:3};
  const cache=new Map(),pending=new Map(),retry=new Map();
  engineResetters.push(()=>{cache.clear();retry.clear();});
  let running=false,disposed=false;
  function documents(){const docs=[document];for(let i=0;i<docs.length;i++)for(const f of docs[i].querySelectorAll('iframe'))try{const d=f.contentDocument;if(d&&!docs.includes(d)&&f.contentWindow.location.origin===location.origin)docs.push(d);}catch{}return docs;}
  function sourceOf(host){
    const copy=host.cloneNode(true);copy.querySelectorAll('[data-unified-translation],[data-zds-ignore],button').forEach(n=>n.remove());
    const paragraphs=[...copy.querySelectorAll('.zds-block-content')];
    return (paragraphs.length?paragraphs.map(n=>n.textContent).join('\n'):copy.textContent||'').trim();
  }
  const messageId=host=>host.closest('[data-message-id]')?.getAttribute('data-message-id')||'';
  const chatId=doc=>doc.querySelector('[data-testid="message_loaded"]')?.getAttribute('data-scroll-id')||doc.querySelector('[data-sessionid].ui-List-item-active,[data-sessionid][aria-selected="true"]')?.getAttribute('data-sessionid')||'';
  const chatEnabled=doc=>translationEnabled()&&!!chatId(doc)&&doc.documentElement.getAttribute('data-bi-zoom-chat-id')===chatId(doc)&&doc.documentElement.getAttribute('data-bi-zoom-chat-enabled')==='true';
  const current=(host,text,id)=>!disposed&&chatEnabled(host.ownerDocument)&&host.isConnected&&messageId(host)===id&&sourceOf(host)===text;
  function render(host,text,id,value,state){
    if(!current(host,text,id))return;
    const bubble=host.querySelector('[data-text-detail] .zds-root.zds-html');if(!bubble)return;
    const prefs=currentPreferences();let node=host.querySelector('[data-bi-zoom-translation]');
    if(!node){node=host.ownerDocument.createElement('div');node.dataset.unifiedTranslation='true';node.dataset.biZoomTranslation='true';bubble.appendChild(node);}
    Object.assign(node.style,{display:'block',color:prefs.color,fontSize:prefs.size+'px',whiteSpace:'pre-wrap',overflowWrap:'anywhere',marginTop:'4px',lineHeight:'1.45'});
    if(node.dataset.sourceText===text&&node.dataset.state===state&&node.textContent===value)return;
    node.dataset.sourceText=text;node.dataset.state=state;node.textContent=value;
    node.onclick=state==='failed'?event=>{event.preventDefault();event.stopPropagation();if(current(host,text,id)){retry.delete(text);node.dataset.state='retry';scan();}}:null;
    node.style.cursor=state==='failed'?'pointer':'default';
    if(state==='failed'){node.setAttribute('role','button');node.tabIndex=0;node.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();node.click();}};}
    else{node.removeAttribute('role');node.removeAttribute('tabindex');node.onkeydown=null;}
  }
  function scan(){
    if(running||disposed||document.visibilityState==="hidden")return;running=true;
    try{for(const doc of documents()){
      if(!chatEnabled(doc)){doc.querySelectorAll('[data-bi-zoom-translation]').forEach(n=>n.remove());continue;}
      for(const host of doc.querySelectorAll('[data-testid="message_main"][data-message-id] [data-message-content="true"]')){
        if(!host.isConnected||!host.getClientRects().length)continue;
        const text=sourceOf(host),id=messageId(host);
        const old=host.querySelector('[data-bi-zoom-translation]');
        if(old&&old.dataset.sourceText!==text)old.remove();
        if(!text||!hasChatProse(text))continue;
        if(cache.has(text)){render(host,text,id,cache.get(text),'done');continue;}
        const failure=retry.get(text);
        if(failure&&Date.now()<failure.until){render(host,text,id,failure.message+' 点击重试。','failed');continue;}
        if(pending.has(text)){render(host,text,id,Date.now()-pending.get(text).started>35000?'翻译仍在处理中，请稍候…':'正在翻译…','pending');continue;}
        if(pending.size>=16){render(host,text,id,'等待翻译…','waiting');continue;}
        render(host,text,id,'正在翻译…','pending');
        const engineGeneration=translationEngineGeneration;const chat=chatId(doc);const job={started:Date.now()};pending.set(text,job);
        // Keep ownership until the IPC request settles; a slow request must not spawn duplicates.
        Promise.resolve().then(()=>{if(!current(host,text,id)||chatId(doc)!==chat)return null;return translateIncoming(text);}).then(result=>{
          if(result===null||engineGeneration!==translationEngineGeneration)return;if(chatId(doc)!==chat)return;
          if(typeof result!=='string'||!result.trim())throw Error('翻译服务返回了空译文。');
          cache.set(text,result);retry.delete(text);while(cache.size>500)cache.delete(cache.keys().next().value);
          const received=performance.now();
          render(host,text,id,result,'done');
          if(current(host,text,id)) reportViewportPaint(1,received,job.started);
        }).catch(error=>{
          if(engineGeneration!==translationEngineGeneration||chatId(doc)!==chat||!chatEnabled(doc))return;
          const raw=String(error?.message||'翻译请求失败。').replace(/^Error invoking remote method '[^']+': (?:Error: )?/,'');
          const message=raw.slice(0,180);retry.set(text,{until:Date.now()+30000,message});while(retry.size>500)retry.delete(retry.keys().next().value);
          render(host,text,id,message+' 点击重试。','failed');
        }).finally(()=>{if(pending.get(text)===job)pending.delete(text);if(!disposed)scan();});
      }
    }}finally{running=false;}
  }
  const timer=setInterval(scan,1000);window.addEventListener('unload',()=>{disposed=true;clearInterval(timer);},{once:true});scan();
}

function installZoomImeGuard(){if(window.__biZoomImeGuard)return;const seen=new WeakSet();const scan=()=>{const ds=[document];for(let i=0;i<ds.length;i++){const d=ds[i];if(!seen.has(d)){seen.add(d);d.addEventListener('compositionstart',()=>{d.defaultView.__biZoomImeActive=true;},true);d.addEventListener('compositionend',()=>{d.defaultView.__biZoomImeActive=false;},true);d.defaultView.addEventListener('blur',()=>{d.defaultView.__biZoomImeActive=false;});}for(const f of d.querySelectorAll('iframe'))try{if(f.contentDocument&&!ds.includes(f.contentDocument))ds.push(f.contentDocument);}catch{}}};scan();const timer=setInterval(scan,1000);window.addEventListener('unload',()=>clearInterval(timer),{once:true});window.__biZoomImeGuard={version:1};}

function installZoomNotes(accountId){
 if(window.__biZoomNotes)return;
 const states=new Map(),memory=new Map();
 const key=id=>'bitalks.zoom.notes.v1.'+accountId+'.'+id;
 const docs=()=>{const ds=[document];for(let i=0;i<ds.length;i++)for(const f of ds[i].querySelectorAll('iframe'))try{if(f.contentDocument&&!ds.includes(f.contentDocument))ds.push(f.contentDocument);}catch{}return ds;};
 const chat=d=>d.querySelector('[data-testid="message_loaded"]')?.getAttribute('data-scroll-id')||d.querySelector('[data-sessionid].ui-List-item-active')?.getAttribute('data-sessionid')||'';
 function load(id){if(memory.has(id))return memory.get(id);try{return localStorage.getItem(key(id))||'';}catch{return '';}}
 function save(s){if(!s.id)return;memory.set(s.id,s.box.value);try{localStorage.setItem(key(s.id),s.box.value);s.box.title='联系人备注，仅保存在本机';}catch{s.box.title='备注保存失败，请勿关闭程序';}}
 function sync(){for(const d of docs()){
  if(d.defaultView.__biZoomImeActive)continue;
  const h=d.querySelector('[data-testid="chat_header_container"]'),g=d.querySelector('[data-testid="chat_header_btn_group"]'),id=chat(d);
  if(h&&h.ownerDocument!==d)continue;
  let s=states.get(d);
  if(!h||!g||!id||!h.getClientRects().length){if(s)s.box.style.display='none';continue;}
  if(!s){const box=d.createElement('textarea');box.id='bi-zoom-contact-note';box.placeholder='添加备注…';box.setAttribute('aria-label','此联系人的私人备注');box.spellcheck=false;s={box,id:'',expanded:false};states.set(d,s);d.body.append(box);
   for(const e of ['keydown','keypress','keyup','click','pointerdown'])box.addEventListener(e,event=>event.stopPropagation());
   box.addEventListener('input',()=>save(s));box.addEventListener('focus',()=>{s.expanded=true;sync();});box.addEventListener('blur',()=>{save(s);s.expanded=false;sync();});
   box.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();box.blur();}});
  }
  if(s.id!==id){if(s.id)save(s);s.expanded=false;s.id=id;s.box.value=load(id);}
  const hr=h.getBoundingClientRect(),gr=g.getBoundingClientRect(),title=h.querySelector('[data-testid="chat_header_title"] [data-header-toolbar-item]');
  const nameRight=title?.getBoundingClientRect().right||hr.left+200;
  const width=Math.min(340,Math.max(0,gr.left-nameRight-32));
  if(width<80){s.box.style.display='none';continue;}
  const top=hr.top+(hr.height-38)/2,dark=h.classList.contains('themeDARK');
  const style={display:'block',position:'fixed',left:(gr.left-width-12)+'px',top:top+'px',width:width+'px',height:(s.expanded?Math.min(500,d.defaultView.innerHeight-top-12):38)+'px','box-sizing':'border-box',resize:'none',padding:'8px 10px',margin:'0',font:'14px/1.5 system-ui',color:dark?'#fff':'#111',background:dark?'#252525':'#f5f7fa',border:'1px solid '+(s.expanded?'#0b5cff':dark?'#666':'#c7cdd6'),'border-radius':'6px','z-index':'1000','box-shadow':s.expanded?'0 6px 18px #0003':'none',outline:'none',transition:'none','overflow-y':'auto'};
  const signature=JSON.stringify(style);if(s.box.__biStyleSignature!==signature||s.box.__biStyleApplied!==s.box.style.cssText){for(const [k,v] of Object.entries(style))s.box.style.setProperty(k,v,'important');s.box.__biStyleSignature=signature;s.box.__biStyleApplied=s.box.style.cssText;}
 }}
 const timer=setInterval(sync,300);window.addEventListener('unload',()=>{for(const s of states.values())save(s);clearInterval(timer);},{once:true});
 window.__biZoomNotes={version:1,sync};sync();
}

function installZoomChatControl(accountId) {
  if(window.__biZoomChatControl)return;
  const key='bitalks.zoom.chatTranslation.v1.'+accountId;
  let prefs={};try{prefs=JSON.parse(localStorage.getItem(key)||'{}');if(!prefs||typeof prefs!=='object'||Array.isArray(prefs))prefs={};}catch{}
  function documents(){const out=[document];for(let i=0;i<out.length;i++)for(const f of out[i].querySelectorAll('iframe'))try{if(f.contentDocument&&!out.includes(f.contentDocument))out.push(f.contentDocument);}catch{}return out;}
  const id=d=>d.querySelector('[data-testid="message_loaded"]')?.getAttribute('data-scroll-id')||d.querySelector('[data-sessionid].ui-List-item-active,[data-sessionid][aria-selected="true"]')?.getAttribute('data-sessionid')||'';
  const master=()=>getComputedStyle(document.documentElement).getPropertyValue('--bi-talks-translation-enabled').trim()!=='false';
  function sync(){for(const d of documents()){
    if(!d.getElementById('bi-zoom-chat-button-style')){const style=d.createElement('style');style.id='bi-zoom-chat-button-style';style.textContent="#bi-zoom-chat-translation-switch{appearance:none!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:7px!important;min-height:32px!important;padding:6px 12px!important;border:1px solid #94a3b8!important;border-radius:8px!important;background:#e8edf4!important;color:#334155!important;font:600 13px/18px system-ui!important;box-shadow:0 1px 2px #00000018!important;cursor:pointer!important;white-space:nowrap!important;transition:background .15s,box-shadow .15s!important}#bi-zoom-chat-translation-switch::before{content:'';width:7px;height:7px;border-radius:50%;background:currentColor;opacity:.75}#bi-zoom-chat-translation-switch[aria-checked=\"true\"]{background:#0b5cff!important;border-color:#0b5cff!important;color:#fff!important}#bi-zoom-chat-translation-switch:hover:not(:disabled){box-shadow:0 2px 6px #00000030!important;filter:brightness(.96)}#bi-zoom-chat-translation-switch:focus-visible{outline:2px solid #60a5fa!important;outline-offset:3px!important}#bi-zoom-chat-translation-switch:active:not(:disabled){box-shadow:inset 0 1px 3px #0003!important}#bi-zoom-chat-translation-switch:disabled{opacity:.55!important;cursor:default!important}.themeDARK #bi-zoom-chat-translation-switch[aria-checked=\"false\"]{background:#334155!important;color:#f1f5f9!important;border-color:#64748b!important}";(d.head||d.documentElement).append(style);}
    const chat=id(d),on=!!chat&&prefs[chat]!==false,root=d.documentElement;
    const set=(k,v)=>{if(root.getAttribute(k)!==v)root.setAttribute(k,v);};
    set('data-bi-zoom-chat-id',chat);set('data-bi-zoom-chat-enabled',on?'true':'false');
    if(!on||!master()){d.querySelectorAll('[data-bi-zoom-translation]').forEach(n=>n.remove());d.getElementById('bi-zoom-outgoing-status')?.remove();}
    const header=d.querySelector('[data-testid="chat_header_btn_group"]')||d.querySelector('[data-testid="chat_header_container"]');
    let b=d.getElementById('bi-zoom-chat-translation-switch');
    if(!header||!chat){b?.remove();continue;}
    if(!b){b=d.createElement('button');b.id='bi-zoom-chat-translation-switch';b.type='button';b.setAttribute('role','switch');Object.assign(b.style,{font:'12px system-ui',color:'inherit',background:'transparent',border:'1px solid #8888',borderRadius:'6px',padding:'5px 8px',margin:'0 8px',whiteSpace:'nowrap',cursor:'pointer',flexShrink:'0'});header.prepend(b);
      b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const current=id(d);if(!current||!master())return;const next={...prefs,[current]:prefs[current]===false};try{localStorage.setItem(key,JSON.stringify(next));prefs=next;sync();}catch{b.textContent='设置保存失败，请重试';}});
    }
    const label=master()?'此聊天翻译：'+(on?'开':'关'):'此聊天翻译：账号已关闭';
    if(b.textContent!==label)b.textContent=label;if(b.disabled!==!master())b.disabled=!master();if(b.getAttribute('aria-checked')!==String(on&&master()))b.setAttribute('aria-checked',String(on&&master()));if(b.title!=='仅控制此账号、此聊天的消息译文和输入翻译')b.title='仅控制此账号、此聊天的消息译文和输入翻译';if(b){const active=b.getAttribute('aria-checked')==='true',dark=!!b.closest('.themeDARK');for(const [k,v] of Object.entries({transition:'none',animation:'none','background-color':active?'#0b5cff':dark?'#334155':'#e8edf4',color:active||dark?'#ffffff':'#334155','border-color':active?'#0b5cff':'#94a3b8','border-style':'solid','border-width':'1px'})){const normal=d.createElement('span').style;normal.setProperty(k,v,'important');if(b.style.getPropertyValue(k)!==normal.getPropertyValue(k)||b.style.getPropertyPriority(k)!=='important')b.style.setProperty(k,v,'important');}}
  }}
  window.__biZoomChatControl={version:1,id,enabled:d=>master()&&!!id(d)&&prefs[id(d)]!==false,sync};
  const timer=setInterval(sync,300);window.addEventListener('unload',()=>clearInterval(timer),{once:true});sync();
}

function installZoomOutgoing() {
  if(window.__biZoomOutgoing)return;
  const abort=new AbortController();const installed=new WeakSet();let job=null,held=false;const composingDocs=new WeakSet(),imeDocs=new WeakSet();
  const enabled=(doc=job?.box?.ownerDocument||document)=>window.__biZoomChatControl?.enabled(doc)===true;
  const text=box=>[...box.querySelectorAll('.editor-block-children-container .zm-block-content')].map(n=>n.textContent.replace(/\u200b/g,'')).join('\n');
  const boxFor=target=>target?.closest?.('[data-testid="chat_box"]')||document.querySelector('[data-testid="chat_box"]');
  const context=box=>window.__biZoomChatControl?.id(box.ownerDocument)||box.closest('[class*="messageEditor"]')?.querySelector('[aria-label^="Message to"]')?.getAttribute('aria-label')||'';
  let statusBox=null;
  const positionStatus=()=>{if(!statusBox?.isConnected)return;const n=statusBox.ownerDocument.getElementById('bi-zoom-outgoing-status');if(!n)return;const r=statusBox.getBoundingClientRect();for(const [k,v] of Object.entries({left:(r.left+r.width/2)+'px',top:(r.top-10)+'px',maxWidth:Math.max(80,r.width-16)+'px'}))if(n.style[k]!==v)n.style[k]=v;};
  const statusResize=new ResizeObserver(positionStatus);
  const focused=box=>{const d=box.ownerDocument,e=d.activeElement;return d.hasFocus()&&!!e&&(box.contains(e)||(e.classList?.contains('docs-cursor-placeholder')&&!!d.getSelection()?.anchorNode&&box.contains(d.getSelection().anchorNode)));};
  const clearStatus=()=>{statusObserver.disconnect();statusResize.disconnect();statusBox?.ownerDocument.getElementById('bi-zoom-outgoing-status')?.remove();statusBox=null;};
  const empty=box=>!box?.isConnected||!text(box).replace(/[\s\u200b\u200c\u200d\ufeff]/gu,'');
  const reconcile=()=>{
    if(job?.phase==='writing')return;
    if(job&&(!job.box.isConnected||context(job.box)!==job.context||text(job.box)!==(job.phase==='ready'?job.result:job.source))){job=null;clearStatus();return;}
    if(statusBox&&empty(statusBox)){job=null;clearStatus();}
  };
  const statusObserver=new MutationObserver(reconcile);
  const status=(box,message)=>{
    if(empty(box)){if(job?.box===box)job=null;clearStatus();return;}
    if(statusBox!==box){clearStatus();statusBox=box;statusResize.observe(box);statusObserver.observe(box,{childList:true,subtree:true,characterData:true});}
let n=box.ownerDocument.getElementById('bi-zoom-outgoing-status');if(!n){n=box.ownerDocument.createElement('div');n.id='bi-zoom-outgoing-status';box.ownerDocument.body.append(n)}const r=box.getBoundingClientRect();Object.assign(n.style,{position:'fixed',left:(r.left+r.width/2)+'px',top:(r.top-10)+'px',transform:'translate(-50%,-100%)',background:'#365fc9',color:'#fff',borderRadius:'8px',padding:'8px 12px',font:'600 13px system-ui',zIndex:'2147483647',pointerEvents:'none'});n.textContent=message;positionStatus();};
  const block=e=>{e.preventDefault();e.stopImmediatePropagation();e.stopPropagation()};
  function intent(e,box){
    if(!box||!enabled(box.ownerDocument))return false;
    reconcile();const source=text(box);if(!source.trim()){clearStatus();return false;}
    if(job?.box===box&&job.context===context(box)&&job.phase==='ready'&&job.result===source&&!/\p{Script=Han}/u.test(source)){job=null;clearStatus();return false;}
    if(!job&&/^[\x00-\x7f\u00a0\u2000-\u206f]*$/.test(source)&&/[a-z]/i.test(source))return false;
    block(e);
    if(job&&['translating','writing'].includes(job.phase))return true;
    const api=box.querySelector('[data-editor-container]')?.editor;
    if(!api?.replaceContent){status(box,'输入框尚未就绪，未发送，请稍后再试。');return true;}
    const current={box,source,context:context(box),phase:'translating'};job=current;status(box,'正在翻译，请稍候…');
    const valid=()=>job===current&&box.isConnected&&context(box)===current.context&&enabled(box.ownerDocument);
    const restoreFocus=()=>{const d=box.ownerDocument;if(!valid()||current.interrupted||composingDocs.has(d)||!d.hasFocus())return false;const active=d.activeElement;if(active&&active!==d.body&&!box.contains(active)&&!active.classList?.contains('docs-cursor-placeholder'))return false;api.focus('end');const input=box.querySelector('textarea.docs-cursor-placeholder');if(input&&d.activeElement!==input)input.focus({preventScroll:true});return !!input&&d.activeElement===input;};
    const work=()=>window.__biZoomTranslate('__BITALKS_LAYOUT_CONTEXT_V2__'+JSON.stringify(source));
    let timeout=setTimeout(()=>{if(valid()&&text(box)===source)status(box,'翻译仍在处理中，请稍候，未发送。');},35000);Promise.resolve().then(work).then(async result=>{if(!valid()||text(box)!==source)return;if(composingDocs.has(box.ownerDocument)||!focused(box)||current.interrupted){job=null;clearStatus();return;}if(!result.trim())throw Error('译文为空');if(/\p{Script=Han}/u.test(result))throw Error('译文仍含中文，请修改后重试');current.phase='writing';await api.replaceContent({type:'PlainText',version:'1.0.0',data:result});if(valid()&&text(box)===result)restoreFocus();else await new Promise(r=>setTimeout(r,100));if(!valid())return;if(text(box)!==result)throw Error('译文未完整写入');current.phase='ready';current.result=result;restoreFocus();status(box,(function numericPreview(source, translation) {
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
})(source,result));}).catch(error=>{if(valid()){job=null;status(box,String(error.message||'翻译失败')+'，未发送，请重试。')}}).finally(()=>{clearTimeout(timeout);if(job===current&&current.phase!=='ready'){job=null;}});
    return true;
  }
  function attach(doc){if(installed.has(doc))return;installed.add(doc);const w=doc.defaultView;
    const on=(type,fn)=>w.addEventListener(type,fn,{capture:true,signal:abort.signal});
    on('resize',positionStatus);on('scroll',positionStatus);
    on('pointerdown',()=>{if(job&&['translating','writing'].includes(job.phase))job.interrupted=true;});
    on('keydown',e=>{if(job&&['translating','writing'].includes(job.phase)&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown','Tab'].includes(e.key))job.interrupted=true;});
    on('input',reconcile);
    on('blur',()=>{held=false;if(job&&['translating','writing'].includes(job.phase)&&!doc.hasFocus())job.interrupted=true;reconcile();});
    on('compositionstart',()=>{composingDocs.add(doc);if(job&&['translating','writing'].includes(job.phase))job.interrupted=true;},true);w.addEventListener('compositionend',()=>composingDocs.delete(doc));
    on('keydown',e=>{if(e.__biZoomOutgoingEnterHandled)return;e.__biZoomOutgoingEnterHandled=true;if(e.key!=='Enter'||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey)return;const box=boxFor(e.target);if(!box||!box.contains(e.target)&&!e.target?.classList?.contains('docs-cursor-placeholder'))return;if(box&&enabled(doc)&&(e.isComposing||e.keyCode===229||composingDocs.has(doc))){imeDocs.add(doc);e.stopImmediatePropagation();e.stopPropagation();return;}if(held){if(enabled(doc))block(e);return;}held=true;intent(e,box);});
    on('keypress',e=>{if(e.key==='Enter'&&imeDocs.has(doc)){e.stopImmediatePropagation();e.stopPropagation();}});
    on('keyup',e=>{if(e.key==='Enter'){held=false;if(imeDocs.has(doc)){imeDocs.delete(doc);e.stopImmediatePropagation();e.stopPropagation();}}});
    on('click',e=>{const b=e.target.closest?.('button,[role="button"]');if(!b||!/^(send|发送)/i.test(b.getAttribute('aria-label')||b.getAttribute('title')||''))return;intent(e,boxFor(b));});
  }
  const scan=()=>{const docs=[document];for(let i=0;i<docs.length;i++){attach(docs[i]);for(const f of docs[i].querySelectorAll('iframe'))try{if(f.contentDocument&&!docs.includes(f.contentDocument))docs.push(f.contentDocument)}catch{}}reconcile();if(!enabled()){job=null;clearStatus();for(const doc of docs)doc.getElementById('bi-zoom-outgoing-status')?.remove();}};
  const timer=setInterval(()=>{scan();positionStatus();},500);scan();window.__biZoomOutgoing={version:6,destroy(){job=null;clearStatus();abort.abort();clearInterval(timer);}};
}

function installTeamsTranslation(accountId) {
  if(!['teams.live.com','teams.microsoft.com','teams.cloud.microsoft'].includes(location.hostname)||window.__biTeamsTranslation)return;
  const abort=new AbortController(),prefKey='bitalks.teams.chatTranslation.v1.'+accountId;
  let prefs={};try{prefs=JSON.parse(localStorage.getItem(prefKey)||'{}');if(!prefs||typeof prefs!=='object'||Array.isArray(prefs))prefs={};}catch{}
  const editorSelector='[data-tid="ckeditor"][contenteditable="true"]',sendSelector='[data-tid="sendMessageCommands-send"],[data-tid="newMessageCommands-send"]';
  const chat=()=>document.querySelector(sendSelector)?.getAttribute('data-track-thread-id')||'';
  const master=()=>getComputedStyle(document.documentElement).getPropertyValue('--bi-talks-translation-enabled').trim()!=='false';
  const enabled=()=>master()&&!!chat()&&prefs[chat()]!==false;
  const editorFor=n=>n?.closest?.(editorSelector)||null;
  // Translate text ranges only: media objects and their upload metadata stay in place.
  const slotsFor=editor=>{const root=editor?.ckeditorInstance?.model?.document?.getRoot();if(!root)return null;const slots=[];for(const p of root.getChildren()){if(p.name!=='paragraph')continue;let run=null;const flush=()=>{if(run){slots.push(run);run=null;}};for(const n of p.getChildren()){if(n.is?.('$text')||n.is?.('$textProxy')||n.name==='softBreak'){if(!run)run={parent:p,start:n.startOffset,end:n.startOffset,text:''};run.text+=n.name==='softBreak'?'\n':n.data;run.end=n.startOffset+n.offsetSize;}else flush();}flush();if(!p.childCount)slots.push({parent:p,start:0,end:0,text:''});}return slots;};
  const modelText=editor=>{const slots=slotsFor(editor);return slots?slots.map(s=>s.text).join('\n'):null;};
  const plainModel=editor=>{const api=editor?.ckeditorInstance,root=api?.model?.document?.getRoot(),object=n=>api.model.schema?.isObject(n)||['inlineImage','imageBlock'].includes(n.name);return !!root&&[...root.getChildren()].every(p=>object(p)||(p.name==='paragraph'&&[...p.getChildren()].every(n=>n.is?.('$text')||n.name==='softBreak'||object(n))));};
  function write(editor,value){const api=editor.ckeditorInstance,slots=slotsFor(editor);if(!slots)return false;const lines=value.replace(/\r\n/g,'\n').split('\n');if(lines.length!==slots.reduce((n,s)=>n+s.text.split('\n').length,0))return false;let offset=0;const edits=slots.map(s=>({...s,lines:lines.slice(offset,offset+=s.text.split('\n').length)}));api.model.change(w=>{for(const s of edits.reverse()){w.remove(w.createRange(w.createPositionAt(s.parent,s.start),w.createPositionAt(s.parent,s.end)));let at=s.start;for(let i=0;i<s.lines.length;i++){if(i){w.insertElement('softBreak',s.parent,at);at++;}const text=s.lines[i];if(text){w.insertText(text,s.parent,at);at+=text.length;}}}if(edits.length){const first=edits[0];w.setSelection(first.parent,Math.min(first.parent.maxOffset,first.start+first.lines.join('\n').length));}});return modelText(editor)===value.replace(/\r\n/g,'\n');}
  let job=null,composing=false,held=false,imeEnter=false,statusEditor=null;
  const position=()=>{const n=document.getElementById('bi-teams-outgoing-status');if(!n||!statusEditor?.isConnected)return;const r=statusEditor.getBoundingClientRect();for(const [k,v]of Object.entries({left:(r.left+r.width/2)+'px',top:(r.top-8)+'px',maxWidth:Math.max(80,r.width-16)+'px'}))if(n.style[k]!==v)n.style[k]=v;};
  const resize=new ResizeObserver(position);
  const clear=()=>{document.getElementById('bi-teams-outgoing-status')?.remove();resize.disconnect();statusEditor=null;};
  const status=(editor,message)=>{if(!modelText(editor)?.trim()){clear();return;}if(statusEditor!==editor){resize.disconnect();statusEditor=editor;resize.observe(editor);}let n=document.getElementById('bi-teams-outgoing-status');if(!n){n=document.createElement('div');n.id='bi-teams-outgoing-status';Object.assign(n.style,{position:'fixed',transform:'translate(-50%,-100%)',zIndex:'2147483647',background:'#365fc9',color:'#fff',borderRadius:'8px',padding:'8px 12px',font:'600 13px system-ui',pointerEvents:'none'});document.body.append(n);}n.textContent=message;position();};
  const valid=j=>job===j&&j.editor.isConnected&&chat()===j.chat&&enabled();
  const reconcile=()=>{if(job?.writing)return;if(job&&(!valid(job)||modelText(job.editor)!==(job.phase==='ready'?job.result:job.source))){job=null;clear();}if(statusEditor&&!modelText(statusEditor)?.trim())clear();};
  const block=e=>{e.preventDefault();e.stopImmediatePropagation();e.stopPropagation();};
  function intent(e,editor){if(!editor||!enabled())return;reconcile();const source=modelText(editor);if(source===null){block(e);status(editor,'输入框尚未就绪，未发送。');return;}if(!source.trim())return;
    if(job?.phase==='ready'&&job.editor===editor&&job.result===source&&!/\p{Script=Han}/u.test(source)){if(e.type==='keydown'){block(e);const button=document.querySelector(sendSelector);if(!button||button.disabled||button.getAttribute('aria-disabled')==='true'){status(editor,'发送按钮尚未就绪，请稍后再次确认。');return;}job=null;clear();button.click();return;}job=null;clear();return;}
    if(job&&['translating','writing'].includes(job.phase)){block(e);return;}
    if(!/\p{Script=Han}/u.test(source))return;
    block(e);if(!plainModel(editor)){status(editor,'此草稿含特殊内容，请使用纯文字翻译，未发送。');return;}
    const j={editor,source,chat:chat(),phase:'translating',interrupted:false,button:e.type==='click'?e.target.closest?.(sendSelector):null};job=j;status(editor,'正在翻译，请稍候…');
    const timer=setTimeout(()=>{if(valid(j)){job=null;status(editor,'翻译超时，未发送。请再次按回车重试。');}},45000);
    Promise.resolve().then(()=>window.__biTeamsTranslate('__BITALKS_LAYOUT_CONTEXT_V2__'+JSON.stringify(source),'en')).then(result=>{if(!valid(j)||modelText(editor)!==source)return;if(composing||j.interrupted||!document.hasFocus()||(!editor.contains(document.activeElement)&&document.activeElement!==j.button)){job=null;clear();return;}result=String(result||'');if(!result.trim()||/\p{Script=Han}/u.test(result))throw Error('未获得完整英文译文');j.phase='writing';j.writing=true;try{if(!write(editor,result))throw Error('译文未完整写入');}finally{j.writing=false;}j.result=modelText(editor);j.phase='ready';status(editor,(function numericPreview(source, translation) {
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
})(source,j.result));}).catch(err=>{if(valid(j)){job=null;status(editor,(err?.message||'翻译失败')+'，未发送。请重试。');}}).finally(()=>clearTimeout(timer));
  }
  const on=(event,fn)=>window.addEventListener(event,fn,{capture:true,signal:abort.signal});
  on('compositionstart',e=>{if(editorFor(e.target)){composing=true;if(job)job.interrupted=true;}});on('compositionend',()=>{composing=false;});
  on('keydown',e=>{const editor=editorFor(e.target);if(!editor)return;if(job?.phase==='translating'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','Tab'].includes(e.key))job.interrupted=true;if(e.key!=='Enter'||e.shiftKey||e.altKey||e.metaKey)return;if(!enabled())return;if(e.isComposing||e.keyCode===229||composing){imeEnter=true;e.stopImmediatePropagation();return;}if(held||e.repeat){block(e);return;}held=true;intent(e,editor);});
  on('keypress',e=>{if(e.key==='Enter'&&imeEnter)e.stopImmediatePropagation();});on('keyup',e=>{if(e.key==='Enter'){held=false;if(imeEnter){imeEnter=false;e.stopImmediatePropagation();}}});
  on('pointerdown',()=>{if(job?.phase==='translating')job.interrupted=true;});
  on('click',e=>{const b=e.target.closest?.(sendSelector);if(!b)return;const editors=[...document.querySelectorAll(editorSelector)].filter(n=>n.getClientRects().length);if(editors.length===1)intent(e,editors[0]);});
  on('input',reconcile);on('blur',()=>{held=false;reconcile();});on('resize',position);on('scroll',position);
  const cache=new Map(),pending=new Map(),failures=new WeakMap();let active=0,engineGeneration=0,lastEngine='';
  const syncEngine=()=>{const next=document.documentElement.getAttribute('data-bi-translation-engine')||'';if(next!==lastEngine){lastEngine=next;engineGeneration++;cache.clear();document.querySelectorAll('[data-bi-teams-translation]').forEach(n=>n.remove());}};
  const messageSelector='[data-tid="chat-pane-message"] [data-message-content]';
  function sourceOf(node){const clone=node.cloneNode(true);clone.querySelectorAll('[data-bi-teams-translation]').forEach(n=>n.remove());const read=n=>n.nodeType===3?n.data:n.nodeType!==1?'':n.tagName==='BR'?'\n':[...n.childNodes].map(read).join('')+(/^(P|DIV|LI)$/.test(n.tagName)?'\n':'');return [...clone.childNodes].map(read).join('').replace(/\n$/,'');}
  function render(node,source,result,id,error=false){if(!node.isConnected||chat()!==id||!enabled()||sourceOf(node)!==source)return;let n=node.querySelector('[data-bi-teams-translation]');if(!n){n=document.createElement('div');n.setAttribute('data-bi-teams-translation','');Object.assign(n.style,{display:'block',whiteSpace:'pre-wrap',marginTop:'5px',lineHeight:'1.5',fontSize:'var(--bi-talks-translation-size,15px)',color:'var(--bi-talks-translation-color,#6264a7)'});node.append(n);}if(n.textContent!==result)n.textContent=result;n.onclick=error?e=>{e.stopPropagation();failures.delete(node);n.remove();scan();}:null;n.style.cursor=error?'pointer':'text';}
  function controls(){const id=chat(),header=document.querySelector('[data-tid="entity-header-toolbar"]');let b=document.getElementById('bi-teams-chat-translation');if(!id||!header){b?.remove();return;}if(!b){b=document.createElement('button');b.id='bi-teams-chat-translation';b.type='button';b.setAttribute('role','switch');Object.assign(b.style,{padding:'6px 10px',margin:'0 8px',border:'1px solid #8b8cc7',borderRadius:'8px',font:'600 12px system-ui',whiteSpace:'nowrap',flexShrink:'0',cursor:'pointer'});b.onclick=e=>{e.preventDefault();e.stopPropagation();const id=chat();if(!id||!master())return;const next={...prefs,[id]:prefs[id]===false};try{localStorage.setItem(prefKey,JSON.stringify(next));prefs=next;job=null;clear();scan();}catch{b.title='保存失败，请重试';}};header.prepend(b);}const on=enabled(),label=master()?'此聊天翻译：'+(on?'开':'关'):'此聊天翻译：账号已关闭';if(b.textContent!==label)b.textContent=label;if(b.disabled===master())b.disabled=!master();if(b.getAttribute('aria-checked')!==String(on)){b.setAttribute('aria-checked',String(on));b.style.background=on?'#6264a7':'#e8e8ef';b.style.color=on?'#fff':'#323348';}}
  function scan(){syncEngine();controls();reconcile();position();if(!enabled()){document.querySelectorAll('[data-bi-teams-translation]').forEach(n=>n.remove());clear();return;}if(document.visibilityState==='hidden')return;const generation=engineGeneration;const id=chat();for(const node of document.querySelectorAll(messageSelector)){if(node.closest('[contenteditable=true]'))continue;const r=node.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight+100)continue;const source=sourceOf(node);if(!window.__biTeamsHasChatProse(source))continue;if(cache.has(source)){render(node,source,cache.get(source),id);continue;}if((failures.get(node)||0)>Date.now())continue;if(active>=16&&!pending.has(source))continue;let task=pending.get(source);if(!task){active++;task=Promise.resolve().then(()=>window.__biTeamsTranslateIncoming(source)).then(result=>{if(generation!==engineGeneration)throw Error('Engine changed');result=String(result||'');if(!result.trim())throw Error('empty');cache.set(source,result);if(cache.size>500)cache.delete(cache.keys().next().value);return result;}).finally(()=>{active--;pending.delete(source);});pending.set(source,task);}if(node.__biTeamsPending===source)continue;node.__biTeamsPending=source;const started=performance.now();render(node,source,'正在翻译…',id);task.then(result=>{if(generation===engineGeneration&&node.isConnected&&chat()===id&&enabled()&&sourceOf(node)===source){const received=performance.now();render(node,source,result,id);window.__biTeamsTranslationRendered(started,received);}}).catch(()=>{if(generation!==engineGeneration)return;failures.set(node,Date.now()+30000);render(node,source,'翻译失败，点击重试',id,true);}).finally(()=>{delete node.__biTeamsPending;});}}
  let scheduled;const observer=new MutationObserver(records=>{reconcile();if(records.every(r=>(r.target.nodeType===1?r.target:r.target.parentElement)?.closest?.('[data-bi-teams-translation],#bi-teams-chat-translation,#bi-teams-outgoing-status')))return;if(!scheduled)scheduled=setTimeout(()=>{scheduled=null;scan();},200);});observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true});
  const timer=setInterval(scan,1000);scan();window.__biTeamsTranslation={version:3,scan,modelText,write,destroy(){job=null;abort.abort();resize.disconnect();observer.disconnect();clearInterval(timer);clearTimeout(scheduled);clear();document.getElementById('bi-teams-chat-translation')?.remove();document.querySelectorAll('[data-bi-teams-translation]').forEach(n=>n.remove());delete window.__biTeamsTranslation;}};
}


function installTelegramMessageTranslation() {
  const selector = '.bubbles .bubble[data-mid]:not(.service):not(.is-date):not(.sponsored) .message';
  const translationSelector = '[data-bi-telegram-translation]';
  const excluded = '.time,.reply,.reply-wrapper,.webpage,.document,.reactions,.attachment,.poll,.quoted-text,.spoiler,' + translationSelector;
  let retryAfter = new WeakMap();
  let timer, running = false, rerun = false;

  function sourceOf(node) {
    const clone = node.cloneNode(true);
    clone.querySelectorAll(excluded).forEach(child => child.remove());
    clone.querySelectorAll('br').forEach(child=>child.replaceWith('\n'));
    return clone.textContent.trim();
  }
  function visible(node) {
    const pane = node.closest('.bubbles');
    if (!pane || node.closest('[aria-hidden="true"],[hidden],.reply,.reply-wrapper')) return false;
    const frame = pane.getBoundingClientRect(), rect = node.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && rect.left < innerWidth && rect.right > 0 &&
      rect.bottom > Math.max(0,frame.top) && rect.top < Math.min(innerHeight,frame.bottom);
  }
  function schedule() {
    if (running) { rerun = true; return; }
    if (!timer) timer = setTimeout(scan, 75);
  }
  function render(job, value) {
    if (!value || value.trim() === job.text) return;
    let node = job.node.querySelector(translationSelector);
    if (!node) {
      node = document.createElement('div');
      node.setAttribute('data-bi-telegram-translation','');
      Object.assign(node.style, {
        color: 'var(--bi-talks-translation-color, #d8ff00)',
        fontSize: 'var(--bi-talks-translation-size, 15px)',
        whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', marginTop: '4px'
      });
      job.node.append(node);
    }
    node.dataset.sourceKey = job.key;
    if (node.textContent !== value) node.textContent = value;
  }
  async function scan() {
    timer = undefined;
    if (!translationEnabled()) {
      document.querySelectorAll(translationSelector).forEach(node=>node.remove());
      return;
    }
    if (document.hidden || running) return;
    running = true;
    const generation = translationEngineGeneration;
    const page = location.href;
    const started = performance.now();
    const current = job => translationEnabled() && !document.hidden && page === location.href &&
      generation === translationEngineGeneration && job.node.isConnected && visible(job.node) && sourceOf(job.node) === job.text &&
      job.node.closest('.bubble')?.dataset.mid === job.mid && job.node.closest('.bubbles') === job.pane;
    try {
      const jobs = [];
      const messages = [...document.querySelectorAll(selector)].filter(visible)
        .sort((left,right)=>right.getBoundingClientRect().bottom-left.getBoundingClientRect().bottom);
      for (const node of messages) {
        const text = sourceOf(node), mid = node.closest('.bubble').dataset.mid;
        const key = sourceKey(text);
        const rendered = node.querySelector(translationSelector);
        if (rendered && rendered.dataset.sourceKey !== key) rendered.remove();
        if (rendered?.isConnected || !mid || text.length > 12000 || !hasChatProse(text) ||
            /^(?:this message was deleted|message deleted|删除了此消息|这条消息已删除|图片|视频|语音|文件|photo|video|sticker)$/i.test(text)) continue;
        const last = retryAfter.get(node);
        if (last?.key === key && last.until > Date.now()) continue;
        jobs.push({node,text,key,mid,pane:node.closest('.bubbles')});
        if (jobs.length >= 100) break;
      }
      if (!jobs.length) return;
      const args = group => group.map(job=>({text:job.text}));
      const cached = await electron.ipcRenderer.invoke('viewport:translation-cache',args(jobs),'auto');
      const pending = [];
      let painted = 0;
      jobs.forEach((job,index)=>{
        if (!current(job)) return;
        if (cached[index]) {
          render(job,cached[index]);
          retryAfter.set(job.node,{key:job.key,until:Infinity});
          painted++;
        } else pending.push(job);
      });
      reportViewportPaint(painted,performance.now(),started);
      if (deepLHealth?.blocked || !pending.length) return;
      const batch = takeViewportBatch(pending);
      const id = viewportRequestId();
      let cancelled = false;
      const watch = setInterval(()=>{
        if (cancelled || batch.some(current)) return;
        cancelled = true;
        void electron.ipcRenderer.invoke('translate:cancel',id).catch(()=>{});
      },100);
      try {
        const results = await electron.ipcRenderer.invoke('viewport:translation-batch',args(batch),'auto',id);
        const received = performance.now();
        let painted = 0;
        batch.forEach((job,index)=>{
          if (!current(job)) return;
          const value = results[index];
          if (value) { render(job,value); painted++; }
          retryAfter.set(job.node,{key:job.key,until:value?Infinity:Date.now()+10000});
        });
        reportViewportPaint(painted,received,started);
        if (pending.length) rerun = true;
      } catch {
        if (!cancelled) batch.filter(current).forEach(job=>retryAfter.set(job.node,{key:job.key,until:Date.now()+10000}));
      } finally { clearInterval(watch); }
    } catch {
      // The next scan handles reconnects and chat navigation.
    } finally {
      running = false;
      if (rerun) { rerun = false; schedule(); }
    }
  }
  engineResetters.push(()=>{
    retryAfter = new WeakMap();
    document.querySelectorAll(translationSelector).forEach(node=>node.remove());
    schedule();
  });
  const scopedMutation = record => {
    const node = record.target.nodeType === 1 ? record.target : record.target.parentElement;
    return node?.closest('.bubbles') && !node.closest(translationSelector) &&
      [...record.addedNodes,...record.removedNodes].some(child=>child.nodeType !== 1 || !child.matches(translationSelector));
  };
  new MutationObserver(records=>{
    if (records.some(record=>record.type==='characterData'
      ? record.target.parentElement?.closest('.bubbles') && !record.target.parentElement.closest(translationSelector)
      : scopedMutation(record))) schedule();
  }).observe(document.body,{subtree:true,childList:true,characterData:true});
  new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['style']});
  document.addEventListener('scroll',schedule,true);
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('online',schedule);
  setInterval(()=>{if(!document.hidden && translationEnabled())schedule();},1500);
  schedule();
}

function start() {
  if (platform === "telegram") installTelegramMessageTranslation();
  if(platform === 'zoom') {
    electron.contextBridge.exposeInMainWorld('__biZoomTranslate', text=>electron.ipcRenderer.invoke('translate:text',String(text),'en','auto'));
    electron.contextBridge.executeInMainWorld({func:installZoomChatControl,args:[accountId]});
    electron.contextBridge.executeInMainWorld({func:installZoomImeGuard,args:[]});
    electron.contextBridge.executeInMainWorld({func:installZoomNotes,args:[accountId]});
    electron.contextBridge.executeInMainWorld({func:installZoomOutgoing});
  }
  if(platform === "zoom") installZoomMessageTranslation();
  let draftSequence=0;
  const translateDraft=(text,signal)=>{
    if(signal.aborted)return Promise.reject(signal.reason);
    const id='draft-'+Date.now()+'-'+(++draftSequence);
    const cancel=()=>{void electron.ipcRenderer.invoke('translate:cancel',id).catch(()=>{});};
    signal.addEventListener('abort',cancel,{once:true});
    return electron.ipcRenderer.invoke('translate:stream',id,text,'en','auto').finally(()=>signal.removeEventListener('abort',cancel));
  };
  installTwoStepTranslation({platform,translateDraft,
    reportDraftTiming:(responseMs,writeMs)=>{void electron.ipcRenderer.invoke('translate:draft-timing',responseMs,writeMs).catch(()=>{});},enabled:()=>translationEnabled()&&(platform!=='zoom'||document.documentElement.getAttribute('data-bi-zoom-chat-enabled')==='true'),translate:text=>electron.ipcRenderer.invoke("translate:text",text,"en","auto"),
    whatsappIO:platform==='whatsapp' ? (...args)=>electron.ipcRenderer.invoke('whatsapp:send-state',...args) : undefined});
  document.documentElement.style.setProperty("--bi-talks-translation-enabled", initialEnabled ? "true" : "false");
  if(platform === 'teams' && ['teams.live.com','teams.microsoft.com','teams.cloud.microsoft'].includes(location.hostname)){
    electron.contextBridge.exposeInMainWorld('__biTeamsTranslate',(text,target)=>electron.ipcRenderer.invoke('translate:text',String(text),target==='zh'?'zh':'en','auto'));
    electron.contextBridge.exposeInMainWorld('__biTeamsTranslateIncoming', text=>typeof text==='string' ? translateIncoming(text) : Promise.reject(Error('翻译文本无效')));
    electron.contextBridge.exposeInMainWorld('__biTeamsTranslationRendered', (started,received)=>{if(Number.isFinite(started)&&Number.isFinite(received))reportViewportPaint(1,received,started);});
    electron.contextBridge.exposeInMainWorld('__biTeamsHasChatProse',text=>typeof text==='string' && hasChatProse(text));
    electron.contextBridge.executeInMainWorld({func:installTeamsTranslation,args:[accountId]});
  }
  new MutationObserver(()=>{window.__biTalksTwoStepTranslation?.syncPreferences?.();if(translationEnabled() && platform==='whatsapp')registerMessages(document);}).observe(document.documentElement,{attributes:true,attributeFilter:['style']});
  if (platform === "whatsapp") {
    window.addEventListener("online", () => {
      if (document.hidden || !chatIsReady() || deepLHealth?.blocked) return;
      for (const host of recoveryHosts) {
        if (!host.isConnected || !visibleHosts.has(host)) continue;
        const notice = existingTranslation(host);
        if (typeof notice?.onclick === "function") notice.onclick();
      }
      scheduleScan();
    });
    messageVisibilityObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const host = entry.target;
        if (!(host instanceof HTMLElement)) continue;
        if (entry.isIntersecting) {
          visibleHosts.add(host);
          queueMessage(host);
        } else {
          visibleHosts.delete(host);
          pendingHosts.delete(host);
        }
      }
    }, { root: null, rootMargin: "220px 0px 260px", threshold: 0 });
    registerMessages(document);
    new MutationObserver((records) => {
      handleMutations(records);
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible") return;
      const chat = document.querySelector('#main,[data-testid="conversation-panel-messages"]');
      if (chat) registerMessages(chat);
    });

  }
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
else start();
