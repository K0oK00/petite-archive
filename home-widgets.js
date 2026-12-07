(() => {
  'use strict';

  window.mountPetiteWidgets = (wrap, { calendar, recent, rows, account, scope, ja, pairButton }) => {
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
    const ids = ['calendar', 'recent', 'memo', 'favorites'];
    const titles = {
      calendar: t('달력', 'カレンダー'),
      recent: t('최근 추가한 페어', '最近追加したペア'),
      memo: t('한 줄 메모', 'ひとことメモ'),
      favorites: t('즐겨찾기', 'お気に入り')
    };
    const defaults = { order: ids, visible: ids.slice(0, 2), sizes: {}, tones: {}, effects: {}, position: 'after', memo: '' };
    let state = { ...defaults };
    if (account) {
      try { state = { ...defaults, ...JSON.parse(localStorage.getItem(key) || '{}') }; } catch {}
    }
    state.order = [...new Set([...state.order.filter(id => ids.includes(id)), ...ids])];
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

    const memo = el('section', '', 'archive-home-widget');
    const memoText = el('p', '', 'widget-memo-text');
    memo.append(el('h3', titles.memo), memoText);
    const favorites = el('section', '', 'archive-home-widget');
    favorites.append(el('h3', titles.favorites));
    const starred = rows.filter(pair => pair.theme?.favorite).slice(0, 5);
    for (const pair of starred) favorites.append(pairButton(pair));
    if (!starred.length) favorites.append(el('p', t('즐겨찾기한 페어가 없어.', 'お気に入りのペアはまだありません。')));
    const sections = { calendar, recent, memo, favorites };
    const deck = el('div', '', 'widget-deck');
    const toolbar = el('div', '', 'widget-toolbar');
    const tools = el('div', '', 'widget-tools');
    const settings = el('div', '', 'widget-settings');
    tools.hidden = settings.hidden = true;
    let editing = false;
    let selected = '';
    const edit = button(t('위젯 꾸미기', 'ウィジェットを編集'), () => {
      editing = !editing;
      tools.hidden = !editing;
      edit.textContent = editing ? t('꾸미기 완료', '編集を完了') : t('위젯 꾸미기', 'ウィジェットを編集');
      edit.setAttribute('aria-expanded', String(editing));
      if (!editing) selected = '';
      draw();
    });
    edit.setAttribute('aria-expanded', 'false');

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
      tools.append(toggles, placement);
      toolbar.append(edit, status);
    }
    wrap.replaceChildren(toolbar, tools, settings, deck);
    wrap.dataset.placement = state.position;

    function play(element, effect) {
      if (effect === 'none' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const frames = effect === 'float'
        ? [{ opacity: 0.55, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }]
        : [{ opacity: 0.45 }, { opacity: 1 }];
      element.animate?.(frames, { duration: 260, easing: 'ease-out' });
    }

    const cap = (value, min, max) => Math.max(min, Math.min(max, value));
    const size = id => ({ width: 50, height: 0, ...state.sizes[id] });
    function styleCard(id, card) {
      const current = size(id);
      card.parentElement.style.setProperty('--widget-width', cap(current.width, 25, 100) + '%');
      card.style.setProperty('--widget-height', current.height ? cap(current.height, 120, 680) + 'px' : 'auto');
      card.dataset.tone = state.tones[id] || 'default';
      memoText.textContent = state.memo || t('아직 적어둔 메모가 없어.', 'メモはまだありません。');
    }

    function move(id, target) {
      if (!target || id === target) return;
      const destination = state.order.indexOf(target);
      state.order = state.order.filter(widget => widget !== id);
      state.order.splice(destination, 0, id);
      save();
      draw();
      play(sections[id].parentElement, 'float');
    }

    function pointer(handle, begin, drag, end) {
      let active;
      handle.onpointerdown = event => {
        if (event.button !== 0) return;
        active = { pointerId: event.pointerId, ...begin(event) };
        handle.setPointerCapture(event.pointerId);
      };
      handle.onpointermove = event => {
        if (active?.pointerId === event.pointerId) drag(active, event);
      };
      function finish(event, commit) {
        if (active?.pointerId !== event.pointerId) return;
        const gesture = active;
        active = null;
        end(gesture, event, commit);
      }
      handle.onpointerup = event => finish(event, true);
      handle.onpointercancel = handle.onlostpointercapture = event => finish(event, false);
    }

    function renderSettings() {
      settings.replaceChildren();
      settings.hidden = !editing || !selected;
      if (settings.hidden) return;
      const id = selected;
      const palette = [
        ['default', t('기본', '標準')], ['rose', t('로즈', 'ローズ')],
        ['mint', t('민트', 'ミント')], ['lavender', t('라벤더', 'ラベンダー')]
      ];
      const effects = [['fade', t('페이드', 'フェード')], ['float', t('살짝 떠오르기', '浮かび上がる')], ['none', t('없음', 'なし')]];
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
        input.onchange = save;
        control.append(input, value);
        return control;
      }
      settings.append(el('strong', titles[id]),
        choice(t('색', '色'), palette, state.tones[id] || 'default', value => {
          state.tones[id] = value; styleCard(id, card); save();
        }),
        choice(t('등장 효과', '登場効果'), effects, state.effects[id] || 'fade', value => {
          state.effects[id] = value; save(); play(card, value);
        }),
        sizeInput(t('너비 (%)', '幅 (%)'), 'width', 25, 100, 1),
        sizeInput(t('높이 (0은 자동)', '高さ (0は自動)'), 'height', 0, 680, 1),
        button(t('크기 초기화', 'サイズを戻す'), () => {
          delete state.sizes[id]; styleCard(id, card); save(); renderSettings(); settings.querySelector('select').focus();
        })
      );
      if (id === 'memo') {
        const label = el('label', t('메모 내용', 'メモの内容'));
        const input = el('textarea');
        input.maxLength = 280;
        input.value = state.memo;
        input.oninput = () => { state.memo = input.value; styleCard(id, card); save(); };
        label.append(input);
        settings.append(label);
      }
    }

    function draw() {
      deck.replaceChildren();
      const visible = state.order.filter(id => state.visible.includes(id));
      for (const [index, id] of visible.entries()) {
        const card = sections[id];
        card.dataset.widgetId = id;
        const frame = el('div', '', editing ? 'widget-frame is-editing' : 'widget-frame');
        if (editing) {
          const controls = el('div', '', 'widget-card-controls');
          const drag = button('⠿', () => { selected = id; renderSettings(); settings.querySelector('select')?.focus(); });
          drag.title = t('끌어서 위젯 이동', 'ドラッグして移動');
          drag.setAttribute('aria-label', titles[id] + ' · ' + drag.title);
          drag.className = 'widget-grip';
          pointer(drag, event => ({ x: event.clientX, y: event.clientY, target: null }), (gesture, event) => {
            if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 6) return;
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
              deck.querySelector('[data-widget-id="' + id + '"] .widget-grip')?.focus();
            });
            item.disabled = !neighbor;
            item.setAttribute('aria-label', titles[id] + ' · ' + label);
            return item;
          };
          const customize = button(t('설정', '設定'), () => {
            selected = id; renderSettings(); settings.querySelector('select')?.focus();
          });
          customize.setAttribute('aria-label', titles[id] + ' · ' + customize.textContent);
          controls.append(drag, step('‹', t('앞으로', '前へ'), visible[index - 1]),
            step('›', t('뒤로', '後ろへ'), visible[index + 1]), customize);
          frame.append(controls);
        }
        frame.append(card);
        if (editing) {
          const resize = button('↘', () => { selected = id; renderSettings(); settings.querySelector('input[type=range]')?.focus(); });
          resize.className = 'widget-resize';
          resize.setAttribute('aria-label', titles[id] + ' · ' + t('크기 조절', 'サイズを変更'));
          frame.append(resize);
          pointer(resize, event => ({
            x: event.clientX, y: event.clientY, width: size(id).width,
            height: card.getBoundingClientRect().height, original: state.sizes[id], changed: false
          }), (gesture, event) => {
            const dx = event.clientX - gesture.x;
            const dy = event.clientY - gesture.y;
            if (!gesture.changed && Math.hypot(dx, dy) < 5) return;
            gesture.changed = true;
            state.sizes[id] = {
              width: cap(Math.round(gesture.width + dx * 100 / Math.max(1, deck.clientWidth)), 25, 100),
              height: cap(Math.round(gesture.height + dy), 120, 680)
            };
            styleCard(id, card);
          }, (gesture, _event, commit) => {
            if (!gesture.changed) return;
            if (!commit) {
              if (gesture.original) state.sizes[id] = gesture.original;
              else delete state.sizes[id];
              styleCard(id, card);
            } else {
              save();
              play(card, 'fade');
            }
            renderSettings();
          });
        }
        frame.dataset.widgetId = id;
        styleCard(id, card);
        deck.append(frame);
      }
      renderSettings();
    }

    draw();
    for (const id of state.visible) {
      if (sections[id]) play(sections[id], state.effects[id] || 'fade');
    }
  };
})();
