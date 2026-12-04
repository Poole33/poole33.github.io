(() => {
  'use strict';
  const itemCount = count => `${count} ${count === 1 ? 'item' : 'items'}`;
  const messages = document.documentElement.lang === 'en' ? {
    historyEmpty: 'No matching items',
    historyCount: itemCount,
    searchResults: count => `Demo search: found ${itemCount(count)}.`,
    searchPlaceholder: 'Try searching for “new ideas”',
    searchHint: 'Type “new ideas,” then double-click the result or press Return.',
    mediaItem: 'This item illustrates how an image or file appears. Select a text item or link to try pasting.',
    pastedPlain: 'Pasted the selected text here as plain text.',
    pastedHistory: 'Pasted the selected item here.',
    plainNote: '⌘Return pasted the item as plain text. In OwnClip, this shortcut removes formatting.',
    pasteNote: 'Press Return or double-click to paste the selected item into this text box.',
    hotspots: {
      search: 'Type a keyword in the search box to filter your history.',
      entry: 'Double-click a text item to paste it into the box below.',
      return: 'With the history panel focused, press Return to paste the selected item.',
      plain: 'With the history panel focused, press ⌘Return to paste as plain text.',
    },
    queueCount: itemCount,
    removeLabel: label => `Remove ${label}`,
    queueLoaded: 'Name, email, and address are ready. Click a field and press ⌘V to start.',
    queuePasted: (label, count) => `Pasted ${label.toLowerCase()}. ${itemCount(count)} left in the queue.`,
    queueFinished: 'You pasted every item and the queue closed. Reload the samples to try again.',
    loopFinished: round => `Round ${round} complete. The items stay in the queue. The next paste starts at the first item.`,
    loopPasted: label => `Pasted ${label.toLowerCase()}. Items you pasted this round are dimmed.`,
    loopMode: 'Loop: keep items in the queue and start from the first item each round.',
    popMode: 'Remove after use: each item leaves the queue when you paste it. The queue closes when empty.',
    queueReversed: 'Reversed the queue. The next paste uses the new order.',
    queueClosed: 'Queue closed. Paste now works as usual in the sample form.',
    queueRemoved: count => `Removed the item. ${itemCount(count)} left in the queue.`,
    queueEmptied: 'The queue is empty and has closed.',
    queueAdded: (label, count) => `Added the sample ${label.toLowerCase()}. ${itemCount(count)} in the queue.`,
  } : {
    historyEmpty: '没有找到匹配的示例记录',
    historyCount: count => `${count} 条记录`,
    searchResults: count => `搜索示例：找到 ${count} 条记录。`,
    searchPlaceholder: '试着搜索“新想法”',
    searchHint: '现在可以输入“新想法”，再双击搜索结果，或按 Return。',
    mediaItem: '这条为图片或文件的样式示意。请选择文字或链接，体验网页粘贴。',
    pastedPlain: '已将所选文字以纯文本方式粘贴到示例区。',
    pastedHistory: '已将所选内容粘贴到示例区。',
    plainNote: '⌘Return：示例已使用纯文本。实际应用中可借此去掉原格式。',
    pasteNote: 'Return / 双击：粘贴所选内容。此处为网页文字输入区。',
    hotspots: {
      search: '搜索框：输入关键词，筛选历史记录。',
      entry: '双击所选文字记录，将内容贴到下方示例区。',
      return: '历史面板获得焦点时，按 Return 粘贴选中内容。',
      plain: '历史面板获得焦点时，按 ⌘Return 粘贴纯文本。',
    },
    queueCount: count => `${count} 条`,
    removeLabel: label => `移除${label}`,
    queueLoaded: '已载入姓名、邮箱和地址。点击输入框，按 ⌘V 开始。',
    queuePasted: (label, count) => `已粘贴${label}，队列还剩 ${count} 条。`,
    queueFinished: '队列内容已贴完，队列已自动关闭。可重新载入示例。',
    loopFinished: round => `第 ${round} 轮已贴完。条目保留，下一次从第一条继续。`,
    loopPasted: label => `已粘贴${label}。本轮已贴条目变灰，队列保留。`,
    loopMode: '循环使用：条目保留，一轮结束后从头继续。',
    popMode: '用后移除：每贴一条就移除，贴完自动关闭。',
    queueReversed: '队列顺序已反转。下一次粘贴取新的下一条。',
    queueClosed: '队列已关闭，本页输入框恢复普通粘贴。',
    queueRemoved: count => `已移除条目，队列还剩 ${count} 条。`,
    queueEmptied: '队列已清空并关闭。',
    queueAdded: (label, count) => `已把示例${label}加入队列，共 ${count} 条。`,
  };

  const sampleButtons = [...document.querySelectorAll('[data-add-sample]')];
  const samples = sampleButtons.map(button => ({
    label: button.textContent.trim(),
    text: button.dataset.sampleText,
  }));
  const $ = selector => document.querySelector(selector);
  const escapeHTML = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character]));
  const textIcon = '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16M4 10h16M4 15h10M4 20h7"/></svg>';
  const removeIcon = '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>';

  const sizeDesktop = frame => frame.style.setProperty('--desktop-scale', String(frame.clientWidth / 1600));
  document.querySelectorAll('.desktop-frame').forEach(frame => {
    sizeDesktop(frame);
    if ('ResizeObserver' in window) new ResizeObserver(() => sizeDesktop(frame)).observe(frame);
    else window.addEventListener('resize', () => sizeDesktop(frame));
  });
  const layoutTabs = [...document.querySelectorAll('[data-layout-tab]')];
  function showHistoryLayout(layout) {
    layoutTabs.forEach(tab => {
      const active = tab.dataset.layoutTab === layout;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    });
    const frame = document.querySelector(`#layout-panel-${layout} .desktop-frame`);
    sizeDesktop(frame);
  }
  layoutTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => showHistoryLayout(tab.dataset.layoutTab));
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? layoutTabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + layoutTabs.length) % layoutTabs.length;
      showHistoryLayout(layoutTabs[next].dataset.layoutTab);
      layoutTabs[next].focus();
    });
  });
  document.querySelectorAll('[data-jump]').forEach(button => {
    button.addEventListener('click', () => {
      const target = document.getElementById(button.dataset.jump);
      button.classList.add('is-pressed');
      window.setTimeout(() => button.classList.remove('is-pressed'), 180);
      if (button.dataset.jump === 'queue-panel') {
        if (!queueOpen) loadExamples();
        const input = $('#sequence-form input');
        input.focus({preventScroll:true});
        input.scrollIntoView({block:'center',behavior:'auto'});
      } else $('#history-search').focus({preventScroll:true});
      if (button.dataset.jump !== 'queue-panel') target.scrollIntoView({block:'center',behavior:'auto'});
    });
  });

  // History controls operate only on this page's fictional demonstration data.
  function setHistoryStatus(message) {
    const status = $('#history-status') || $('#history-result-note');
    if (status) status.textContent = message;
  }
  const historyRows = new Map([...document.querySelectorAll('[data-history-id]')].map(row => [row.dataset.historyId, row]));
  const history = [...historyRows].map(([id, row]) => {
    const title = row.querySelector('.ui-row-copy strong').textContent;
    return {id, title, kind: row.dataset.historyKind, text: row.dataset.historyText ?? title};
  });
  let filteredHistory = [...history];
  let historyIndex = 0;
  function selectHistory(index, focusRow = false) {
    if (!filteredHistory.length) return;
    historyIndex = Math.max(0, Math.min(index, filteredHistory.length - 1));
    historyRows.forEach(row => {
      const active = row.dataset.historyId === filteredHistory[historyIndex].id;
      row.classList.toggle('is-selected', active);
      row.setAttribute('aria-selected', String(active));
    });
    const row = historyRows.get(filteredHistory[historyIndex].id);
    if (focusRow) row.focus({preventScroll:true});
    if (focusRow || $('#history-panel').contains(document.activeElement)) row.scrollIntoView({block:'nearest',behavior:'auto'});
  }
  function refreshHistory(preferredID) {
    const query = $('#history-search').value.trim().toLocaleLowerCase();
    filteredHistory = history.filter(item => `${item.title} ${item.text}`.toLocaleLowerCase().includes(query));
    historyRows.forEach((row, id) => {
      row.hidden = !filteredHistory.some(item => item.id === id);
      row.classList.remove('is-selected');
      row.setAttribute('aria-selected', 'false');
    });
    let empty = $('#history-empty');
    if (!empty) {
      empty = document.createElement('p');
      empty.id = 'history-empty';
      empty.className = 'ui-empty-history';
      empty.textContent = messages.historyEmpty;
      $('#history-items').append(empty);
    }
    empty.hidden = filteredHistory.length > 0;
    $('#history-count').textContent = messages.historyCount(filteredHistory.length);
    filteredHistory.forEach((item, index) => {
      const badge = historyRows.get(item.id).querySelector('.ui-badge');
      badge.hidden = index >= 10;
      badge.textContent = index === 9 ? '⌘0' : `⌘${index + 1}`;
    });
    if (filteredHistory.length) selectHistory(Math.max(0, filteredHistory.findIndex(item => item.id === preferredID)));
    setHistoryStatus(messages.searchResults(filteredHistory.length));
  }
  $('#history-search').addEventListener('input', () => refreshHistory());
  $('#start-history-demo')?.addEventListener('click', () => {
    const search = $('#history-search');
    search.focus({preventScroll:true});
    search.select();
    search.placeholder = messages.searchPlaceholder;
    $('#history-panel').classList.add('ui-spot-search');
    setHistoryStatus(messages.searchHint);
    search.scrollIntoView({block:'center',behavior:'auto'});
  });
  function insertAtSelection(input, text) {
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? start;
    input.setRangeText(text, start, end, 'end');
    input.dispatchEvent(new Event('input', {bubbles:true}));
  }
  function pasteHistory(plain = false) {
    const item = filteredHistory[historyIndex];
    if (!item) return;
    if (item.kind === 'image' || item.kind === 'file') {
      setHistoryStatus(messages.mediaItem);
      return;
    }
    const target = $('#history-result');
    insertAtSelection(target, item.text);
    setHistoryStatus(plain ? messages.pastedPlain : messages.pastedHistory);
    $('#history-result-note').textContent = plain ? messages.plainNote : messages.pasteNote;
  }
  $('#history-items').addEventListener('click', event => {
    const row = event.target.closest('[data-history-id]');
    if (row) selectHistory(filteredHistory.findIndex(item => item.id === row.dataset.historyId));
  });
  $('#history-items').addEventListener('dblclick', event => {
    if (event.target.closest('[data-history-id]')) pasteHistory(false);
  });
  $('#history-panel').addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      selectHistory(historyIndex + (event.key === 'ArrowDown' ? 1 : -1), true);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      pasteHistory(event.metaKey || event.ctrlKey);
    } else if ((event.metaKey || event.ctrlKey) && /^[0-9]$/.test(event.key)) {
      event.preventDefault();
      const index = event.key === '0' ? 9 : Number(event.key) - 1;
      if (index < filteredHistory.length) { selectHistory(index); pasteHistory(false); }
    }
  });
  document.querySelectorAll('[data-hotspot]').forEach(button => {
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-hotspot]').forEach(other => {
        other.classList.toggle('is-active', other === button);
        other.setAttribute('aria-pressed', String(other === button));
      });
      const panel = $('#history-panel');
      panel.classList.remove('ui-spot-search','ui-spot-entry','ui-spot-return','ui-spot-plain');
      panel.classList.add(`ui-spot-${button.dataset.hotspot}`);
      setHistoryStatus(messages.hotspots[button.dataset.hotspot]);
      if (button.dataset.hotspot === 'search') $('#history-search').focus({preventScroll:true});
      else panel.focus({preventScroll:true});
    });
  });

  // Queue model follows PasteStack: pop removes, loop marks and resets a round.
  let entries = samples.map((sample,index) => ({...sample,id:`seed-${index}`}));
  let pastedIDs = new Set();
  let mode = 'pop';
  let queueOpen = true;
  let counter = 0;
  let completedRounds = 0;
  let lastTarget = null;
  const fields = [...document.querySelectorAll('#sequence-form input')];
  fields.forEach(field => {
    field.addEventListener('focus', () => { lastTarget = field; });
    field.addEventListener('input', () => field.classList.remove('just-pasted'));
  });
  $('#sequence-form').addEventListener('submit', event => event.preventDefault());
  function normalizeRound() {
    const remainingIDs = new Set(entries.map(entry => entry.id));
    pastedIDs = new Set([...pastedIDs].filter(id => remainingIDs.has(id)));
    if (entries.length && pastedIDs.size === entries.length) pastedIDs.clear();
  }
  function renderQueue() {
    const next = entries.find(entry => !pastedIDs.has(entry.id));
    $('#queue-panel').hidden = !queueOpen;
    $('#queue-closed').hidden = queueOpen;
    $('#queue-count').textContent = messages.queueCount(entries.length);
    $('#reverse-queue').disabled = entries.length < 2;
    document.querySelectorAll('[data-mode]').forEach(button => {
      const selected = button.dataset.mode === mode;
      button.classList.toggle('selected',selected);
      button.setAttribute('aria-checked',String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    $('#queue-items').innerHTML = entries.map((entry,index) => `<div class="ui-stack-row ${entry.id === next?.id ? 'is-next' : ''} ${pastedIDs.has(entry.id) ? 'is-pasted' : ''}" data-queue-id="${entry.id}"><span class="ui-queue-number">${index+1}</span>${textIcon}<span class="ui-queue-text">${escapeHTML(entry.text)}</span><button type="button" class="ui-remove" data-remove="${entry.id}" aria-label="${escapeHTML(messages.removeLabel(entry.label))}">${removeIcon}</button></div>`).join('');
  }
  function loadExamples() {
    entries = samples.map((sample,index) => ({...sample,id:`seed-${index}`}));
    pastedIDs.clear();
    queueOpen = true;
    completedRounds = 0;
    fields.forEach(field => {field.value='';field.classList.remove('just-pasted');});
    $('#queue-status').textContent = messages.queueLoaded;
    renderQueue();
  }
  function pasteNext(target = lastTarget || fields[0]) {
    if (!queueOpen) return false;
    const next = entries.find(entry => !pastedIDs.has(entry.id));
    if (!next) return false;
    if (!fields.includes(target)) target = lastTarget || fields[0];
    target.focus({preventScroll:true});
    insertAtSelection(target,next.text);
    fields.forEach(field => field.classList.toggle('just-pasted',field === target));
    lastTarget = target;
    if (mode === 'pop') {
      entries = entries.filter(entry => entry.id !== next.id);
      if (!entries.length) queueOpen=false;
      $('#queue-status').textContent = queueOpen ? messages.queuePasted(next.label, entries.length) : messages.queueFinished;
    } else {
      pastedIDs.add(next.id);
      if (pastedIDs.size === entries.length) {
        pastedIDs.clear();
        completedRounds += 1;
        $('#queue-status').textContent = messages.loopFinished(completedRounds);
      } else $('#queue-status').textContent = messages.loopPasted(next.label);
    }
    renderQueue();
    return true;
  }
  $('#load-demo').addEventListener('click',loadExamples);
  $('#paste-next').addEventListener('click',() => pasteNext());
  $('#queue-panel').addEventListener('mousedown',event => {
    if (event.target.closest('button')) event.preventDefault();
  });
  document.querySelectorAll('[data-mode]').forEach((button,index,buttons) => {
    button.addEventListener('click',() => {
      if (mode !== button.dataset.mode) {mode=button.dataset.mode;pastedIDs.clear();}
      $('#queue-status').textContent = mode === 'loop' ? messages.loopMode : messages.popMode;
      renderQueue();
    });
    button.addEventListener('keydown',event => {
      if (['ArrowLeft','ArrowRight'].includes(event.key)) {
        event.preventDefault();
        const other=buttons[index === 0 ? 1 : 0];
        other.click();other.focus();
      }
    });
  });
  $('#reverse-queue').addEventListener('click',() => {
    entries.reverse();renderQueue();
    $('#queue-status').textContent=messages.queueReversed;
  });
  $('#close-queue').addEventListener('click',() => {
    queueOpen=false;entries=[];pastedIDs.clear();mode='pop';completedRounds=0;renderQueue();
    $('#queue-status').textContent=messages.queueClosed;
  });
  $('#queue-items').addEventListener('click',event => {
    const button=event.target.closest('[data-remove]');
    if (!button) return;
    entries=entries.filter(entry => entry.id !== button.dataset.remove);
    normalizeRound();
    if (!entries.length) {queueOpen=false;mode='pop';pastedIDs.clear();}
    renderQueue();
    $('#queue-status').textContent=queueOpen ? messages.queueRemoved(entries.length) : messages.queueEmptied;
  });
  sampleButtons.forEach((button, index) => button.addEventListener('click',() => {
    const sample = samples[index];
    entries.push({...sample,id:`added-${++counter}`});
    queueOpen=true;
    normalizeRound();renderQueue();
    $('#queue-status').textContent=messages.queueAdded(sample.label, entries.length);
  }));

  document.addEventListener('keydown',event => {
    if (event.isComposing || event.altKey || !(event.metaKey || event.ctrlKey)) return;
    const target=document.activeElement;
    const key=event.key.toLowerCase();
    if(event.shiftKey)return;
    if (key === 'v' && fields.includes(target) && queueOpen) {
      event.preventDefault();
      if (!event.repeat) pasteNext(target);

    }
  });
  renderQueue();
})();
