(() => {
  'use strict';
  const gate = document.getElementById('wlx-entry');
  if (!gate || location.hash || typeof gate.showModal !== 'function') return;
  const seenKey = 'wlx-entrance-seen';
  const muteKey = 'wlx-entrance-muted';
  try {
    if (sessionStorage.getItem(seenKey)) return;
    sessionStorage.setItem(seenKey, '1');
  } catch {
    // When session storage is denied, leave the ordinary homepage accessible.
    return;
  }

  const get = name => gate.querySelector('.wlxe-' + name);
  const enter = get('enter'), mute = get('mute'), skip = get('skip');
  const log = get('log'), feed = get('feed'), status = get('status');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const compact = window.matchMedia('(max-width: 600px)');
  const art = {"wide": ["+----------------------------------------------------------------------------------------------------+", "|                                                                                                    |", "|                  __          __  _____   _        ____    ___    __  __   _____                    |", "|                  \\ \\   /\\   / / |  ___| | |      / ___|  / _ \\  |  \\/  | |  ___|                   |", "|                   \\ \\ /  \\ / /  |  _|   | |     | |     | | | | | |\\/| | |  _|                     |", "|                    \\ V /\\ V /   | |___  | |___  | |___  | |_| | | |  | | | |___                    |", "|                     \\_/  \\_/    |_____| |_____|  \\____|  \\___/  |_|  |_| |_____|                   |", "|                                                                                                    |", "|    _____    ___        ___           __          __     _       ____     _       _____  __  __     |", "|   |_   _|  / _ \\      / _ \\          \\ \\   /\\   / /    / \\     |  _ \\   | |     |  ___| \\ \\/ /     |", "|     | |   | | | |    | |/| | __  __   \\ \\ /  \\ / /    / _ \\    | |_) |  | |     |  _|    >  <      |", "|     | |   | |_| |    | |_| | \\ \\/ /    \\ V /\\ V /    / ___ \\   |  _ <   | |___  | |___  / /\\ \\     |", "|     |_|    \\___/      \\___/  /_/\\_\\     \\_/  \\_/    /_/   \\_\\  |_| \\_\\  |_____| |_____| /_/  \\_\\   |", "|                                                                                                    |", "+----------------------------------------------------------------------------------------------------+"], "narrow": ["+-------------------------------------+", "|                                     |", "|              WELCOME TO             |", "|                                     |", "|   __          __  _      __  __     |", "|   \\ \\   /\\   / / | |     \\ \\/ /     |", "|    \\ \\ /  \\ / /  | |      >  <      |", "|     \\ V /\\ V /   | |___  / /\\ \\     |", "|      \\_/  \\_/    |_____| /_/  \\_\\   |", "|                                     |", "+-------------------------------------+"]};
  const before = [
    'INCOMING HTTP REQUEST DETECTED ...',
    'SERVICE WAKING UP ...'
  ];
  const after = [
    'ALLOCATING COMPUTE RESOURCES ...',
    'PREPARING INSTANCE FOR INITIALIZATION ...',
    'INITIALIZING SYSTEM ...',
    'CHECKING SYSTEM ...',
    'STARTING THE INSTANCE ...',
    'ENVIRONMENT VARIABLES INJECTED ...',
    'CHECKING RESOURCES ...',
    'FINALIZING STARTUP ...',
    'OPTIMIZING DEPLOYMENT ...',
    'STEADY HANDS. CLEAN LOGS. YOUR APP IS ALMOST LIVE ...',
    'RESEARCH LABS ............ 09/09',
    'INTERACTIVE TERMINAL ..... READY',
    'SYSTEM STATUS ............ ONLINE',
    'CONTINUOUS MONITORING .... ACTIVE'
  ];
  const release = 2530, finish = 2840;
  const timers = new Set();
  let muted = false, phase = 'gate', flight, sound;
  let drawn = 0, banner, artComplete = false, follow = true;
  function later(fn, delay) {
    const id = setTimeout(() => { timers.delete(id); fn(); }, Math.max(0, delay));
    timers.add(id);
  }
  function clearTimers() {
    for (const id of timers) clearTimeout(id);
    timers.clear();
  }

  function readMute() {
    try { return localStorage.getItem(muteKey) === 'yes'; } catch { return false; }
  }
  function paintMute() {
    mute.setAttribute('aria-pressed', String(muted));
    mute.querySelector('b').textContent = muted ? 'UNMUTE' : 'MUTE';
    mute.setAttribute('aria-label', muted ? 'Unmute intro sound' : 'Mute intro sound');
  }
  function stopSound() {
    if (!sound) return;
    const context = sound;
    sound = null;
    try { context.close().catch(() => {}); } catch {}
  }
  function openSound() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!sound) sound = new Audio();
    if (sound.state !== 'running') sound.resume().catch(() => {});
  }
  function cue(online) {
    if (muted) return;
    try {
      openSound();
      if (!sound) return;
      const oscillator = sound.createOscillator(), envelope = sound.createGain();
      const now = sound.currentTime, duration = online ? .036 : .25;
      oscillator.type = online ? 'triangle' : 'sine';
      oscillator.frequency.setValueAtTime(online ? 820 : 126, now);
      oscillator.frequency.exponentialRampToValueAtTime(online ? 105 : 194, now + duration);
      envelope.gain.setValueAtTime(.0001, now);
      envelope.gain.exponentialRampToValueAtTime(online ? .07 : .085, now + (online ? .002 : .034));
      envelope.gain.exponentialRampToValueAtTime(.0001, now + duration);
      oscillator.connect(envelope);
      envelope.connect(sound.destination);
      oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
      oscillator.start(now);
      oscillator.stop(now + duration + .004);
    } catch { /* Audio availability never controls navigation. */ }
  }

  // Local getters deliberately avoid UTC conversions and locale-dependent midnight.
  function clockLabel(now) {
    return [now.getHours(), now.getMinutes(), now.getSeconds()]
      .map(value => String(value).padStart(2, '0')).join(':');
  }
  function line(text) {
    const row = document.createElement('div');
    row.className = 'wlxe-line';
    const time = document.createElement('time'), message = document.createElement('span');
    const online = text === after[12];
    if (online) {
      const word = document.createElement('span');
      word.className = 'wlxe-online';
      word.textContent = 'ONLINE';
      message.append(text.slice(0, -6), word);
    } else {
      message.textContent = text;
    }
    row.append(time, message);
    const stamp = clockLabel(new Date());
    time.dateTime = stamp;
    time.textContent = stamp;
    feed.append(row);
    if (online) {
      cue(true);
      status.textContent = 'System online.';
    }
    if (follow) log.scrollTop = log.scrollHeight;
  }
  function drawBanner(requestedRows) {
    const letters = compact.matches ? art.narrow : art.wide;
    const count = Math.min(letters.length, Math.max(1, requestedRows));
    if (!banner) {
      banner = document.createElement('pre');
      banner.className = 'wlxe-ascii';
      banner.setAttribute('role', 'img');
      banner.setAttribute('aria-label', 'Welcome to 0xWARLEX');
      feed.append(banner);
    }
    const size = String(letters[0].length);
    if (count === drawn && banner.style.getPropertyValue('--wlxe-columns') === size) return;
    drawn = count;
    banner.style.setProperty('--wlxe-columns', size);
    banner.textContent = letters.slice(0, count).join('\n');
    if (follow) log.scrollTop = log.scrollHeight;
  }
  function leave(quiet = false, focusHome = true) {
    if (phase === 'done') return;
    phase = 'done';
    clearTimers();
    flight?.cancel();
    stopSound();
    gate.dataset.quiet = String(quiet || muted);
    document.documentElement.classList.remove('wlxe-lock');
    if (gate.open) gate.close();
    if (focusHome) document.querySelector('.site-header .brand')?.focus({preventScroll:true});
  }
  function transfer() {
    phase = 'exit';
    gate.dataset.stage = 'exit';
    const mark = get('mark'), target = document.querySelector('.wlxe-header-mark');
    if (!target || !mark.animate || motion.matches) return;
    const src = mark.getBoundingClientRect(), dst = target.getBoundingClientRect();
    if (!src.width || !dst.width) return;
    const transform = 'translate(' + (dst.left - src.left) + 'px,' + (dst.top - src.top) +
      'px) scale(' + dst.width / src.width + ',' + dst.height / src.height + ')';
    mark.style.transformOrigin = '0 0';
    flight = mark.animate([{transform:'none'}, {transform}], {
      duration:finish-release, easing:'cubic-bezier(.22,.78,.28,1)', fill:'forwards'
    });
  }
  function reduced() {
    clearTimers();
    flight?.cancel();
    phase = 'still';
    gate.dataset.stage = 'still';
    feed.replaceChildren();
    banner = null;
    after.slice(-4).forEach(line);
    later(() => leave(), 760);
  }
  function start() {
    if (phase !== 'gate') return;
    phase = 'boot';
    gate.dataset.stage = 'boot';
    enter.hidden = true;
    get('command').hidden = false;
    log.hidden = false;
    log.focus({preventScroll:true});
    status.textContent = 'Starting 0xWARLEX.';
    cue(false);
    if (motion.matches) { reduced(); return; }

    const startTime = performance.now();
    const times = [730,805,880,950,1020,1090,1165,1240,1315,1390,1480,1560,1640,1720];
    line(before[0]);
    later(() => line(before[1]), 95);
    // Each callback inserts a real row. Heavy rendering can delay the next row,
    // but cannot collapse the whole banner into a single frame of log text.
    const drawNext = () => {
      drawBanner(drawn + 1);
      const total = (compact.matches ? art.narrow : art.wide).length;
      if (drawn < total) {
        later(drawNext, 270 / (total - 1));
        return;
      }
      artComplete = true;
      const pause = Math.max(160, times[0] - (performance.now() - startTime));
      after.forEach((text, index) => {
        later(() => {
          line(text);
          if (index === after.length - 1) {
            later(() => {
              transfer();
              later(() => leave(), finish - release);
            }, release - times[index]);
          }
        }, pause + times[index] - times[0]);
      });
    };
    later(drawNext, 190);
  }
  function toggleMute() {
    muted = !muted;
    try { localStorage.setItem(muteKey, muted ? 'yes' : 'no'); } catch {}
    if (muted) stopSound();
    else if (phase === 'boot') {
      try { openSound(); } catch {}
    }
    paintMute();
  }
  muted = readMute();
  paintMute();
  enter.addEventListener('click', start);
  mute.addEventListener('click', toggleMute);
  skip.addEventListener('click', () => leave(true));
  gate.addEventListener('cancel', event => { event.preventDefault(); leave(true); });
  log.addEventListener('wheel', () => {follow = false;}, {passive:true});
  log.addEventListener('touchstart', () => {follow = false;}, {passive:true});
  log.addEventListener('keydown', event => {
    if (['ArrowUp','PageUp','Home','ArrowDown','PageDown','End'].includes(event.key)) follow = false;
  });
  compact.addEventListener('change', () => { if (banner && phase === 'boot') drawBanner(artComplete ? Infinity : drawn); });
  motion.addEventListener('change', () => {
    if (motion.matches && (phase === 'boot' || phase === 'exit')) reduced();
  });
  window.addEventListener('hashchange', () => { if (location.hash) leave(true, false); });
  window.addEventListener('pagehide', () => leave(true, false), {once:true});
  try {
    gate.showModal();
    document.documentElement.classList.add('wlxe-lock');
    enter.focus({preventScroll:true});
  } catch { leave(true, false); }
})();
