'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const make = (tag, text = '') => Object.assign(document.createElement(tag), {textContent: text});
  const button = (text, action) => {
    const element = make('button', text);
    element.type = 'button';
    element.addEventListener('click', action);
    return element;
  };

  const blocks = [
    ['Inputs R0–R6', 'External values sampled by the original model.', 'A trace identifies the sampled signal and clock edge. Input labels alone convey no timing information.'],
    ['8-bit register', 'Eight stored bits carry state across clock edges.', 'Compare the initial value and the next sampled value to distinguish stored state from wire values.'],
    ['LUT2 #485', 'A two-input lookup table found in the original model.', 'A LUT truth table describes a local Boolean function. Its role depends on which wires feed its inputs and use its output.'],
    ['Control bit', 'A one-bit control signal can change a downstream selection.', 'When reviewing a control decision, trace its consumers and verify the property at the final output.'],
    ['Temperature comparator', 'Compares a measurement with a threshold and requests a shutdown.', 'Record the comparison result and the shutdown request at the same sampling edge.'],
    ['FDPE / FDCE', 'Clock-enabled D flip-flops with asynchronous preset or clear, respectively.', 'Check the control polarity, reset state and sampling edge before interpreting a change.'],
    ['Shutdown gate', 'Combines control signals before a request reaches an actuator.', 'A request and an acknowledgment represent different observations. Compare both over time.'],
    ['Power multiplexer', 'Selects a downstream power value according to its control inputs.', 'Verifying upstream logic alone can miss a mismatch at the actuator.'],
    ['VCtfTask', 'The compiled simulation model in the original write-up.', 'A model provides repeatable observations for its specified inputs and initial state.']
  ];
  function inspect(index) {
    const [name, role, evidence] = blocks[index];
    $('part-name').textContent = name;
    $('part-role').textContent = role;
    $('part-evidence').textContent = evidence;
    Array.from($('wiring').children).forEach((node, i) => node.setAttribute('aria-pressed', String(i === index)));
  }
  blocks.forEach(([name], i) => {
    const node = button(name, () => inspect(i));
    node.dataset.code = 'B' + String(i + 1).padStart(2, '0');
    $('wiring').append(node);
  });
  inspect(0);

  // Each row is a recorded observation. No circuit control is exposed.
  const trace = [
    ['Cool', 0, 0], ['Warm', 0, 0], ['Hot', 1, 0], ['Hot', 1, 1],
    ['Warm', 0, 0], ['Hot', 1, 0], ['Hot', 1, 0]
  ];
  const missed = trace.findIndex((row, i) => i > 0 && trace[i - 1][1] === 1 && row[1] === 1 && row[2] === 0);
  let sample = 0;
  let timer = null;
  function stop() {
    if (timer !== null) clearInterval(timer);
    timer = null;
    $('play').textContent = 'Play trace';
  }
  function paintSample() {
    const [band, request, ack] = trace[sample];
    $('sample').textContent = 'R' + sample;
    $('temperature').textContent = band;
    $('requested').textContent = request ? 'Asserted' : 'Idle';
    $('ack').textContent = ack ? 'Asserted' : 'Idle';
    $('trace-state').textContent = 'Sample ' + (sample + 1) + ' of ' + trace.length + (sample === trace.length - 1 ? ' · End of recording' : '');
    Array.from($('samples').children).forEach((row,i) => row.classList.toggle('current-row', i === sample));
    $('next').disabled = sample === trace.length - 1;
  }
  trace.forEach(([band, request, ack], i) => {
    const tr = make('tr');
    ['R' + i, band, String(request), String(ack)].forEach(value => tr.append(make('td', value)));
    $('samples').append(tr);
  });
  function step() {
    sample = Math.min(sample + 1, trace.length - 1);
    if (sample === trace.length - 1) stop();
    paintSample();
  }
  $('play').addEventListener('click', () => {
    if (timer !== null) return stop();
    if (sample === trace.length - 1) sample = 0;
    paintSample();
    $('play').textContent = 'Pause trace';
    timer = setInterval(step, 700);
  });
  $('next').addEventListener('click', () => { stop(); step(); });
  $('reset-trace').addEventListener('click', () => {
    stop(); sample = 0; paintSample();
    $('verdict').textContent = 'Run verification to compare the recording with the one-sample contract.';
  });
  function verify() {
    const message = missed < 0 ? 'PASS — all recorded requests met the contract.' :
      'FAIL at R' + missed + ' — the request remained asserted for two samples and the actuator still showed no acknowledgment. R2–R3 shows the earlier healthy response. This trace identifies the symptom; additional signal evidence is needed to localize the cause.';
    $('verdict').textContent = message;
    return message;
  }
  $('verify').addEventListener('click', verify);
  window.addEventListener('pagehide', stop);
  paintSample();

  const table = [0, 1, 1, 0];
  const inputs = [0, 0];
  function probe() {
    const address = (inputs[1] << 1) | inputs[0];
    $('lut-result').textContent = 'Address ' + address + ' → output ' + table[address];
    Array.from($('lut-rows').children).forEach((row, i) => {
      row.classList.toggle('current-row', i === address);
      const cellButton = row.querySelector('button');
      cellButton.textContent = String(table[i]);
      cellButton.setAttribute('aria-pressed', String(Boolean(table[i])));
      cellButton.setAttribute('aria-label', 'Toggle output of row ' + i + ', currently ' + table[i]);
    });
    inputs.forEach((bit, i) => {
      $('input-' + i).textContent = 'I' + i + ' = ' + bit;
      $('input-' + i).setAttribute('aria-pressed', String(Boolean(bit)));
    });
  }
  table.forEach((bit, i) => {
    const tr = make('tr'), cell = make('td');
    cell.append(button(String(bit), () => {table[i] ^= 1; probe();}));
    tr.append(make('td', String(i >> 1)), make('td', String(i & 1)), cell);
    $('lut-rows').append(tr);
  });
  inputs.forEach((bit, i) => $('input-' + i).addEventListener('click', () => {inputs[i] ^= 1; probe();}));
  $('lut-reset').addEventListener('click', () => {table.splice(0, 4, 0, 1, 1, 0); inputs.fill(0); probe();});
  probe();

  const names = ['help', 'system-info', 'hardware-status', 'netlist-info', 'registers', 'lut-analysis', 'temperature', 'power-status', 'trojan-analysis', 'trigger-info', 'run-verification', 'clear'];
  const commands = {
    help: () => names.join('  '),
    'system-info': () => 'Model archive: CtfTask.v / VCtfTask. This bench reads seven synthetic observations and models one independent two-input LUT.',
    'hardware-status': () => 'R' + sample + ': temperature=' + trace[sample][0] + ', shutdown_request=' + trace[sample][1] + ', actuator_ack=' + trace[sample][2],
    'netlist-info': () => blocks.map(([name], i) => String(i + 1).padStart(2, '0') + '  ' + name).join('\n'),
    registers: () => 'The model includes an eight-bit register. FDCE clears asynchronously. FDPE presets asynchronously. A register holds a value across clock edges.',
    'lut-analysis': () => 'Teaching LUT, rows 00/01/10/11: ' + table.join(' ') + '. ' + $('lut-result').textContent,
    temperature: () => 'R' + sample + ' · ' + trace[sample][0] + ' temperature band.',
    'power-status': () => 'Recorded actuator acknowledgment: ' + trace[sample][2] + ' at R' + sample + '.',
    'trojan-analysis': () => 'A missed interlock is evidence of a safety property violation. A waveform alone does not establish intent or identify the faulty component.',
    'trigger-info': () => 'Defensive observation rule: if a request remains asserted, look for an actuator acknowledgment within the allowed latency.',
    'run-verification': verify
  };
  const history = [];
  let cursor = 0;
  const input = $('hw-input'), log = $('hw-log');
  function line(value, style) {
    const pre = make('pre', value);
    pre.className = style;
    log.append(pre);
    while (log.childElementCount > 80) log.firstElementChild.remove();
    log.scrollTop = log.scrollHeight;
  }
  function execute(value) {
    const command = value.trim().toLowerCase();
    if (!command) return;
    history.push(command);
    if (history.length > 80) history.shift();
    cursor = history.length;
    if (command === 'clear') { log.replaceChildren(); return; }
    line('bench $ ' + command, 'pm');
    const known = Object.hasOwn(commands, command);
    line(known ? commands[command]() : 'Unknown command. Type help to list the bench commands.', known ? 'result-line' : 'er');
  }
  names.forEach(name => $('shortcuts').append(button(name, () => execute(name))));
  $('hw-form').addEventListener('submit', event => {
    event.preventDefault(); execute(input.value); input.value = ''; input.focus();
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Tab' && !event.shiftKey && input.value.trim()) {
      const matches = names.filter(name => name.startsWith(input.value.trim().toLowerCase()));
      if (matches.length === 1 && matches[0] !== input.value) { event.preventDefault(); input.value = matches[0]; }
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      cursor = Math.min(history.length, Math.max(0, cursor + (event.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[cursor] || '';
    }
  });
  line('Hardware bench ready. Type help for twelve console commands.', 'pm');
})();
