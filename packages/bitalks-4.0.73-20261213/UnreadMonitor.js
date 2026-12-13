(function installUnreadMonitor(platform, report) {
  if(platform==='zoom'&&typeof report==='function'&&location.hostname==='app.zoom.us'){(function installZoomUnread(report) {
  if(window.__biZoomUnreadV3)return;window.__biZoomUnreadV3=true;
  const rows=new Map();let previousTotal,started=Date.now(),sequence=0;
  const documents=()=>{const ds=[document];for(let i=0;i<ds.length;i++)for(const f of ds[i].querySelectorAll('iframe'))try{if(f.contentDocument&&!ds.includes(f.contentDocument))ds.push(f.contentDocument);}catch{}return ds;};
  function scan(){
    const found=new Map();let total;
    for(const d of documents()){
      for(const n of d.querySelectorAll('[aria-label]')){const a=n.getAttribute('aria-label')||'';if(!/^(All|全部|所有)(?:,|，|\s)/i.test(a))continue;const m=a.match(/(\d+)\s*unread notifications/i)||a.match(/(\d+)\s*条?未读/);if(m)total=Math.max(total||0,Number(m[1]));}
      for(const r of d.querySelectorAll('[data-sessionid]')){
        const id=r.getAttribute('data-sessionid');if(!id)continue;
        let count=0;
        for(const n of r.querySelectorAll('[data-testid*="unread" i],[class*="unread" i],[aria-label*="unread" i],[data-unread-count],.MuiBadge-badge')){
          if(n.closest('[class*="Avatar"],[class*="avatar"]'))continue;
          const label=n.getAttribute('aria-label')||'',v=n.getAttribute('data-unread-count')||n.textContent.trim();
          const m=v.match(/^(\d+)\+?$/)||label.match(/(\d+)\s*unread/i);if(m)count=Math.max(count,Number(m[1]));else if(/unread/i.test(label)&&!/no unread|0 unread|mark.*unread/i.test(label))count=Math.max(count,1);
        }
        const contact=r.querySelector('[data-testid="session_item_name"]')?.textContent.trim()||'';
        const snippet=r.querySelector('[data-testid*="last_message"],[class*="lastMessage"],[class*="messagePreview"],[class*="snippet"]');
        const text=snippet?.textContent.trim()||'';
        const time=r.querySelector('time,[data-timestamp]')?.textContent||'';
        const last=r.getAttribute('data-last-message-id')||snippet?.getAttribute('data-message-id')||'';
        const row={count,contact,text,time,last};if(!found.has(id)||found.get(id).count<count)found.set(id,row);
      }
    }
    if(!found.size&&total===undefined)return;
    let delta=0;const messages=[];
    for(const [id,r] of found){const old=rows.get(id);if(old)delta+=r.count-old.count;
      const changed=old&&(r.text!==old.text||r.time!==old.time||r.last!==old.last);
      if(Date.now()-started>=8000&&r.count>0&&((old&&(r.count>old.count||changed))||(!old&&total>previousTotal))&&!/^(You|你|您)[:：]/i.test(r.text)){
        messages.push({conversationId:id,contact:r.contact,text:r.text||'收到一条新消息',time:r.time,messageId:id+':'+(r.last||JSON.stringify([r.text,r.time,r.count,++sequence,started]))});
      }rows.set(id,r);
    }
    const count=Math.min(999,total===undefined?[...found.values()].reduce((s,r)=>s+r.count,0):total);
    if(total!==undefined&&previousTotal!==undefined&&total>previousTotal&&Date.now()-started>=8000&&!messages.length)messages.push({contact:'',text:'收到新消息，请打开 Zoom 查看',messageId:'zoom-unread:'+started+':'+(++sequence)});
    report({count,domCount:count,partial:total===undefined,delta,trustedDecrease:total!==undefined,preview:{messages}});previousTotal=total;
  }
  const timer=setInterval(scan,1200);window.addEventListener('unload',()=>clearInterval(timer),{once:true});scan();
}
)(report);return;}
  if (window.__biTalksUnifiedUnreadInstalled === 2 || typeof report !== 'function') return;
  const hosts = { whatsapp: ['web.whatsapp.com'], telegram: ['web.telegram.org'], zoom: ['app.zoom.us'], googlevoice: ['voice.google.com'], googlechat: ['chat.google.com', 'mail.google.com'], teams: ['teams.microsoft.com', 'teams.cloud.microsoft', 'teams.live.com'] };
  if (platform !== 'signal' && !hosts[platform]?.includes(location.hostname)) return;
  if (platform === 'googlechat' && location.hostname === 'mail.google.com' && !location.pathname.startsWith('/chat/')) return;
  window.__biTalksUnifiedUnreadInstalled = 2;
  if(platform==="googlevoice"){
    const startVoice = () => (function installVoiceMonitor(report) {
  const lists = 'gv-conversations-list,gv-conversation-list,gv-thread-list,[data-testid="message-thread-list"],[role="listbox"][aria-label*="Messages" i]';
  const items = 'gv-thread-item,gv-thread-list-item,gv-conversation-list-item,gv-conversation-item,[data-thread-id],[data-conversation-id]';
  const names = '.gvThreadLabel,[data-testid="thread-name"],[class*="thread-name"],[class*="contact-name"],[class*="conversation-name"],[class*="thread-label"],[class~="name"]';
  const snippets = '.gvThreadSnippet,[data-testid="thread-snippet"],[class*="snippet" i],[class*="last-message"],[class*="message-preview"]';
  const nav = 'a[href$="/messages"],a[href$="/messages/"],[data-testid="messages-tab"],[data-test-id="messages-tab"],[aria-label^="Messages" i],[aria-label^="短信"],[aria-label^="消息"]';
  const skip = '[role="menu"],[role="dialog"],[role="log"],gv-message-list,gv-thread-view,gv-message-thread,[contenteditable="true"],[data-bi-talks-google-voice-translation]';
  const clean = value => (value || '').replace(/\s+/g,' ').trim().slice(0,150);
  const shown = node => node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden' && !node.closest('[hidden],[aria-hidden="true"]');
  function numeric(value) {
    const match = clean(value).match(/^(\d{1,4})\+?$/);
    return match ? Math.min(999,Number(match[1])) : undefined;
  }
  function labeled(value) {
    const text = clean(value);
    if (/no unread|no new messages|没有未读|无未读/i.test(text)) return 0;
    const match = text.match(/(?:^|[\s,，:(])(\d{1,4})\+?\s*(?:unread\b|new messages?\b|条?未读|条新消息)/i)
      || text.match(/^(?:messages|短信|消息|未读(?:消息)?|unread(?: messages?)?)\s*[:：,，(]?\s*(\d{1,4})\+?\)?$/i);
    return numeric(match?.[1]);
  }
  function badge(node) {
    for (const child of node.querySelectorAll('[data-unread-count],[class*="badge" i],.mat-badge-content')) {
      if (!shown(child) || child.closest(skip) || child.closest(snippets)) continue;
      const count = numeric(child.getAttribute('data-unread-count')) ?? numeric(child.textContent) ?? labeled(child.getAttribute('aria-label'));
      if (count !== undefined) return count;
    }
  }
  const previousNav = new WeakSet();
  function total() {
    let removed = false;
    for (const node of document.querySelectorAll(nav)) {
      if (!shown(node) || node.closest(skip+','+items+','+lists) || node.matches('input,textarea')) continue;
      const count = numeric(node.getAttribute('data-unread-count')) ?? badge(node) ?? labeled(node.getAttribute('aria-label')) ?? labeled(node.title);
      if (count !== undefined) {
        previousNav.add(node);
        return count;
      }
      if (previousNav.has(node) && !node.closest('[aria-busy="true"]')) removed=true;
    }
    if (/\/messages(?:\/|$)/.test(location.pathname) && /Google Voice/i.test(document.title)) {
      const match = document.title.trim().match(/^[([](\d{1,4})[)\]]|[([](\d{1,4})[)\]]$/);
      if (match) return numeric(match[1] || match[2]);
    }
    if (removed) return 0;
  }
  function rowCount(row) {
    const count = numeric(row.getAttribute('data-unread-count')) ?? badge(row) ?? labeled(row.getAttribute('aria-label'));
    if (count !== undefined) return count;
    if (row.matches('[data-read=true],[data-is-read=true],[data-unread=false],[data-is-unread=false]')) return 0;
    const marker = '[data-read=false],[data-is-read=false],[data-unread=true],[data-is-unread=true],.unread,.gvThreadUnread,.is-unread,[class*="--unread"],[class*="unread-dot"]';
    if (row.matches(marker) || [...row.querySelectorAll(marker)].some(node=>shown(node)&&!node.closest('button,[role="menu"],'+snippets))) return 1;
    const label = row.getAttribute('aria-label') || '';
    if (/(?:^|[,，;:]\s*)(?:unread\b|new message\b|未读)/i.test(label)) return 1;
    return [...row.querySelectorAll(names+','+snippets)].some(node=>shown(node)&&Number(getComputedStyle(node).fontWeight)>=600) ? 1 : 0;
  }
  let rows = new Map(), last, candidate, since, timer, serial=0;
  const targets=new Map();
  function readRows() {
    const map=new Map();
    const candidates=new Set(document.querySelectorAll(items));
    for (const list of document.querySelectorAll(lists)) {
      for (const node of list.querySelectorAll('li,[role="row"],[role="listitem"],[role="option"],a[href*="/messages/"]')) {
        if (!node.closest(items) && !node.querySelector(items)) candidates.add(node);
      }
    }
    for (const row of candidates) {
      if (!shown(row) || row.closest(skip) || row.parentElement?.closest(items)) continue;
      const link = row.matches('a[href]') ? row : row.querySelector('a[href*="/messages/"]');
      if (!row.closest(lists) && !/\/messages(?:\/|$)/.test(location.pathname) && !link) continue;
      const contact=clean(row.querySelector(names)?.textContent);
      const text=clean(row.querySelector(snippets)?.textContent);
      const key=row.getAttribute('data-thread-id') || row.getAttribute('data-conversation-id') || link?.getAttribute('href') || contact || row;
      const outgoing=/^(?:you|我|您)\s*[:：]/i.test(text);
      map.set(key,{row,contact,text,outgoing,count:rowCount(row),selected:row.matches('[aria-selected=true],[aria-current=page],.selected,.active')});
    }
    return map;
  }
  window.__biVoiceOpen = token=>{
    const key=targets.get(token);
    if (!key || typeof key!=='string' || !rows.has(key)) return;
    const entry=readRows().get(key);
    if (!entry || !entry.count || (!entry.row.matches('[data-thread-id],[data-conversation-id],a[href]') && !entry.row.querySelector('a[href*="/messages/"]'))) return;
    const link=entry.row.querySelector('a[href*="/messages/"]');
    const target=link || entry.row;
    if (target.matches('a') && (target.origin!==location.origin || !target.pathname.includes('/messages/'))) return;
    target.click();
  };
  function scan() {
    timer=undefined;
    const next=readRows();
    let count=total();
    if (count===undefined && !next.size) return;
    const list=document.querySelector(lists);
    const partial=count===undefined && (!list || list.querySelector('cdk-virtual-scroll-viewport') || Number(list.getAttribute('aria-rowcount'))>next.size);
    const merged=partial ? new Map([...rows,...next]) : next;
    let changed, increases=0;
    for (const [key,item] of next) {
      const old=rows.get(key);
      if (item.count && !item.outgoing && (!old || item.count>old.count || (old.text && item.text && old.text!==item.text))) {
        changed={key,item};
        increases++;
      }
    }
    const fallback=[...merged.values()].reduce((sum,item)=>sum+item.count,0);
    if (count===undefined || (count===0 && fallback>0 && !partial)) count=Math.min(999,fallback);
    const signature=JSON.stringify([count,...[...next.values()].filter(item=>item.count).map(item=>[item.contact,item.text,item.count])]);
    if (signature!==candidate) { candidate=signature; since=Date.now(); }
    const wait=(count<last?850:300)-(Date.now()-since);
    if (wait>0) { timer=setTimeout(scan,wait); return; }
    const baseline=last===undefined;
    const fresh=!baseline && count>0 && (count>last || (count===last && changed && rows.has(changed.key) && rows.get(changed.key).count>0 && !!changed.item.text));
    const preview={voice:true,baseline,fresh:!!fresh};
    if (fresh && changed && increases===1) {
      const {key,item}=changed;
      const token=Date.now().toString(36)+(++serial).toString(36);
      targets.set(token,key);
      if(targets.size>16)targets.delete(targets.keys().next().value);
      const encode=s=>encodeURIComponent(s.toWellFormed());
      Object.assign(preview,{token,contact:encode(item.contact),text:encode(item.text),selected:item.selected});
    }
    if (count!==last || fresh) report({count,partial:false,trustedDecrease:true,preview});
    last=count;
    rows=new Map([...merged].slice(-500).map(([key,item])=>[key,{count:item.count,text:item.text}]));
  }
  function schedule(){ if (!timer) timer=setTimeout(scan,120); }
  new MutationObserver(schedule).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,
    attributeFilter:['aria-label','aria-selected','title','class','data-read','data-is-read','data-unread','data-is-unread','data-unread-count']});
  addEventListener('visibilitychange',schedule);
  addEventListener('pageshow',schedule);
  setInterval(schedule,2500);
  schedule();
})(report);
    if(document.documentElement) startVoice(); else addEventListener("DOMContentLoaded",startVoice,{once:true});
    return;
  }
  const rowSelectors = {
    whatsapp: '#pane-side [role="row"],#pane-side [role="listitem"],#pane-side [data-testid="cell-frame-container"]',
    telegram: '.chatlist-chat[data-peer-id],.chatlist [data-peer-id],.chat-list [data-peer-id]',
    zoom: '[data-testid="chat-list-item"],[data-testid="conversation-item"],.chat-list-item,.session-list-item',
    googlevoice: '[data-thread-id],gv-thread-item,gv-conversation-list-item,[role="listitem"],[role="row"]',
    googlechat: '[data-space-id],[data-dm-id],[role="navigation"] [role="listitem"],[role="navigation"] [role="link"]',
    signal: '[data-conversation-id],[data-testid*="conversation-list-item" i],.module-conversation-list__item,[role="listitem"]'
  };
  const markerSelector = '[aria-label*="unread" i],[aria-label*="new message" i],[aria-label*="未读"],[aria-label*="新消息"],[data-testid*="unread" i],[data-icon*="unread" i],[data-unread="true"],[data-is-unread="true"],.unread,[class*="unread-badge" i],.chatlist-chat-badge';
  const focused = platform === 'teams' || platform === 'googlevoice';
  const voiceRow = 'gv-thread-item,gv-thread-list-item,gv-conversation-list-item,[data-thread-id]';
  const voiceList = 'gv-thread-list,gv-conversation-list,[data-testid="message-thread-list"],[role="listbox"][aria-label="Messages" i]';
  const voiceName = '.gvThreadLabel,.gvThreadSnippet,[data-testid="thread-name"],[data-testid="thread-snippet"]';
  const teamsRow = '[data-tid="chat-list-item"],[data-tid="chat-list-item-container"],[data-tid="chat-list-item-thread"],[data-tid="chat-list-thread"],[data-tid="chat-list-conversation"],[data-tid="chat-item"],[data-testid="chat-list-item"]';
  const teamsList = '[data-tid="chat-list"],[data-tid="chat-list-container"],[data-tid="chat-list-items"],[data-tid="conversation-list"],[aria-label="Chat list" i],[aria-label="Chats" i][role="tree"],[aria-label="Chat and channels" i][role="tree"],[aria-label="聊天列表"],[aria-label="聊天和频道"][role="tree"]';
  const teamsName = '[data-tid="chat-list-item-name"],[data-tid="chat-list-item-title"],[data-tid="chat-item-name"],[data-tid="chat-title"],[data-tid="chat-name"],[data-testid="chat-name"]';
  const listRow = '[role="listitem"],[role="row"],[role="option"],[role="treeitem"],a[href*="/l/chat/"],a[href*="/messages/"]';
  const ignoredRow = '[role="log"],[role="menu"],[role="toolbar"],[role="dialog"],[contenteditable="true"],gv-message-list,gv-thread-view,[data-tid="chat-pane-message"],[data-tid="message-pane"],[data-message-id]';
  const voiceNav = 'a[href$="/messages"],a[href$="/messages/"],[role="navigation"] [aria-label^="Messages" i],[role="navigation"] [aria-label^="短信"],[role="tab"][aria-label^="Messages" i],[role="tab"][aria-label^="短信"],[data-testid="messages-tab"],[data-test-id="messages-tab"]';
  const teamsNav = '[data-tid="app-bar-Chat" i],[data-tid="app-bar-ChatAndChannels" i],[data-tid="chat-app-button"],[role="navigation"] [aria-label^="Chat," i],[role="navigation"] [aria-label^="Chats," i],[role="navigation"] [aria-label^="聊天，"]';
  const observedNavBadges = new WeakSet();
  const explicitCount = /^\d{1,4}\+?$/;
  const isReadAction = /\b(?:mark(?:\s+(?:chat|conversation|message))?\s+(?:as\s+)?(?:un)?read|show unread|filter unread)\b|标(?:记)?为(?:未读|已读)|筛选未读/i;
  const noUnread = /\b(?:no unread|0 unread|no new messages)\b|(?:没有|无)未读|0\s*条未读/i;
  const hasUnread = /(?:^|[,，:：;；·]\s*)(?:unread(?:\s+(?:chat|conversation|messages?))?|new messages?|未读(?:消息|会话)?|新消息)(?=$|[,，:：;；·])/i;

  function labeledUnreadCount(label) {
    if (noUnread.test(label)) return 0;
    const match = label.match(/(?:^|[\s,，:：;(])([0-9]{1,4})\+?\s*(?:unread\b|new (?:messages?|chats?)\b|条?未读|条?新消息)/i) ||
      label.match(/(?:^|[\s,，:：;(])(?:unread(?: messages?| chats?)?|(?:消息)?未读)\s*[:：]?\s*([0-9]{1,4})\+?(?!\d)/i);
    return match ? Math.min(999, Number(match[1])) : undefined;
  }

  function focusedRows() {
    if (platform === 'googlevoice' && !/(?:^|\/)messages(?:\/|$)/i.test(location.pathname)) return [];
    const isVoice = platform === 'googlevoice';
    const rowSelector = isVoice ? voiceRow : teamsRow;
    const listSelector = isVoice ? voiceList : teamsList;
    const nameSelector = isVoice ? voiceName : teamsName;
    const candidates = new Set(document.querySelectorAll(rowSelector));
    for (const list of document.querySelectorAll(listSelector)) {
      for (const row of list.querySelectorAll(listRow)) {
        if (row.querySelector(nameSelector) || row.hasAttribute('data-thread-id') || row.hasAttribute('data-chat-id') ||
            row.hasAttribute('data-conversation-id') || row.hasAttribute('data-track-thread-id') ||
            row.matches('a[href*="/l/chat/"],a[href*="/messages/"]') ||
            hasUnread.test(row.getAttribute('aria-label') || '')) candidates.add(row);
      }
    }
    // Voice list rows sometimes wrap the specific title/snippet without a custom row tag.
    if (isVoice) {
      for (const name of document.querySelectorAll(voiceName)) {
        const row = name.closest(rowSelector) || name.closest(listRow);
        if (row) candidates.add(row);
      }
    }
    return [...candidates].filter(row => !row.closest(ignoredRow) && displayed(row));
  }

  function focusedAggregate() {
    const isVoice = platform === 'googlevoice';
    for (const nav of document.querySelectorAll(isVoice ? voiceNav : teamsNav)) {
      if (!displayed(nav) || nav.closest(ignoredRow) || (isVoice && nav.closest(voiceRow))) continue;
      const labels = [nav.getAttribute('aria-label'), nav.getAttribute('title')].filter(Boolean);
      const badges = nav.querySelectorAll('[data-unread-count],[data-tid*="badge" i],[class*="badge" i]');
      for (const element of [nav, ...badges]) {
        if (!displayed(element)) continue;
        const numeric = element.getAttribute('data-unread-count') || (element === nav ? '' : element.textContent.trim());
        const label = element === nav ? labels.join(' ') : element.getAttribute('aria-label') || '';
        const total = explicitCount.test(numeric) ? number(numeric) : labeledUnreadCount(label);
        if (total === undefined) continue;
        observedNavBadges.add(nav);
        return total;
      }
      // A persistent navigation button can lose its badge entirely upon reading the last chat.
      const plainLabel = /^(?:messages|短信|消息|chats?(?: and channels)?|聊天(?:和频道)?)$/i;
      if (observedNavBadges.has(nav) && !badges.length && document.readyState === 'complete' && !nav.closest('[aria-busy="true"]') &&
          (labels.length ? labels : [nav.textContent]).every(label => plainLabel.test(label.trim()))) return 0;
    }
    const title = document.title.trim();
    if (isVoice) {
      if (!/(?:^|\/)messages(?:\/|$)/i.test(location.pathname) || !/\bGoogle Voice\b/i.test(title)) return;
    } else {
      if (!/\b(?:Microsoft )?Teams\b/i.test(title) || /\b(?:activity|channels|calls|calendar)\b|活动|频道|通话|日历/i.test(title)) return;
      // A bare Teams title may include Activity. Only use it alongside a chat list.
      if (!/\bchats?\b|聊天/i.test(title) && !document.querySelector(teamsList)) return;
    }
    const match = title.match(/^\((\d{1,4})\)\s+/) || title.match(/^\[(\d{1,4})\]\s+/) || title.match(/\s+\((\d{1,4})\)$/);
    return match ? Math.min(999, Number(match[1])) : undefined;
  }

  function focusedUnread(row) {
    const isVoice = platform === 'googlevoice';
    if (!isVoice && (row.matches('[data-muted="true"],[data-is-muted="true"]') ||
        /(?:^|[,，:：;；·]\s*)(?:muted|已静音)(?=$|[,，:：;；·])/i.test(row.getAttribute('aria-label') || '') ||
        row.querySelector('[data-tid*="mute-indicator" i],[data-tid*="muted-icon" i],[data-testid="muted-indicator"]') ||
        row.closest('[role="group"][aria-label="Muted" i],[role="group"][aria-label="已静音"]'))) return 0;
    const numeric = row.getAttribute('data-unread-count');
    if (explicitCount.test(numeric || '')) return number(numeric);
    if (row.matches('[data-unread="false"],[data-is-unread="false"],[data-read="true"],[data-is-read="true"]') ||
        noUnread.test(row.getAttribute('aria-label') || '')) return 0;

    const explicitMarkers = markerSelector + ',[data-unread-count],.gvThreadUnread,[data-tid*="unread" i]';
    let count = 0;
    for (const marker of [row, ...row.querySelectorAll(explicitMarkers)]) {
      if (!displayed(marker)) continue;
      const command = marker.closest('[role="menu"],[role="menuitem"],[role="toolbar"],button');
      if (marker !== row && command && command !== row && row.contains(command)) continue;
      const label = [marker.getAttribute('aria-label'), marker.getAttribute('title')].filter(Boolean).join(', ');
      if (isReadAction.test(label) || noUnread.test(label)) continue;
      const numeric = marker.getAttribute('data-unread-count');
      const badge = marker !== row && marker.matches('[data-testid*="unread" i],[data-tid*="unread" i],[class*="unread-badge" i]');
      const stated = (explicitCount.test(numeric || '') ? number(numeric) : undefined) ?? labeledUnreadCount(label) ??
        (badge && explicitCount.test(marker.textContent.trim()) ? number(marker.textContent) : undefined);
      if (stated !== undefined) count = Math.max(count, stated);
      else if (hasUnread.test(label) || marker.matches('[data-unread="true"],[data-is-unread="true"],[data-read="false"],[data-is-read="false"],.unread,.gvThreadUnread,[class*="unread-badge" i]')) count = Math.max(count, 1);
    }
    if (count) return count;
    const name = isVoice ? voiceName : teamsName;
    // A bold conversation name/snippet is evidence for one unread thread, not a message total.
    return [...row.querySelectorAll(name)].some(node => {
      if (!displayed(node) || !node.textContent.trim()) return false;
      const weight = getComputedStyle(node).fontWeight;
      return weight === 'bold' || Number(weight) >= (isVoice ? 600 : 700);
    }) ? 1 : 0;
  }
  const rows = new Map();
  let notificationPreview, previewAt = 0;
  const messageSnapshots = new Map(), pendingMessages = new Map();
  const startedAt = Date.now();
  const whatsappMuteStates = new Map();
  const whatsappMuteChanges = new Set();
  const whatsappMuteUncertainSince = new Map();
  const muteData = '[data-muted],[data-is-muted]';
  const muteBadge = '[data-icon="muted"],[data-icon="mute"],[data-icon="mute-v2"],[data-icon="muted-v2"],[data-icon="ic-muted"],[data-icon="ic-mute"],[data-testid="muted-indicator"],[data-testid="mute-indicator"],[aria-label],[title]';
  const mutedStatus = /^(?:muted(?: chat| notifications)?|chat muted|notifications muted|已静音的聊天|已靜音的聊天|已静音|聊天已静音|此聊天已静音|通知已静音|已将此聊天静音|已設為靜音|已靜音|通知已靜音)[.。]?$/i;
  function whatsappMuteObservation(row) {
    const data = row.matches(muteData) ? row : row.querySelector(muteData);
    const flag = data?.getAttribute('data-muted') ?? data?.getAttribute('data-is-muted');
    if (flag === 'true' || flag === 'false') return flag === 'true';
    const hasBadge = node => {
      if (node.closest('[hidden],[role="menu"],[role="menuitem"]')) return false;
      const icon = node.getAttribute('data-icon') || '';
      const marker = node.getAttribute('data-testid') || '';
      return /^(?:ic-)?mute(?:d)?(?:-v2)?$/.test(icon) || /^(?:muted|mute)-indicator$/.test(marker) ||
        [node.getAttribute('aria-label'), node.getAttribute('title')].some(label => mutedStatus.test(label?.trim() || ''));
    };
    if (row.matches(muteBadge) && hasBadge(row)) return true;
    return [...row.querySelectorAll(muteBadge)].some(hasBadge) ? true : undefined;
  }
  const whatsappImageMarker = /\bic-image\b/ig;
  const whatsappPhotoIcon = '[data-icon="ic-image"],[data-icon="image"],[data-icon="photo"],[data-icon="media-image"],[data-testid="image-preview"]';
  function whatsappThumbnail(message, nativeId) {
    const fromPreview = message?.querySelector('img:not([data-emoji]):not(.emoji)[src]');
    const bubble = nativeId && Array.from(document.querySelectorAll('#main [data-id]')).find(node => node.getAttribute('data-id') === nativeId);
    const fromBubble = bubble?.querySelector('img:not([data-emoji]):not(.emoji)[src]');
    const image = [fromPreview, fromBubble].find(img => img?.complete && img.naturalWidth >= 48 && img.naturalHeight >= 32);
    if (!image) return undefined;
    try {
      const scale = Math.min(320 / image.naturalWidth, 180 / image.naturalHeight, 1);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      const encoded = canvas.toDataURL('image/jpeg', 0.74);
      return encoded.startsWith('data:image/jpeg;base64,') && encoded.length <= 100000 ? encoded : undefined;
    } catch { return undefined; }
  }
  function capturePreview(row, increased, unread, count, suppressWhatsAppNotice = false, whatsappConversationId) {
    const name = row.querySelector('[data-testid="cell-frame-title"],.gvThreadLabel,.contact,.peer-title,.chat-title,.name,.title,[class*="sender-name"],[class*="contact-name"],[class*="thread-name"],[class*="conversation-name"],[title]');
    const message = row.querySelector('[data-testid="last-msg"],.gvThreadSnippet,.message-preview,.message-text,[data-testid="cell-frame-secondary"],.last-message,.chatlist-chat-subtitle,.subtitle,[class*="snippet"],[class*="preview"],[class*="last-message"]');
    let contact = (name?.textContent || name?.getAttribute('title') || '').trim();
    if (platform === 'whatsapp') {
      const exact = row.querySelector('[data-testid="cell-frame-title"] span[title], [data-testid="cell-frame-title"][title], span[dir="auto"][title]');
      contact = (exact?.getAttribute('title') || contact).replace(/^\d+\s*(?:条未读消息|unread messages?)\s*[:：]?\s*/i, '').trim();
    }
    const copy = message?.cloneNode(true);
    copy?.querySelectorAll('[data-unified-translation],[data-bi-talks-google-voice-translation],[data-bitalks-chat-translation]').forEach(node=>node.remove());
    const originalText = copy?.textContent || '';
    const photo = platform === 'whatsapp' && (Boolean(message?.querySelector(whatsappPhotoIcon)) || /\bic-image\b/i.test(originalText));
    if (platform === 'whatsapp') copy?.querySelectorAll('svg, [aria-hidden="true"]').forEach(node => node.remove());
    let text = (copy?.textContent || '').replace(/\s+/g,' ').trim();
    if (photo) text = text.replace(whatsappImageMarker, ' ').replace(/\s+/g, ' ').trim() || '[图片]';
    if (!text) {
      const media = row.querySelector('[data-icon*="image"],[data-icon*="photo"],[data-icon*="document"],[data-icon*="audio"],[data-icon*="video"]');
      const kind = media?.getAttribute('data-icon') || '';
      text = /image|photo/.test(kind) ? '[图片]' : /document/.test(kind) ? '[文件]' : /audio/.test(kind) ? '[语音]' : /video/.test(kind) ? '[视频]' : '';
    }
    const rowIdentity = whatsappConversationId ?? identity(row);
    const conversationId = typeof rowIdentity === 'string' ? rowIdentity : contact;
    const timeNode = row.querySelector('time,[datetime],[data-timestamp]');
    const time = timeNode?.getAttribute('datetime') || timeNode?.getAttribute('data-timestamp') || timeNode?.textContent || '';
    const snapshot = JSON.stringify([text, time]);
    const previous = messageSnapshots.get(conversationId);
    messageSnapshots.set(conversationId, snapshot);
    const ownMessage = /^(?:You:|你[:：]|您[:：])/i.test(text);
    if (!contact || !text || previous === undefined || Date.now()-startedAt < 8000 || (!increased && previous === snapshot) || !unread) return;
    if (ownMessage || suppressWhatsAppNotice) return;
    const nativeId = row.getAttribute('data-last-message-id') || message?.getAttribute('data-message-id');
    const messageId = nativeId ? conversationId + ':' + nativeId : JSON.stringify([conversationId,text,time,count]);
    if (platform === 'whatsapp' && pendingMessages.size >= 8) pendingMessages.delete(pendingMessages.keys().next().value);
    pendingMessages.set(messageId,{contact:contact.slice(0,160),text:text.slice(0,240),conversationId,time,messageId,
      ...(photo ? {photo: true, thumbnail: whatsappThumbnail(message, nativeId)} : {})});
    previewAt=Date.now();
  }
  let lastCount, candidate, since = 0, timer, lastSnapshot = '', retryTimer;
  let lastTitle, titleAdjustment = 0, pendingDelta = 0, readObserved = false;
  function number(text) {
    const s = String(text || '').trim();
    const m = s.match(/^(\d{1,4})\+?$/) || s.match(/(\d{1,4})\s*(?:unread|new|条未读|条新消息)/i) || s.match(/(?:unread|new messages?|未读)\D{0,5}(\d{1,4})/i);
    return m ? Math.min(999, Number(m[1])) : undefined;
  }
  function displayed(element) {
    return getComputedStyle(element).display !== 'none' && getComputedStyle(element).visibility !== 'hidden' && element.getClientRects().length > 0;
  }
  function countUnreadMarkers(row, excluded = '') {
    const markers = [...row.querySelectorAll(markerSelector)];
    if (row.matches(markerSelector)) markers.push(row);
    let count = 0;
    for (const marker of markers.filter(displayed)) {
      if (excluded && marker.closest(excluded)) continue;
      const label = [marker.getAttribute('aria-label'), marker.getAttribute('title'), marker.textContent].filter(Boolean).join(' ').trim();
      if (/\b(?:no unread|mark as unread|mark unread)\b|没有未读|标为未读|标记为未读/i.test(label)) continue;
      const badgeValue = number(marker.textContent) ?? number(marker.getAttribute('aria-label')) ?? number(marker.getAttribute('title'));
      if (badgeValue !== undefined) count = Math.max(count, badgeValue);
      else if (/unread|new message|未读|新消息/i.test(label) || marker.matches('[data-unread="true"],[data-is-unread="true"],.unread,[class*="unread-badge" i]')) count = Math.max(count, 1);
    }
    return count;
  }

  const telegramNativeBadge = '.dialog-subtitle-badge-unread,.dialog-subtitle-badge.badge.avatar-badge';
  const telegramNonMessageBadge = '.dialog-subtitle-badge-mention,.dialog-subtitle-badge-reaction,.dialog-subtitle-badge-pollvote,.dialog-subtitle-badge-bot-app,.dialog-subtitle-badge-gram';
  const telegramNativeRow = '.chatlist-chat[data-peer-id]';

  function telegramBadgeText(text) {
    if (typeof text !== 'string') return undefined;
    const value = text.trim().replace(/[\u00a0\u2009\u202f]/g, '');
    if (value === '' || value === '@') return 1;
    if (/^\d+\+?$|^\d{1,3}(?:,\d{3})+$/.test(value)) return Math.min(999, Number(value.replace(/[,+]/g, '')));
    const compact = value.match(/^(\d+(?:[.,]\d+)?)\s*([km])$/i);
    if (compact) return Math.min(999, Math.round(Number(compact[1].replace(',', '.')) * (compact[2].toLowerCase() === 'k' ? 1000 : 1000000)));
  }

  function telegramUnread(row) {
    const marks = [...row.querySelectorAll(telegramNativeBadge)].filter(badge =>
      badge.closest(telegramNativeRow) === row && badge.classList.contains('is-visible') &&
      !badge.matches('.backwards,.is-held-in-place,[aria-hidden="true"]') && displayed(badge));
    if (marks.length) {
      // WebK exposes stable text while the visual digits are being animated.
      const stable = telegramBadgeText(row.dialogElement?.unreadText);
      if (stable !== undefined) return stable;
      return Math.max(1, ...marks.map(badge => telegramBadgeText(badge.textContent) ?? 1));
    }
    return countUnreadMarkers(row, `${telegramNativeBadge},${telegramNonMessageBadge}`);
  }

  function telegramObservations() {
    const container = document.querySelector('#chatlist-container');
    const root = container || document.querySelector('#column-left') || document;
    const native = root.querySelectorAll(telegramNativeRow);
    const candidates = container || native.length ? native : root.querySelectorAll(rowSelectors.telegram);
    const observations = new Map();
    for (const row of candidates) {
      // Forum parent badges already include the topic summary. Search and hidden lists are not authoritative.
      if (row.matches('[data-thread-id],[data-is-all-chats]') ||
          row.closest('[hidden],[aria-hidden="true"],[inert],[role="log"],.search-results,.search-super,.chatlist-search,.chatlist-bottom') || !displayed(row)) continue;
      const key = identity(row);
      const count = telegramUnread(row);
      if (!observations.has(key) || observations.get(key).count < count) observations.set(key, { row, count });
    }
    return observations;
  }
  function identity(row) {
    if (focused) {
      for (const key of ['data-track-thread-id', 'data-chat-id']) {
        const value = row.getAttribute(key) || row.querySelector('[' + key + ']')?.getAttribute(key);
        if (value) return key + ':' + value;
      }
    }
    for (const key of ['data-peer-id','data-conversation-id','data-thread-id','data-space-id','data-dm-id','data-id']) {
      const value = row.getAttribute(key) || row.querySelector('[' + key + ']')?.getAttribute(key);
      if (value) return key + ':' + value;
    }
    const link = row.matches('a[href]') ? row : row.querySelector('a[href]');
    if (link) return 'href:' + link.getAttribute('href');
    const title = row.querySelector('[title]')?.getAttribute('title');
    return title ? 'title:' + title : row;
  }
function whatsappAllRead() {
  if (platform !== 'whatsapp' || document.readyState !== 'complete') return false;
  if (!/^WhatsApp(?: Business)?$/i.test(document.title.trim())) return false;
  const side = document.querySelector('#side'), pane = document.querySelector('#pane-side');
  if (!side || !pane || !displayed(pane)) return false;
  const all = side.querySelector('[role="tab"][aria-selected="true"]');
  if (!all || !/^(All|全部|所有)$/i.test(all.textContent.trim())) return false;
  if ([...side.querySelectorAll('input,[contenteditable="true"]')].some(n => String(n.value ?? n.textContent ?? '').trim())) return false;
  if (side.querySelector('[aria-busy="true"],[role="progressbar"]')) return false;
  const grid = pane.querySelector('[role="grid"][aria-rowcount]');
  if (!grid) return false;
  const total = Number(grid.getAttribute('aria-rowcount'));
  const current = [...grid.querySelectorAll('[role="row"]')].filter(displayed);
  if (!Number.isInteger(total) || total < 0 || current.length !== total) return false;
  // A complete list and an unnumbered app title must agree before overriding history.
  if ([...side.querySelectorAll(markerSelector)].some(n => displayed(n) && !n.closest('[role="tab"],button') && !/mark as unread|标为未读|标记为未读/i.test(n.getAttribute('aria-label') || ''))) return false;
  return true;
}

function chatBadgeAuthority(platform, titleTotal, telegram, visibleRows) {
  if (!['whatsapp','telegram'].includes(platform) || document.readyState!=='complete' || !navigator.onLine) return;
  const visible = el => el && el.getClientRects().length && getComputedStyle(el).visibility!=='hidden';
  const has = (el, selector) => [...el.querySelectorAll(selector)].some(visible);
  const searching = el => [...el.querySelectorAll('input,[contenteditable=true]')].some(e=>visible(e) && String(e.value ?? e.textContent ?? '').trim());
  const busy = '[aria-busy=true],[role=progressbar]';
  if(platform==='whatsapp'){
    if(!whatsappReady) return;
    const chatNav=[...document.querySelectorAll('button[aria-label],[role=tab][aria-label],[role=button][aria-label]')].find(n=>
      visible(n) && !n.closest('#pane-side,#main') && /^(?:chats?|聊天)(?:$|[,， (（])/i.test(n.getAttribute('aria-label')));
    if(chatNav){
      const labelCount=labeledUnreadCount(chatNav.getAttribute('aria-label'));
      const badge=[...chatNav.querySelectorAll('span,[data-unread-count]')].find(n=>visible(n) && /^\d{1,4}$/.test(n.textContent.trim()));
      const total=labelCount ?? (badge ? Number(badge.textContent.trim()) : undefined);
      if(total!==undefined) return {source:'chat-navigation',count:total};
    }
    if(titleTotal!==undefined)return {source:'title',count:titleTotal};
    const pane=document.querySelector('#pane-side'), side=document.querySelector('#side') || pane?.parentElement;
    if(!side||!visible(pane)||searching(side)||has(side,busy)||!/^WhatsApp(?: Business)?$/i.test(document.title.trim()))return;
    const all=[...side.querySelectorAll('[role=tab],button,[role=button],#filter-all')].find(n=>visible(n)&&/^(所有|全部|all)$/i.test(n.textContent.trim())&&
      (n.matches('[aria-selected=true],[aria-pressed=true],[data-selected=true]')||n.closest('[aria-selected=true],[aria-pressed=true]')));
    if(!all)return;
    const grid=pane.querySelector('[role=grid],[role=list]')||pane;
    const rows=[...grid.querySelectorAll('[role=row],[role=listitem]')].filter(visible);
    if(!rows.length || rows.some(row=>countUnreadMarkers(row)>0))return;
    const total=grid.getAttribute('aria-rowcount');
    if(total!==null ? Number(total)!==rows.length :
      [pane,grid,...grid.querySelectorAll('div')].some(n=>n.clientHeight>0&&n.scrollHeight>n.clientHeight+2&&/auto|scroll/.test(getComputedStyle(n).overflowY)) ||
      grid.scrollHeight>pane.clientHeight+2 || pane.scrollTop>1) return;
    return {source:'complete-chats',count:0};
  }
  if(titleTotal!==undefined)return {source:'title',count:titleTotal};
  const container=document.querySelector('#chatlist-container'), column=document.querySelector('#column-left');
  if(!visible(container)||searching(column||container)||has(container,busy))return;
  const lists=[...container.querySelectorAll('.chatlist')].filter(n=>!n.closest('.chatlist-bottom,.search-results,.search-super,.chatlist-search')&&visible(n)&&n.querySelector('.chatlist-chat[data-peer-id]'));
  if(lists.length!==1 || !telegram?.size) return;
  const list=lists[0],parts=list.closest('.with-contacts');
  if(!parts||!parts.querySelector('.chatlist-bottom')||!visible(parts.querySelector('.chatlist-bottom')))return;
  const chats=[...telegram.values()].filter(r=>list.contains(r.row));
  if(!chats.length || [...list.querySelectorAll('.chatlist-chat[data-peer-id]')].filter(visible).length!==chats.length)return;
  return {source:'complete-chats',count:chats.reduce((sum,r)=>sum+r.count,0)};
}
  let calibrationKey, calibrationSince, calibrated=false;
  let whatsappZeroSince;
  let whatsappReady = false, whatsappSyncSnapshot, whatsappSyncSince = 0, whatsappSyncTimer;
  const whatsappQuietMs = 12_000;

  function resetWhatsAppSync() {
    if (whatsappReady) {
      whatsappReady = false;
      try { report({ count: lastCount ?? 0, preview: { notificationOnly: true, whatsappReady: false } }); } catch {}
    }
    whatsappSyncSnapshot = undefined;
    clearTimeout(whatsappSyncTimer);
    whatsappSyncTimer = undefined;
  }

  function syncWhatsAppNotifications(visibleRows, count, domTotal, titleTotal, allRead) {
    const pane = document.querySelector('#pane-side');
    const side = pane?.closest('#side') || pane;
    const alert = side && [...side.querySelectorAll('[role="alert"]')].some((element) => displayed(element) &&
      /^(?:reconnecting|connecting|trying to connect|computer not connected|phone not connected|正在连接|正在重新连接|重新连接|未连接到网络|电脑未连接|手机未连接)(?:[.。!…\s]|$)/i.test(element.textContent.trim()));
    const listReady = visibleRows.length || titleTotal !== undefined || allRead || pane?.querySelector('[aria-rowcount="0"]');
    if (!navigator.onLine || document.readyState !== 'complete' || !listReady || !pane ||
        pane.matches('[aria-busy="true"]') || pane.querySelector('[role="progressbar"],[aria-busy="true"]') || alert) {
      resetWhatsAppSync();
      return;
    }
    if (whatsappReady) return;
    const now = Date.now();
    const snapshot = JSON.stringify([count, domTotal, visibleRows.length, titleTotal]);
    if (whatsappSyncSnapshot !== snapshot || pendingMessages.size) {
      whatsappSyncSnapshot = snapshot;
      whatsappSyncSince = now;
    }
    clearTimeout(whatsappSyncTimer);
    const remaining = whatsappQuietMs - (now - whatsappSyncSince);
    if (remaining <= 0) whatsappReady = true;
    else whatsappSyncTimer = setTimeout(schedule, remaining);
  }

  if (platform === 'whatsapp') {
    for (const event of ['online', 'offline']) window.addEventListener(event, () => {
      resetWhatsAppSync();
      schedule();
    });
  }

  function keepWhatsAppHistoryPosition() {
    const messageSelector = '[data-id].message-in,[data-id].message-out,[data-id]:has(.message-in),[data-id]:has(.message-out)';
    const retrySelector = 'button[data-testid="history-retry"],button[data-testid="load-older-messages-retry"],button[data-testid="chat-history-retry"],button[aria-label]';
    const retryLabel = /^(?:retry (?:loading )?older messages|retry loading chat history|重新加载(?:更早|较早|历史)消息|重试加载(?:更早|较早|历史)消息)[。.!]?$/i;
    let pending, observer, timeout, lastRetry = -Infinity;

    function clear() {
      observer?.disconnect();
      clearTimeout(timeout);
      pending = undefined;
    }
    function rows(scroller) {
      return [...scroller.querySelectorAll(messageSelector)].filter(row => row.dataset.id &&
        !row.closest('[role="dialog"],[contenteditable="true"]'));
    }
    function findScroller(node, chat) {
      for (let element = node; element instanceof HTMLElement && chat.contains(element); element = element.parentElement) {
        if (element.scrollHeight > element.clientHeight + 2 &&
            /^(?:auto|scroll)$/.test(getComputedStyle(element).overflowY) &&
            element.querySelector(messageSelector)) return element;
      }
      return undefined;
    }
    function remember(scroller) {
      const viewport = scroller.getBoundingClientRect();
      const history = rows(scroller);
      const anchor = history.find(row => row.getBoundingClientRect().bottom > viewport.top + 1);
      if (!anchor) return;
      clear();
      pending = {
        scroller, id: anchor.dataset.id, first: history[0].dataset.id,
        offset: anchor.getBoundingClientRect().top - viewport.top
      };
      observer = new MutationObserver(() => {
        if (!pending || !scroller.isConnected) { clear(); return; }
        // Only compensate for actual prepends. Edits, translations and read markers
        // in existing bubbles must not move the reader.
        const current = rows(scroller);
        const oldFirst = current.findIndex(row => row.dataset.id === pending.first);
        if (oldFirst <= 0) return;
        const anchor = current.find(row => row.dataset.id === pending.id);
        if (!anchor) { clear(); return; }
        const offset = anchor.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
        const shift = offset - pending.offset;
        clear();
        if (shift > 6) scroller.scrollTop += shift;
      });
      observer.observe(scroller, { childList: true, subtree: true });
      timeout = setTimeout(clear, 4000);
    }
    function retryHistory(scroller) {
      if (!navigator.onLine || Date.now() - lastRetry < 5000) return;
      const first = rows(scroller)[0];
      if (!first) return;
      const control = [...scroller.querySelectorAll(retrySelector)].find(button =>
        !button.disabled && button.getClientRects().length &&
        Boolean(button.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING) &&
        (button.dataset.testid === 'history-retry' || button.dataset.testid === 'load-older-messages-retry' ||
          button.dataset.testid === 'chat-history-retry' || retryLabel.test((button.getAttribute('aria-label') || '').trim())));
      if (control) {
        lastRetry = Date.now();
        control.click();
      }
    }
    document.addEventListener('wheel', event => {
      if (!(event.target instanceof Element) || event.ctrlKey || !event.deltaY) return;
      if (event.deltaY > 0) { clear(); return; }
      const chat = event.target.closest('#main');
      if (!chat) return;
      const scroller = findScroller(event.target, chat);
      if (!scroller || scroller.scrollTop > 160) return;
      const retry = scroller.scrollTop <= 4;
      remember(scroller);
      if (retry) retryHistory(scroller);
    }, { capture: true, passive: true });
    document.addEventListener('pointerdown', clear, { capture: true, passive: true });
    window.addEventListener('pagehide', clear, { once: true });
  }
  if (platform === 'whatsapp') keepWhatsAppHistoryPosition();


  function scanWhatsApp(visibleRows, titleTotal) {
    const pane = document.querySelector('#pane-side');
    const grid = pane?.querySelector('[role="grid"][aria-rowcount]') || (pane?.matches('[role="grid"][aria-rowcount]') ? pane : null);
    const all = [...(document.querySelector('#side')?.querySelectorAll('[aria-selected="true"],[aria-pressed="true"]') || [])]
      .some(node => /^(All|全部|所有)$/i.test(node.textContent.trim()));
    const countRows = grid && Number(grid.getAttribute('aria-rowcount'));
    const searching = [...(document.querySelector('#side')?.querySelectorAll('input,[contenteditable="true"]') || [])]
      .some(node => displayed(node) && String(node.value ?? node.textContent ?? '').trim());
    const full = all && !searching && grid && countRows >= 0 && countRows === visibleRows.length &&
      !pane.querySelector('[aria-busy="true"],[role="progressbar"]');
    if (!pane || (!visibleRows.length && !full)) return;
    const observed = new Map();
    for (const row of visibleRows) {
      const key = identity(row);
      const count = Math.max(countUnreadMarkers(row), labeledUnreadCount(row.getAttribute('aria-label') || '') || 0);
      const observation = whatsappMuteObservation(row);
      const previous = observed.get(key);
      if (!previous) observed.set(key, { row, count, observation });
      else {
        previous.count = Math.max(previous.count, count);
        if (observation === true || previous.observation === undefined) previous.observation = observation;
      }
    }
    const now = Date.now();
    for (const [key, { row, count, observation }] of observed) {
      const priorMute = whatsappMuteStates.get(key);
      let muted = observation === true;
      if (observation === undefined && priorMute === true) {
        const since = whatsappMuteUncertainSince.get(key) ?? now;
        whatsappMuteUncertainSince.set(key, since);
        muted = now - since < 1000;
      } else {
        whatsappMuteUncertainSince.delete(key);
      }
      const changed = priorMute !== undefined && priorMute !== muted;
      whatsappMuteStates.set(key, muted);
      if (muted && priorMute !== true && typeof key === 'string') whatsappMuteChanges.add(key);
      capturePreview(row, rows.has(key) && count > rows.get(key), count > 0, count, muted || changed, key);
      rows.set(key, count);
    }
    if (full) {
      for (const key of rows.keys()) {
        if (!observed.has(key)) {
          rows.delete(key);
          whatsappMuteStates.delete(key);
          whatsappMuteUncertainSince.delete(key);
          messageSnapshots.delete(key);
        }
      }
    }
    let count = 0;
    for (const [key, unread] of rows) {
      if (!whatsappMuteStates.get(key)) count += unread;
    }
    count = Math.min(999, count);
    const previouslyReady = whatsappReady;
    syncWhatsAppNotifications(visibleRows, count, count, titleTotal, !!full && count === 0);
    if (count === lastCount && !pendingMessages.size && !whatsappMuteChanges.size && previouslyReady === whatsappReady) return;
    const messages = previouslyReady && whatsappReady
      ? [...pendingMessages.values()].filter(message => !whatsappMuteStates.get(message.conversationId) && !whatsappMuteChanges.has(message.conversationId))
      : [];
    const sample = {
      count, titleCount: titleTotal ?? null, domCount: count, trustedDecrease: true, partial: false,
      source: 'whatsapp-unmuted-chats', coverage: { muteRevision: 2 },
      preview: { whatsappReady, messages, mutedConversations: [...whatsappMuteChanges].slice(0, 100) }
    };
    lastCount = count;
    pendingMessages.clear();
    whatsappMuteChanges.clear();
    try { report(sample); } catch { lastCount = undefined; }
  }

  function scan() {
    timer = undefined;
    const title = document.title.trim();
    const titleMatch = title.match(/^\((\d{1,4})\)\s/) || title.match(/^\[(\d{1,4})\]\s/) || title.match(/^(?:Signal|Telegram|WhatsApp|Google Voice|Google Chat|Zoom)\s*\((\d{1,4})\)$/i);
    const titleTotal = focused ? focusedAggregate() : titleMatch ? Math.min(999, Number(titleMatch[1])) : undefined;
    const telegram = platform === 'telegram' ? telegramObservations() : null;
    const visibleRows = telegram ? [...telegram.values()].map(entry => entry.row)
      : focused ? focusedRows() : [...document.querySelectorAll(rowSelectors[platform] || '[data-no-unread-adapter]')].filter(displayed);
    if (platform === 'whatsapp') return scanWhatsApp(visibleRows, titleTotal);
    const matchedRows = focused ? new Set() : null;
    const titleChanged = titleTotal !== lastTitle;
    if (titleChanged) { lastTitle = titleTotal; titleAdjustment = 0; }
    let confirmedRead = false;
    for (const row of visibleRows) {
      // Never count message-body unread separators or global filter buttons.
      if (row.closest('[data-unified-translation],[data-bi-talks-google-voice-translation],[data-bitalks-chat-translation],[contenteditable="true"],[role="log"]')) continue;
      const key = identity(row);
      if (matchedRows?.has(key)) continue;
      matchedRows?.add(key);
      const count = telegram ? telegram.get(key).count : focused ? focusedUnread(row) : countUnreadMarkers(row);
      if (rows.has(key)) {
        const delta = count - rows.get(key);

        pendingDelta += delta;
        if (!focused && !titleChanged && titleTotal !== undefined) titleAdjustment += delta;
        if (delta < 0) { confirmedRead = true; readObserved = true; }
      }
      capturePreview(row, rows.has(key) && count > rows.get(key), count > 0, count);
      rows.set(key, count);
    }
    const whatsappZeroCandidate = whatsappAllRead();
    if (!whatsappZeroCandidate) whatsappZeroSince = undefined;
    else if (whatsappZeroSince === undefined) whatsappZeroSince = Date.now();
    const whatsappZero = whatsappZeroCandidate && Date.now() - whatsappZeroSince >= 1500;
    if (whatsappZero) { rows.clear(); pendingDelta = 0; titleAdjustment = 0; }
    if (focused && titleTotal === 0) { rows.clear(); pendingDelta = 0; }
    // A virtualized/filtered list is a partial observation, not an account total.
    let domTotal = [...rows.values()].reduce((sum, count) => sum + count, 0);
    let count = titleTotal !== undefined ? Math.max(0, Math.min(999, titleTotal + titleAdjustment)) : Math.min(999, domTotal);
    const previouslyReady = whatsappReady;
    if (platform === 'whatsapp') syncWhatsAppNotifications(visibleRows, count, domTotal, titleTotal, whatsappZero);
    const scoped = platform === 'whatsapp' || platform === 'telegram';
    const observed = scoped ? chatBadgeAuthority(platform,titleTotal,telegram,visibleRows) : undefined;
    const key = observed && observed.source + ':' + observed.count;
    if(key!==calibrationKey){calibrationKey=key;calibrationSince=Date.now();}
    const authority = observed && Date.now()-calibrationSince>=1500 ? observed : undefined;
    if(observed && !authority)return;
    if(authority){
      count=Math.min(999,authority.count);
      if(authority.source==='complete-chats'){
        rows.clear();
        if(telegram)for(const [id,r] of telegram)rows.set(id,r.count);
        domTotal=count;
      }
    }
    if (titleTotal === undefined && visibleRows.length === 0 && !whatsappZero && !authority) return;
    const snapshot = JSON.stringify([count, authority ? 'verified-'+authority.source : whatsappZero ? 'whatsapp-all-read' : titleTotal !== undefined ? 'title' : 'rows']);
    if (snapshot !== candidate) { candidate = snapshot; since = Date.now(); }
    const delay = lastCount !== undefined && count < lastCount ? 900 : 300;
    if (Date.now() - since < delay) { clearTimeout(retryTimer); retryTimer = setTimeout(schedule, Math.max(1, delay - (Date.now() - since))); return; }
    if (snapshot === lastSnapshot && pendingDelta === 0 && !pendingMessages.size && previouslyReady === whatsappReady) return;
    lastSnapshot = snapshot;
    const sample = { count, titleCount: count, domCount: count, trustedDecrease: readObserved || whatsappZero || (focused && titleTotal !== undefined), delta: pendingDelta, partial: titleTotal === undefined && !whatsappZero, source: titleTotal !== undefined ? 'title' : 'rows' };
    if(scoped){
      sample.titleCount=titleTotal ?? null;
      sample.domCount=domTotal;
      sample.source=authority?.source || 'partial';
      if(!authority && visibleRows.length){
        const pane=document.querySelector('#pane-side'), grid=pane?.querySelector('[role=grid]');
        sample.coverage={rows:visibleRows.length, expected:grid?.getAttribute('aria-rowcount'), paneHeight:pane?.clientHeight,
          paneContent:pane?.scrollHeight, selectedAll:!!document.querySelector('#side [aria-pressed=true],#side [aria-selected=true]'),
          contactsFooter:!!document.querySelector('#chatlist-container .with-contacts'),lists:document.querySelectorAll('#chatlist-container .chatlist').length};
      }
      sample.partial=!authority;
      sample.trustedDecrease=!!authority || readObserved;
      sample.calibration=!!authority && !calibrated;
      if(authority) calibrated=true;
    }
    lastCount = count;
    pendingDelta = 0; readObserved = false;
    if (pendingMessages.size) sample.preview = {messages:[...pendingMessages.values()]};
    pendingMessages.clear();
    notificationPreview = undefined;
    try { report(sample); } catch { lastSnapshot = ''; }
  }
  function schedule() { if (!timer) timer = setTimeout(scan, platform === 'googlechat' ? 350 : 120); }
  window.__biTalksRescanUnread = () => { lastSnapshot = ''; schedule(); };
  function start() {
    new MutationObserver(changes => {
      if(platform!=='googlechat'){schedule();return;}
      const ignored='[data-bitalks-chat-translation],#bi-talks-two-step-status,#bitalks-chat-status,[contenteditable="true"]';
      if(changes.some(change=>{
        const target=change.target instanceof Element?change.target:change.target.parentElement;
        if(!target || target.closest(ignored))return false;
        if(target.closest('title') || target.closest(rowSelectors.googlechat))return true;
        return [...change.addedNodes,...change.removedNodes].some(node=>node instanceof Element && (node.matches(rowSelectors.googlechat)||node.querySelector(rowSelectors.googlechat)));
      }))schedule();
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: focused ? ['aria-label','title','class','style','data-unread','data-is-unread','data-unread-count','data-read','data-is-read','data-muted','data-is-muted'] : ['aria-label','title','class','data-unread','data-is-unread','data-icon','data-muted','data-is-muted','aria-selected','aria-pressed'] });
    schedule();
  }
  if (document.documentElement) start(); else addEventListener('DOMContentLoaded', start, { once: true });
  addEventListener('scroll', schedule, true);
  addEventListener('visibilitychange', schedule);
  setInterval(schedule, 1200);
})
