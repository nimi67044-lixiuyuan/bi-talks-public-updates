const surfaces = {
  signal: '#app,.App,.App__body,.App__main,.module-app,.NavSidebar,.NavSidebar__Content,.module-left-pane,.module-left-pane__list,.module-left-pane__header,.module-left-pane__footer,.LeftPane,.LeftPane__header,.LeftPane__list,.Inbox,.Inbox__conversation-stack,.Inbox__no-conversation-open,.Inbox__conversation-stack > [id^="conversation-"],.ConversationView,.ConversationView__header,.ConversationView__body,.ConversationView__pane,.ConversationView__timeline--container,.ConversationView__timeline,.ConversationView__composition-area,.ConversationPanel,.ConversationPanel__body,.ConversationPanel__header,.module-conversation,.module-conversation__panel,.module-conversation__messages,.module-ConversationHeader,.module-timeline,.module-timeline__messages,.module-timeline__messages__container,.module-timeline__scroll-container,.Timeline,.Timeline__scrollContainer,.conversation,.module-composition-area,.CompositionArea,.conversation-placeholder,[data-testid="timeline"],.ConversationView__header [class~="bg-(--axo-color-legacy-conversation-header-bg)"],.ConversationView__timeline > [class~="bg-(--axo-color-legacy-signal-conversation-bg)"],.ConversationView__timeline--container > [class~="bg-(--axo-color-legacy-signal-conversation-bg)"]',
  whatsapp: '#app,#app > div,#side,#main,#pane-side,#main > header,#main > footer,[data-testid="conversation-panel-wrapper"],[data-testid="conversation-panel-messages"],[data-testid="conversation-panel-body"],[data-testid="conversation-panel-background"],#main [data-asset-chat-background]',
  telegram: '#auth-pages,#page-chats,.tabs-container,.sidebar,.sidebar-left-section,.chat,.bubbles,.bubbles-inner,.chat-background,.chat-background-item,.chat-input,.chat-info,.topbar',
  zoom: '#root,#app,#wc-container-left,#wc-container-right,.chat-container,.chat-message-pane,[class*="chatPanel"],[class*="chatContainer"],[class*="chatMessageList"]',
  teams: '#root,#app,#app-container,#teams-app-bar,[data-tid="app-layout-area--main"],[data-tid="app-layout-area--navigation"],[data-tid="entity-header-toolbar"],[data-tid="chat-pane-list"],[data-tid="message-pane"],[data-tid="chat-pane"],[data-tid="message-list"]',
  googlevoice: 'gv-app,gv-side-nav,gv-conversations-list,gv-thread-view,gv-thread-details,gv-message-thread,gv-thread-list,.thread-list,.conversation-list,.message-list,.messages,mat-sidenav-container,mat-sidenav-content,.mat-drawer-container,.mat-drawer-content,[role="main"],[role="navigation"]',
  googlechat: '#app,#gb,[role="main"],[role="navigation"],[role="complementary"],[data-is-chat-pane],.aia,.aeN,.nH,.bkK,.bAw,.aDP,.AD,.I5'
};
const textLayers = {
  signal: '.NavSidebar,.module-left-pane,.LeftPane,.module-ConversationHeader,.ConversationView__header,.ConversationPanel__header,.conversation-placeholder,.Inbox__no-conversation-open',
  whatsapp: '#side,#main > header',
  telegram: '.sidebar,.topbar',
  zoom: '.chat-container',
  teams: '[data-tid="chat-pane-list"],[data-tid="entity-header-toolbar"]',
  googlevoice: 'gv-side-nav,gv-conversations-list',
  googlechat: '[role="navigation"]'
};

const wallpaperBackgrounds = {"signal":[],"whatsapp":["#app > div > div","#app > div > div > div.app-wrapper-web",".app-wrapper-web",".app-wrapper-web > div","#side > header","#side > div","#app div:has(> #side)","#app div:has(> #main)","#app div:has(> #side) > section","[data-testid=\"chat-list\"]","[aria-label=\"Chat list\"]","[data-testid=\"intro-md-beta-logo\"]","[data-testid=\"landing-wrapper\"]","[data-testid=\"default-user\"]","[data-testid=\"wallpaper\"]","[data-testid=\"conversation-panel-wrapper\"] > [data-asset-chat-background]"],"telegram":["#root","#root > .App","#main","#Main","#LeftColumn","#MiddleColumn","#column-left","#column-center",".LeftColumn",".MiddleColumn",".Navigation",".ChatList",".chatlist-container",".chatlist",".tabs-tabs",".sidebar-content",".sidebar-slider",".bubbles-group",".chat-background-wrapper",".ChatBackground",".ChatBackground > div",".ChatBackground canvas",".chat-background canvas",".bubbles-background",".messages-container",".MessageList",".MessageList > .messages-container",".middle-column-bg",".middle-column-bg > canvas"],"zoom":["#root > div","#app > div","#wc-container","#webclient","#zmmtg-root",".home-page",".landing-page",".welcome-page",".welcome-container",".sign-in-page","main","[role=\"main\"]","#root > div:has(main)","#app > div:has(main)"],"teams":["#root > div","#app > div","#app-container > div","[data-tid=\"app-layout\"]"],"googlevoice":["gv-app > div","gv-app > main","gv-page","gv-thread-view > div"],"googlechat":["#app > div","c-wiz[role=\"main\"]","[data-is-chat-pane] > div"]};
const wallpaperArt = {"whatsapp":["[data-asset-chat-background]","[data-testid=\"conversation-panel-background\"]"],"telegram":[".ChatBackground canvas",".chat-background canvas",".chat-background-item",".middle-column-bg > canvas","body:has(> #page-chats:not([hidden],[style*=\"display: none\"],[style*=\"display:none\"])) > div[aria-hidden=\"true\"] > div[class*=\"_Layer_\"]:has(> div[class*=\"_Slot_\"])"]};
const wallpaperSidebars = {"signal":[".NavSidebar",".module-left-pane",".LeftPane"],"whatsapp":["#side","[data-testid=\"chat-list\"] + aside"],"telegram":["#LeftColumn","#column-left",".LeftColumn",".sidebar-left-section"],"zoom":["#wc-container-left","[class*=\"chatPanel\"] [class*=\"channelList\"]"],"teams":["[data-tid=\"chat-pane-list\"]","[data-tid=\"app-layout-area--navigation\"]"],"googlevoice":["gv-side-nav","gv-conversations-list","gv-thread-list"],"googlechat":["[role=\"navigation\"]","[data-is-chat-pane] [role=\"complementary\"]"]};
const wallpaperIncoming = {"signal":[".module-message__container--incoming:not(.module-message__container--emoji,.module-message__container--sticker-like)"],"whatsapp":[".message-in ._amk6",".message-in [data-testid=\"msg-container\"] > div:has(> [data-pre-plain-text])"],"telegram":[".Message:not(.own) .message-content",".bubble:not(.is-out) .bubble-content"],"zoom":["[data-testid=\"message_main\"] [data-text-detail]","[class*=\"chatMessage\"][class*=\"incoming\"] [class*=\"bubble\"]"],"teams":["[data-tid=\"chat-pane-message\"] [data-message-content]"],"googlevoice":["gv-message-thread [class*=\"message-bubble\"]","gv-text-message [class*=\"bubble\"]"],"googlechat":["[data-message-id] [data-message-text]","[data-message-id] .DTp27d"]};
const wallpaperOutgoing = {"signal":[".module-message__container--outgoing:not(.module-message__container--emoji,.module-message__container--sticker-like)"],"whatsapp":[".message-out ._amk6",".message-out [data-testid=\"msg-container\"] > div:has(> [data-pre-plain-text])"],"telegram":[".Message.own .message-content",".bubble.is-out .bubble-content"],"zoom":["[class*=\"chatMessage\"][class*=\"outgoing\"] [class*=\"bubble\"]"],"teams":["[data-tid=\"chat-pane-message\"][data-is-own-message=\"true\"] [data-message-content]"],"googlevoice":["gv-message-thread [class*=\"message-bubble\"][class*=\"outgoing\"]","gv-text-message [class*=\"bubble\"][class*=\"outgoing\"]"],"googlechat":["[data-message-id][data-is-own-message=\"true\"] [data-message-text]","[data-message-id][data-is-own-message=\"true\"] .DTp27d"]};
const loginBackgrounds = {"microsoft":"#backgroundImage,#background,.background-image-holder,.background-image,.backgroundImage","google":"body > div#initialView,body > div[role=\"presentation\"],#view_container"};

export function wallpaperLoginCss(provider, scoped = false) {
  const root = scoped ? 'html[data-bi-wallpaper-active]' : 'html';
  const background = loginBackgrounds[provider].split(',').map(selector=>root+' '+selector).join(',');
  return [root,root+' body',background].join(',')+
    '{background-color:transparent!important;background-image:none!important}';
}

// Runs in the embedded document. Restrict discovery to the broad, known layout regions.
export function scanWallpaperRegions(platform, retain=false){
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
}

// Runs inside an embedded document only while a local wallpaper is active.
export function watchWallpaperSurface(platform, repair, scanRegions) {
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

  let intro;
  function markIntro(){
  const side=document.querySelector('#side,#pane-side');
  let card;
  if(side&&!document.querySelector('#main')){
    const left=side.getBoundingClientRect().right;
    if(left>0&&innerWidth-left>300){
      const x=(left+innerWidth)/2;
      for(const node of document.elementsFromPoint(x,innerHeight*.46)){
        if(node.localName!=='div'||!node.closest('#app')||node.closest('dialog,[role=dialog],[role=menu],form,nav,aside,[contenteditable=true],[data-id]'))continue;
        const box=node.getBoundingClientRect();
        if(box.left<left || box.width<190||box.width>520||box.height<130||box.height>430||Math.abs(box.left+box.width/2-x)>25)continue;
        const style=getComputedStyle(node);
        if(parseFloat(style.borderRadius)>=8 && (style.backgroundColor.startsWith('rgb(')||node===intro) && node.querySelector('svg,img,canvas,[role=img]')){
          card=node;break;
        }
      }
    }
  }
  if(card!==intro){
    intro?.removeAttribute('data-bi-wa-intro');
    intro=card;
    intro?.setAttribute('data-bi-wa-intro','');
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
      markIntro();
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
      intro?.removeAttribute("data-bi-wa-intro");intro=undefined;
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
}

const wallpaperSelectedContacts={"signal":[".module-left-pane [aria-selected=\"true\"]",".LeftPane [aria-selected=\"true\"]",".module-conversation-list__item--contact-or-conversation--is-selected",".LeftPane .ConversationListItem--selected",".NavSidebar [aria-current=\"page\"]"],"whatsapp":["#pane-side [aria-selected=\"true\"]","#pane-side [aria-current=\"true\"]","#pane-side [role=\"row\"][aria-selected=\"true\"]","#pane-side [data-testid=\"cell-frame-container\"][aria-selected=\"true\"]"],"telegram":["#LeftColumn .ListItem.selected","#column-left .chatlist-chat.active","#column-left .chatlist-chat[aria-selected=\"true\"]",".ChatList .ListItem.is-selected"],"zoom":["#wc-container-left [aria-selected=\"true\"]","[class*=\"channelList\"] [aria-current=\"page\"]"],"teams":["[data-tid=\"chat-pane-list\"] [aria-selected=\"true\"]","[data-tid=\"chat-pane-list\"] [aria-current=\"page\"]"],"googlevoice":["gv-conversations-list [aria-selected=\"true\"]","gv-thread-list [aria-current=\"true\"]","gv-side-nav [aria-current=\"page\"]"],"googlechat":["[role=\"navigation\"] [aria-selected=\"true\"]","[role=\"navigation\"] [aria-current=\"page\"]","[data-is-chat-pane] [aria-selected=\"true\"]"]};


function whatsAppWallpaperDetails(root) {
  const drawer=':is([aria-label="通话抽屉菜单"],[aria-label="通話抽屜選單"],[aria-label="Calls drawer menu" i])';
  const callMode=root+':is([data-bi-wa-calls],[data-bi-wa-calls-opening],[data-bi-wa-new-call],[data-bi-wa-call-picker-closing],:has('+drawer+':not([hidden],[aria-hidden="true"],[style*="display:none"],[style*="display: none"])))';
  const excludeDrawer=':not(:has('+drawer+'),'+drawer+' *)';
  const fallback=callMode+' :is(#pane-side,[data-testid="chat-list"],[aria-label="聊天列表"],[aria-label="Chat list" i])'+excludeDrawer+
    '{opacity:0!important;visibility:hidden!important;pointer-events:none!important}'+
    callMode+' :is([data-icon="wa-wordmark"],[aria-label="聊天筛选条件"],[aria-label="Chat filters" i],[aria-label="搜索或开始新聊天"],[aria-label="Search or start a new chat" i])'+excludeDrawer+
    '{visibility:hidden!important}';
  const rules=(selectors,css)=>selectors.map(selector=>root+' '+selector).join(',')+'{'+css+'}';
  const rows=['#pane-side [role="row"]','#pane-side [data-testid="cell-frame-container"]'];
  const transparent='background-color:transparent!important;background-image:none!important';
  const active=':is([aria-selected="true"],[aria-current="true"],[aria-current="page"])';
  const selected=rows.map(row=>row+active);
  const contactCards=[
    '#pane-side [role="row"]',
    '#pane-side [data-testid="cell-frame-container"]:not([role="row"] *)',
    '#pane-side [data-bi-wa-self-card]:not(:is([role="row"],[data-testid="cell-frame-container"]), :is([role="row"],[data-testid="cell-frame-container"]) *)'
  ].map(card=>card+':not('+active+','+active+' *,:has('+active+'))');
  const contactTint=rules(contactCards,'background-color:rgba(22,23,27,.15)!important')+
    rules(contactCards.map(card=>card+':hover'),'background-color:rgba(22,23,27,.23)!important');

  const picker=root+' [data-bi-wa-call-picker]{background:rgba(18,20,24,.80)!important;opacity:1!important;transition-property:none!important;animation:none!important}';
  return fallback+picker+rules(['[data-bi-wa-inactive-chat]'],'opacity:0!important;visibility:hidden!important;pointer-events:none!important')+
  rules([
    '#side header','#side [role="search"]',
    '#app > div > div > nav','#app [data-testid="app-navbar"]',
    '#app [data-testid="navbar"]',
    '#app [data-bi-wallpaper-surface]::before','#app [data-bi-wallpaper-surface]::after',
    '#main::before','#main::after',
    '#main [data-testid="conversation-panel-wrapper"]::before',
    '#main [data-testid="conversation-panel-wrapper"]::after',
    '#main [data-testid="conversation-panel-messages"]::before',
    '#main [data-testid="conversation-panel-messages"]::after',
    ...rows,...rows.map(row=>row+' > div:where(:not([role="button"]),[role="gridcell"],[data-testid="cell-frame-container"],:has(>[data-testid="cell-frame-container"]))')
  ],transparent)+rules(selected,
    'background-color:rgba(205,225,255,.24)!important;box-shadow:inset 0 0 0 1px rgba(223,236,255,.40);backdrop-filter:blur(9px) saturate(1.13)!important')+
  rules([
    '#main [data-asset-chat-background]','#main [data-testid="conversation-panel-background"]',
    '#main [data-testid="wallpaper"]','#main [data-testid="chat-wallpaper"]','#main .conversation-background',
    '#main .chat-wallpaper','#main [data-bi-wallpaper-surface]:is(svg,canvas)'
  ],'visibility:hidden!important')+rules([
    '#app [data-testid="landing-wrapper"] [data-testid="intro-card"]',
    '#app [data-testid="intro-card"]'
  ],'background-color:rgba(205,225,255,.16)!important;box-shadow:inset 0 0 0 1px rgba(223,236,255,.28);backdrop-filter:blur(8px) saturate(1.1)')+
  rules(['#main [data-testid="conversation-panel-wrapper"]','#main'], '--conversation-panel-background:transparent!important;--conversation-panel-background-rgb:0,0,0!important;--chat-background:transparent!important')+
  rules([
    '#pane-side [data-bi-wa-self-card]','#pane-side [data-bi-wa-self-card]::before','#pane-side [data-bi-wa-self-card]::after',
    '#pane-side [data-bi-wa-self-surface][data-bi-wa-self-surface]','#pane-side [data-bi-wa-self-surface]::before','#pane-side [data-bi-wa-self-surface]::after'
  ],transparent)+rules([
    '#pane-side [data-bi-wa-self-card]'+active,
    '#pane-side [data-bi-wa-self-card]:has([data-bi-wa-self-surface]'+active+')'
  ],'background-color:rgba(205,225,255,.24)!important;backdrop-filter:blur(9px) saturate(1.13)!important')+contactTint;
}

const wallpaperProtected='form,dialog,[role="dialog"],[role="alertdialog"],[role="menu"],video,audio,iframe,[data-tid*="screen-share"],[data-testid*="screen-share"],[data-testid*="video-player"],[class*="video-player"]';
const protectWallpaperSurface=(selector,platform)=>platform==='signal'?selector:
  selector+':not(:is('+wallpaperProtected+'),:is('+wallpaperProtected+') *)'+
    (platform==='whatsapp'?':not([data-bi-wa-call-picker])':'');


function telegramWallpaperDetails(root) {
  const contact=root+' #page-chats :is(#column-left,.sidebar-left-section) .chatlist-chat';
  const active=':is(.active,[aria-selected="true"],[aria-current="true"])';
  const inactive=contact+':not('+active+',.menu-open,.is-forum-open,.is-dragover,.is-dragging)';
  const selected=contact+active+':not(.is-dragging,.is-dragover)';
  const panels=['#column-left .sidebar-slider','#column-left .sidebar-slider-item',
    '#column-left .tabs-container','#column-right .sidebar-slider','#column-right .sidebar-slider-item']
    .map(selector=>root+' #page-chats '+selector).join(',');
  const slidingPanels=root+' #page-chats #column-left .sidebar-slider[data-animation="navigation"] > .sidebar-slider-item';
  const contactsDivider=root+' #page-chats #column-left :is(.sidebar-left-contacts-section,.chatlist-parts) .gradient-delimiter';
  return panels+'{background-color:transparent!important;background-image:none!important}'+
    slidingPanels+'{filter:none!important}'+
    contactsDivider+'{background:linear-gradient(to bottom,transparent 45%,rgba(222,233,250,.23) 45%,rgba(222,233,250,.23) calc(45% + 1px),transparent calc(45% + 1px))!important;box-shadow:none!important}'+
    inactive+'{--background:transparent!important}'+
    inactive+':hover{--background:rgba(255,255,255,.09)!important}'+
    selected+'{--background:rgba(205,225,255,.24)!important;background:rgba(205,225,255,.24)!important;'+
      'backdrop-filter:blur(9px) saturate(1.13)!important;box-shadow:inset 0 0 0 1px rgba(223,236,255,.45)}'+
    contact+':focus-visible{outline:2px solid #cfe1ff;outline-offset:-2px}'+
    contact+' :is(.row-title,.row-subtitle,.dialog-title-details){text-shadow:0 1px 2px #000,0 0 5px #000}'+
    root+' #page-chats :is(.topbar,.chat-info) :is(.peer-title,.info .name){text-shadow:0 1px 2px #000,0 0 5px #000}';
}

function googleVoiceWallpaperDetails(root) {
  const protectedUi=':is(.cdk-overlay-container,dialog,[role="dialog"],[role="menu"],gv-dialpad,gv-call-controls,gv-active-call)';
  const safe=':not('+protectedUi+','+protectedUi+' *)';
  const surfaces=':is(gv-app > *,gv-page,gv-main,gv-header,gv-app-header,gv-page-header,gv-thread-view,gv-voicemail-view,gv-call-history,gv-empty-state,[role="banner"],[role="main"],.empty-state,.empty-thread,.conversation-container,.thread-container)';
  const rows=':is(gv-conversations-list,gv-thread-list) :is(gv-thread-item,gv-conversation-list-item,[data-thread-id],[role="listitem"],[role="row"])';
  const bubble=':is(gv-message-thread,gv-thread-view) :is(.message-row .bubble,gv-text-message [class*="bubble"],gv-message-thread [class*="message-bubble"])';
  const field=':is(gv-search-box,gv-search-bar,gv-message-composer,[role="search"]):not(form)';
  return root+' '+surfaces+safe+'{background-color:transparent!important;background-image:none!important;color:#f3f6fd}'+
    root+' '+rows+safe+'{color:#f3f6fd;background-color:rgba(17,24,36,.40)!important;background-image:none!important;border-color:transparent!important}'+
    root+' '+rows+safe+' > :is(a:first-child,button:first-child,.thread-content,.row-content){background-color:transparent!important}'+
    root+' '+rows+' :is(.name,.title,.snippet,.subtitle,.preview,.timestamp)'+safe+'{color:inherit!important}'+
    root+' '+rows+safe+':is(:hover,:focus-within,[aria-selected="true"],[aria-current="true"],.selected,.active){background-color:rgba(48,68,97,.72)!important;box-shadow:inset 0 0 0 1px #b6c8ea66}'+
    root+' '+bubble+safe+'{color:#f5f7fc;background-color:rgba(20,31,49,.74)!important;background-image:none!important;backdrop-filter:blur(4px)}'+
    root+' '+bubble+safe+'.outgoing,'+root+' .message-row.outgoing '+bubble.replace(':is(gv-message-thread,gv-thread-view) ','')+safe+'{background-color:rgba(25,70,111,.78)!important}'+
    root+' '+field+safe+'{background-color:rgba(20,28,40,.76)!important;color:#f3f6fd;border-radius:9px}'+
    root+' :is(gv-empty-state,.empty-state,.empty-thread)'+safe+'{color:#fff;text-shadow:0 1px 4px #000,0 0 7px #000}';
}

function wallpaperMaterialCss(platform, root) {
  const rules=(selectors, declarations)=>selectors.length ? selectors.map(selector=>root+' '+selector).join(',')+'{'+declarations+'}' : '';
  const transparent='background-color:transparent!important;background-image:none!important';
  const canvas=rules([...wallpaperBackgrounds[platform],'[data-bi-wallpaper-surface]'].map(selector=>protectWallpaperSurface(selector,platform)),transparent);
  const art=rules(wallpaperArt[platform]||[],'visibility:hidden!important');
  const contactPanel=rules(wallpaperSidebars[platform],transparent+';backdrop-filter:none!important');
  const selected=rules(wallpaperSelectedContacts[platform],
    'background-color:rgba(205,225,255,.24)!important;background-image:none!important;box-shadow:inset 0 0 0 1px rgba(223,236,255,.40);backdrop-filter:blur(9px) saturate(1.13)!important');
  const signalContact = ':is(.module-left-pane,.LeftPane) :is(.module-conversation-list__item--contact-or-conversation,.ConversationListItem)' +
    ':not(.module-conversation-list__item--contact-or-conversation--is-selected,.ConversationListItem--selected,[aria-selected="true"],[aria-current="true"],[aria-current="page"])' +
    ':not(:is([aria-selected="true"],[aria-current="true"],[aria-current="page"]) *)' +
    ':not(:has([aria-selected="true"],[aria-current="true"],[aria-current="page"]))';
  const signalContacts = platform === 'signal' ? rules([signalContact], 'background-color:rgba(22,23,27,.15)!important') +
    rules([signalContact+':hover'], 'background-color:rgba(22,23,27,.23)!important') : '';
  const bubble='background-image:none!important;backdrop-filter:blur(5px);';
  const incoming=rules(wallpaperIncoming[platform],bubble+'background-color:rgba(27,33,46,'+(['signal','whatsapp','telegram'].includes(platform)?'.45':'.78')+')!important;');
  const outgoing=rules(wallpaperOutgoing[platform],bubble+'background-color:rgba(25,70,111,'+(['signal','whatsapp','telegram'].includes(platform)?'.50':'.78')+')!important;');
  const signalBubbleFocus=platform==='signal' ? rules(
    [...wallpaperIncoming.signal,...wallpaperOutgoing.signal].flatMap(selector=>[
      '.module-message:is(:focus-visible,.module-message--flashing) '+selector,
      selector+':focus-visible'
    ]),
    'outline:1px solid rgba(223,236,255,.78);outline-offset:-1px;'
  ) : '';
  const whatsapp=platform==='whatsapp' ? root+' #app{--app-background:transparent;--app-background-deeper:transparent;--conversation-panel-background:transparent;--conversation-panel-background-rgb:0,0,0;--incoming-background:rgba(27,33,46,.78);--outgoing-background:rgba(25,70,111,.78)}' : '';
  const region=platform==='signal'?'':rules([
    '[data-bi-wallpaper-region]','[data-bi-wallpaper-region]::before','[data-bi-wallpaper-region]::after'
  ],transparent)+rules(['[data-bi-wallpaper-region-art]'],'visibility:hidden!important');
  const keyboardContacts=rules(wallpaperSelectedContacts[platform].map(selector=>selector+':focus-visible'),
    'outline:2px solid rgba(191,214,251,.90);outline-offset:-2px;');
  const platformDetails=platform==='whatsapp'?whatsAppWallpaperDetails(root):
    platform==='telegram'?telegramWallpaperDetails(root):platform==='googlevoice'?googleVoiceWallpaperDetails(root):'';

  const expandedPanels = {
  "signal": [
    ".NavTabs__Container",
    ".NavTabs",
    ".NavSidebar__Header",
    ".NavSidebarSearchHeader",
    ".NavSidebarEmpty",
    ".CallsTab",
    ".CallsTab__EmptyState",
    ".CallsTab__ConversationCallDetails",
    ".StoriesTab",
    ".ConversationPanel",
    ".ConversationDetails"
  ],
  "whatsapp": [
    "#app [data-testid=\"drawer-left\"]",
    "#app [data-testid=\"drawer-right\"]",
    "#app [data-testid=\"contact-info-drawer\"]",
    "#app [data-testid=\"new-chat-drawer\"]",
    "#app [data-testid=\"settings-drawer\"]"
  ],
  "telegram": [
    "#RightColumn",
    ".RightColumn",
    "#column-right",
    ".sidebar-right-section",
    "#LeftColumn .settings-content",
    "#column-left .sidebar-slider-item"
  ],
  "googlevoice": [
    "gv-side-nav",
    "gv-sidenav",
    "gv-call-history",
    "gv-voicemail-list",
    "gv-contact-details",
    "gv-settings-page"
  ],
  "googlechat": [
    "[role=\"complementary\"] [role=\"tabpanel\"]",
    "[data-is-chat-pane] [role=\"tabpanel\"]",
    "[role=\"navigation\"] [role=\"tree\"]"
  ],
  "teams": [
    "[data-tid=\"app-layout-area--navigation\"]",
    "[data-tid=\"app-layout-area--right\"]",
    "[data-tid=\"chat-details-pane\"]",
    "[data-tid=\"calls-app\"]"
  ],
  "zoom": [
    "#wc-container-right .participants-section-container",
    "#wc-container-right .chat-box__wrapper",
    ".chat-panel",
    ".contacts-panel"
  ]
};
  const excluded = ':is(dialog,[role="dialog"],[role="menu"],[aria-modal="true"],.cdk-overlay-container,gv-active-call)';
  const panelStyle = rules(expandedPanels[platform].map(selector =>
    selector + ':not(' + excluded + ',' + excluded + ' *)'
  ), transparent + ';text-shadow:0 1px 3px #000');
  const railStyle = platform==='signal' ? rules(['.NavTabs'], 'border-inline-end-color:transparent!important') : '';
  return canvas+art+region+contactPanel+panelStyle+railStyle+signalContacts+selected+keyboardContacts+incoming+outgoing+signalBubbleFocus+whatsapp+platformDetails;
}

function chatGlass(platform,root){
  const groups={
    signal:[
      '.module-left-pane .module-SearchInput__container,.LeftPane .SearchInput,.NavSidebarSearchHeader .SearchInput,.module-SearchInput',
      '.module-ConversationHeader,.ConversationView__header,.module-composition-area__input,.CompositionInput__input',
      '.NavTabs .NavTabs__Item,.ConversationDetails .PanelSection,.CallsTab .ListTile,.module-emoji-picker,.module-sticker-picker,.module-quote-container,.module-left-pane__header'
    ],
    whatsapp:[
      '#side [role=search],#side [data-testid=chat-list-search-container]',
      '#main > header,#main > footer,#app [data-bi-wa-intro]',
      '#app [data-testid=drawer-right] > header,#app [data-testid=drawer-left] > header,#app [data-testid=settings-drawer] > header,#main [data-testid=quoted-message],#app [data-testid=contact-info-drawer] section'
    ],
    telegram:[
      '#column-left .input-search,#column-left .input-search-input,#LeftColumn .SearchInput',
      '#page-chats .chat .topbar,#page-chats .input-message-container,#MiddleColumn .MiddleHeader,#MiddleColumn .message-input-wrapper',
      '#column-right .sidebar-header,#column-left .sidebar-header,#column-left .sidebar-slider-item .settings-section,#column-right .sidebar-slider-item .settings-section,#page-chats .bubble .reply'
    ]
  }[platform];
  if(!groups)return '';
  const protect=':not(:is(dialog,[role=dialog],[aria-modal=true],[role=menu],video,iframe),:is(dialog,[role=dialog],[aria-modal=true],[role=menu]) *)';
  const scope=root+' body:not(#bi-wallpaper-disabled) ';
  const rule=(q,d)=>scope+':is('+q+')'+protect+'{'+d+'}';
  const frost=a=>'background:rgba(18,25,38,'+a+')!important;backdrop-filter:blur(8px) saturate(1.08)!important;box-shadow:inset 0 0 0 1px #ffffff1c;color:#f5f8ff;text-shadow:0 1px 3px #0009';
  let css=rule(groups[0],frost(.30)+';border-radius:'+(platform==='telegram'?24:10)+'px!important')+rule(groups[1],frost(.35))+rule(groups[2],frost(.40));
  if(platform==='telegram'){
    css+=rule('#column-left .input-search .input-search-input,#column-left .sidebar-header:has(.input-search)','background:transparent!important;backdrop-filter:none!important;box-shadow:none!important')+
      rule('#column-left .chatlist-chat:not(.active,.is-dragging,.is-dragover,[aria-selected=true],[aria-current=true])','background-color:rgba(22,23,27,.15)!important;--background:rgba(22,23,27,.15)!important')+
      rule('#column-left .chatlist-chat:not(.active,[aria-selected=true],[aria-current=true]):hover','background-color:rgba(22,23,27,.25)!important')+
      scope+'#column-left .btn-menu .btn-menu-content,'+scope+'#column-left .btn-menu.bottom-left,'+scope+'#column-left .sidebar-header .btn-menu.active{'+frost(.61)+'}';
  }
  if(platform==='whatsapp')css+=scope+'[data-bi-wa-call-picker]{'+frost(.52)+'}'+
    scope+'[data-bi-wa-call-picker] > div:not([role=button],[role=dialog]){background-color:transparent!important}'+
    rule('#main [data-testid=conversation-compose-box-input],#main footer [contenteditable=true]','background-color:transparent!important')+
    rule('#main [data-asset-chat-background]','background-image:none!important');
  if(platform==='signal')css+=rule('.NavTabs button:hover,.NavTabs button[aria-selected=true]','background-color:rgba(184,209,245,.24)!important');
  return css;
}
function polish(platform,root){
 const map={
 signal:['.module-SearchInput,.SearchInput,.NavSidebarSearchHeader .module-SearchInput__container,.module-left-pane .module-SearchInput__container','.NavSidebarSearchHeader:has(.SearchInput),.module-SearchInput:has(.module-SearchInput__container),.NavTabs,.NavTabs__Container,.NavTabs .NavTabs__Item,.module-left-pane__header','.module-conversation-list__item,.ConversationListItem,.CallsTab .ListTile'],
 whatsapp:['#side [role=search],#side [data-testid=chat-list-search-container]','#side [data-testid=chat-list-search-container]:has([role=search])','#pane-side [role=row],#pane-side [role=listitem]'],
 telegram:['#column-left .input-search,#LeftColumn .SearchInput','#column-left .sidebar-header:has(.input-search),#LeftColumn .left-header:has(.SearchInput),#column-left .input-search .input-search-input','#column-left .chatlist-chat,#LeftColumn .ListItem-button']
 }[platform];
 if(!map)return '';
 const [q,outer,row]=map;
 const scope=root+' body:not(#bi-disabled):not(#bi-plain) ';
 const r=(sel,v,state='')=>scope+':is('+sel+')'+state+'{'+v+'}';
 const clear='background:transparent!important;box-shadow:none!important;backdrop-filter:none!important;border-color:transparent!important';
 let css=r(q,'border-radius:999px!important;background:rgba(19,26,39,.25)!important;backdrop-filter:blur(7px)!important;border-color:transparent!important;box-shadow:inset 0 0 0 1px #ffffff24!important;color:#fff!important;'+(platform==='whatsapp'?'margin-inline:3%!important;width:94%!important;box-sizing:border-box;':''))
 +r(q,'box-shadow:inset 0 0 0 1px #ffffff57!important',':hover')
 +r(q,'box-shadow:inset 0 0 0 1.5px #8fc3ff!important',':focus-within')
 +r(q,'color:#fff!important;caret-color:#fff!important',' :is(input,[contenteditable=true])')
 +r(q,'color:#f2f5ff!important;opacity:.84',' input::placeholder')
 +r(outer,clear)+r(row,'border-radius:12px!important;text-shadow:0 1px 3px #000a')
 +r(row,'box-shadow:inset 0 0 0 1px #ffffff30',':hover')
 +r('[role=menu],.module-emoji-picker,.module-sticker-picker,.btn-menu-content','border-radius:15px!important')
 +'@media(prefers-reduced-motion:no-preference){'+r(q,'transition:box-shadow 150ms ease')+'}';
 if(platform==='signal')css+=r('.NavTabs button,.NavTabs [role=tab]','border-radius:13px!important;background-color:transparent!important;box-shadow:none!important')+r('.NavTabs button,.NavTabs [role=tab],.NavTabs .NavTabs__Item','background-color:#afcfff40!important;border-radius:13px!important',':is(:hover,:focus-visible,[aria-selected=true],[aria-pressed=true],.NavTabs__Item--selected)')+r('.NavTabs .NavTabs__Item:has([aria-selected=true])','border-radius:13px!important;background:#afcfff38!important');
 if(platform==='telegram')css+=r('#column-left .sidebar-header > button,#LeftColumn .left-header > button','border-radius:50%!important')+r('#column-left .chatlist-container hr,#column-left .contacts hr','opacity:.22');
 return css;
}
export function wallpaperSurfaceCss(platform, scoped = false) {
  const root = scoped ? 'html[data-bi-wallpaper-active]' : 'html';
  const rules = (table) => table[platform].split(',').map(selector=>root+' '+protectWallpaperSurface(selector,platform)).join(',');
  return [root,root+' body',rules(surfaces)].join(',')+
    '{background-color:transparent!important;background-image:none!important}'+
    rules(textLayers)+'{text-shadow:0 1px 3px #000,0 0 3px #000}'+
    root+' :is([role="dialog"],[role="menu"],[contenteditable="true"]){text-shadow:none}'+wallpaperMaterialCss(platform,root)+chatGlass(platform,root)+polish(platform,root);
}

// Serialized into a content surface. The image lives in a closed shadow tree.
export function installNativeWallpaper(css, watchSurface, platform, scanRegions) {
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
    let viewportWidth=Math.max(1,Math.round(window.innerWidth*ratio));
    let viewportHeight=Math.max(1,Math.round(window.innerHeight*ratio));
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
      // innerWidth/Height are integer CSS pixels. Recover the native edge only
      // within the rounding tolerance. Never stretch the bitmap or shift its origin.
      if(!contain){
        const w=usableInsets ? insets[2] : outerWidth;
        const h=usableInsets ? insets[3] : outerHeight;
        if(w>viewportWidth && w-viewportWidth<=2)viewportWidth=w;
        if(h>viewportHeight && h-viewportHeight<=2)viewportHeight=h;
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
    // Keep one duplicate texel beyond a flush edge for fractional compositor
    // sampling. The fixed host clips it and the native client area never changes.
    const guardX=coverSignal && cropWidth===viewportWidth && width-left===cropWidth ? 1 : 0;
    const guardY=coverSignal && cropHeight===viewportHeight && height-top===cropHeight ? 1 : 0;
    const viewWidth=cropWidth+extraRight+guardX;
    const viewHeight=cropHeight+extraBottom+guardY;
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
      sheet.replaceSync(css);
    }
    if(!document.adoptedStyleSheets.includes(sheet))document.adoptedStyleSheets=[...document.adoptedStyleSheets,sheet];
    if(!document.documentElement.hasAttribute('data-bi-wallpaper-active'))
      document.documentElement.setAttribute('data-bi-wallpaper-active','');
    const key=[width,height,left,top,cropWidth,cropHeight,extraRight,extraBottom,guardX,guardY,ratio,x,y,contain].join(',');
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
    if (extraRight || extraBottom || guardX || guardY) {
      context.save();
      context.globalCompositeOperation='source-over';
      context.imageSmoothingEnabled=false;
      if (extraRight || guardX) {
        context.clearRect(cropWidth,0,extraRight+guardX,cropHeight);
        context.drawImage(picture,cropWidth-1,0,1,cropHeight,cropWidth,0,extraRight+guardX,cropHeight);
      }
      if (extraBottom || guardY) {
        context.clearRect(0,cropHeight,viewWidth,extraBottom+guardY);
        context.drawImage(picture,0,cropHeight-1,viewWidth,1,0,cropHeight,viewWidth,extraBottom+guardY);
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
}

export function normalizeWallpaperPosition(value) {
  return Number.isFinite(value) ? Math.max(0,Math.min(100,Math.round(value))) : 50;
}
