// Keep browser autoplay permission separate from the listener's explicit choice.
export function setupAudio({autoplay = true} = {}) {
  const control = document.querySelector('#sound-control');
  const button = control.querySelector('#sound-button');
  const hint = control.querySelector('#sound-hint');
  const slider = control.querySelector('#volume');
  const output = control.querySelector('#volume-value');
  const status = document.querySelector('#global-status');
  let context, master, source, loading;
  let desired = false, change = 0, volume = 0.25, muted = false;

  function store(key, value) {
    try { sessionStorage.setItem(key, value); } catch {}
  }
  try {
    muted = sessionStorage.getItem('warlex-muted') === 'yes';
    const saved = sessionStorage.getItem('warlex-volume');
    if (saved !== null && Number.isFinite(Number(saved))) {
      volume = Math.max(0, Math.min(1, Number(saved)));
    }
  } catch {}

  function showVolume() {
    slider.value = String(Math.round(volume * 100));
    output.textContent = slider.value + '%';
  }
  function render() {
    const playing = Boolean(desired && source && context?.state === 'running');
    control.classList.toggle('playing', playing);
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', playing ? 'Mute cinematic soundtrack' : 'Enable cinematic soundtrack');
    hint.textContent = playing ? 'Cinematic soundtrack' : 'Enable soundtrack';
  }
  function init() {
    if (context) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) throw Error('Audio unavailable');
    context = new Audio();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);
    context.addEventListener('statechange', render);
  }
  function load() {
    if (!loading) {
      loading = fetch(new URL('assets/crimson-orbit.wav', import.meta.url))
        .then(response => {
          if (!response.ok) throw Error('Soundtrack unavailable');
          return response.arrayBuffer();
        })
        .then(bytes => context.decodeAudioData(bytes))
        .catch(error => { loading = null; throw error; });
    }
    return loading;
  }
  function gain() {
    if (!master) return;
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.setTargetAtTime(desired ? volume : 0, context.currentTime, 0.18);
  }
  async function enable(ticket, automatic = false) {
    try {
      init();
      await context.resume();
      if (ticket !== change || context.state !== 'running') return;
      const decoded = await load();
      if (ticket !== change || context.state !== 'running') return;
      desired = true;
      if (!source) {
        source = context.createBufferSource();
        source.buffer = decoded;
        source.loop = true;
        source.connect(master);
        source.start();
      }
      gain();
      render();
    } catch {
      if (ticket !== change) return;
      desired = false;
      render();
      if (!automatic) {
        hint.textContent = 'Sound unavailable — tap to retry';
        if (status) status.textContent = hint.textContent;
      }
    }
  }
  function choose(on) {
    const ticket = ++change;
    desired = on;
    store('warlex-muted', on ? 'no' : 'yes');
    if (on) {
      if (volume === 0) {
        volume = 0.25;
        showVolume();
        store('warlex-volume', volume);
      }
      enable(ticket);
    } else {
      gain();
      render();
    }
  }
  button.addEventListener('click', () => {
    control.classList.add('dismissed');
    // A user gesture can resume a context suspended or interrupted by iOS.
    choose(!desired || !!context && context.state !== 'running');
  });
  slider.addEventListener('input', () => {
    volume = Number(slider.value) / 100;
    showVolume();
    store('warlex-volume', volume);
    choose(volume > 0);
  });
  button.addEventListener('keydown', event => {
    if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    slider.value = String(Math.max(0, Math.min(100, Number(slider.value) + (event.key === 'ArrowUp' ? 5 : -5))));
    slider.dispatchEvent(new Event('input'));
  });
  showVolume();
  render();
  if (autoplay && !muted && volume > 0) enable(change, true);
  return { get state() { return {playing: Boolean(desired && source && context?.state === 'running'), volume}; } };
}
