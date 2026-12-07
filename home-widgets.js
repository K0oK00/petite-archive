(() => {
  'use strict';
  // One palette engine for cards, page palettes and particle colors.
  const paletteHistory=new Map();
  const randomBetween=(a,b)=>a+Math.random()*(b-a);
  const hueOf=hex=>{const [r,g,b]=(hex.match(/[a-f0-9]{2}/gi)||['80','80','80']).slice(0,3).map(x=>parseInt(x,16)/255),m=Math.max(r,g,b),d=m-Math.min(r,g,b);return {h:d?((m===r?(g-b)/d:m===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360:0,s:m?d/m:0}};
  function hslHex(h,s,l){h=(h%360+360)%360;s=Math.max(0,Math.min(100,s))/100;l=Math.max(0,Math.min(100,l))/100;const a=s*Math.min(l,1-l);return '#'+[0,8,4].map(n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')}).join('')}
  function inkFor(hex){const rgb=hex.slice(1).match(/../g).map(x=>{const n=parseInt(x,16)/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4});return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]>.179?'#16151a':'#ffffff'}
  window.petiteRandomPalette=function(scope='general',seed='',count=3){
    const fixed=/^#[0-9a-f]{6}$/i.test(seed),base=fixed?hueOf(seed):null,prev=paletteHistory.get(scope)||{};
    // Pastel, high-chroma, muted, retro warm, cool glass, ink, jewel, monochrome.
    const modes=[[24,48,94,98,36,50],[70,94,89,97,32,42],[15,35,88,95,29,44],[38,66,85,96,30,44],[36,67,91,98,30,43],[13,36,14,24,64,80],[54,86,17,31,64,82],[3,12,88,98,25,42]];
    const choices=modes.map((_,i)=>i).filter(i=>i!==prev.mode&&(i!==7||!fixed||base.s<.25));
    const mode=choices[Math.floor(Math.random()*choices.length)],m=modes[mode],dark=mode===5||mode===6;
    let h=fixed?base.h+randomBetween(-19,19):randomBetween(0,360);
    if(!fixed&&Number.isFinite(prev.h)&&Math.abs((h-prev.h+540)%360-180)<55)h+=110+randomBetween(0,85);
    paletteHistory.set(scope,{mode,h});
    const s=fixed&&base.s<.12?randomBetween(0,9):fixed&&base.s<.35?randomBetween(Math.max(10,m[0]*.45),Math.min(46,m[1]*.65)):randomBetween(m[0],m[1]),offset=fixed?randomBetween(-24,24):[0,27,-35,60,145,180][Math.floor(Math.random()*6)],h2=h+offset;
    const bg=hslHex(h,s*.48,randomBetween(m[2],m[3])),surface=hslHex(h2,s*.42,dark?randomBetween(23,34):randomBetween(96,99)),soft=hslHex(h2,s*.67,dark?randomBetween(29,42):randomBetween(73,88)),accent=hslHex(h,s,randomBetween(m[4],m[5])),text=dark?hslHex(h2,12,96):hslHex(h,Math.min(42,s),randomBetween(12,23)),border=hslHex(h2,s*.66,dark?randomBetween(35,48):randomBetween(64,85));
    const card={background:bg,text,accent,border},dates={todayFill:soft,todayText:inkFor(soft),selectedFill:accent,selectedText:inkFor(accent),weekday:accent};
    const effects=Array.from({length:Math.max(1,count)},(_,i)=>hslHex(h+(fixed?randomBetween(-24,24):i*offset+randomBetween(-16,16)),fixed&&base.s<.12?randomBetween(0,10):Math.max(9,s+randomBetween(-14,16)),dark?randomBetween(47,87):randomBetween(40,94)));
    // Pair page stays legible with existing theme styles; dark looks remain available on widgets.
    const pageBg=dark?hslHex(h,22,88):bg,pageSurface=dark?hslHex(h2,15,96):surface,pageAccent=dark?hslHex(h,s,36):accent;
    return {mode,card,dates,effects,page:[pageAccent,soft,pageBg,pageSurface,border],wheel:[accent,border,soft,bg,text]};
  };
  window.petiteRandomControls=function(scope,ja=false,onChange=null){
    const root=document.createElement('div');root.className='petite-random-controls';
    let saved={};try{saved=JSON.parse(localStorage.getItem('petite-random-pref:'+scope)||'{}')}catch{}
    const select=document.createElement('select');select.setAttribute('aria-label',ja?'配色の範囲':'랜덤 색상 범위');
    for(const [v,k,j] of [['all','전체 색상','すべての色'],['seed','기준 색상 지정','基準色を指定']]){const o=document.createElement('option');o.value=v;o.textContent=ja?j:k;select.append(o)}
    select.value=saved.mode==='seed'?'seed':'all';
    const color=document.createElement('input');color.type='color';color.value=/^#[0-9a-f]{6}$/i.test(saved.color||'')?saved.color:'#bc83ad';color.setAttribute('aria-label',ja?'基準色':'기준 색상');
    const persist=()=>{color.hidden=select.value!=='seed';try{localStorage.setItem('petite-random-pref:'+scope,JSON.stringify({mode:select.value,color:color.value}))}catch{}onChange?.()};
    select.onchange=persist;color.oninput=persist;color.onchange=persist;color.hidden=select.value!=='seed';root.append(select,color);
    root.seed=()=>{try{const p=JSON.parse(localStorage.getItem('petite-random-pref:'+scope)||'{}');if(p.mode==='seed')return p.color||color.value;if(p.mode==='all')return ''}catch{}return select.value==='seed'?color.value:''};return root;
  };
  window.petiteRandomSeed=function(scope){try{const p=JSON.parse(localStorage.getItem('petite-random-pref:'+scope)||'{}');return p.mode==='seed'?p.color||'':''}catch{return ''}};


  function pointer(handle, begin, drag, end) {
    let active;
    function start(id, point) {
      active = { id, gesture: begin(point) };
    }
    function move(id, point) {
      if (active?.id === id) drag(active.gesture, point);
    }
    function finish(id, point, commit) {
      if (active?.id !== id) return;
      const { gesture } = active;
      active = null;
      end(gesture, point, commit);
    }

    handle.addEventListener('pointerdown', event => {
      if (event.pointerType === 'touch' || event.button !== 0 || active) return;
      event.stopPropagation();
      event.preventDefault();
      handle.setPointerCapture(event.pointerId);
      start(event.pointerId, event);
    });
    handle.addEventListener('pointermove', event => move(event.pointerId, event));
    handle.addEventListener('pointerup', event => finish(event.pointerId, event, true));
    handle.addEventListener('pointercancel', event => finish(event.pointerId, event, false));
    handle.addEventListener('lostpointercapture', event => finish(event.pointerId, event, false));

    handle.addEventListener('touchstart', event => {
      if (active || event.touches.length !== 1) return;
      event.preventDefault();
      event.stopPropagation();
      const touch = event.changedTouches[0];
      start('touch:' + touch.identifier, touch);
    }, { passive: false });
    function trackTouch(event, action) {
      for (const touch of event.changedTouches) {
        const id = 'touch:' + touch.identifier;
        if (active?.id !== id) continue;
        event.preventDefault();
        event.stopPropagation();
        action(id, touch);
        break;
      }
    }
    handle.addEventListener('touchmove', event => trackTouch(event, move), { passive: false });
    handle.addEventListener('touchend', event => trackTouch(event, (id, touch) => finish(id, touch, true)), { passive: false });
    handle.addEventListener('touchcancel', event => trackTouch(event, (id, touch) => finish(id, touch, false)), { passive: false });
  }

  window.bindPetiteWidgetGesture = pointer;

  let activeBannerWindow;
  window.openPetiteBannerWindow = (anchor, titleText, content, onClose) => {
    if (activeBannerWindow?.anchor === anchor) return activeBannerWindow;
    activeBannerWindow?.close();
    const panel = document.createElement('section');
    panel.className = 'widget-settings banner-widget-settings';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', titleText);
    const heading = document.createElement('header');
    heading.className = 'widget-settings-header';
    const title = document.createElement('h3');
    title.textContent = titleText;
    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'widget-settings-close';
    closeButton.textContent = '×';
    closeButton.setAttribute('aria-label', document.documentElement.lang === 'ja' ? '閉じる' : '닫기');
    const grip = document.createElement('div');
    grip.className = 'widget-settings-grip';
    heading.append(title, closeButton);
    content.classList.add('widget-settings-fields');
    panel.append(grip, heading, content);
    const popover = typeof panel.showPopover === 'function';
    if (popover) panel.setAttribute('popover', 'manual');

    let pinned, frame, moving=false;
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    function position(left, top) {
      const width = panel.offsetWidth, height = panel.offsetHeight;
      const x = clamp(left, 8, document.documentElement.clientWidth - width - 8);
      const y = clamp(top, 8, innerHeight - height - 8);
      panel.style.setProperty('--widget-settings-x', x + 'px');
      panel.style.setProperty('--widget-settings-y', y + 'px');
      return { x, y };
    }
    function place() {
      if (!anchor.isConnected || !anchor.getClientRects().length) return close();
      if(moving)return;
      if (pinned) { pinned = position(pinned.x, pinned.y); return; }
      const rect = anchor.getBoundingClientRect();
      const side = rect.right + panel.offsetWidth + 16 <= document.documentElement.clientWidth;
      const below = rect.bottom + panel.offsetHeight + 12 <= innerHeight;
      position(side ? rect.right + 8 : rect.right - panel.offsetWidth,
        side ? rect.top : below ? rect.bottom + 8 : rect.top - panel.offsetHeight - 8);
    }
    function schedule() {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; place(); });
    }
    function outside(event) {
      if (panel.contains(event.target) || event.target.closest('dialog,[popover],button,input,select,textarea,a,label')) return;
      close();
    }
    function escape(event) {
      if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
      event.preventDefault();
      close();
    }
    function close() {
      if (activeBannerWindow?.anchor !== anchor) return;
      activeBannerWindow = null;
      window.removeEventListener('scroll', schedule, true);
      window.removeEventListener('resize', schedule);
      document.removeEventListener('click', outside, true);
      document.removeEventListener('keydown', escape);
      observer.disconnect();
      sizeObserver?.disconnect();
      cancelAnimationFrame(frame);
      panel.remove();
      onClose();
    }
    function bind(handle, horizontal, vertical) {
      pointer(handle, point => {
        const box=panel.getBoundingClientRect();
        moving=true;panel.classList.add('is-dragging');
        pinned=position(box.left,box.top);
        return {x:point.clientX,y:point.clientY,box};
      },
        (gesture, point) => {
          const { box } = gesture;
          const dx = point.clientX - gesture.x, dy = point.clientY - gesture.y;
          if (horizontal) panel.style.setProperty('--widget-settings-width',
            clamp(box.width + dx * horizontal, 168, document.documentElement.clientWidth - 16) + 'px');
          if (vertical) panel.style.setProperty('--widget-settings-height',
            clamp(box.height + dy * vertical, 104, innerHeight - 16) + 'px');
          pinned = !horizontal && !vertical
            ? position(box.left + dx, box.top + dy)
            : position(horizontal < 0 ? box.right - panel.offsetWidth : box.left,
              vertical < 0 ? box.bottom - panel.offsetHeight : box.top);
        }, () => {moving=false;panel.classList.remove('is-dragging');});
    }
    bind(grip, 0, 0);
    title.style.touchAction='none';bind(title,0,0);
    for (const [edge, x, y] of [['n',0,-1],['ne',1,-1],['e',1,0],['se',1,1],['s',0,1],['sw',-1,1],['w',-1,0],['nw',-1,-1]]) {
      const handle = document.createElement('span');
      handle.className = 'widget-settings-edge widget-settings-edge-' + edge;
      handle.setAttribute('aria-hidden', 'true');
      panel.append(handle);
      bind(handle, x, y);
    }
    closeButton.onclick = close;
    const observer = new MutationObserver(schedule);
    observer.observe(anchor.parentElement, { attributes: true, attributeFilter: ['hidden','class'], childList: true });
    observer.observe(document.querySelector('#app'), { attributes: true, attributeFilter: ['hidden'] });
    const sizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
    activeBannerWindow = { anchor, close };
    document.querySelector('#app').append(panel);
    if (popover) panel.showPopover();
    sizeObserver?.observe(panel);
    sizeObserver?.observe(anchor);
    place();
    if (!panel.isConnected) return null;
    window.addEventListener('scroll', schedule, { capture: true, passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    document.addEventListener('click', outside, true);
    document.addEventListener('keydown', escape);
    closeButton.focus({ preventScroll: true });
    return activeBannerWindow;
  };

  window.mountPetiteWidgets = (wrap, { calendar, recent, makeCalendar, makeRecent, addPhoto, dockHost, rows, account, scope, ja, pairButton, pairPage = false }) => {
    const t = (ko, jp) => ja ? jp : ko;
    const el = (tag, text = '', className = '') => {
      const item = document.createElement(tag);
      item.textContent = text;
      item.className = className;
      return item;
    };
    const button = (text, action) => {
      const item = el('button', text);
      item.type = 'button';
      item.addEventListener('click', action);
      return item;
    };
    const key = 'petite-home-widgets-v1:' + account + ':' + scope;
    const ids = ['calendar', 'recent', 'memo', 'favorites', 'anniversary', 'random','clock','today','countdown','yearProgress','quote','weather'];
    const titles = {
      calendar: t('달력', 'カレンダー'),
      recent: t('최근 추가한 페어', '最近追加したペア'),
      memo: t('한 줄 메모', 'ひとことメモ'),
      favorites: t('즐겨찾기', 'お気に入り'),
      anniversary: t('다가오는 기념일', 'もうすぐの記念日'),
      random: t('랜덤 페어', 'ランダムペア'),
      clock:t('디지털 시계','デジタル時計'),today:t('오늘 날짜','今日の日付'),countdown:t('디데이','カウントダウン'),yearProgress:t('올해의 진행률','今年の進捗'),quote:t('문구·한마디','ひとこと'),weather:t('날씨','天気')
    };
    const defaults = { order: ids, visible: pairPage ? ['calendar', 'memo'] : ids.slice(0, 2), sizes: {}, tones: {}, effects: {}, appearances: {}, calendarThemes: [], calendarPhotoOptions: {}, motion: {}, placements: {}, position: 'after', memo: '', instances: {}, memos: {}, calendarPhotos: {}, widgetTitles:{}, widgetContent:{}, widgetMedia:{}, customWidgetFonts:[] };
    let state = { ...defaults };
    if (account) {
      try { state = { ...defaults, ...JSON.parse(localStorage.getItem(key) || '{}') }; } catch {}
    }
    const fontLibraryKey='petite-widget-font-library:'+account;
    if(account)try{const shared=JSON.parse(localStorage.getItem(fontLibraryKey)||'[]');if(Array.isArray(shared))state.customWidgetFonts=shared}catch{}
    const typeOf = id => state.instances[id] || id;
    state.instances = Object.fromEntries(Object.entries(state.instances || {}).filter(([id,type])=>id.startsWith(type+':')&&ids.includes(type)));
    state.order = [...new Set([...state.order.filter(id => ids.includes(typeOf(id))), ...ids, ...Object.keys(state.instances)])];
    state.visible = state.visible.filter(id=>state.order.includes(id));
    const status = el('p', '', 'widget-status');
    status.setAttribute('role', 'status');
    function save() {
      try {
        localStorage.setItem(key, JSON.stringify(state));
        status.textContent = '';
      } catch {
        status.textContent = t('이 브라우저에 설정을 저장할 수 없어.', '設定をこのブラウザーに保存できません。');
      }
    }

    const liveTypes=['clock','today','countdown','yearProgress','quote','weather'];
    const clockFaces=[['airy','에어리','エアリー'],['editorial','에디토리얼','エディトリアル'],['bubble','말랑 캔디','キャンディ'],['retro','레트로 라벨','レトロラベル'],['minimal','미니멀','ミニマル'],['mono','모노','等幅'],['soft','기본','標準'],['round','말랑','丸文字'],['segment','레트로 LCD','レトロLCD'],['led','LED','LED'],['matrix','도트 매트릭스','ドット'],['flip','플립 카드','フリップ'],['thin','슬림','スリム'],['bold','볼드','太字'],['stack','세로 스택','縦型'],['hand','손글씨','手書き']];
    const segmentMap=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
    const matrixMap=['01110/10001/10011/10101/11001/10001/01110','00100/01100/00100/00100/00100/00100/01110','01110/10001/00001/00010/00100/01000/11111','11110/00001/00001/01110/00001/00001/11110','00010/00110/01010/10010/11111/00010/00010','11111/10000/10000/11110/00001/00001/11110','01110/10000/10000/11110/10001/10001/01110','11111/00001/00010/00100/01000/01000/01000','01110/10001/10001/01110/10001/10001/01110','01110/10001/10001/01111/00001/00001/01110'];
    function clockArtwork(value,time,face,config={}){
      const sig=[time,face,config.ghost!==false,config.colonBlink===true].join('|');
      if(value.dataset.clockSignature===sig)return;
      value.dataset.clockSignature=sig;value.setAttribute('aria-label',time);value.replaceChildren();
      if(face==='retro'||face==='bubble'){for(const ch of time)value.append(el('span',ch,ch===':'?'petite-clock-punct':'petite-clock-character'));return}if(!['segment','led','matrix','flip','stack'].includes(face)){value.textContent=time;return}
      if(face==='stack'){for(const part of time.split(':'))value.append(el('span',part,'petite-clock-stack-part'));return}
      if(face==='flip'){for(const ch of time){value.append(el('span',ch,ch===':'?'petite-clock-colon':'petite-clock-tile'))}return}
      const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
      const isDots=face==='matrix',digitW=isDots?26:32,colonW=12,H=isDots?36:56;
      let x=0;
      function shape(tag,attrs,on){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);n.setAttribute('fill','currentColor');n.setAttribute('opacity',on?'1':config.ghost===false?'0':'.10');svg.append(n)}
      const polys={a:'7,3 25,3 27,5 25,7 7,7 5,5',b:'27,9 29,7 31,9 31,24 29,26 27,24',c:'27,32 29,30 31,32 31,47 29,49 27,47',d:'7,49 25,49 27,51 25,53 7,53 5,51',e:'1,32 3,30 5,32 5,47 3,49 1,47',f:'1,9 3,7 5,9 5,24 3,26 1,24',g:'7,26 25,26 27,28 25,30 7,30 5,28'};
      for(const ch of time){
       if(ch===':'){for(const yy of [H*.36,H*.66])shape('circle',{cx:x+colonW/2,cy:yy,r:2.1},true);x+=colonW;continue}
       if(!/^\d$/.test(ch))continue;
       if(isDots){matrixMap[Number(ch)].split('/').forEach((row,y)=>[...row].forEach((bit,j)=>shape('circle',{cx:x+2+j*5,cy:3+y*5,r:1.45},bit==='1')))}
       else for(const [k,points] of Object.entries(polys))shape('polygon',{points:points.split(' ').map(p=>{const [px,py]=p.split(',').map(Number);return (px+x)+','+py}).join(' ')},segmentMap[Number(ch)].includes(k));
       x+=digitW+5;
      }
      svg.setAttribute('viewBox','0 0 '+Math.max(1,x-5)+' '+H);svg.setAttribute('aria-hidden','true');svg.classList.add('petite-clock-vector');value.append(svg);
    }
    const weatherCache=window.petiteWeatherCache||(window.petiteWeatherCache=new Map());
    // Weather art is original inline SVG; no emoji, external images or layout mutations.
    function weatherDescription(w){
      const c=Number(w.weather_code),day=Number(w.is_day)===1,wind=Number(w.wind_speed_10m)||0,gust=Number(w.wind_gusts_10m)||0;
      if(wind>=89||gust>=118)return ['gale',t('태풍급 강풍','台風級の強風')];
      if(c>=95)return ['thunder',t('뇌우','雷雨')];
      if((c>=71&&c<=77)||c===85||c===86)return ['snow',t('눈','雪')];
      if(c>=51&&c<=82)return [wind>=39||gust>=62?'storm':'rain',t('비','雨')+(wind>=39||gust>=62?t(' · 강풍','・強風'):'')];
      if(wind>=39||gust>=62)return ['wind',t('강풍','強風')];
      if(c===0)return [day?'sun':'moon',t('맑음','晴れ')];
      if(c===1||c===2)return [day?'partly':'partlyNight',t('구름 조금','晴れ時々曇り')];
      if(c===3)return ['cloud',t('흐림','曇り')];
      if(c===45||c===48)return ['fog',t('안개','霧')];
      return ['unknown',t('날씨 정보 없음','天気情報なし')];
    }
    const cloudArt='<path d="M17 39c-6 0-10-4-10-9s4-9 9-9c1-8 7-13 14-13 8 0 13 5 15 12 7-1 12 3 12 9s-5 10-11 10Z" fill="#e5eaf3" stroke="#929fb9" stroke-width="1.5"/><path d="M15 28c1-3 3-4 6-4" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none"/>';
    const sunArt='<g stroke="#e8b65a" stroke-width="2.5" stroke-linecap="round"><path d="M32 3v5m0 48v5M3 32h5m48 0h5M11 11l4 4m34 34 4 4m0-42-4 4M15 49l-4 4"/></g><circle cx="32" cy="32" r="17" fill="#ffda89" stroke="#e8b65a" stroke-width="1.5"/><path d="M22 26c2-5 7-7 11-7" fill="none" stroke="#fff1c5" stroke-width="3" stroke-linecap="round"/>';
    const moonArt='<path d="M42 8C22 8 12 22 17 39s26 24 40 7C37 51 25 29 42 8Z" fill="#f7dea4" stroke="#c4a46e" stroke-width="1.6"/><path d="m48 7 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#b8a7d6"/><circle cx="57" cy="25" r="2" fill="#b8a7d6"/>';
    const windArt='<g fill="none" stroke="#87aeb6" stroke-width="3" stroke-linecap="round"><path d="M5 22h35c12 0 12-13 2-13-4 0-6 2-7 5M4 34h49c10 0 10 13 0 13-4 0-6-3-6-5M12 45h20c9 0 9 11 0 11"/></g><path d="M15 11q9-6 13 1-8 8-13-1Z" fill="#b9cbb0"/>';
    const iconArt={sun:sunArt,moon:moonArt,cloud:'<g opacity=".48" transform="translate(8 -4) scale(.76)">'+cloudArt+'</g><g transform="translate(0 9)">'+cloudArt+'</g>',partly:'<g transform="translate(0 -3) scale(.63)">'+sunArt+'</g><g transform="translate(4 15) scale(.91)">'+cloudArt+'</g>',partlyNight:'<g transform="translate(0 -4) scale(.72)">'+moonArt+'</g><g transform="translate(4 15) scale(.91)">'+cloudArt+'</g>',rain:cloudArt+'<path d="m18 45-5 10m19-10-5 10m19-10-5 10" stroke="#80afd2" stroke-width="3.5" stroke-linecap="round"/>',snow:cloudArt+'<g stroke="#9dbdd8" stroke-width="1.8" stroke-linecap="round"><path d="M19 44v13m-6-6h12m-10-4 8 8m0-8-8 8M43 44v13m-6-6h12m-10-4 8 8m0-8-8 8"/></g>',thunder:cloudArt+'<path d="m32 38-9 13h9l-3 11 16-18H34l4-6Z" fill="#f2c56d" stroke="#caa15d" stroke-width="1.2"/><path d="m16 44-4 9m39-9-4 9" stroke="#80afd2" stroke-width="2.7" stroke-linecap="round"/>',wind:windArt,storm:'<g transform="translate(0 -3) scale(.9)">'+cloudArt+'</g><g stroke="#83a6be" stroke-width="2.8" stroke-linecap="round"><path d="m19 37-10 9m22-8-10 9m22-8-10 9M5 55h33m7-7h12"/></g>',gale:'<g fill="none" stroke="#8495b9" stroke-width="3.2" stroke-linecap="round"><path d="M5 32c5-15 19-23 34-18 11 4 15 18 6 26-7 7-18 4-19-4-1-6 6-9 9-4M59 32c-5 15-19 23-34 18-11-4-15-18-6-26 7-7 18-4 19 4"/></g><circle cx="32" cy="32" r="2.5" fill="#a9b7cb"/>',fog:cloudArt+'<path d="M8 45h45M15 52h39M8 59h30" stroke="#aab8c5" stroke-width="2.6" stroke-linecap="round"/>',unknown:'<circle cx="32" cy="32" r="19" fill="none" stroke="#aab2bf" stroke-width="2" stroke-dasharray="3 5"/><path d="M25 32h14" stroke="#aab2bf" stroke-width="2.5" stroke-linecap="round"/>'};
    function installWeatherStyle(){
      if(document.getElementById('petite-weather-art-v58'))return;
      const style=document.createElement('style');style.id='petite-weather-art-v58';style.textContent=`
body #app #detail .pair-summary>#heading{display:none!important}
body #app .widget-live-card[data-live-type=clock]{text-align:center!important}
body #app .widget-live-card[data-live-type=clock]:not(:has(>.widget-common-photo:not([hidden]))){display:grid!important;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(min-content,1fr) auto minmax(min-content,1fr);align-items:center;justify-items:center;gap:3px!important}
body #app .widget-live-card[data-live-type=clock]>h3{grid-row:1;align-self:end;margin:0!important;text-align:center!important;width:100%}
body #app .widget-live-card[data-live-type=clock]>.widget-live-value{grid-row:2;align-self:center;justify-self:center;display:flex;align-items:center;justify-content:center;width:100%;min-width:0;margin:0!important;text-align:center!important;line-height:1.1!important;font-weight:350!important;font-size:calc(clamp(10px,10.7cqi,60px) * var(--widget-font-factor,1));letter-spacing:0!important;font-variant-numeric:tabular-nums}
body #app .widget-live-card[data-live-type=clock]>.widget-live-caption{grid-row:3;align-self:start;margin:0!important;text-align:center!important;width:100%}
body #app .widget-live-card[data-live-type=clock][data-clock-font=stack]>.widget-live-value{font-size:calc(clamp(14px,16cqi,60px) * var(--widget-font-factor,1));flex-direction:column}
body #app .widget-live-card[data-live-type=clock][data-clock-font=bold]>.widget-live-value{font-weight:650!important}
body #app .widget-live-card[data-live-type=clock][data-clock-font=thin]>.widget-live-value{font-weight:300!important}
body #app .widget-live-card[data-live-type=clock] .petite-clock-vector{width:90%;height:auto;max-height:94px;margin:auto}
body #app .petite-clock-face-sample .widget-live-value{font-weight:350;text-align:center}
body #app .widget-live-card[data-live-type=clock]>.widget-live-value{font-size:calc(clamp(10px,9.8cqi,55px) * var(--widget-font-factor,1))!important}
body #app :is(.widget-live-card,.petite-clock-face-sample)[data-clock-font=airy] .widget-live-value{font-family:'Outfit','Helvetica Neue',sans-serif!important;font-weight:250!important;letter-spacing:.075em!important}
body #app :is(.widget-live-card,.petite-clock-face-sample)[data-clock-font=editorial] .widget-live-value{font-family:'Gowun Dodum','Helvetica Neue',sans-serif!important;font-weight:400!important;letter-spacing:.12em!important}
body #app :is(.widget-live-card,.petite-clock-face-sample)[data-clock-font=minimal] .widget-live-value{font-family:'Helvetica Neue',system-ui,sans-serif!important;font-weight:300!important;letter-spacing:-.045em!important}
body #app :is(.widget-live-card,.petite-clock-face-sample)[data-clock-font=bubble] .widget-live-value{display:flex;justify-content:center;gap:.06em;font-family:ui-rounded,'Arial Rounded MT Bold',sans-serif!important;font-weight:450!important}
body #app [data-clock-font=bubble] .petite-clock-character{display:inline-block;min-width:.65em;background:color-mix(in srgb,var(--widget-accent,var(--ui-accent,#c3a5bd)) 12%,transparent);border-radius:.35em;padding:.1em .06em}
body #app :is(.widget-live-card,.petite-clock-face-sample)[data-clock-font=retro] .widget-live-value{display:flex;justify-content:center;gap:.04em;font-family:ui-monospace,monospace!important;font-weight:350!important}
body #app [data-clock-font=retro] .petite-clock-character{min-width:.65em;border:1px solid color-mix(in srgb,currentColor 24%,transparent);border-radius:3px;padding:.08em .03em}
body #app .widget-live-card[data-live-type=clock][data-clock-font=stack]>.widget-live-value{font-size:calc(clamp(14px,16cqi,60px) * var(--widget-font-factor,1))!important}

body #app .petite-random-controls{display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0}
body #app .petite-random-controls select,.petite-random-controls select{width:auto!important;max-width:100%;min-width:0;font-size:12px!important;padding:5px 8px!important;margin:0!important}
body #app .petite-random-controls input[type=color],.petite-random-controls input[type=color]{width:35px!important;height:32px!important;padding:2px!important;margin:0!important}
.petite-random-controls input[hidden]{display:none!important}

body #app #detail .pair-summary:has(>#pairCover:empty):not(:has(#pairStage img:not([hidden]))){display:none!important}
body #app [data-live-type=weather] .widget-live-value{display:flex;align-items:center;justify-content:center;gap:.17em;white-space:nowrap;position:relative;z-index:2;line-height:1.1}
body #app [data-live-type=weather] .petite-weather-icon{width:1.35em;height:1.35em;flex:0 0 auto;overflow:visible}
body #app [data-live-type=weather]{isolation:isolate;position:relative;overflow:hidden}
body #app [data-live-type=weather]>.petite-weather-fx{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:1;border-radius:inherit}
body #app [data-live-type=weather]>:is(h3,.widget-live-caption,.petite-weather-credit){position:relative;z-index:2}
.petite-weather-fx i{position:absolute;display:block;pointer-events:none;left:var(--x);top:var(--y);width:var(--s);height:var(--s);opacity:0;animation-delay:var(--d)!important;animation-duration:var(--t)!important}
.petite-weather-fx[data-weather-fx=rain] i,.petite-weather-fx[data-weather-fx=storm] i,.petite-weather-fx[data-weather-fx=thunder] i,.petite-weather-fx[data-weather-fx=gale] i{width:1.4px;height:calc(var(--s)*5);border-radius:2px;background:linear-gradient(transparent,#80afd2);animation:pwRain linear infinite}
.petite-weather-fx[data-weather-fx=storm] i,.petite-weather-fx[data-weather-fx=gale] i{animation-name:pwStorm}
.petite-weather-fx[data-weather-fx=snow] i{background:#e4f2ff;border:1px solid #a6c5df;border-radius:50%;animation:pwSnow linear infinite}
.petite-weather-fx[data-weather-fx=wind] i{height:1.5px;width:calc(var(--s)*7);border-radius:10px;background:linear-gradient(90deg,transparent,#92b9c1,transparent);animation:pwWind linear infinite}
.petite-weather-fx:is([data-weather-fx=sun],[data-weather-fx=partly]){background:radial-gradient(ellipse at 96% 0%,#ffe1a341,transparent 65%);animation:pwLight 7s ease-in-out infinite alternate}
.petite-weather-fx:is([data-weather-fx=sun],[data-weather-fx=partly],[data-weather-fx=moon],[data-weather-fx=partlyNight]) i{background:#e9c476;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:pwTwinkle ease-in-out infinite}
.petite-weather-fx:is([data-weather-fx=moon],[data-weather-fx=partlyNight]) i{background:#b2a8d9}
.petite-weather-fx:is([data-weather-fx=cloud],[data-weather-fx=fog]) i{width:calc(var(--s)*14);height:calc(var(--s)*4);border-radius:50%;background:#c5d1df;filter:blur(6px);animation:pwCloud ease-in-out infinite}
.petite-weather-fx[data-weather-fx=thunder]{background:linear-gradient(120deg,#bcc8dc20,transparent);animation:pwThunder 11s linear infinite}
.petite-weather-fx[data-weather-fx=gale]::after{content:'';position:absolute;right:-35px;top:-30px;width:100px;height:100px;border:2px dashed #a5b7cb55;border-radius:50%;animation:pwSpin 9s linear infinite}
@keyframes pwRain{0%{transform:translate(25px,-80px) rotate(19deg);opacity:0}15%,70%{opacity:.45}100%{transform:translate(-65px,680px) rotate(19deg);opacity:0}}
@keyframes pwStorm{0%{transform:translate(130px,-90px) rotate(55deg);opacity:0}15%,65%{opacity:.5}100%{transform:translate(-300px,680px) rotate(55deg);opacity:0}}
@keyframes pwSnow{0%{transform:translate(0,-55px);opacity:0}15%,75%{opacity:.66}100%{transform:translate(35px,680px);opacity:0}}
@keyframes pwWind{0%{transform:translateX(-120px);opacity:0}25%,60%{opacity:.48}100%{transform:translateX(800px);opacity:0}}
@keyframes pwLight{from{opacity:.45}to{opacity:1}}
@keyframes pwTwinkle{0%,100%{opacity:0;transform:scale(.55)}45%{opacity:.65;transform:scale(1)}}
@keyframes pwCloud{0%{transform:translateX(-70px);opacity:0}35%,65%{opacity:.27}100%{transform:translateX(160px);opacity:0}}
@keyframes pwThunder{0%,90%,100%{opacity:.2}92%{opacity:.65}95%{opacity:.25}}
@keyframes pwSpin{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.petite-weather-fx,.petite-weather-fx i,.petite-weather-fx::after{animation:none!important}.petite-weather-fx i{opacity:.18}}
`;document.head.append(style);
    }
    function paintWeatherArt(card,value,kind,temperature,enabled){
      installWeatherStyle();
      const signature=kind+'|'+temperature;
      if(value.dataset.weatherSignature!==signature){
        value.dataset.weatherSignature=signature;value.replaceChildren();
        const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 64 64');icon.setAttribute('aria-hidden','true');icon.classList.add('petite-weather-icon');icon.innerHTML=iconArt[kind]||iconArt.unknown;
        value.append(icon,el('span',temperature,'petite-weather-temperature'));
      }
      let layer=card.querySelector(':scope > .petite-weather-fx');
      if(!enabled||kind==='unknown'){layer?.remove();return}
      if(layer?.dataset.weatherFx===kind)return;
      layer?.remove();layer=el('div','','petite-weather-fx');layer.dataset.weatherFx=kind;layer.setAttribute('aria-hidden','true');
      const n=['rain','storm','thunder','gale'].includes(kind)?23:kind==='snow'?18:kind==='wind'?12:10;
      for(let i=0;i<n;i++){const p=el('i');p.style.setProperty('--x',((i*47+13)%101)+'%');p.style.setProperty('--y',((i*29+7)%100)+'%');p.style.setProperty('--s',(3+i%5)+'px');p.style.setProperty('--d',(-i*.73)+'s');p.style.setProperty('--t',(['rain','storm','gale','thunder'].includes(kind)?1.7+i%4*.25:kind==='snow'?9+i%5:5+i%5)+'s');layer.append(p)}
      card.prepend(layer);
    }
    installWeatherStyle();
    function requestWeather(place){
      const k=place.latitude.toFixed(3)+','+place.longitude.toFixed(3),now=Date.now();
      let entry=weatherCache.get(k);
      if(entry&&(entry.pending||now-entry.at<600000))return entry;
      entry={at:now,pending:true,data:entry?.data||null};weatherCache.set(k,entry);
      const q=new URLSearchParams({latitude:String(place.latitude),longitude:String(place.longitude),current:'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_gusts_10m',daily:'temperature_2m_max,temperature_2m_min',timezone:'auto',forecast_days:'1'});
      fetch('https://api.open-meteo.com/v1/forecast?'+q,{signal:AbortSignal.timeout(12000)}).then(r=>{if(!r.ok)throw Error('weather');return r.json()}).then(d=>{if(!Number.isFinite(d.current?.temperature_2m))throw Error('weather');entry.data=d;entry.error=false}).catch(()=>{entry.error=true}).finally(()=>{entry.pending=false;entry.at=Date.now();if(wrap.isConnected)for(const id of state.visible)if(typeOf(id)==='weather')paintLive(id)});
      return entry;
    }
    function makeLive(type){
      const card=el('section','','archive-home-widget widget-live-card');
      card.dataset.liveType=type;
      card.append(el('h3',titles[type]),el('div','','widget-live-value'),el('p','','widget-live-caption'));
      if(type==='weather'){const credit=el('a','Open-Meteo','petite-weather-credit');credit.href='https://open-meteo.com/';credit.target='_blank';credit.rel='noopener noreferrer';card.append(credit)}
      if(type==='yearProgress'){const track=el('div','','widget-live-track');track.append(el('span'));card.append(track)}
      return card;
    }
    function paintTitle(id,card){
      const title=card.querySelector('h3');if(!title)return;
      const config=state.widgetTitles[id]||{};
      title.textContent=typeof config.text==='string'?config.text:titles[id];
      title.hidden=config.visible===false||title.textContent==='';
      if(typeOf(id)==='calendar')card.petiteCalendarOrder?.();
    }
    function paintLive(id,now=new Date()){
      const type=typeOf(id),card=sections[id];
      if(!liveTypes.includes(type)||!card)return;
      const config=state.widgetContent[id]||{},value=card.querySelector('.widget-live-value'),caption=card.querySelector('.widget-live-caption');
      let main='',sub='',weatherKind='unknown';
      const locale=ja?'ja-JP':'ko-KR';
      if(type==='clock'){
        const h=now.getHours(),pad=n=>String(n).padStart(2,'0');
        main=pad(config.hour12?(h%12||12):h)+':'+pad(now.getMinutes())+(config.seconds===false?'':':'+pad(now.getSeconds()));
        sub=[config.hour12?(h<12?'AM':'PM'):'',config.date===false?'':new Intl.DateTimeFormat(locale,{month:'long',day:'numeric',weekday:'short'}).format(now)].filter(Boolean).join(' · ');
        card.dataset.clockFont=config.font||'airy';card.dataset.clockBlink=String(config.colonBlink===true);
      }else if(type==='weather'){
        const place=config.place;
        if(!place||!Number.isFinite(place.latitude)||!Number.isFinite(place.longitude)){main='—°';sub=t('도시를 설정해 줘','都市を設定してください')}
        else{const entry=requestWeather(place),d=entry.data;
          if(d){const w=d.current,[kind,label]=weatherDescription(w);weatherKind=kind;main=Math.round(w.temperature_2m)+'°';sub=[place.name,label,config.highLow===false||!Number.isFinite(d.daily?.temperature_2m_max?.[0])||!Number.isFinite(d.daily?.temperature_2m_min?.[0])?'':'↑'+Math.round(d.daily.temperature_2m_max[0])+'°  ↓'+Math.round(d.daily.temperature_2m_min[0])+'°',config.humidity&&Number.isFinite(w.relative_humidity_2m)?t('습도 ','湿度 ')+w.relative_humidity_2m+'%':'',entry.error?t('갱신 실패','更新失敗'):''].filter(Boolean).join(' · ')}
          else{main='—°';sub=place.name+' · '+(entry.error?t('날씨를 불러오지 못했어','取得できませんでした'):t('불러오는 중','読込中'))}
        }
      }else if(type==='today'){
        main=new Intl.DateTimeFormat(locale,{month:'long',day:'numeric'}).format(now);
        sub=new Intl.DateTimeFormat(locale,{year:'numeric',weekday:'long'}).format(now);
      }else if(type==='countdown'){
        const date=String(config.target||'');
        if(/^\d{4}-\d{2}-\d{2}$/.test(date)){
          const [y,m,d]=date.split('-').map(Number);
          const days=Math.round((Date.UTC(y,m-1,d)-Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/86400000);
          main=days===0?'D-DAY':days>0?'D-'+days:'D+'+(-days);
          sub=config.caption||date;
        }else{main='D-?';sub=t('날짜를 설정해 줘','日付を設定してください')}
      }else if(type==='yearProgress'){
        const start=new Date(now.getFullYear(),0,1),end=new Date(now.getFullYear()+1,0,1),pct=Math.max(0,Math.min(100,(now-start)/(end-start)*100));
        main=pct.toFixed(1)+'%';sub=String(now.getFullYear());
        card.querySelector('.widget-live-track span').style.width=pct+'%';
      }else{
        main=config.text??t('좋아하는 문장을 적어 봐.','好きな言葉を書いてみよう。');sub=config.caption||'';
        card.dataset.quoteAlign=config.align||'center';
      }
      if(type==='clock')clockArtwork(value,main,config.font||'airy',config);else if(type==='weather')paintWeatherArt(card,value,weatherKind,main,config.autoWeatherEffect!==false);else if(value.textContent!==main)value.textContent=main;
      if(caption.textContent!==sub)caption.textContent=sub;
      caption.hidden=!sub;
    }
    function createSections() {
    const memo = el('section', '', 'archive-home-widget');
    const memoText = el('p', '', 'widget-memo-text');
    memo.append(el('h3', titles.memo), memoText);
    const favorites = el('section', '', 'archive-home-widget');
    favorites.append(el('h3', titles.favorites));
    const starred = rows.filter(pair => pair.theme?.favorite).slice(0, 5);
    for (const pair of starred) favorites.append(pairButton(pair));
    if (!starred.length) favorites.append(el('p', t('즐겨찾기한 페어가 없어.', 'お気に入りのペアはまだありません。')));
    const anniversary = el('section', '', 'archive-home-widget');
    anniversary.append(el('h3', titles.anniversary));
    const today = new Date();
    const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const upcoming = rows.flatMap(pair => {
      const config = pair.theme?.petiteDecor;
      const date = config?.dday;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return [];
      const [startYear, month, day] = date.split('-').map(Number);
      const original = Date.UTC(startYear, month - 1, day);
      if (new Date(original).getUTCDate() !== day) return [];
      let year = Math.max(startYear, today.getFullYear());
      while (Date.UTC(year, month - 1, day) < todayUtc || new Date(Date.UTC(year, month - 1, day)).getUTCDate() !== day) year++;
      return [{ pair, label: config.ddayName || pair.title, days: (Date.UTC(year, month - 1, day) - todayUtc) / 86400000 }];
    }).sort((a, b) => a.days - b.days).slice(0, 3);
    for (const { pair, label, days } of upcoming) {
      const link = pairButton(pair);
      link.textContent = label;
      link.append(el('span', days ? 'D-' + days : 'D-DAY', 'widget-dday'));
      anniversary.append(link);
    }
    if (!upcoming.length) anniversary.append(el('p', t('등록된 페어 기념일이 없어.', '登録された記念日がありません。')));

    const random = el('section', '', 'archive-home-widget');
    const drawResult = el('div', '', 'widget-random-result');
    drawResult.setAttribute('aria-live', 'polite');
    let previousPair;
    const pick = button(t('한 페어 뽑기', 'ペアを引く'), () => {
      const choices = rows.length > 1 ? rows.filter(pair => pair !== previousPair) : rows;
      previousPair = choices[Math.floor(Math.random() * choices.length)];
      drawResult.replaceChildren(pairButton(previousPair));
      play(drawResult, 'float');
    });
    pick.disabled = !rows.length;
    random.append(el('h3', titles.random), pick, drawResult);
    if (!rows.length) random.append(el('p', t('아직 등록된 페어가 없어.', 'まだペアがありません。')));
    return { memo, favorites, anniversary, random, ...Object.fromEntries(liveTypes.map(type=>[type,makeLive(type)])) };
    }
    const sections = { calendar, recent, ...createSections() };
    function createInstance(id,type){
      const card=type==='calendar'?makeCalendar():type==='recent'?makeRecent():liveTypes.includes(type)?makeLive(type):createSections()[type];
      sections[id]=card;
      titles[id]=titles[type];
      return card;
    }
    for(const [id,type] of Object.entries(state.instances))createInstance(id,type);
    const deck = el('div', '', 'widget-deck');
    const toolbar = el('div', '', 'widget-toolbar');
    const tools = el('div', '', 'widget-tools');
    const settings = el('div', '', 'widget-settings');
    const settingsId = 'petite-widget-settings-heading';
    settings.setAttribute('role', 'dialog');
    settings.setAttribute('aria-labelledby', settingsId);
    settings.hidden = true;
    const hasPopover = typeof settings.showPopover === 'function';
    if (hasPopover) settings.setAttribute('popover', 'manual');
    let settingsPage = 'design';
    let settingsOpen = false;
    const settingsVisible = () => settingsOpen && settings.style.visibility !== 'hidden';
    let settingsFrame = 0;
    let settingsPositionOverride;
    let settingsDrag;
    let settingsObserver;
    const scheduleSettingsPosition = () => {
      if (!settingsOpen || settingsFrame) return;
      settingsFrame = requestAnimationFrame(() => {
        settingsFrame = 0;
        placeSettings();
      });
    };
    function stopFollowingSettings() {
      window.removeEventListener('scroll', scheduleSettingsPosition, true);
      window.removeEventListener('resize', scheduleSettingsPosition);
      document.removeEventListener('click', dismissSettingsOutside, true);
      cancelAnimationFrame(settingsFrame);
      settingsFrame = 0;
      settingsObserver?.disconnect();
      settingsObserver = null;
    }
    function dismissSettingsOutside(event) {
      if (!settingsOpen || !settings.isConnected || settings.contains(event.target)) return;
      if (event.target.closest('button, a, input, textarea, select, label, summary, dialog, .widget-edge, [role=button]')) return;
      closeSettings();
    }
    function followSettings() {
      document.addEventListener('click', dismissSettingsOutside, true);
      window.addEventListener('scroll', scheduleSettingsPosition, { capture: true, passive: true });
      window.addEventListener('resize', scheduleSettingsPosition, { passive: true });
      settingsObserver = new MutationObserver(() => {
        if (!settings.isConnected) stopFollowingSettings();
      });
      settingsObserver.observe(document.body, { childList: true, subtree: true });
    }
    function closeSettings() {
      if (!settingsOpen) return;
      settingsOpen = false;
      stopFollowingSettings();
      settingsPositionOverride = settingsDrag = null;
      settings.classList.remove('is-dragging', 'is-resizing');
      for (const property of ['visibility', '--widget-settings-width', '--widget-settings-height']) settings.style.removeProperty(property);
      if (hasPopover) settings.hidePopover();
      settings.hidden = true;
      wrap.classList.remove('widget-settings-visible');
      selected = '';
    }
    settings.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      closeSettings();
    });
    const settingsHandle = target => target.closest('.widget-settings-edge') ||
      (!target.closest('button') && target.closest('.widget-settings-header, .widget-settings-grip'));
    function startSettingsDrag(id, x, y, edge = '') {
      const box = settings.getBoundingClientRect();
      settings.classList.add('is-dragging');
      settingsPositionOverride=paintSettingsPosition({left:box.left,top:box.top},box);
      settingsDrag = { id, startX: x, startY: y, left: box.left, top: box.top,
        width: box.width, height: box.height, edge };
    }
    function moveSettingsDrag(id, x, y) {
      if (settingsDrag?.id !== id) return;
      const { edge, startX, startY, left, top, width, height } = settingsDrag;
      const dx = x - startX, dy = y - startY;
      settings.classList.add('is-dragging');
      if (!edge) {
        settingsPositionOverride = paintSettingsPosition({ left: left + dx, top: top + dy }, settingsDrag);
        return;
      }

      settings.classList.add('is-resizing');
      const horizontal = edge.includes('w') ? -1 : edge.includes('e') ? 1 : 0;
      const vertical = edge.includes('n') ? -1 : edge.includes('s') ? 1 : 0;
      const maxWidth = Math.max(0, document.documentElement.clientWidth - 16);
      const maxHeight = Math.max(0, window.innerHeight - 16);
      const allowedWidth = horizontal < 0 ? left + width - 8 : document.documentElement.clientWidth - left - 8;
      const allowedHeight = vertical < 0 ? top + height - 8 : window.innerHeight - top - 8;
      if (horizontal) {
        const limit = Math.min(maxWidth, Math.max(width, allowedWidth));
        const value = cap(width + dx * horizontal, Math.min(168, limit), limit);
        settings.style.setProperty('--widget-settings-width', value + 'px');
      }
      if (vertical) {
        const limit = Math.min(maxHeight, Math.max(height, allowedHeight));
        const value = cap(height + dy * vertical, Math.min(104, limit), limit);
        settings.style.setProperty('--widget-settings-height', value + 'px');
      }
      const box = settings.getBoundingClientRect();
      settingsPositionOverride = paintSettingsPosition({
        left: horizontal < 0 ? left + width - box.width : left,
        top: vertical < 0 ? top + height - box.height : top
      }, box);
    }
    function endSettingsDrag(id) {
      if (settingsDrag?.id !== id) return;
      const resized = settings.classList.contains('is-resizing');
      settingsDrag = null;
      settings.classList.remove('is-dragging', 'is-resizing');
      if (resized && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        settings.animate?.([
          { boxShadow: '0 6px 24px #21182b22' }, { boxShadow: '0 12px 36px #21182b33' }
        ], { duration: 210, easing: 'ease-out' });
      }
    }
    settings.addEventListener('pointerdown', event => {
      if (event.pointerType === 'touch' || event.button !== 0) return;
      const handle = settingsHandle(event.target);
      if (!handle) return;
      event.preventDefault();
      startSettingsDrag(event.pointerId, event.clientX, event.clientY, handle.dataset.resizeEdge);
      settings.setPointerCapture(event.pointerId);
    });
    settings.addEventListener('pointermove', event => moveSettingsDrag(event.pointerId, event.clientX, event.clientY));
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      settings.addEventListener(type, event => endSettingsDrag(event.pointerId));
    }
    settings.addEventListener('touchstart', event => {
      if (event.touches.length !== 1) return;
      const handle = settingsHandle(event.target);
      if (!handle) return;
      event.preventDefault();
      const touch = event.changedTouches[0];
      startSettingsDrag('touch-' + touch.identifier, touch.clientX, touch.clientY, handle.dataset.resizeEdge);
    }, { passive: false });
    const activeSettingsTouch = event => Array.from(event.changedTouches).find(
      touch => 'touch-' + touch.identifier === settingsDrag?.id
    );
    settings.addEventListener('touchmove', event => {
      const touch = activeSettingsTouch(event);
      if (!touch) return;
      event.preventDefault();
      moveSettingsDrag('touch-' + touch.identifier, touch.clientX, touch.clientY);
    }, { passive: false });
    for (const type of ['touchend', 'touchcancel']) {
      settings.addEventListener(type, event => {
        const touch = activeSettingsTouch(event);
        if (touch) endSettingsDrag('touch-' + touch.identifier);
      });
    }

    tools.hidden = true;
    let editing = false;
    let selected = '';
    const edit = button(t('위젯 편집', 'ウィジェット編集'), () => {
      editing = !editing;
      tools.hidden = !editing;
      edit.textContent = editing ? t('완료', '完了') : t('위젯 편집', 'ウィジェット編集');
      edit.setAttribute('aria-expanded', String(editing));
      if (!editing) selected = '';
      draw();
    });
    edit.setAttribute('aria-expanded', 'false');
    edit.className = 'widget-edit-link';
    const palettes = [
      [t('벚꽃', '桜'), ['#fff2f5', '#fce5ec', '#f3c7d9', '#9c3f65', '#4b2638']],
      [t('정원', '庭'), ['#eff8f1', '#e3f2de', '#c0ddcb', '#326950', '#244234']],
      [t('새벽', '夜明け'), ['#f1f0ff', '#e9e5fb', '#cfcaef', '#6454a5', '#332950']],
      [t('살구', '杏'), ['#fff5eb', '#faead7', '#efc6a5', '#9c522e', '#503224']],
      [t('소다', 'ソーダ'), ['#eff8ff', '#d9eff8', '#bbdce8', '#286178', '#163b4c']],
      [t('체리', 'チェリー'), ['#fff3ef', '#fbe2da', '#facac0', '#9e353c', '#4f2530']],
      [t('레몬', 'レモン'), ['#fffae9', '#f6edc7', '#e4d898', '#6b5c20', '#413b24']],
      [t('라벤더', 'ラベンダー'), ['#f8f2ff', '#ede1f7', '#dfcdee', '#74518c', '#402f52']],
      [t('봄날', '春の日'), ['#fff4f6', '#f8e7ec', '#f0cad4', '#a44765', '#512c3e']],
      [t('여름 햇살', '夏の日差し'), ['#f5f9e6', '#eaf4e4', '#d7e6b9', '#446b4d', '#293f32']],
      [t('가을 산책', '秋の散歩'), ['#fff3e6', '#fbe5d6', '#efd0b6', '#934d38', '#50342e']],
      [t('겨울 첫눈', '冬の初雪'), ['#f2f7ff', '#e4edfa', '#cddbf0', '#53658d', '#2d3b57']],
      [t('바닷가', '海辺'), ['#edf8fa', '#dff2f3', '#c1dfe7', '#266680', '#214353']],
      [t('숲속', '森の中'), ['#f2f5e8', '#e8efdd', '#cfdec2', '#486c50', '#2c4b3a']]
    ];
    const designs = [
      ['plain', t('기본', '標準')], ['paper', t('종이', 'ペーパー')],
      ['ticket', t('티켓', 'チケット')], ['grid', t('모눈', '方眼紙')],['pill',t('말랑 캡슐','カプセル')],['double',t('이중 프레임','二重枠')],['stamp',t('우표','切手')],['glass',t('우윳빛 유리','ミルクガラス')],['linepaper',t('줄노트','罫線ノート')],['scallop',t('물결 테두리','波形')]
    ];
    const marks = [
      ['rounded', t('둥글게', '角丸')], ['pill', t('원형', '丸')],
      ['square', t('네모', '四角')], ['outline', t('테두리', '輪郭')],['heart',t('하트','ハート')],['star',t('별','星')],['underline',t('밑줄','下線')],['diamond',t('마름모','ひし形')]
    ];
    const calendarShapes = [
      ['classic', t('기본', '標準')], ['wall', t('벽걸이', '壁掛け')],
      ['desk', t('탁상', '卓上')], ['planner', t('플래너', '手帳')],
      ['postcard', t('엽서', '絵はがき')], ['sticker', t('스티커', 'シール')],
      ['strip', t('필름', 'フィルム')], ['notebook', t('링노트', 'リングノート')],['mini',t('미니 달력','ミニ')],['ribbon',t('리본 달력','リボン')],['weekly',t('요일 강조','曜日強調')],['polaroid',t('폴라로이드','ポラロイド')]
    ];
    const calendarFonts = [
      ['default', t('기본', '標準')], ['dodum', t('둥글', '丸ゴシック')],
      ['gaegu', t('손글씨', '手書き')], ['mono', t('고정폭', '等幅')],['pen',t('펜글씨','ペン文字')],['zen',t('일본 둥근 고딕','丸ゴシック')],['clean',t('깔끔한 고딕','ゴシック')],['round',t('말랑 숫자','丸い文字')],['outfit',t('모던 숫자','モダン数字')]
    ];
    const widgetFontFamilies={dodum:'"Gowun Dodum",sans-serif',gaegu:'Gaegu,"Gowun Dodum",sans-serif',mono:'ui-monospace,monospace',pen:'"Nanum Pen Script","Gowun Dodum",sans-serif',zen:'"Zen Maru Gothic","Gowun Dodum",sans-serif',clean:'"Noto Sans KR",sans-serif',round:'ui-rounded,"Gowun Dodum",sans-serif',outfit:'Outfit,"Gowun Dodum",sans-serif'};
    const widgetPatterns=[['none',t('없음','なし')],['dots',t('도트','ドット')],['gingham',t('체크','チェック')],['stripe',t('사선','斜線')],['grid',t('모눈','方眼')],['gradient',t('그라데이션','グラデーション')]];
    const widgetDecorations=[['none',t('없음','なし')],['heart','♡'],['star','✦'],['ribbon','୨୧'],['flower','✿'],['sparkle','✧']];
    const calendarThemes = [
      { key: 'spring', name: t('봄 · 벚꽃 바람', '春 · 桜吹雪'), palette: 8, design: 'paper', mark: 'pill', font: 'gaegu', shape: 'postcard', illustrated: true },
      { key: 'summer', name: t('여름 · 햇살 들판', '夏 · 日差しの野原'), palette: 9, design: 'plain', mark: 'rounded', font: 'dodum', shape: 'classic', illustrated: true },
      { key: 'autumn', name: t('가을 · 낙엽길', '秋 · 落ち葉の道'), palette: 10, design: 'paper', mark: 'outline', font: 'dodum', shape: 'notebook', illustrated: true },
      { key: 'winter', name: t('겨울 · 첫눈', '冬 · 初雪'), palette: 11, design: 'paper', mark: 'pill', font: 'default', shape: 'wall', illustrated: true },
      { key: 'ocean', name: t('바다 · 파도 엽서', '海 · 波の絵はがき'), palette: 12, design: 'plain', mark: 'pill', font: 'dodum', shape: 'postcard', illustrated: true },
      { key: 'forest', name: t('숲 · 초록 산책', '森 · 緑の散歩'), palette: 13, design: 'paper', mark: 'outline', font: 'dodum', shape: 'classic', illustrated: true },
      { key: 'label', name: t('꽃 스티커', '花のシール'), palette: 0, design: 'paper', mark: 'pill', font: 'gaegu' },
      { key: 'ledger', name: t('정원 모눈', '庭の方眼紙'), palette: 1, design: 'grid', mark: 'square', font: 'mono' },
      { key: 'night', name: t('새벽 수첩', '夜明けの手帳'), palette: 2, design: 'ticket', mark: 'outline', font: 'dodum' },
      { key: 'minimal', name: t('살구 여백', '杏の余白'), palette: 3, design: 'plain', mark: 'rounded', font: 'default' },
      { key: 'soda', name: t('소다 필름', 'ソーダフィルム'), palette: 4, design: 'ticket', mark: 'outline', font: 'mono', shape: 'strip' },
      { key: 'cherry', name: t('체리 엽서', 'チェリーの絵はがき'), palette: 5, design: 'paper', mark: 'pill', font: 'gaegu', shape: 'postcard' },
      { key: 'lemon', name: t('레몬 스티커', 'レモンシール'), palette: 6, design: 'plain', mark: 'rounded', font: 'dodum', shape: 'sticker' },
      { key: 'lavender', name: t('라벤더 링노트', 'ラベンダーのリングノート'), palette: 7, design: 'paper', mark: 'square', font: 'default', shape: 'notebook' }
    ];
    const colorFields = {
      background: [t('바탕', '背景'), '#fff5f8'],
      text: [t('본문 글자', '本文'), '#372832'],
      accent: [t('제목·강조', '見出し・強調'), '#995779'],
      border: [t('테두리', '枠線'), '#dbc7d3'],
      todayFill: [t('오늘 날짜 바탕', '今日の背景'), '#f2d5e1'],
      todayText: [t('오늘 날짜 글자', '今日の文字'), '#773356'],
      selectedFill: [t('선택 날짜 바탕', '選択日の背景'), '#a44e78'],
      selectedText: [t('선택 날짜 글자', '選択日の文字'), '#ffffff'],
      weekday: [t('요일 글자', '曜日の文字'), '#82596f']
    };
    const calendarColors = ['todayFill', 'todayText', 'selectedFill', 'selectedText', 'weekday'];
    let lastPalette = -1;
    const hex = value => /^#[a-f0-9]{6}$/i.test(value || '');
    const changeAppearance = (id, patch) => {
      state.appearances[id] = { ...state.appearances[id], ...patch };
    };
    function paletteAppearance(index, odd = false) {
      const [background, alternate, soft, accent, text] = palettes[index][1];
      return {
        card: { background: odd ? alternate : background, text, accent, border: soft },
        dates: { todayFill: soft, todayText: text, selectedFill: accent, selectedText: '#ffffff', weekday: accent }
      };
    }
    function nextPalette() {
      const choices = palettes.map((_, i) => i).filter(i => i !== lastPalette);
      return choices[Math.floor(Math.random() * choices.length)];
    }
    function applyPalette(index, id, randomDesign = false, scope = 'all') {
      lastPalette = index;
      const generated=index===-1?window.petiteRandomPalette('widgets',window.petiteRandomSeed('widgets')):null;
      const looks=[{design:'glass',pattern:'none',radius:18,borderWidth:1,shadow:'default',font:'round'},{design:'stamp',pattern:'dots',radius:8,borderWidth:2,shadow:'default',font:'outfit'},{design:'paper',pattern:'grid',radius:5,borderWidth:1,shadow:'default',font:'gaegu'},{design:'ticket',pattern:'stripe',radius:6,borderWidth:1,shadow:'default',font:'mono'},{design:'glass',pattern:'gradient',radius:22,borderWidth:0,shadow:'default',font:'clean'},{design:'plain',pattern:'none',radius:4,borderWidth:0,shadow:'default',font:'clean'},{design:'double',pattern:'none',radius:12,borderWidth:2,shadow:'default',font:'outfit'},{design:'plain',pattern:'none',radius:3,borderWidth:1,shadow:'default',font:'clean'}];
      const idsToColor = id ? [id] : state.order.filter(widget => state.visible.includes(widget));
      const pick = list => list[Math.floor(Math.random() * list.length)][0];
      idsToColor.forEach((widget, i) => {
        const colors = index===-1?generated:paletteAppearance(index, i % 2);
        changeAppearance(widget, {
          ...(scope !== 'dates' && colors.card),
          ...(typeOf(widget) === 'calendar' && scope !== 'card' && colors.dates),
          ...(randomDesign && { ...(generated?looks[generated.mode]:{design:pick(designs),pattern:pick(widgetPatterns)}), ...(typeOf(widget) === 'calendar' && { mark: pick(marks),calendarShape:pick(calendarShapes) }) })
        });
        if(randomDesign&&typeOf(widget)==='clock'&&generated){const faces=['airy','bubble','editorial','retro','thin','minimal','led','mono'];state.widgetContent[widget]={...(state.widgetContent[widget]||{}),font:faces[generated.mode]};changeAppearance(widget,{font:'default'});paintLive(widget)}
        applyAppearance(widget, sections[widget]);
        play(sections[widget], 'fade');
      });
      save();
    }

    function savedCalendarThemes(apply, presets) {
      const panel = el('section', '', 'widget-settings-page widget-saved-themes');
      panel.append(el('h4', t('내 테마', 'マイテーマ')));
      const name = el('input');
      name.maxLength = 48;
      name.placeholder = t('테마 이름', 'テーマ名');
      name.setAttribute('aria-label', name.placeholder);
      const list = el('select');
      list.setAttribute('aria-label', t('저장한 테마', '保存したテーマ'));
      const status = el('p');
      status.setAttribute('role', 'status');
      const importInput = el('input');
      Object.assign(importInput, { type: 'file', accept: '.json,application/json', hidden: true });
      const themes = state.calendarThemes;
      const features = {
        design: designs, mark: marks, calendarShape: calendarShapes, calendarFont: calendarFonts,
        calendarTheme: calendarThemes.map(({ key }) => [key])
      };
      function cleanAppearance(raw) {
        const clean = {};
        for (const key of Object.keys(colorFields)) if (hex(raw?.[key])) clean[key] = raw[key];
        for (const [key, allowed] of Object.entries(features)) {
          if (allowed.some(([value]) => value === raw?.[key])) clean[key] = raw[key];
        }
        return clean;
      }
      function persist(theme) {
        themes.push({ id: crypto.randomUUID(), ...theme });
        save();
        refresh(themes.at(-1).id);
      }
      function refresh(selected) {
        list.replaceChildren(...themes.map(theme => {
          const option = el('option', theme.name);
          option.value = theme.id;
          return option;
        }));
        if (selected) list.value = selected;
        list.disabled = loadTheme.disabled = exportTheme.disabled = removeTheme.disabled = !themes.length;
      }
      const selected = () => themes.find(theme => theme.id === list.value);
      const storeTheme = button(t('현재 꾸밈 저장', '今の装飾を保存'), () => {
        if (!name.value.trim()) return name.focus();
        persist({ name: name.value.trim(), appearance: cleanAppearance(state.appearances.calendar) });
        name.value = '';
      });
      const loadTheme = button(t('적용', '適用'), () => {
        const theme = selected();
        if (!theme) return;
        state.appearances.calendar = {};
        apply(theme.appearance);
        for (const preset of presets.children) preset.setAttribute('aria-pressed', 'false');
      });
      const removeTheme = button(t('삭제', '削除'), () => {
        const index = themes.indexOf(selected());
        if (index < 0) return;
        themes.splice(index, 1);
        save();
        refresh();
      });
      const exportTheme = button(t('파일로 내보내기', 'ファイルに書き出す'), () => {
        const theme = selected();
        if (!theme) return;
        const data = JSON.stringify({ version: 1, name: theme.name, appearance: theme.appearance });
        const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
        const anchor = el('a');
        anchor.href = url;
        anchor.download = 'petite-calendar-theme.json';
        document.body.append(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      });
      importInput.addEventListener('change', async () => {
        const file = importInput.files[0];
        importInput.value = '';
        if (!file) return;
        try {
          if (file.size > 16384) throw Error();
          const data = JSON.parse(await file.text());
          if (data?.version !== 1 || typeof data.name !== 'string' || !data.name.trim() ||
              !data.appearance || typeof data.appearance !== 'object' || Array.isArray(data.appearance)) throw Error();
          if (!deck.isConnected) return;
          persist({ name: data.name.trim().slice(0, 48), appearance: cleanAppearance(data.appearance) });
          status.textContent = t('내 테마에 저장했어.', 'マイテーマに保存しました。');
        } catch {
          status.textContent = t('달력 테마 파일을 확인해 줘.', 'カレンダーのテーマファイルを確認してください。');
        }
      });
      const actions = el('div', '', 'widget-calendar-photo-actions');
      actions.append(loadTheme, removeTheme, exportTheme,
        button(t('파일 불러오기', 'ファイルを読み込む'), () => importInput.click()));
      panel.append(name, storeTheme, list, actions, importInput, status);
      refresh();
      return panel;
    }

    function choice(label, options, current, update) {
      const field = el('label', label);
      const select = el('select');
      for (const [value, caption] of options) {
        const option = el('option', caption);
        option.value = value;
        select.append(option);
      }
      select.value = current;
      select.onchange = () => update(select.value);
      field.append(select);
      return field;
    }

    if (account) {
      const placement = choice(t('위젯 위치', '表示位置'), [
        ['before', t('페어 카드 위', 'ペア一覧の上')],
        ['after', t('페어 카드 아래', 'ペア一覧の下')]
      ], state.position, value => {
        state.position = value;
        const area = wrap.parentElement;
        if (value === 'before') area.insertBefore(wrap, area.querySelector('.petite-shelf-heading'));
        else area.append(wrap);
        save();
        play(deck, 'fade');
        placement.querySelector('select').focus();
      });
      const toggles = el('fieldset', '', 'widget-choices');
      toggles.append(el('legend', t('표시할 위젯', '表示するウィジェット')));
      for (const id of ids) {
        const label = el('label');
        const checkbox = el('input');
        checkbox.type = 'checkbox';
        checkbox.checked = state.visible.includes(id);
        checkbox.onchange = () => {
          state.visible = checkbox.checked ? [...state.visible, id] : state.visible.filter(widget => widget !== id);
          if (!checkbox.checked && selected === id) selected = '';
          save();
          draw();
        };
        label.append(checkbox, document.createTextNode(titles[id]));
        toggles.append(label);
      }
      const paletteBar = el('div', '', 'widget-palette-bar');
      paletteBar.append(el('span', t('위젯 팔레트', '配色')));
      for (const [index, [name, colors]] of palettes.entries()) {
        const swatch = button('', () => applyPalette(index));
        swatch.title = name;
        swatch.setAttribute('aria-label', name);
        swatch.className = 'widget-palette-swatch';
        for (const color of colors) {
          const dot = el('span');
          dot.style.backgroundColor = color;
          swatch.append(dot);
        }
        paletteBar.append(swatch);
      }
      paletteBar.append(window.petiteRandomControls('widgets',ja));
      paletteBar.append(button(t('랜덤 추천', 'ランダム配色'), () => {
        applyPalette(-1, null, true);
      }));
      const reset = button(t('배치 정돈', '配置を揃える'), () => {
        delete state.placements[layoutKey()];
        save();
        draw();
      });
      const addGroup=el('div','','widget-calendar-photo-actions');
      const typeSelect=el('select');
      typeSelect.setAttribute('aria-label',t('추가할 위젯','追加するウィジェット'));
      for(const type of [...ids,'photo']){
        const option=el('option',type==='photo'?t('사진·움짤','写真・GIF'):titles[type]);
        option.value=type;typeSelect.append(option);
      }
      const add=button(t('＋ 위젯 추가','＋ ウィジェット追加'),async()=>{
        const type=typeSelect.value;
        if(type==='photo'){
          add.disabled=true;
          try{await addPhoto?.()}catch(error){status.textContent=error.message}
          finally{add.disabled=false}
          return;
        }
        const id=type+':'+crypto.randomUUID();
        state.instances[id]=type;
        createInstance(id,type);
        state.order.push(id);state.visible.push(id);
        {const data=initCalendarPhoto(id);if(data.content)observer?.observe(data.content)}
        save();draw();showSettings(id);
      });
      addGroup.append(typeSelect,add);
      tools.append(addGroup,toggles, placement, paletteBar, reset);
      toolbar.append(edit, status);
    }
    wrap.replaceChildren(toolbar, tools, settings, deck);
    wrap.dataset.placement = state.position;

    function play(element, effect) {
      if (effect === 'none' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const frames = effect==='pop'?[{opacity:.3,transform:'scale(.92)'},{opacity:1,transform:'scale(1.025)',offset:.7},{opacity:1,transform:'scale(1)'}]:effect==='slide'?[{opacity:0,transform:'translateX(10px)'},{opacity:1,transform:'translateX(0)'}]:effect==='blur'?[{opacity:.3,filter:'blur(4px)'},{opacity:1,filter:'blur(0px)'}]:effect === 'float'
        ? [{ opacity: 0.55, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }]
        : [{ opacity: 0.45 }, { opacity: 1 }];
      element.animate?.(frames, { duration: 260, easing: 'ease-out' });
    }

    const cap = (value, min, max) => Math.max(min, Math.min(max, value));
    const minimumWidth = 15;
    const minimumHeight = 44;
    const size = id => ({ width: 50, height: 0, ...state.sizes[id] });
    function widgetFontName(id){return 'PetiteWidgetFont_'+id.replace(/[^a-zA-Z0-9]/g,'_')}
    const loadedWidgetFonts=new Map();
    async function loadWidgetFont(meta,blob){
      if(loadedWidgetFonts.has(meta.id))return loadedWidgetFonts.get(meta.id);
      const task=(async()=>{const bytes=await blob.arrayBuffer(),face=new FontFace(widgetFontName(meta.id),bytes);await face.load();document.fonts.add(face);return face})().catch(error=>{loadedWidgetFonts.delete(meta.id);throw error});
      loadedWidgetFonts.set(meta.id,task);return task;
    }
    function fitMemo(id){
      if(typeOf(id)!=='memo')return;
      const card=sections[id],body=card?.querySelector('.widget-memo-text');
      if(!body?.isConnected||!card.clientWidth)return;
      const a=state.appearances[id]||{},p=getComputedStyle(card);
      const width=Math.max(1,card.clientWidth-(parseFloat(p.paddingLeft)||0)-(parseFloat(p.paddingRight)||0));
      const fixed=!!size(id).height;
      const height=fixed?Math.max(1,card.clientHeight-(parseFloat(p.paddingTop)||0)-(parseFloat(p.paddingBottom)||0)-[...card.children].filter(x=>x!==body&&!x.hidden&&!x.classList.contains('petite-extra-effects')).reduce((n,x)=>{const q=getComputedStyle(x);return n+x.offsetHeight+(parseFloat(q.marginTop)||0)+(parseFloat(q.marginBottom)||0)},0)-8):Infinity;
      let target=cap(Math.min(width*.065,fixed?height*.75:Infinity)*(Number(a.textScale)||100)/100,8,64);
      body.style.fontSize=target+'px';
      if(a.autoText!==false&&fixed&&body.scrollHeight>height){
        let lo=8,hi=target;
        for(let i=0;i<7;i++){const mid=(lo+hi)/2;body.style.fontSize=mid+'px';if(body.scrollHeight<=height)lo=mid;else hi=mid}
        target=lo;
      }
      body.style.fontSize=target+'px';
    }
    function applyAppearance(id, card) {
      const appearance = state.appearances[id] || {};
      if (card === sections[id]) {card.dataset.idleMotion='off';window.paintPetiteMotion?.(card,appearance.widgetMotion||state.motion[id]);window.paintPetiteAnimations?.(card,appearance.animation);}
      card.dataset.design = appearance.design || 'plain';
      card.dataset.mark = appearance.mark || 'rounded';
      card.dataset.widgetPattern=appearance.pattern||'none';
      card.dataset.widgetDecoration=appearance.decoration||'none';
      card.dataset.widgetAlign=appearance.align||'default';
      card.dataset.widgetWeight=appearance.weight||'normal';
      const family=appearance.font||'default';
      const custom=family.startsWith('local:')?family.slice(6):null;
      const font=custom?'"'+widgetFontName(custom)+'",var(--ui-font)':widgetFontFamilies[family];
      if(font)card.style.setProperty('--widget-custom-font',font);else card.style.removeProperty('--widget-custom-font');
      for(const [field,prop,min,max,unit] of [['radius','--widget-radius',0,40,'px'],['borderWidth','--widget-border-width',0,6,'px'],['padding','--widget-padding',2,28,'px'],['textScale','--widget-text-scale',50,200,'%'],['lineHeight','--widget-line-height',1,2.5,'']]){
        if(Number.isFinite(appearance[field]))card.style.setProperty(prop,cap(appearance[field],min,max)+unit);else card.style.removeProperty(prop)
      }
      card.style.setProperty('--widget-font-factor',String(cap(Number(appearance.textScale)||100,50,200)/100));
      card.dataset.widgetShadow=appearance.shadow||'default';
      card.dataset.widgetBorder=appearance.borderStyle||'default';
      if (typeOf(id) === 'calendar') {
        card.dataset.calendarShape = appearance.calendarShape || 'classic';
        card.dataset.calendarFont = appearance.calendarFont || 'default';
        card.dataset.calendarTheme = appearance.calendarTheme || 'none';
        const theme = calendarThemes.find(item => item.key === appearance.calendarTheme && item.illustrated);
        card.classList.toggle('calendar-has-illustration', !!theme);
      }
      for (const key of Object.keys(colorFields)) {
        const property = '--widget-' + key.replace(/[A-Z]/g, char => '-' + char.toLowerCase());
        const color = appearance[key];
        if (hex(color)) card.style.setProperty(property, color);
        else card.style.removeProperty(property);
      }
    }

    function styleCard(id, card) {
      const current = size(id);
      card.parentElement.style.setProperty('--widget-width', cap(current.width, minimumWidth, 100) + '%');
      card.style.setProperty('--widget-height', current.height ? cap(current.height, minimumHeight, 680) + 'px' : 'auto');
      const tone = state.tones[id] || 'default';
      card.dataset.tone = hex(tone) ? 'custom' : tone;
      card.style.setProperty('--widget-tint', hex(tone) ? tone : '');
      applyAppearance(id, card);
      paintTitle(id,card);paintLive(id);
      arrange();
      if(typeOf(id)==='memo'){card.querySelector('.widget-memo-text').textContent=(id==='memo'?state.memo:state.memos[id])||t('아직 적어둔 메모가 없어.','メモはまだありません。');fitMemo(id)}
    }

    function move(id, target) {
      if (!target || id === target) return;
      const destination = state.order.indexOf(target);
      state.order = state.order.filter(widget => widget !== id);
      state.order.splice(destination, 0, id);
      const positions = state.placements[layoutKey()];
      if (positions?.[id] && positions[target]) {
        [positions[id], positions[target]] = [positions[target], positions[id]];
      }
      save();
      draw();
      play(sections[id].parentElement, 'float');
    }

    function layoutKey() {
      return deck.clientWidth < 520 ? 'narrow' : 'wide';
    }
    const frames = () => [...deck.children];
    function snapshot() {
      const deckBounds = deck.getBoundingClientRect();
      return Object.fromEntries(frames().map(frame => {
        const rect = frame.getBoundingClientRect();
        const id=frame.dataset.widgetId, stored=state.placements[layoutKey()]?.[id];
        if(stored?.dock)return [id,{...stored,dock:{...stored.dock}}];
        return [id, {
          x: (rect.left - deckBounds.left) / Math.max(1, deckBounds.width),
          y: rect.top - deckBounds.top
        }];
      }));
    }
    // Sample a damped spring for Web Animations so each frame can stay on the compositor.
    function springResponse(t, stiffness, damping) {
      const decay = damping / 2;
      const frequency = Math.sqrt(stiffness - decay * decay);
      return 1 - Math.exp(-decay * t) *
        (Math.cos(frequency * t) + decay / frequency * Math.sin(frequency * t));
    }
    function springMotion(element, transform, { duration, stiffness, damping, fill = 'none' }) {
      const samples = Math.ceil(duration / 1000 * 60);
      const frames = Array.from({ length: samples + 1 }, (_, i) => {
        const offset = i / samples;
        const progress = i === samples ? 1 : springResponse(offset * duration / 1000, stiffness, damping);
        return { offset, transform: transform(progress) };
      });
      return element.animate(frames, { duration, fill });
    }
    const nudgeSpring = { duration: 320, stiffness: 430, damping: 34 };
    const dropSpring = { duration: 300, stiffness: 530, damping: 37, fill: 'both' };
    const translate = (x, y) => 'translate3d(' + x + 'px,' + y + 'px,0)';
    const mix = (from, to, progress) => from + (to - from) * progress;

    const calendarPhotoStates=new Map();
    const calendarParts=[
      ['art','.widget-calendar-illustration',t('테마 일러스트','テーマイラスト')],
      ['photo','.widget-calendar-photo',t('사진·움짤','写真・GIF')],
      ['heading','.archive-widget-heading',t('달력 제목·월','タイトル・月')],
      ['dates','.archive-calendar-grid',t('날짜 칸','日付')],
      ['events','.archive-calendar-events',t('기념일 목록','記念日一覧')]
    ];
    function calendarPartOrder(options){
      const keys=calendarParts.map(part=>part[0]);
      return [...new Set([...(Array.isArray(options.partOrder)?options.partOrder.filter(key=>keys.includes(key)):[]),...keys])];
    }
    function applyCalendarOrder(data){
      const order=calendarPartOrder(data.options);
      data.content.dataset.customOrder=String(Array.isArray(data.options.partOrder));
      for(const key of order){
        const selector=calendarParts.find(part=>part[0]===key)[1];
        const part=data.content.querySelector(selector);
        if(part){part.style.order=String(order.indexOf(key));data.content.append(part)}
      }
    }
    let gifDB;
    function calendarGifStore(key,action,blob){
      gifDB ||= new Promise((resolve,reject)=>{
        const open=indexedDB.open('petite-calendar-local-media',1);
        open.onupgradeneeded=()=>{if(!open.result.objectStoreNames.contains('gif'))open.result.createObjectStore('gif')};
        open.onsuccess=()=>resolve(open.result);
        open.onerror=()=>reject(open.error);
      }).catch(error=>{gifDB=null;throw error});
      return gifDB.then(db=>new Promise((resolve,reject)=>{
        const tx=db.transaction('gif',action==='get'?'readonly':'readwrite');
        const store=tx.objectStore('gif');
        const req=action==='get'?store.get(key):action==='put'?store.put(blob,key):store.delete(key);
        tx.oncomplete=()=>resolve(req.result);
        tx.onabort=tx.onerror=()=>reject(tx.error||req.error||Error('media storage'));
      }));
    }
    function releaseCalendarGif(data){
      clearInterval(data.rotation);data.rotation=null;
      if(data.gifUrl){URL.revokeObjectURL(data.gifUrl);data.gifUrl=null}
    }
    function selectCalendarMedia(data,index=0){
      clearInterval(data.rotation);data.rotation=null;
      if(data.gifUrl){URL.revokeObjectURL(data.gifUrl);data.gifUrl=null}
      const count=data.media.length;
      data.index=count?Math.max(0,Math.min(count-1,index)):0;
      const item=data.media[data.index];
      if(item instanceof Blob){data.gifUrl=URL.createObjectURL(item);data.source=data.gifUrl}
      else data.source=typeof item==='string'?item:'';
    }
    function restartCalendarRotation(data){
      clearInterval(data.rotation);data.rotation=null;
      if(data.options.visible===false||data.options.multiple!==true||data.options.auto===false||data.media.length<2 )return;
      data.rotation=setInterval(()=>{
        if(!data.card.isConnected||(settingsVisible()&&selected===data.id))return;
        selectCalendarMedia(data,(data.index+1)%data.media.length);
        showCalendarPhoto(data.id);data.refreshPhotoPanel?.();restartCalendarRotation(data);
      },Math.max(2,Math.min(60,Number(data.options.interval)||6))*1000);
    }
    function initCalendarPhoto(id){
      const card=sections[id],isCalendar=typeOf(id)==='calendar';
      const photoKey=isCalendar?key+':calendar-photo'+(id==='calendar'?'':':'+id):key+':widget-photo:'+id;
      let source='';try{if(account)source=localStorage.getItem(photoKey)||''}catch{}
      const photo=isCalendar?card.querySelector('.widget-calendar-photo'):el('img','','widget-calendar-photo widget-common-photo');
      if(!isCalendar){photo.alt='';photo.hidden=true;photo.draggable=false;card.prepend(photo)}
      const options=isCalendar?(id==='calendar'?state.calendarPhotoOptions:(state.calendarPhotos[id] ||= {})):(state.widgetMedia[id] ||= {});
      const data={id,card,photoKey,isCalendar,source,media:source?[source]:[],index:0,revision:0,viewport:card.querySelector('.widget-calendar-viewport'),content:card.querySelector('.widget-calendar-content'),photo,options};
      calendarPhotoStates.set(id,data);
      if(isCalendar){card.petiteCalendarOrder=()=>applyCalendarOrder(data);applyCalendarOrder(data)}
      showCalendarPhoto(id);
      data.ready=account&&typeof indexedDB!=='undefined'?calendarGifStore(photoKey,'get').then(stored=>{
        if(calendarPhotoStates.get(id)!==data||data.disposed)return;
        if(stored instanceof Blob)data.media=[stored];
        else if(Array.isArray(stored))data.media=stored.filter(item=>item instanceof Blob||typeof item==='string');
        selectCalendarMedia(data,Math.min(Number(data.options.selected)||0,Math.max(0,data.media.length-1)));
        showCalendarPhoto(id);restartCalendarRotation(data);data.refreshPhotoPanel?.();
      }).catch(()=>{}):Promise.resolve();
      return data;
    }
    function showCalendarPhoto(id){
      const data=calendarPhotoStates.get(id);
      if(!data?.photo)return;
      const {photo,source,options}=data;
      photo.hidden=!source||options.visible===false;
      photo.dataset.inset=String(!!options.inset);
      photo.style.setProperty('--calendar-photo-scale',String((options.scale??75)/100));
      if(source){if(photo.getAttribute('src')!==source)photo.src=source}else photo.removeAttribute('src');
      if(data.isCalendar)fitCalendar(id);
      else{
        photo.dataset.fit=options.fit==='contain'?'contain':'cover';
        photo.style.setProperty('--common-photo-height',Math.max(24,Math.min(400,Number(options.height)||110))+'px');
        data.card.dataset.commonPhotoPosition=options.position==='bottom'?'bottom':'top';
        if(!photo.hidden){
          if(options.position==='bottom'){if(data.card.lastElementChild!==photo)data.card.append(photo)}
          else if(data.card.firstElementChild!==photo)data.card.prepend(photo);
        }
      }
    }
    for(const id of state.order)initCalendarPhoto(id);
    function calendarPhotoSettings(id) {
      const data=calendarPhotoStates.get(id)||initCalendarPhoto(id);
      const {photoKey,content:calendarContent,options,isCalendar}=data;
      const panel=el('div','','widget-settings-page');
      const input=el('input'),gifInput=el('input');
      Object.assign(input,{type:'file',accept:'image/*',hidden:true});
      Object.assign(gifInput,{type:'file',accept:'image/gif,.gif',hidden:true});
      const preview=el('img','','widget-calendar-photo');
      preview.alt=t('위젯 사진 미리보기','ウィジェット写真のプレビュー');
      const message=el('p','','widget-status');message.setAttribute('role','status');
      const count=el('span','','widget-calendar-media-count');
      let busy=false;
      const choose=button('',()=>input.click());
      const chooseGif=button(t('움짤 고르기','GIFを選ぶ'),()=>gifInput.click());
      const remove=button(t('선택한 사진 빼기','選択した写真を外す'),async()=>{
        await data.ready;if(busy||!data.media.length)return;
        const next=data.media.filter((_,i)=>i!==data.index);
        await writeMedia(next,Math.min(data.index,Math.max(0,next.length-1)));
      });
      const previous=button('‹',()=>step(-1)),next=button('›',()=>step(1));
      function step(delta){
        if(busy||data.media.length<2)return;
        selectCalendarMedia(data,(data.index+delta+data.media.length)%data.media.length);
        options.selected=data.index;save();showCalendarPhoto(id);refresh();restartCalendarRotation(data);
      }
      function refresh(){
        const multiple=options.multiple===true;
        input.multiple=gifInput.multiple=multiple;
        choose.textContent=multiple?t('사진 추가','写真を追加'):data.source?t('사진 바꾸기','写真を変更'):t('사진 고르기','写真を選ぶ');
        chooseGif.textContent=multiple?t('움짤 추가','GIFを追加'):t('움짤 고르기','GIFを選ぶ');
        preview.hidden=remove.hidden=!data.source;
        previous.hidden=next.hidden=count.hidden=data.media.length<2;
        count.textContent=(data.index+1)+' / '+data.media.length;
        if(data.source){if(preview.getAttribute('src')!==data.source)preview.src=data.source}else preview.removeAttribute('src');
      }
      data.refreshPhotoPanel=refresh;
      async function writeMedia(items,index){
        if(busy)return;busy=true;
        choose.disabled=chooseGif.disabled=remove.disabled=true;
        try{
          await calendarGifStore(photoKey,'put',items);
          if(data.disposed)return;
          try{localStorage.removeItem(photoKey)}catch{}
          data.media=items;selectCalendarMedia(data,index);options.selected=data.index;save();
          showCalendarPhoto(id);refresh();restartCalendarRotation(data);message.textContent='';
        }catch{message.textContent=t('기기에 사진을 저장하지 못했어. 저장 공간을 확인해 줘.','端末に画像を保存できません。空き容量を確認してください。')}
        finally{busy=false;choose.disabled=chooseGif.disabled=remove.disabled=false}
      }
      async function pickCalendarMedia(picker,gifOnly=false){
        const files=Array.from(picker.files||[]);picker.value='';
        if(!files.length||busy)return;
        await data.ready;if(data.disposed||busy)return;
        busy=true;choose.disabled=chooseGif.disabled=remove.disabled=true;
        const collected=[];
        try{
          for(const file of files){
            message.textContent=t('사진 준비 중…','写真を準備中…');
            if(file.size>10485760)throw Error('too large');
            const header=String.fromCharCode(...new Uint8Array(await file.slice(0,6).arrayBuffer()));
            if(header==='GIF87a'||header==='GIF89a'){
              collected.push(file.type==='image/gif'?file:file.slice(0,file.size,'image/gif'));continue;
            }
            if(gifOnly)throw Error('not gif');
            // Multiple selections retain the originals; a single still photo keeps the existing crop dialog.
            if(files.length>1){if(!file.type.startsWith('image/'))throw Error('not image');collected.push(file);continue}
            const width=calendarContent?.offsetWidth||data.card.clientWidth||280,height=isCalendar?Math.max(76,Math.min(innerWidth*.25,158)):Math.max(24,Math.min(400,Number(options.height)||110));
            const cropped=await window.cropArchivePhoto(file,{ratio:width/height,ja,local:true});
            if(cropped)collected.push(cropped);
          }
        }catch{message.textContent=t('10MB 이하의 사진이나 GIF 원본을 골라 줘.','10MB以下の写真またはGIF原本を選んでください。')}
        finally{busy=false;choose.disabled=chooseGif.disabled=remove.disabled=false}
        if(!collected.length||data.disposed){if(!collected.length&&!message.textContent.includes('10MB'))message.textContent='';return}
        const multi=options.multiple===true;
        const items=multi?[...data.media,...collected]:data.media.length?data.media.map((item,i)=>i===data.index?collected[0]:item):[collected[0]];
        await writeMedia(items,multi?items.length-collected.length:data.index);
      }
      input.addEventListener('change',()=>pickCalendarMedia(input));
      gifInput.addEventListener('change',()=>pickCalendarMedia(gifInput,true));
      const actions=el('div','','widget-calendar-photo-actions');actions.append(choose,chooseGif,remove);
      const nav=el('div','','widget-calendar-photo-actions');nav.append(previous,count,next);
      function toggle(label,checked,update){
        const wrapper=el('label',label,'widget-calendar-photo-toggle'),control=el('input');
        control.type='checkbox';control.checked=checked;control.addEventListener('change',()=>update(control.checked));wrapper.prepend(control);return wrapper;
      }
      const sizeLabel=el('label',t('사진 크기 (%)','写真サイズ (%)'),'widget-calendar-media-option');
      const scale=el('input');Object.assign(scale,{type:'range',min:25,max:100,value:options.scale??75});sizeLabel.append(scale);
      const autoLabel=toggle(t('자동으로 넘기기','自動切り替え'),options.auto!==false,auto=>updateOptions({auto}));autoLabel.classList.add('widget-calendar-media-option');
      const intervalLabel=el('label',t('넘기는 간격 (초)','切り替え間隔（秒）'),'widget-calendar-media-option');
      const interval=el('input');Object.assign(interval,{type:'range',min:2,max:60,value:options.interval||6});
      const seconds=el('span',String(interval.value));intervalLabel.append(interval,seconds);
      function updateOptions(patch){
        Object.assign(options,patch);
        sizeLabel.hidden=!options.inset;autoLabel.hidden=options.multiple!==true;intervalLabel.hidden=options.multiple!==true||options.auto===false;
        preview.dataset.inset=String(!!options.inset);preview.style.setProperty('--calendar-photo-scale',String((options.scale??75)/100));
        showCalendarPhoto(id);save();refresh();restartCalendarRotation(data);
      }
      scale.addEventListener('input',()=>updateOptions({scale:Number(scale.value)}));
      interval.addEventListener('input',()=>{seconds.textContent=interval.value;updateOptions({interval:Number(interval.value)})});
      panel.append(toggle(t('사진 표시','写真を表示'),options.visible!==false,visible=>updateOptions({visible})),
        toggle(t('사진 여러 장 사용','複数の写真を使用'),options.multiple===true,multiple=>updateOptions({multiple})),autoLabel,intervalLabel,
        toggle(t('여백을 두고 사진 축소','余白を作って写真を縮小'),!!options.inset,inset=>updateOptions({inset})),
        sizeLabel,preview,nav,actions,input,gifInput,message);
      if(!isCalendar){
        const mediaLayout=el('div','','widget-settings-page');
        mediaLayout.append(choice(t('사진 위치','写真の位置'),[['top',t('위','上')],['bottom',t('아래','下')]],options.position||'top',position=>updateOptions({position})),
          choice(t('사진 맞춤','写真の表示'),[['cover',t('꽉 채우기','全面表示')],['contain',t('원본 전체 보기','全体表示')]],options.fit||'cover',fit=>updateOptions({fit})));
        const heightLabel=el('label',t('사진 높이','写真の高さ')),heightInput=el('input'),heightValue=el('span',String(options.height||110)+'px');
        Object.assign(heightInput,{type:'range',min:24,max:400,value:options.height||110});
        heightInput.oninput=()=>{heightValue.textContent=heightInput.value+'px';updateOptions({height:Number(heightInput.value)})};
        heightLabel.append(heightInput,heightValue);mediaLayout.append(heightLabel);panel.insertBefore(mediaLayout,preview);
      }
      sizeLabel.hidden=!options.inset;autoLabel.hidden=options.multiple!==true;intervalLabel.hidden=options.multiple!==true||options.auto===false;
      preview.dataset.inset=String(!!options.inset);preview.style.setProperty('--calendar-photo-scale',String((options.scale??75)/100));
      refresh();return panel;
    }

    function calendarOrderSettings(id){
      const data=calendarPhotoStates.get(id);
      const panel=el('div','','widget-settings-page');
      const list=el('div','','widget-calendar-order-list');
      function drawOrder(){
        const order=calendarPartOrder(data.options);
        list.replaceChildren();
        order.forEach((key,index)=>{
          const row=el('div','','widget-calendar-order-row');
          const label=el('span',calendarParts.find(part=>part[0]===key)[2]);
          const move=delta=>{
            const next=index+delta;if(next<0||next>=order.length)return;
            [order[index],order[next]]=[order[next],order[index]];
            data.options.partOrder=order;applyCalendarOrder(data);fitCalendar(id);save();drawOrder();
          };
          const up=button(t('위로','上へ'),()=>move(-1)),down=button(t('아래로','下へ'),()=>move(1));
          up.disabled=index===0;down.disabled=index===order.length-1;
          row.append(label,up,down);list.append(row);
        });
      }
      panel.append(el('p',t('달력 안의 구성 순서를 바꿔.','カレンダー内の並び順を変更します。')),list,button(t('기본 순서로','初期順に戻す'),()=>{
        delete data.options.partOrder;applyCalendarOrder(data);fitCalendar(id);save();drawOrder();
      }));
      drawOrder();return panel;
    }
    // Reflow the logical canvas to the selected aspect ratio, then scale it uniformly.
    function fitCalendar(id){
      const data=calendarPhotoStates.get(id);
      if(!data)return;
      const {viewport,content,card}=data;
      if(!data.isCalendar||!viewport?.isConnected||!viewport.clientWidth)return;
      const width=viewport.clientWidth,designWidth=280;
      const padding=getComputedStyle(card);
      const height=size(id).height?Math.max(1,card.clientHeight-(parseFloat(padding.paddingTop)||0)-(parseFloat(padding.paddingBottom)||0)):Infinity;
      const fixed=Number.isFinite(height);
      content.dataset.fixedHeight=String(fixed);
      content.style.height='auto';content.style.minHeight='0px';
      function measure(factor){
        content.style.width=(width/factor)+'px';
        return content.offsetHeight;
      }
      let factor=width/designWidth,natural=measure(factor);
      if(!natural||!Number.isFinite(factor)||factor<=0)return;
      if(fixed&&natural*factor>height){
        // Find a smaller uniform scale, widening the logical grid rather than squashing text or pictures.
        let lo=0,hi=factor;
        for(let i=0;i<7;i++){
          const trial=(lo+hi)/2;
          if(measure(trial)*trial<=height)lo=trial;else hi=trial;
        }
        factor=lo||Math.min(factor,height/natural);
        natural=measure(factor);
        // Protect against rounding at an extremely short size.
        if(natural*factor>height){factor=Math.min(factor,height/natural);natural=measure(factor)}
      }
      const logicalHeight=fixed?height/factor:natural;
      content.style.width=(width/factor)+'px';
      content.style.height=logicalHeight+'px';
      content.style.marginLeft='0px';
      content.style.transform='scale('+factor+')';
      viewport.style.height=(fixed?height:Math.ceil(logicalHeight*factor))+'px';
    }

    // Prefer a free spot in the direction of travel, then the closest available spot.
    function findFreeSpot(x, y, w, h, maxX, boxes, direction) {
      const gap = 4;
      const clear = (left, top) => boxes.every(box =>
        left >= box.x + box.w + gap || left + w + gap <= box.x ||
        top >= box.y + box.h + gap || top + h + gap <= box.y);
      const verticalSnap=boxes.flatMap(box=>{
        if(x>=box.x+box.w||x+w<=box.x)return [];
        return [box.y+box.h+gap,box.y-h-gap];
      }).filter(top=>top>=0&&Math.abs(top-y)<=24&&clear(x,top)).sort((a,b)=>Math.abs(a-y)-Math.abs(b-y))[0];
      if(verticalSnap!==undefined)return [x,verticalSnap];
      if (clear(x, y)) return [x, y];
      const columns = [...new Set([x, 0, maxX, ...boxes.flatMap(box => [box.x - w - gap, box.x + box.w + gap])])]
        .filter(column => column >= 0 && column <= maxX);
      const rows = [...new Set([y, 0, ...boxes.flatMap(box => [box.y - h - gap, box.y + box.h + gap])])]
        .filter(row => row >= 0);
      const candidates = [];
      for (const row of rows) {
        for (const column of columns) {
          if (!clear(column, row)) continue;
          const dx = column - x, dy = row - y;
          const distance = Math.hypot(dx, dy);
          const alignment = direction ? (dx * direction.x + dy * direction.y) / distance : 0;
          const penalty = direction ? (alignment > .2 ? 0 : 100000) + 3 * distance * (1 - alignment) : Math.abs(dy) * .5;
          candidates.push({ column, row, score: distance + penalty });
        }
      }
      candidates.sort((a, b) => a.score - b.score);
      return [candidates[0].column, candidates[0].row];
    }

    let preview = null;
    const shifts = new WeakMap();
    function setWidgetPosition(frame, x, y, origin) {
      const left = x + 'px', top = y + 'px';
      if (!origin && frame.style.getPropertyValue('--widget-x') === left &&
          frame.style.getPropertyValue('--widget-y') === top) return;
      const motion = !frame.classList.contains('widget-lifted') && frame.animate &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches;
      const before = motion && (origin || frame.getBoundingClientRect());
      shifts.get(frame)?.cancel();
      frame.style.setProperty('--widget-x', left);
      frame.style.setProperty('--widget-y', top);
      if (!before) return;
      const after = frame.getBoundingClientRect();
      const dx = before.left - after.left, dy = before.top - after.top;
      if (Math.hypot(dx, dy) < 2) return;
      shifts.set(frame, springMotion(frame, progress =>
        translate(dx * (1 - progress), dy * (1 - progress)), nudgeSpring));
    }

    function arrange() {
      if (!deck.isConnected) return;
      for(const id of calendarPhotoStates.keys())fitCalendar(id);
      for(const id of state.visible)fitMemo(id);
      const positions = preview?.positions || state.placements[layoutKey()];
      const cards = frames();
      const wasFree = deck.classList.contains('widget-free-layout');
      const origins = positions && !wasFree
        ? new Map(cards.map(frame => [frame, frame.getBoundingClientRect()]))
        : null;
      deck.classList.toggle('widget-free-layout', Boolean(positions));
      if (!positions) {
        for(const frame of cards){delete frame.dataset.bannerDocked;delete frame.dataset.bannerDockY;delete frame.dataset.bannerDockPreview;frame.style.removeProperty('--banner-dock-width')}
        if(dockHost)window.petiteReserveBannerRow?.(dockHost);
        if (wasFree) for (const frame of cards) shifts.get(frame)?.cancel();
        deck.style.removeProperty('--widget-deck-height');
        return;
      }
      const width = deck.clientWidth;
      const dockGeometry=window.petiteBannerDockGeometry?.(dockHost),deckBounds=deck.getBoundingClientRect();
      if (preview) {
        const last = cards.findIndex(card => card.dataset.widgetId === preview.id);
        if (last >= 0) cards.push(...cards.splice(last, 1));
      }
      const placed = [];
      const result = {};
      const updates = [];
      let bottom = 0;
      for (const frame of cards) {
        const id = frame.dataset.widgetId;
        const desired = positions[id];
        const dock=desired?.dock;
        const box=dockGeometry&&dock&&Number.isFinite(dock.x)&&Number.isFinite(dock.y)?window.petiteBannerDockRect?.(dockGeometry,dock,cap(size(id).width,minimumWidth,100)*width/100):null;
        if(box){
          frame.dataset.bannerDocked=dock.side;
          frame.dataset.bannerDockY=String(box.top-dockGeometry.rect.top);
          if(preview?.id===id)frame.dataset.bannerDockPreview='1';else delete frame.dataset.bannerDockPreview;
          frame.style.setProperty('--banner-dock-width',box.width+'px');
          const x=box.left-deckBounds.left-deck.clientLeft;
          const y=box.top-deckBounds.top-deck.clientTop;
          result[id]={...desired};
          updates.push({frame,x,y});
          continue;
        }
        delete frame.dataset.bannerDocked;delete frame.dataset.bannerDockY;delete frame.dataset.bannerDockPreview;
        frame.style.removeProperty('--banner-dock-width');
        const w = frame.offsetWidth, h = frame.offsetHeight;
        const maxX = Math.max(0, width - w);
        const wantedX = cap(Math.round((desired?.x || 0) * width), 0, maxX);
        const wantedY = Math.max(0, desired?.y ?? bottom);
        const [x, y] = preview?.id===id||!desired ? findFreeSpot(wantedX,wantedY,w,h,maxX,placed,preview?.id===id?preview.direction:undefined) : [wantedX,wantedY];
        placed.push({ x, y, w, h });
        result[id] = { x: x / Math.max(1, width), y, ...(dock?{dock}:{}) };
        updates.push({ frame, x, y });
        bottom = Math.max(bottom, y + h);
      }
      for (const { frame, x, y } of updates) {
        if(frame.dataset.bannerDocked){shifts.get(frame)?.cancel();frame.style.setProperty('--widget-x',x+'px');frame.style.setProperty('--widget-y',y+'px')}
        else setWidgetPosition(frame,x,y,origins?.get(frame));
        if(typeOf(frame.dataset.widgetId)==='calendar')fitCalendar(frame.dataset.widgetId);
      }
      deck.style.setProperty('--widget-deck-height', Math.ceil(Math.max(bottom, preview?.minHeight || 0)) + 'px');
      if(dockHost&&!preview)window.petiteReserveBannerRow?.(dockHost);
      return result;
    }

    const widgetControl = target => target.closest('button, a, input, select, textarea');

    function bindLongPress(frame, card, id) {
      let gesture, touchStart, lastTouch, landing;
      const clearLanding = () => {
        if (!landing) return;
        landing.motion?.cancel();
        landing.portal.remove();
        frame.classList.remove('widget-lifted');
        landing = null;
      };
      const placeAt = (active, event) => {
        const area = deck.getBoundingClientRect();
        const sideDrop=window.petiteBannerDockDrop?.(dockHost,frame,event,{
          left:event.clientX-active.grabX,top:event.clientY-active.grabY,
          width:cap(size(id).width,minimumWidth,100)*area.width/100,height:active.height
        });
        if(sideDrop?.near){
          if(!sideDrop.dock){preview=null;arrange();return null}
          preview={id,minHeight:active.minHeight,positions:{...active.positions,[id]:{...active.positions[id],dock:sideDrop.dock}}};
          return arrange();
        }
        const x = cap(event.clientX - area.left - active.grabX, 0, Math.max(0, area.width - active.width));
        const y = cap(Math.round(event.clientY - area.top - active.grabY), 0, Math.ceil(active.minHeight + 180));
        preview = {
          id, minHeight: active.minHeight, direction: active.direction,
          positions: { ...active.positions, [id]: { x: x / Math.max(1, area.width), y } }
        };
        return arrange();
      };
      const finish = (event, drop) => {
        if (gesture?.pointerId !== event.pointerId) return;
        const active = gesture;
        gesture = null;
        clearTimeout(active.timer);
        clearTimeout(active.previewTimer);
        frame.classList.remove('widget-pressing');
        if (!active.ghost) return;
        const positions = drop && active.moved ? placeAt(active, event) : null;
        preview = null;
        if (positions) {
          state.placements[layoutKey()] = {...active.positions,[id]:positions[id]};
          save();
        }
        arrange();
        landing = { portal: active.portal };
        const ghost = active.ghost;
        if (matchMedia('(prefers-reduced-motion: reduce)').matches || !ghost.animate) {
          clearLanding();
          return;
        }
        const destination = frame.getBoundingClientRect();
        const fromX = active.drawnX || 0, fromY = active.drawnY || 0;
        const toX = destination.left - active.left, toY = destination.top - active.top;
        landing.motion = springMotion(ghost, progress =>
          translate(mix(fromX, toX, Math.min(1, progress)), mix(fromY, toY, Math.min(1, progress))), dropSpring);
        landing.motion.onfinish = clearLanding;
      };
      const start = event => {
        if (gesture) return;
        clearLanding();
        if (!card.contains(event.target) || widgetControl(event.target)) return;
        const box = frame.getBoundingClientRect();
        const active = { pointerId: event.pointerId, x: event.clientX, y: event.clientY,
          width: box.width, height:box.height, left: box.left, top: box.top,
          grabX: event.clientX - box.left, grabY: event.clientY - box.top };
        gesture = active;
        frame.classList.add('widget-pressing');
        active.timer = setTimeout(() => {
          if (gesture !== active || !frame.isConnected) return;
          if (event.pointerType !== 'manual-touch') {
            try { frame.setPointerCapture(active.pointerId); }
            catch { finish(event, false); return; }
          }
          shifts.get(frame)?.cancel();
          const origin = frame.getBoundingClientRect();
          active.left = origin.left;
          active.top = origin.top;
          active.width=origin.width;active.height=origin.height;
          active.grabX = active.x - origin.left;
          active.grabY = active.y - origin.top;
          active.positions = snapshot();
          active.minHeight = deck.getBoundingClientRect().height;
          const selection = window.getSelection?.();
          if (selection?.anchorNode && card.contains(selection.anchorNode)) selection.removeAllRanges();
          const ghost = frame.cloneNode(true);
          ghost.removeAttribute('id');
          ghost.querySelectorAll('[id]').forEach(item => item.removeAttribute('id'));
          ghost.setAttribute('aria-hidden', 'true');
          ghost.inert = true;
          ghost.classList.add('widget-flying');
          Object.assign(ghost.style, {
            left: origin.left + 'px', top: origin.top + 'px', width: origin.width + 'px'
          });
          const portal = el('div', '', 'widget-drag-portal');
          const appearance = getComputedStyle(card);
          for (const property of ['--ui-font', '--ui-ink', '--ui-surface', '--ui-accent', '--ui-muted', '--ui-soft', '--petite-border']) {
            portal.style.setProperty(property, appearance.getPropertyValue(property));
          }
          portal.append(ghost);
          document.body.append(portal);
          // Align the fixed layer to the real viewport box even when the app has a transform.
          const layerBox = ghost.getBoundingClientRect();
          ghost.style.left = (origin.left + origin.left - layerBox.left) + 'px';
          ghost.style.top = (origin.top + origin.top - layerBox.top) + 'px';
          active.portal = portal;
          active.ghost = ghost;
          frame.classList.remove('widget-pressing');
          frame.classList.add('widget-lifted');
        }, 275);
      };
      frame.addEventListener('pointerdown', event => {
        if (settingsVisible() || event.button !== 0 || event.pointerType === 'touch') return;
        start(event);
      });
      frame.addEventListener('gesturestart', event => {
        if (card.contains(event.target) && !widgetControl(event.target)) event.preventDefault();
      }, { passive: false });
      frame.addEventListener('contextmenu', event => {
        if (card.contains(event.target)) event.preventDefault();
      });
      frame.addEventListener('selectstart', event => {
        if (card.contains(event.target)) event.preventDefault();
      });
      frame.addEventListener('dragstart', event => {
        if (card.contains(event.target)) event.preventDefault();
      });
      const movePress = event => {
        if (gesture?.pointerId !== event.pointerId) return;
        const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
        if (!gesture.ghost) {
          if (Math.hypot(dx, dy) > 9) finish(event, false);
          return;
        }
        if (!gesture.moved && Math.hypot(dx, dy) < 5) return;
        const active = gesture;
        active.moved = true;
        const last = active.directionPoint || { x: 0, y: 0 };
        const vx = dx - last.x, vy = dy - last.y;
        const distance = Math.hypot(vx, vy);
        if (distance >= 9) {
          active.direction = { x: vx / distance, y: vy / distance };
          active.directionPoint = { x: dx, y: dy };
        }
        active.drawnX = dx;
        active.drawnY = dy;
        active.ghost.style.transform = translate(dx, dy);

        // Keep input writes immediate and limit layout work to one pass per interval.
        active.previewPoint = { clientX: event.clientX, clientY: event.clientY };
        if (active.previewTimer) return;
        active.previewTimer = setTimeout(() => {
          active.previewTimer = 0;
          if (gesture === active) placeAt(active, active.previewPoint);
        }, 65);
      };
      frame.addEventListener('pointermove', movePress);
      const touchEvent = (event, touch) => ({
        target: event.target, pointerType: 'manual-touch', pointerId: 'touch-' + touch.identifier,
        clientX: touch.clientX, clientY: touch.clientY
      });
      frame.addEventListener('touchstart', event => {
        if (settingsVisible() || event.touches.length !== 1 || !card.contains(event.target) || widgetControl(event.target)) {
          touchStart = lastTouch = null;
          return;
        }
        const point = touchEvent(event, event.changedTouches[0]);
        touchStart = { ...point, time: event.timeStamp };
        // Cancel the native tap at its start. Cancelling touchend is too late for zoom.
        event.preventDefault();
        start(point);
      }, { passive: false });
      frame.addEventListener('touchmove', event => {
        const touch = Array.from(event.changedTouches).find(item => 'touch-' + item.identifier === gesture?.pointerId);
        if (touch) movePress(touchEvent(event, touch));
        if (touchStart && Array.from(event.changedTouches).some(item =>
          'touch-' + item.identifier === touchStart.pointerId &&
          Math.hypot(item.clientX - touchStart.clientX, item.clientY - touchStart.clientY) > 9)) {
          touchStart = lastTouch = null;
        }
      }, { passive: true });
      const endTouch = (event, drop) => {
        const touches = Array.from(event.changedTouches);
        const dragTouch = touches.find(item => 'touch-' + item.identifier === gesture?.pointerId);
        const wasLifted = Boolean(gesture?.ghost);
        if (dragTouch) finish(touchEvent(event, dragTouch), drop);

        const down = touchStart;
        touchStart = null;
        const tap = down && touches.find(item => 'touch-' + item.identifier === down.pointerId);
        if (!drop || wasLifted || !tap || event.timeStamp - down.time >= 275 ||
          Math.hypot(tap.clientX - down.clientX, tap.clientY - down.clientY) > 9) {
          lastTouch = null;
          return;
        }
        if (lastTouch && event.timeStamp - lastTouch.time < 360 &&
          Math.hypot(tap.clientX - lastTouch.x, tap.clientY - lastTouch.y) < 25) {
          lastTouch = null;
          event.preventDefault();
          showSettings(id);
        } else lastTouch = { time: event.timeStamp, x: tap.clientX, y: tap.clientY };
      };
      frame.addEventListener('touchend', event => endTouch(event, true), { passive: false });
      frame.addEventListener('touchcancel', event => endTouch(event, false));
      frame.addEventListener('pointerup', event => finish(event, true));
      frame.addEventListener('pointercancel', event => finish(event, false));
      frame.addEventListener('lostpointercapture', event => finish(event, false));
      return () => {
        clearLanding();
        if (!gesture) return;
        clearTimeout(gesture.timer);
        clearTimeout(gesture.previewTimer);
        if (gesture.ghost) preview = null;
        gesture.portal?.remove();
        gesture = null;
      };
    }

    function renderSettings() {
      settings.replaceChildren();
      if (!selected) return;
      const id = selected;
      const effects = [['fade', t('페이드', 'フェード')], ['float', t('살짝 떠오르기', '浮かび上がる')],['pop',t('톡 등장','ポップ')],['slide',t('옆에서 등장','スライド')],['blur',t('선명해지기','ぼかし解除')],['none',t('없음','なし')]];
      const card = sections[id];
      function sizeInput(label, field, min, max, step) {
        const control = el('label', label);
        const input = el('input');
        input.type = 'range';
        input.min = min;
        input.max = max;
        input.step = step;
        input.value = size(id)[field] || 0;
        const value = el('output', input.value);
        input.oninput = () => {
          value.textContent = input.value;
          state.sizes[id] = { ...size(id), [field]: Number(input.value) };
          styleCard(id, card);
        };
        input.onchange = () => {
          if (field === 'height' && Number(input.value) > 0 && Number(input.value) < 64) {
            input.value = value.textContent = '64';
            state.sizes[id].height = 64;
          }
          save();
        };
        control.append(input, value);
        return control;
      }
      const heading = el('header', '', 'widget-settings-header');
      heading.title = t('끌어서 설정창 이동', 'ドラッグして設定パネルを移動');
      const title = el('h3', titles[id]);
      title.id = settingsId;
      const close = button('×', closeSettings);
      close.className = 'widget-settings-close';
      close.setAttribute('aria-label', t('닫기', '閉じる'));
      let pressed;
      close.addEventListener('touchstart', event => {
        const touch = event.changedTouches[0];
        pressed = { id: touch.identifier, x: touch.clientX, y: touch.clientY };
      }, { passive: true });
      close.addEventListener('touchcancel', () => { pressed = null; });
      close.addEventListener('touchend', event => {
        const touch = Array.from(event.changedTouches).find(item => item.identifier === pressed?.id);
        if (touch && Math.hypot(touch.clientX - pressed.x, touch.clientY - pressed.y) < 10) {
          event.preventDefault();
          closeSettings();
        }
        pressed = null;
      }, { passive: false });
      heading.append(title, close);
      const fields = el('div', '', 'widget-settings-fields');
      const grip = el('div', '', 'widget-settings-grip');
      grip.title = heading.title;
      grip.setAttribute('aria-hidden', 'true');
      settings.append(grip, heading, fields);
      for (const edge of ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw']) {
        const hit = el('span', '', 'widget-settings-edge widget-settings-edge-' + edge);
        hit.dataset.resizeEdge = edge;
        hit.setAttribute('aria-hidden', 'true');
        settings.append(hit);
      }
      const appearance = state.appearances[id] || {};
      const appearanceGroup = el('div', '', 'widget-theme-controls');
      const baseColors = el('div', '', 'widget-settings-page');
      const dateColors = el('div', '', 'widget-settings-page');
      const pages = [
        ['design', t('디자인', 'デザイン'), appearanceGroup],
        ['colors', t('카드 색', 'カード色'), baseColors]
      ];
      const themesPage = el('div', '', 'widget-settings-page');
      if (typeOf(id) === 'calendar') pages.push(
        ['dates', t('날짜 색', '日付色'), dateColors], ['themes', t('테마', 'テーマ'), themesPage],
        ['order', t('내부 배치','内部配置'),calendarOrderSettings(id)]
      );
      pages.push(['photo',t('사진·움짤','写真・GIF'),calendarPhotoSettings(id)]);
      if(window.petiteMotionPanel)pages.push(['motion',t('움직임','動き'),window.petiteMotionPanel(appearance.widgetMotion||state.motion[id],config=>{changeAppearance(id,{widgetMotion:config});window.paintPetiteMotion(card,config);save()},ja)]);
      if(window.petiteAnimationPanel)pages.push(['animation',t('효과','エフェクト'),window.petiteAnimationPanel(appearance.animation,config=>{changeAppearance(id,{animation:config});window.paintPetiteAnimations(card,config);save()},ja)]);
      const textPage=el('div','','widget-settings-page');
      const titleConfig=state.widgetTitles[id]||{};
      const titleField=el('label',t('위젯 제목','ウィジェットのタイトル')),titleInput=el('input');
      titleInput.type='text';titleInput.maxLength=100;titleInput.value=titleConfig.text??titles[id];
      function changeTitle(patch){state.widgetTitles[id]={...(state.widgetTitles[id]||{}),...patch};paintTitle(id,card);save();arrange()}
      titleInput.oninput=()=>changeTitle({text:titleInput.value});titleField.append(titleInput);
      const titleToggle=el('label',t('제목 표시','タイトルを表示')),titleCheck=el('input');
      titleCheck.type='checkbox';titleCheck.checked=titleConfig.visible!==false;titleCheck.onchange=()=>changeTitle({visible:titleCheck.checked});titleToggle.prepend(titleCheck);
      textPage.append(titleField,titleToggle);
      if(liveTypes.includes(typeOf(id))){
        const cfg=state.widgetContent[id]||{};
        function changeContent(patch){state.widgetContent[id]={...(state.widgetContent[id]||{}),...patch};paintLive(id);save();arrange()}
        function toggle(label,key,checked){const row=el('label',label),input=el('input');input.type='checkbox';input.checked=checked;input.onchange=()=>changeContent({[key]:input.checked});row.prepend(input);textPage.append(row)}
        function field(label,key,type='text'){const row=el('label',label),input=el(type==='textarea'?'textarea':'input');if(type!=='textarea')input.type=type;input.value=cfg[key]||'';input.maxLength=500;input.oninput=()=>changeContent({[key]:input.value});row.append(input);textPage.append(row)}
        switch(typeOf(id)){
          case 'clock':
            toggle(t('초 표시','秒を表示'),'seconds',cfg.seconds!==false);
            toggle(t('12시간제','12時間制'),'hour12',cfg.hour12===true);
            toggle(t('날짜 표시','日付を表示'),'date',cfg.date!==false);
            {const gallery=el('div','','petite-clock-gallery');for(const [face,ko,jp] of clockFaces){const sample=el('div','','petite-clock-face-sample');sample.dataset.clockFont=face;const digits=el('div','','widget-live-value');clockArtwork(digits,'12:34',face);sample.append(digits);const b=button('',()=>{changeContent({font:face});for(const x of gallery.children)x.setAttribute('aria-pressed',String(x===b))});b.setAttribute('aria-pressed',String((cfg.font||'airy')===face));b.append(sample,el('span',t(ko,jp)));gallery.append(b)}textPage.append(el('h4',t('시계 스타일','時計のスタイル')),gallery);toggle(t('꺼진 숫자 잔상','消灯セグメント'),'ghost',cfg.ghost!==false);}
            
            break;
          case 'weather':{
            const row=el('label',t('도시 검색','都市検索')),input=el('input');input.type='search';input.placeholder=t('예: 서울, 부산, Tokyo','例: 東京、ソウル');input.value=cfg.place?.name||'';row.append(input);
            const results=el('div','','petite-weather-results'),notice=el('p','','widget-status');
            let searchRevision=0;
            const search=button(t('도시 찾기','都市を検索'),async()=>{const name=input.value.trim();if(name.length<2)return;const rev=++searchRevision;search.disabled=true;notice.textContent=t('검색 중…','検索中…');results.replaceChildren();
              try{const q=new URLSearchParams({name,count:'8',language:ja?'ja':'ko',format:'json'});const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?'+q,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('search');const data=await r.json();if(rev!==searchRevision)return;notice.textContent=(data.results||[]).length?'':t('검색 결과가 없어. 영문 도시명도 시도해 봐.','検索結果がありません。英語名も試してください。');
               for(const p of data.results||[]){if(!Number.isFinite(p.latitude)||!Number.isFinite(p.longitude))continue;const label=[p.name,p.admin1,p.country].filter(Boolean).join(' · ');results.append(button(label,()=>{changeContent({place:{name:p.name,latitude:p.latitude,longitude:p.longitude}});input.value=p.name;results.replaceChildren();notice.textContent=t('설정 완료','設定完了')}))}
              }catch{notice.textContent=t('도시 검색을 불러오지 못했어.','検索に失敗しました。')}finally{search.disabled=false}
            });
            textPage.append(row,search,notice,results,el('small',t('날씨: Open-Meteo · 도시를 직접 선택하며 GPS를 사용하지 않아.','天気: Open-Meteo · GPSは使用しません。')));
            toggle(t('날씨에 따른 자동 효과','天気に連動するエフェクト'),'autoWeatherEffect',cfg.autoWeatherEffect!==false);toggle(t('최고·최저 기온','最高・最低気温'),'highLow',cfg.highLow!==false);toggle(t('습도 표시','湿度'),'humidity',cfg.humidity===true);break;
          }
          case 'countdown':field(t('기준 날짜','基準日'),'target','date');field(t('설명','説明'),'caption');break;
          case 'quote':field(t('문구','文章'),'text','textarea');field(t('작은 설명','小さな説明'),'caption');textPage.append(choice(t('글자 정렬','文字揃え'),[['left',t('왼쪽','左')],['center',t('가운데','中央')],['right',t('오른쪽','右')]],cfg.align||'center',align=>changeContent({align})));break;
        }
      }
      pages.push(['text',t('제목·내용','タイトル・内容'),textPage]);
      const previewCard = el('div', '', 'archive-home-widget widget-theme-preview');
      if (typeOf(id) === 'calendar') {
        const art = el('div', '', 'widget-calendar-illustration');
        art.setAttribute('aria-hidden', 'true');
        previewCard.append(art);
      }
      previewCard.append(el('h3', titles[id]));
      if (typeOf(id) === 'calendar') {
        const dates = el('div', '', 'widget-preview-dates');
        const today = new Date().getDate();
        dates.append(el('span', String(today), 'widget-preview-today'),
          el('span', String(today === 1 ? 2 : today - 1), 'widget-preview-selected'));
        previewCard.append(dates);
      } else {
        previewCard.append(el('p', t('글자와 바탕 미리보기', '文字と背景のプレビュー')));
      }
      const updateAppearance = patch => {
        changeAppearance(id, patch);
        applyAppearance(id, card);
        applyAppearance(id, previewCard);
        save();
      };
      applyAppearance(id, previewCard);
      const detailPage=el('div','','widget-settings-page');
      function detailChoice(label,key,options,fallback){detailPage.append(choice(label,options,appearance[key]??fallback,value=>{updateAppearance({[key]:value});fitMemo(id);fitCalendar(id)}))}
      function detailRange(label,key,min,max,step,fallback){
        const row=el('label',label),input=el('input'),value=el('span',String(appearance[key]??fallback));
        Object.assign(input,{type:'range',min,max,step,value:appearance[key]??fallback});
        input.oninput=()=>{value.textContent=input.value;updateAppearance({[key]:Number(input.value)});fitMemo(id);fitCalendar(id)};
        row.append(input,value);detailPage.append(row);
      }
      detailChoice(t('배경 패턴','背景パターン'),'pattern',widgetPatterns,'none');
      detailChoice(t('장식','飾り'),'decoration',widgetDecorations,'none');
      detailChoice(t('테두리 스타일','枠線'), 'borderStyle',[['default',t('기본','標準')],['solid',t('실선','実線')],['dashed',t('점선','破線')],['dotted',t('도트','点線')],['double',t('이중선','二重線')],['none',t('없음','なし')]],'default');
      detailChoice(t('그림자','影'),'shadow',[['default',t('기본','標準')],['none',t('없음','なし')],['soft',t('은은하게','柔らかい')],['lifted',t('입체','立体')]],'default');
      detailRange(t('모서리 둥글기','角丸'), 'radius',0,40,1,9);
      detailRange(t('테두리 두께','枠線の太さ'),'borderWidth',0,6,1,1);
      detailRange(t('안쪽 여백','内側余白'),'padding',2,28,1,10);
      pages.push(['details',t('세부 꾸미기','細部装飾'),detailPage]);
      const fontPage=el('div','','widget-settings-page');
      const fontSelect=el('select'),fontField=el('label',t('글씨체','フォント'));
      function refreshFontList(){
        fontSelect.replaceChildren();
        for(const [value,label] of [...calendarFonts,...state.customWidgetFonts.map(f=>['local:'+f.id,f.name])]){const option=el('option',label);option.value=value;fontSelect.append(option)}
        fontSelect.value=(state.appearances[id]||{}).font||'default';
      }
      fontSelect.onchange=()=>{updateAppearance({font:fontSelect.value});fitMemo(id);fitCalendar(id)};
      fontField.append(fontSelect);fontPage.append(fontField);
      const file=el('input');Object.assign(file,{type:'file',accept:'.ttf,.otf,.woff,.woff2',hidden:true});
      const fontStatus=el('p','','widget-status');
      const uploadFont=button(t('＋ 내 폰트 파일 추가','＋ フォントを追加'),()=>file.click());
      file.onchange=async()=>{
        const blob=file.files?.[0];file.value='';if(!blob)return;
        if(!/\.(ttf|otf|woff2?)$/i.test(blob.name)||blob.size>15*1024*1024){fontStatus.textContent=t('15MB 이하의 TTF·OTF·WOFF 파일을 골라 줘.','15MB以下のフォントを選んでください。');return}
        uploadFont.disabled=true;
        try{const meta={id:crypto.randomUUID(),name:blob.name.replace(/\.[^.]+$/,'')};await loadWidgetFont(meta,blob);await calendarGifStore(fontLibraryKey+':'+meta.id,'put',blob);state.customWidgetFonts.push(meta);localStorage.setItem(fontLibraryKey,JSON.stringify(state.customWidgetFonts));updateAppearance({font:'local:'+meta.id});refreshFontList();fitMemo(id);fitCalendar(id);fontStatus.textContent=t('등록 완료','登録完了')}
        catch{fontStatus.textContent=t('폰트를 읽거나 저장할 수 없어.','フォントを読み込めません。')}
        finally{uploadFont.disabled=false}
      };
      fontPage.append(uploadFont,file,fontStatus);
      const fontOptions=[['default',t('기본','標準')],['left',t('왼쪽','左')],['center',t('가운데','中央')],['right',t('오른쪽','右')]];
      fontPage.append(choice(t('글씨 정렬','文字揃え'),fontOptions,appearance.align||'default',align=>updateAppearance({align})),choice(t('글씨 굵기','文字の太さ'),[['normal',t('기본','標準')],['bold',t('굵게','太字')]],appearance.weight||'normal',weight=>{updateAppearance({weight});fitMemo(id);fitCalendar(id)}));
      const textSize=el('label',t('글씨 크기 (%)','文字サイズ (%)')),textSlider=el('input'),textValue=el('span',String(appearance.textScale||100));
      Object.assign(textSlider,{type:'range',min:50,max:200,step:5,value:appearance.textScale||100});
      textSlider.oninput=()=>{textValue.textContent=textSlider.value;updateAppearance({textScale:Number(textSlider.value)});fitMemo(id);fitCalendar(id)};textSize.append(textSlider,textValue);fontPage.append(textSize);
      const line=el('label',t('줄 간격','行間')),lineSlider=el('input');Object.assign(lineSlider,{type:'range',min:1,max:2.5,step:.1,value:appearance.lineHeight||1.5});lineSlider.oninput=()=>{updateAppearance({lineHeight:Number(lineSlider.value)});fitMemo(id);fitCalendar(id)};line.append(lineSlider);fontPage.append(line);
      if(typeOf(id)==='memo'){const row=el('label',t('메모 글씨 자동 맞춤','文字の自動調整')),check=el('input');check.type='checkbox';check.checked=appearance.autoText!==false;check.onchange=()=>{updateAppearance({autoText:check.checked});fitMemo(id)};row.prepend(check);fontPage.append(row)}
      refreshFontList();pages.push(['font',t('글씨체','フォント'),fontPage]);
      const random = button(t('이 위젯 랜덤', 'このウィジェットをランダムに変更'), () => {
        applyPalette(-1, id, true);
        renderSettings();
        settings.querySelector('.widget-theme-random').focus();
      });
      random.className = 'widget-theme-random widget-text-action';
      function styleChoices(label, options, value, kind, update) {
        const group = el('fieldset', '', 'widget-style-group');
        group.append(el('legend', label));
        const items = el('div', '', 'widget-style-options');
        const buttons = [];
        for (const [key, name] of options) {
          const item = button('', () => {
            update(key);
            for (const control of buttons) {
              control.setAttribute('aria-pressed', String(control === item));
            }
          });
          item.className = 'widget-style-option';
          item.setAttribute('aria-pressed', String(value === key));
          const sample = el('span', '', 'widget-style-sample');
          sample.dataset.sample = kind + '-' + key;
          if (kind === 'font') sample.textContent = ja ? 'あ' : '가';
          sample.setAttribute('aria-hidden', 'true');
          item.append(sample, document.createTextNode(name));
          buttons.push(item);
          items.append(item);
        }
        group.append(items);
        return group;
      }
      appearanceGroup.append(previewCard);
      if (typeOf(id) === 'calendar') appearanceGroup.append(
        styleChoices(t('달력 모양', 'カレンダーの形'), calendarShapes, appearance.calendarShape || 'classic', 'calendar',
          calendarShape => updateAppearance({ calendarShape }))
      );
      appearanceGroup.append(
        styleChoices(t('카드 모양', 'カードの形'), designs, appearance.design || 'plain', 'card',
          design => updateAppearance({ design }))
      );
      if (typeOf(id) === 'calendar') appearanceGroup.append(
        styleChoices(t('날짜 표시 모양', '日付マークの形'), marks, appearance.mark || 'rounded', 'date',
          mark => updateAppearance({ mark })),
        styleChoices(t('달력 글씨체', 'カレンダーの文字'), calendarFonts, appearance.calendarFont || 'default', 'font',
          calendarFont => updateAppearance({ calendarFont }))
      );
      const colors = el('div', '', 'widget-color-fields');
      const datePickers = el('div', '', 'widget-color-fields');
      for (const key of ['background', 'text', 'accent', 'border', ...(typeOf(id) === 'calendar' ? calendarColors : [])]) {
        const [caption, fallback] = colorFields[key];
        const label = el('label', caption, 'widget-color-chip');
        const picker = el('input');
        picker.type = 'color';
        picker.value = appearance[key] || (key === 'background' && hex(state.tones[id]) ? state.tones[id] : fallback);
        picker.oninput = () => {
          changeAppearance(id, { [key]: picker.value });
          applyAppearance(id, card);
          applyAppearance(id, previewCard);
        };
        picker.onchange = save;
        label.append(picker);
        (calendarColors.includes(key) ? datePickers : colors).append(label);
      }
      function randomColors(scope) {
        const action = button(t('색만 랜덤', '色だけランダム'), () => {
          applyPalette(-1, id, false, scope);
          renderSettings();
          settings.querySelector('.widget-color-random[data-color-scope="' + scope + '"]').focus({ preventScroll: true });
        });
        action.className = 'widget-text-action widget-color-random';
        action.dataset.colorScope = scope;
        return action;
      }
      baseColors.append(colors,window.petiteRandomControls('widgets',ja), randomColors('card'));
      dateColors.append(datePickers,window.petiteRandomControls('widgets',ja), randomColors('dates'));
      if (typeOf(id) === 'calendar') {
        const list = el('div', '', 'widget-calendar-themes');
        for (const theme of calendarThemes) {
          const colors = paletteAppearance(theme.palette);
          const item = button('', () => {
            updateAppearance({ ...colors.card, ...colors.dates, design: theme.design, mark: theme.mark,
              calendarFont: theme.font, calendarTheme: theme.key, ...(theme.shape && { calendarShape: theme.shape }) });
            for (const choice of list.children) choice.setAttribute('aria-pressed', String(choice === item));
          });
          item.dataset.calendarTheme = theme.key;
          item.className = 'widget-calendar-theme';
          item.setAttribute('aria-pressed', String(appearance.calendarTheme === theme.key));
          const sample = el('span', '', 'widget-calendar-theme-sample');
          sample.setAttribute('aria-hidden', 'true');
          sample.style.setProperty('--theme-background', colors.card.background);
          sample.style.setProperty('--theme-ink', colors.card.text);
          sample.style.setProperty('--theme-dots', colors.dates.todayFill);
          sample.style.setProperty('--theme-selected', colors.dates.selectedFill);
          for (let number = 1; number <= 7; number++) sample.append(el('span', String(number)));
          if (theme.illustrated) {
            const art = el('span', '', 'widget-calendar-illustration');
            art.setAttribute('aria-hidden', 'true');
            item.classList.add('calendar-has-illustration');
            item.append(art);
          }
          item.append(sample, document.createTextNode(theme.name));
          list.append(item);
        }
        themesPage.append(list, savedCalendarThemes(updateAppearance, list));
      }
      const resetDesign = button(t('초기화', '初期化'), () => {
        delete state.appearances[id];
        delete state.tones[id];
        styleCard(id, card);
        save();
        renderSettings();
        settings.querySelector('.widget-theme-random').focus();
      });
      resetDesign.className = 'widget-text-action';
      const themeActions = el('div', '', 'widget-theme-actions');
      themeActions.append(window.petiteRandomControls('widgets',ja),random, resetDesign);
      appearanceGroup.append(themeActions);
      const sizeGroup = el('div', '', 'widget-layout-settings');
      sizeGroup.append(
        choice(t('등장 효과', '登場効果'), effects, state.effects[id] || 'fade', value => {
          state.effects[id] = value; save(); play(card, value);
        }),
        sizeInput(t('너비 (%)', '幅 (%)'), 'width', minimumWidth, 100, 1),
        sizeInput(t('높이 (0은 자동)', '高さ (0は自動)'), 'height', 0, 680, 1),
        button(t('크기 초기화', 'サイズを戻す'), () => {
          delete state.sizes[id]; styleCard(id, card); save(); renderSettings();
          settings.querySelector('.widget-layout-settings select').focus();
        })
      );
      if(state.instances[id])sizeGroup.append(button(t('이 위젯 삭제','このウィジェットを削除'),()=>{
        if(!confirm(t('이 위젯을 삭제할까요?','このウィジェットを削除しますか？')))return;
        closeSettings();
        observer?.unobserve(sections[id]);
        {const data=calendarPhotoStates.get(id);if(data?.content)observer?.unobserve(data.content);if(data){data.disposed=true;++data.revision;releaseCalendarGif(data);calendarGifStore(data.photoKey,'delete').catch(()=>{});try{localStorage.removeItem(data.photoKey)}catch{}}}
        delete state.instances[id];
        for(const field of ['sizes','tones','effects','appearances','motion','memos','calendarPhotos','widgetTitles','widgetContent','widgetMedia'])delete state[field][id];
        for(const positions of Object.values(state.placements))delete positions[id];
        state.visible=state.visible.filter(x=>x!==id);state.order=state.order.filter(x=>x!==id);
        delete sections[id];delete titles[id];calendarPhotoStates.delete(id);
        save();draw();
      }));
      pages.push(['layout', t('크기·효과', 'サイズ・効果'), sizeGroup]);
      if (typeOf(id) === 'memo') {
        const label = el('label', t('메모 내용', 'メモの内容'));
        const input = el('textarea');
        input.maxLength = 280;
        input.value = (id==='memo'?state.memo:state.memos[id]) || '';
        input.oninput = () => { if(id==='memo')state.memo=input.value;else state.memos[id]=input.value; styleCard(id, card); save(); };
        label.append(input);
        textPage.append(label);
      }
      const tabOrder=['design','details','colors','dates','themes','font','text','photo','order','layout','motion','animation'];
      pages.sort((a,b)=>tabOrder.indexOf(a[0])-tabOrder.indexOf(b[0]));
      const tabs = el('div', '', 'widget-settings-tabs');
      tabs.setAttribute('aria-label', t('설정 항목', '設定項目'));
      if (!pages.some(([key]) => key === settingsPage)) settingsPage = 'design';
      const tabButtons = new Map();
      const showPage = key => {
        settingsPage = key;
        for (const [page, , panel] of pages) {
          panel.hidden = page !== key;
          tabButtons.get(page).setAttribute('aria-pressed', String(page === key));
        }
        const visiblePage = pages.find(([page]) => page === key)?.[2];
        if (key === 'colors' || key === 'dates' || key === 'themes') visiblePage.prepend(previewCard);
        else if (previewCard.parentElement !== appearanceGroup) appearanceGroup.prepend(previewCard);
        if (settingsOpen) placeSettings();
      };
      for (const [key, name] of pages) {
        const tab = button(name, () => showPage(key));tab.dataset.settingsCategory=key;
        tabButtons.set(key, tab);
        tabs.append(tab);
      }
      fields.append(tabs, ...pages.map(([, , panel]) => panel));
      showPage(settingsPage);
    }

    function settingsPosition(anchor, panel, viewport, scrollRoom) {
      const gap = 10, edge = 10;
      const maxLeft = Math.max(edge, viewport.width - panel.width - edge);
      const bottomEdge = 22;
      const maxTop = Math.max(edge, viewport.height - panel.height - bottomEdge);
      const alignedTop = cap(anchor.top, edge, maxTop);
      if (anchor.right + gap <= maxLeft) return { left: anchor.right + gap, top: alignedTop, scroll: 0 };
      if (anchor.left - gap - panel.width >= edge) {
        return { left: anchor.left - gap - panel.width, top: alignedTop, scroll: 0 };
      }
      const left = cap(anchor.left + (anchor.width - panel.width) / 2, edge, maxLeft);
      const below = anchor.bottom + gap;
      const above = anchor.top - gap - panel.height;
      if (below <= maxTop && (above < edge || below <= maxTop - 20)) {
        return { left, top: cap(below, edge, maxTop), scroll: 0 };
      }
      if (above >= edge) return { left, top: cap(above, edge, maxTop), scroll: 0 };

      const toBelow = below - maxTop;
      const toAbove = edge - above;
      const canFitBoth = anchor.height + panel.height + gap + edge + bottomEdge <= viewport.height;
      if (canFitBoth && scrollRoom) {
        const choices = [
          { scroll: toBelow, top: maxTop, fits: scrollRoom.down >= toBelow },
          { scroll: -toAbove, top: edge, fits: scrollRoom.up >= toAbove }
        ].filter(option => option.fits).sort((a, b) => Math.abs(a.scroll) - Math.abs(b.scroll));
        if (choices.length) return { left, top: choices[0].top, scroll: choices[0].scroll };
      }
      return { left, top: toBelow <= toAbove ? maxTop : edge, scroll: 0 };
    }

    function paintSettingsPosition(position, panel) {
      const left = cap(position.left, 8, Math.max(8, document.documentElement.clientWidth - panel.width - 8));
      const top = cap(position.top, 8, Math.max(8, window.innerHeight - panel.height - 8));
      settings.style.setProperty('--widget-settings-x', left + 'px');
      settings.style.setProperty('--widget-settings-y', top + 'px');
      return { left, top };
    }

    function placeSettings(makeRoom = false) {
      if(settingsDrag)return;
      if (settingsPositionOverride) {
        if (!settingsDrag) settingsPositionOverride = paintSettingsPosition(settingsPositionOverride, settings.getBoundingClientRect());
        return;
      }
      const widget = sections[selected];
      if (!widget?.isConnected) return;
      const viewport = { width: document.documentElement.clientWidth, height: window.innerHeight };
      const anchor = widget.getBoundingClientRect();
      const offscreen = anchor.bottom <= 0 || anchor.top >= viewport.height ||
        anchor.right <= 0 || anchor.left >= viewport.width;
      settings.style.visibility = offscreen ? 'hidden' : '';
      wrap.classList.toggle('widget-settings-visible', !offscreen);
      if (offscreen) return;
      const page = document.scrollingElement;
      const scrollRoom = makeRoom && page ? {
        up: page.scrollTop,
        down: Math.max(0, page.scrollHeight - viewport.height - page.scrollTop)
      } : null;
      const panel = settings.getBoundingClientRect();
      const position = settingsPosition(anchor, panel, viewport, scrollRoom);
      if (position.scroll) window.scrollBy({ top: position.scroll, behavior: 'instant' });
      paintSettingsPosition(position, panel);
    }

    function showSettings(id) {
      if (!settingsOpen || selected !== id) {
        settingsPage = 'design';
        settingsPositionOverride = null;
        settings.style.removeProperty('--widget-settings-width');
        settings.style.removeProperty('--widget-settings-height');
      }
      selected = id;
      renderSettings();
      if (!settingsOpen) {
        settings.hidden = false;
        if (hasPopover) settings.showPopover();
        settingsOpen = true;
        wrap.classList.add('widget-settings-visible');
        followSettings();
      }
      placeSettings(true);
      settings.querySelector('.widget-settings-tabs [aria-pressed=true]')?.focus({ preventScroll: true });
    }

    function bindQuickSettings(card, id) {
      if (!account) return;
      card.ondblclick = event => {
        if (!widgetControl(event.target) && !settingsVisible()) showSettings(id);
      };
    }

    let cleanGestures = [];
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(arrange) : null;
    observer?.observe(deck);
    dockHost?.addEventListener('petite-banner-layout',arrange);
    for(const data of calendarPhotoStates.values())if(data.content)observer?.observe(data.content);
    function draw() {
      cleanGestures.forEach(clean => clean());
      cleanGestures = [];
      for (const frame of frames()) observer?.unobserve(frame);
      deck.replaceChildren();
      const visible = state.order.filter(id => state.visible.includes(id));
      for (const [index, id] of visible.entries()) {
        const card = sections[id];
        card.dataset.widgetId = id;
        const frame = el('div', '', account ? 'widget-frame can-edit' : 'widget-frame');
        bindQuickSettings(card, id);
        if (account) {
          const controls = el('div', '', 'widget-card-controls');
          let moved = false;
          const heading = card.querySelector('h3');
          const drag = editing ? button(t('이동', '移動'), () => { if (!moved) showSettings(id); }) : heading;
          drag.title = t('끌어서 위젯 이동', 'ドラッグして移動');
          if (editing) {
            drag.setAttribute('aria-label', titles[id] + ' · ' + drag.title);
            drag.className = 'widget-grip';
          }
          if (editing) pointer(drag, event => { moved = false; return { x: event.clientX, y: event.clientY, target: null }; }, (gesture, event) => {
            if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 6) return;
            moved = true;
            const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('.widget-frame');
            deck.querySelector('.widget-drop')?.classList.remove('widget-drop');
            gesture.target = target && target !== frame && deck.contains(target) ? target : null;
            gesture.target?.classList.add('widget-drop');
          }, (gesture, _event, commit) => {
            gesture.target?.classList.remove('widget-drop');
            if (commit && gesture.target) move(id, gesture.target.dataset.widgetId);
          });
          const step = (symbol, label, neighbor) => {
            const item = button(symbol, () => {
              move(id, neighbor);
              const frame = sections[id].parentElement;
          (frame.querySelector('.widget-grip') || sections[id].querySelector('h3'))?.focus();
            });
            item.disabled = !neighbor;
            item.setAttribute('aria-label', titles[id] + ' · ' + label);
            return item;
          };
          const customize = button(t('설정', '設定'), () => {
            showSettings(id);
          });
          customize.setAttribute('aria-label', titles[id] + ' · ' + customize.textContent);
          if (editing) {
            controls.append(drag, step('‹', t('앞으로', '前へ'), visible[index - 1]),
              step('›', t('뒤로', '後ろへ'), visible[index + 1]), customize);
            frame.append(controls);
          }
        }
        frame.append(card);
        if (account) {
          for (const edge of ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw']) {
            const edgeHandle = el('span', '', 'widget-edge widget-edge-' + edge);
            edgeHandle.setAttribute('aria-hidden', 'true');
            frame.append(edgeHandle);
            const horizontal = edge.includes('w') ? -1 : edge.includes('e') ? 1 : 0;
            const vertical = edge.includes('n') ? -1 : edge.includes('s') ? 1 : 0;
            pointer(edgeHandle, event => {
              const bounds = card.getBoundingClientRect();
              return { x: event.clientX, y: event.clientY, width: frame.getBoundingClientRect().width,
                height: bounds.height, original: state.sizes[id], changed: false,
                positions: state.placements[layoutKey()] ? snapshot() : null,
                deckHeight: deck.clientHeight };
            }, (gesture, event) => {
              const dx = event.clientX - gesture.x;
              const dy = event.clientY - gesture.y;
              if (!gesture.changed && Math.hypot(dx * horizontal, dy * vertical) < 4) return;
              gesture.changed = true;
              card.classList.add('is-resizing');
              state.sizes[id] = {
                width: horizontal ? cap(Math.round((gesture.width + dx * horizontal) * 100 / Math.max(1, deck.clientWidth)), minimumWidth, 100) : size(id).width,
                height: vertical ? cap(Math.round(gesture.height + dy * vertical), minimumHeight, 680) : size(id).height
              };
              styleCard(id, card);
              if (gesture.positions) {
                const origin = gesture.positions[id];
                const width = Math.max(1, deck.clientWidth);
                preview = {
                  id, minHeight: gesture.deckHeight, positions: { ...gesture.positions, [id]: {
                    x: origin.x + (horizontal < 0 ? (gesture.width - frame.offsetWidth) / width : 0),
                    y: origin.y + (vertical < 0 ? gesture.height - card.offsetHeight : 0),
                    ...(origin.dock?{dock:{...origin.dock,x:origin.dock.x+(horizontal<0?(gesture.width-frame.offsetWidth)/Math.max(1,window.petiteBannerDockGeometry?.(dockHost)?.width||width):0),y:origin.dock.y+(vertical<0?gesture.height-card.offsetHeight:0)}}:{})
                  } }
                };
                arrange();
              }
            }, (gesture, _event, commit) => {
              card.classList.remove('is-resizing');
              if (!gesture.changed) return;
              const nextPositions = gesture.positions && commit ? arrange() : null;
              if (gesture.positions) preview = null;
              if (commit) {
                if (nextPositions) state.placements[layoutKey()] = {...gesture.positions,[id]:nextPositions[id]};
                save();
              } else {
                if (gesture.original) state.sizes[id] = gesture.original;
                else delete state.sizes[id];
                styleCard(id, card);
              }
              arrange();
            });
          }
        }
        frame.dataset.widgetId = id;
        styleCard(id, card);
        deck.append(frame);
        observer?.observe(frame);
        if (account) cleanGestures.push(bindLongPress(frame, card, id));
      }
      arrange();
      renderSettings();
    }

    draw();
    if(account&&typeof indexedDB!=='undefined')for(const meta of state.customWidgetFonts)calendarGifStore(fontLibraryKey+':'+meta.id,'get').then(blob=>blob instanceof Blob?loadWidgetFont(meta,blob):null).then(()=>{if(wrap.isConnected)arrange()}).catch(()=>{});
    const liveTimer=setInterval(()=>{if(!wrap.isConnected)return;const now=new Date();for(const id of state.visible)paintLive(id,now)},1000);
    for (const id of state.visible) {
      if (sections[id]) play(sections[id], state.effects[id] || 'fade');
    }
    return () => {
      clearInterval(liveTimer);
      closeSettings();
      cleanGestures.forEach(clean => clean());
      observer?.disconnect();
      for(const data of calendarPhotoStates.values()){data.disposed=true;++data.revision;releaseCalendarGif(data)}
      dockHost?.removeEventListener('petite-banner-layout',arrange);
      for(const frame of frames()){delete frame.dataset.bannerDocked;delete frame.dataset.bannerDockY;delete frame.dataset.bannerDockPreview;}
      if(dockHost)window.petiteReserveBannerRow?.(dockHost);
    };
  };
})();
