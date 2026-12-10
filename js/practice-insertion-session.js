let insertionPracticeSession = null;
let insertionFillTimer = null;

function startInsertionPractice() {
  stopBidirectionalPractice();
  stopSelectionPractice();
  stopBubblePractice();
  if (typeof stopBinaryPractice === 'function') stopBinaryPractice();
  if (typeof stopLinearSearchPractice === 'function') stopLinearSearchPractice();
  if (typeof stopArraySumPractice === 'function') stopArraySumPractice();
  if (typeof stopTwoSumPractice === 'function') stopTwoSumPractice();
  if (typeof cancelPracticeTimer === 'function') cancelPracticeTimer();
  practiceSession = null;
  stopInsertionPractice();
  const input = [...INSERTION_DEFAULT_VALUES];
  const source = buildInsertionSource(input);
  const result = runInsertionSource(input, source, true);
  const branchEvents = result.trace.filter(frame => frame.phase === 'compare' && frame.i === 3);
  const takeFrame = result.trace.find(frame => frame.phase === 'take' && frame.i === 3);
  const shifts = result.trace.filter(frame => frame.phase === 'shift' && frame.i === 3);
  const placeFrame = result.trace.find(frame => frame.phase === 'place' && frame.i === 3);
  if (branchEvents.length !== 4 || !takeFrame || shifts.length !== 3 || !placeFrame) {
    throw new Error('Trace Insertion Sort chưa có đủ dữ liệu cho checkpoint thực hành.');
  }
  insertionPracticeSession = {
    id: `${Date.now()}-${Math.random()}`,
    program: { input, template: buildInsertionTemplate(input), fill: {}, filledSource: null },
    execution: { result, branchEvents, takeFrame, shifts, placeFrame },
    interaction: {
      selectedPiece: null, selectedSlot: null, pointerDrag: null, suppressPieceClick: false,
      fillFeedback: {}, fillError: false, fillMessage: '', fillReviewVisible: false,
      branchIndex: 0, branchSolved: false, branchResult: null,
      action: null,
    },
    assessment: {
      repairSource: null, repairLineIndices: [], repairLineValues: {}, repairConfirmedLines: {},
      repairValid: false, repairError: false, repairFeedback: '', testResults: new Map(), testMessage: '', testError: false,

    },
    progress: { stage: 0, completedStages: Array(5).fill(false), completed: false },
  };
  document.body.classList.add('is-bidir-practice');
  $('#view-practice').classList.add('is-bidir-session');
  $('#practice-lab-feature').hidden = true;
  $('#practice-setup').hidden = true;
  $('#practice-session').hidden = true;
  $('#practice-result').hidden = true;
  $('#practice-bidirectional-session').hidden = false;
  $('#practice-bidirectional-session').classList.add('practice-insertion-session');
  renderInsertionPractice();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function stopInsertionPractice() {
  if (insertionFillTimer) clearTimeout(insertionFillTimer);
  insertionFillTimer = null;
  insertionPracticeSession = null;
  const root = document.querySelector('#practice-bidirectional-session');
  root?.classList.remove('practice-insertion-session', 'is-dragging');
  document.querySelector('.insertion-drag-preview')?.remove();
}

function checkInsertionFill() {
  const session = insertionPracticeSession;
  if (!session || session.progress.stage !== 0) return;
  const feedback = {};
  let correct = 0;
  for (const slot of INSERTION_FILL_SLOTS) {
    feedback[slot.id] = session.program.fill[slot.id] === INSERTION_CORRECT_FILL[slot.id];
    if (feedback[slot.id]) correct += 1;
  }
  session.interaction.fillFeedback = feedback;
  session.interaction.fillReviewVisible = true;
  session.interaction.fillError = correct !== INSERTION_FILL_SLOTS.length;
  session.interaction.fillMessage = session.interaction.fillError
    ? `${correct}/${INSERTION_FILL_SLOTS.length} mảnh đúng. Các mảnh sai sẽ trở về khay để bạn thử lại.`
    : 'Năm dòng đã khớp với vòng lặp, key, điều kiện while và thao tác chèn.';
  if (!session.interaction.fillError) {
    session.program.filledSource = buildInsertionSource(session.program.input, session.program.fill);
    session.execution.result = runInsertionSource(session.program.input, session.program.filledSource, true);
    session.execution.branchEvents = session.execution.result.trace.filter(frame => frame.phase === 'compare' && frame.i === 3);
    session.execution.takeFrame = session.execution.result.trace.find(frame => frame.phase === 'take' && frame.i === 3);
    session.execution.shifts = session.execution.result.trace.filter(frame => frame.phase === 'shift' && frame.i === 3);
    session.execution.placeFrame = session.execution.result.trace.find(frame => frame.phase === 'place' && frame.i === 3);
    session.progress.completedStages[0] = true;
    renderInsertionPractice();
    return;
  }
  renderInsertionPractice();
  if (insertionFillTimer) clearTimeout(insertionFillTimer);
  const delay = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 2200;
  insertionFillTimer = setTimeout(() => {
    if (insertionPracticeSession !== session) return;
    for (const slot of INSERTION_FILL_SLOTS) if (!feedback[slot.id]) delete session.program.fill[slot.id];
    session.interaction.fillFeedback = {};
    session.interaction.fillMessage = `${correct} mảnh giữ đúng vị trí. Đặt lại các mảnh sai.`;
    session.interaction.fillReviewVisible = false;
    renderInsertionPractice();
  }, delay);
}

function assignInsertionPiece(slotId, pieceId) {
  const session = insertionPracticeSession;
  if (!session || session.progress.stage !== 0 || !INSERTION_FILL_SLOTS.some(slot => slot.id === slotId)) return;
  for (const [existingSlot, existingPiece] of Object.entries(session.program.fill)) {
    if (existingPiece === pieceId && existingSlot !== slotId) delete session.program.fill[existingSlot];
  }
  session.program.fill[slotId] = pieceId;
  session.interaction.selectedSlot = null;
  session.interaction.selectedPiece = null;
  session.interaction.fillReviewVisible = false;
  session.interaction.fillFeedback = {};
  session.interaction.fillError = false;
  if (Object.keys(session.program.fill).length === INSERTION_FILL_SLOTS.length) checkInsertionFill();
  else renderInsertionPractice();
}

function prepareInsertionAction(session) {
  const take = session.execution.takeFrame;
  session.interaction.action = {
    i: take.i, key: take.key, keyIndex: take.keyIndex ?? take.i,
    values: [...take.before], hole: take.i, held: false,
    shifts: session.execution.shifts.map(frame => ({ from: frame.from, to: frame.to, value: frame.before?.[frame.from] ?? frame.arr[frame.to] })),
    shiftIndex: 0, selectedIndex: null, substage: 'take', feedback: null,
    expectedFinal: [...session.execution.placeFrame.arr],
  };
}

function prepareInsertionRepair(session) {
  const source = [...session.program.filledSource];
  const parsed = parseInsertionSource(source);
  source[parsed.lines.condition] = source[parsed.lines.condition].replace('j >= 0', 'j > 0');
  source[parsed.lines.insert] = source[parsed.lines.insert].replace('j + 1', 'j');
  const faulted = parseInsertionSource(source);
  session.assessment.repairSource = source;
  session.assessment.repairLineIndices = [faulted.lines.condition, faulted.lines.insert];
  session.assessment.repairLineValues = Object.fromEntries(session.assessment.repairLineIndices.map(index => [index, source[index].trim()]));
  session.assessment.repairConfirmedLines = {};
  session.assessment.repairValid = false;
  session.assessment.repairFeedback = '';
  session.assessment.testResults.clear();
  session.assessment.testMessage = '';
}

function insertionRepairCandidate(session) {
  const candidate = [...session.assessment.repairSource];
  for (const index of session.assessment.repairLineIndices) {
    const indent = session.program.filledSource[index].match(/^ */)[0];
    candidate[index] = `${indent}${session.assessment.repairLineValues[index].trim()}`;
  }
  return candidate;
}

function checkInsertionRepair() {
  const session = insertionPracticeSession;
  const assessment = session.assessment;
  const candidate = insertionRepairCandidate(session);
  assessment.testResults.clear();
  assessment.testMessage = '';
  try {
    const parsed = parseInsertionSource(candidate);
    assessment.repairConfirmedLines = Object.fromEntries(assessment.repairLineIndices.map(index => [index, candidate[index].trim() === session.program.filledSource[index].trim()]));
    assessment.repairValid = parsed.outerOffset === 0 && parsed.boundOperator === '>=' && parsed.compareOperator === '>' && parsed.shiftOffset === 1 && parsed.insertOffset === 1;
    assessment.repairError = !assessment.repairValid;
    const fixed = Object.values(assessment.repairConfirmedLines).filter(Boolean).length;
    assessment.repairFeedback = assessment.repairValid
      ? 'Hai dòng đã đúng. Chạy thêm dữ liệu để kiểm tra key cần về đầu, phần tử trùng và mảng ngắn.'
      : `${fixed}/2 dòng đúng. Điều kiện cần xét cả j = 0 và key phải vào ô ngay bên phải j.`;
  } catch (error) {
    assessment.repairConfirmedLines = {};
    assessment.repairValid = false;
    assessment.repairError = true;
    assessment.repairFeedback = error.message;
  }
  renderInsertionPractice();
}

function runInsertionTests() {
  const session = insertionPracticeSession;
  const assessment = session.assessment;
  const source = insertionRepairCandidate(session);
  assessment.testResults.clear();
  for (const test of INSERTION_TEST_CASES) {
    try {
      const result = runInsertionSource(test.values, source);
      const expected = [...test.values].sort((left, right) => left - right);
      assessment.testResults.set(test.id, { id: test.id, name: test.name, input: [...test.values], output: result.values, expected, pass: result.values.join(',') === expected.join(',') });
    } catch (error) {
      assessment.testResults.set(test.id, { id: test.id, name: test.name, input: [...test.values], output: [], expected: [...test.values].sort((left, right) => left - right), pass: false, error: error.message });
    }
  }
  const passed = [...assessment.testResults.values()].filter(result => result.pass).length;
  assessment.testError = passed !== INSERTION_TEST_CASES.length;
  assessment.testMessage = `${passed}/${INSERTION_TEST_CASES.length} ca đạt. ${assessment.testError ? 'Xem ca chưa đúng rồi chỉnh code.' : 'Cả ca về đầu, trùng, số âm và biên đều tăng dần.'}`;
  renderInsertionPractice();
}

function advanceInsertionPractice() {
  const session = insertionPracticeSession;
  if (!session) return;
  const stage = session.progress.stage;
  if (stage === 0 && session.progress.completedStages[0]) {
    session.progress.stage = 1;
    session.interaction.branchIndex = 0;
    session.interaction.branchSolved = false;
    session.interaction.branchResult = null;
  } else if (stage === 1 && session.interaction.branchSolved) {
    if (session.interaction.branchIndex < session.execution.branchEvents.length - 1) {
      session.interaction.branchIndex += 1;
      session.interaction.branchSolved = false;
      session.interaction.branchResult = null;
    } else {
      session.progress.completedStages[1] = true;
      session.progress.stage = 2;
      prepareInsertionAction(session);
    }
  } else if (stage === 2 && session.interaction.action?.substage === 'done') {
    session.progress.completedStages[2] = true;
    session.progress.stage = 3;
    prepareInsertionRepair(session);
  } else if (stage === 3 && session.assessment.repairValid && session.assessment.testResults.size === INSERTION_TEST_CASES.length && [...session.assessment.testResults.values()].every(result => result.pass)) {
    session.progress.completedStages[3] = true;
    session.progress.stage = 4;
  }
  renderInsertionPractice();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function handleInsertionPracticeClick(event) {
  const button = event.target.closest('[data-insertion-action]');
  const session = insertionPracticeSession;
  if (!button || !session) return;
  const action = button.dataset.insertionAction;
  const state = session.interaction;
  if (action === 'piece') {
    if (state.suppressPieceClick) { state.suppressPieceClick = false; return; }
    state.selectedPiece = button.dataset.piece;
    if (state.selectedSlot) assignInsertionPiece(state.selectedSlot, state.selectedPiece);
    else renderInsertionPractice();
  } else if (action === 'slot') {
    state.selectedSlot = button.dataset.slot;
    if (state.selectedPiece) assignInsertionPiece(state.selectedSlot, state.selectedPiece);
    else renderInsertionPractice();
  } else if (action === 'clear-slot') {
    delete session.program.fill[button.dataset.slot];
    session.progress.completedStages[0] = false;
    state.selectedPiece = null;
    state.selectedSlot = button.dataset.slot;
    state.fillReviewVisible = false;
    state.fillFeedback = {};
    renderInsertionPractice();
  } else if (action === 'retry-fill') {
    state.fillError = false;
    state.fillReviewVisible = false;
    state.fillFeedback = {};
    renderInsertionPractice();
  } else if (action === 'next-stage') advanceInsertionPractice();
  else if (action === 'branch') {
    if (state.branchSolved) return;
    const frame = session.execution.branchEvents[state.branchIndex];
    const expected = frame.shouldShift ? 'shift' : 'stop';
    if (button.dataset.choice === expected) {
      state.branchSolved = true;
      state.branchResult = { good: true, message: frame.shouldShift ? `${frame.left} > ${frame.key}, dịch a[${frame.j}] sang phải.` : frame.inBounds ? `${frame.left} không lớn hơn ${frame.key}, vòng while dừng.` : 'j < 0 làm điều kiện đầu sai; nhờ short-circuit nên không truy cập a[j].' };
    } else {
      state.branchResult = { good: false, message: frame.shouldShift ? `${frame.left} lớn hơn key ${frame.key}; phần tử cần dịch sang phải.` : 'Điều kiện while sai ở frame này; không dịch thêm.' };
    }
    renderInsertionPractice();
  } else if (action === 'branch-next') advanceInsertionPractice();
  else if (action === 'array-cell') {
    const index = Number(button.dataset.index);
    if (session.progress.stage === 2) {
      const operation = state.action;
      operation.selectedIndex = operation.selectedIndex === index ? null : index;
      operation.feedback = null;
    }
    renderInsertionPractice();
  } else if (action === 'hold-key') {
    const operation = state.action;
    if (operation.selectedIndex !== operation.keyIndex || operation.values[operation.keyIndex] !== operation.key) {
      operation.feedback = { good: false, title: 'Chưa chọn đúng key', message: `Hãy nhấc giá trị a[${operation.keyIndex}] = ${operation.key}.` };
    } else {
      operation.values[operation.keyIndex] = null;
      operation.hole = operation.keyIndex;
      operation.held = true;
      operation.substage = operation.shifts.length ? 'shift' : 'insert';
      operation.feedback = { good: true, title: 'Đã giữ key', message: `a[${operation.keyIndex}] đang trống; giữ ${operation.key} ngoài mảng trong lúc dịch.` };
    }
    operation.selectedIndex = null;
    renderInsertionPractice();
  } else if (action === 'shift-right') {
    const operation = state.action;
    const shift = operation.shifts[operation.shiftIndex];
    if (!shift || operation.selectedIndex !== shift.from || operation.hole !== shift.to || operation.values[shift.from] !== shift.value) {
      operation.feedback = { good: false, title: 'Chưa chọn đúng phần tử', message: `Ô trống ở a[${operation.hole}]. Hãy chọn phần tử đứng ngay bên trái ô trống.` };
    } else {
      operation.values[shift.to] = operation.values[shift.from];
      operation.values[shift.from] = null;
      operation.hole = shift.from;
      operation.shiftIndex += 1;
      operation.substage = operation.shiftIndex < operation.shifts.length ? 'shift' : 'insert';
      operation.feedback = { good: true, title: 'Đã dịch một ô', message: `Giá trị ${shift.value} sang phải; ô trống lùi về a[${shift.from}].` };
    }
    operation.selectedIndex = null;
    renderInsertionPractice();
  } else if (action === 'insert-key') {
    const operation = state.action;
    if (operation.selectedIndex !== operation.hole || operation.values[operation.hole] !== null) {
      operation.feedback = { good: false, title: 'Chọn ô trống để chèn', message: `Key ${operation.key} đi vào ô trống hiện tại a[${operation.hole}].` };
    } else {
      operation.values[operation.hole] = operation.key;
      operation.held = false;
      operation.substage = 'done';
      const matches = operation.values.join(',') === operation.expectedFinal.join(',');
      operation.feedback = { good: matches, title: matches ? 'Đã chèn đúng vị trí' : 'Mảng chưa khớp checkpoint', message: matches ? `Sau lượt i = ${operation.i}, đoạn đầu là [${operation.values.slice(0, operation.i + 1).join(', ')}].` : 'Đối chiếu thứ tự các lần dịch với trace trước khi tiếp tục.' };
    }
    operation.selectedIndex = null;
    renderInsertionPractice();
  } else if (action === 'check-repair') checkInsertionRepair();
  else if (action === 'run-tests') runInsertionTests();
  else if (action === 'finish') {
    if (session.assessment.finalChallenge?.solved) {
      session.progress.completedStages[4] = true;
      session.progress.completed = true;
      renderInsertionPractice();
      focusPracticeCompletion();
    }
  } else if (action === 'restart') startInsertionPractice();
  else if (action === 'back-setup') showPracticeSetup();
}

function handleInsertionPracticeInput(event) {
  const session = insertionPracticeSession;
  if (!session) return;
  const repair = event.target.closest('[data-insertion-repair-line]');
  if (repair) {
    const index = Number(repair.dataset.insertionRepairLine);
    const assessment = session.assessment;
    assessment.repairLineValues[index] = repair.value;
    assessment.repairValid = false;
    delete assessment.repairConfirmedLines[index];
    assessment.repairFeedback = '';
    assessment.testResults.clear();
    assessment.testMessage = '';
    session.progress.completedStages[3] = false;
    const stage = repair.closest('.bidir-step-four');
    repair.closest('.bidir-repair-code-line')?.classList.remove('is-confirmed');
    const confirmed = stage?.querySelector('.bidir-editor-toolbar small');
    if (confirmed) confirmed.textContent = `${Object.values(assessment.repairConfirmedLines).filter(Boolean).length}/2 đúng`;
    stage?.querySelector('.bidir-repair-card .bidir-feedback')?.remove();
    const testCard = stage?.querySelector('.bidir-test-card');
    const count = testCard?.querySelector('.bidir-card-heading small');
    if (count) count.textContent = `0/${INSERTION_TEST_CASES.length} ca đã chạy`;
    testCard?.querySelectorAll('.bidir-test-result').forEach(result => { result.querySelector('span').textContent = 'Chưa chạy'; result.querySelector('small')?.remove(); result.classList.remove('is-fail'); });
    testCard?.querySelector('.bidir-feedback')?.remove();
    testCard?.querySelector('[data-insertion-action="next-stage"]')?.remove();
    const run = testCard?.querySelector('[data-insertion-action="run-tests"]');
    if (run) run.disabled = true;
  }
}

function handleInsertionPracticePointerDown(event) {
  const piece = event.target.closest('[data-insertion-action="piece"]');
  if (!piece || !insertionPracticeSession || event.button !== 0) return;
  insertionPracticeSession.interaction.pointerDrag = { pieceId: piece.dataset.piece, pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
}

function handleInsertionPracticePointerMove(event) {
  const root = $('#practice-bidirectional-session');
  const drag = insertionPracticeSession?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 5) return;
  drag.moved = true;
  event.preventDefault();
  root.classList.add('is-dragging');
  let preview = document.querySelector('.insertion-drag-preview');
  if (!preview) {
    preview = document.createElement('div');
    preview.className = 'bidir-drag-preview insertion-drag-preview';
    preview.innerHTML = `<span aria-hidden="true">⠿</span><code>${insertionEscape(INSERTION_FILL_BANK.find(item => item.id === drag.pieceId)?.text || '')}</code>`;
    document.body.append(preview);
  }
  preview.style.left = `${event.clientX + 14}px`;
  preview.style.top = `${event.clientY + 14}px`;
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-insertion-action="slot"]');
  root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  slot?.classList.add('is-drop-target');
}

function handleInsertionPracticePointerUp(event) {
  const session = insertionPracticeSession;
  const drag = session?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  session.interaction.pointerDrag = null;
  if (!drag.moved) return;
  event.preventDefault();
  session.interaction.suppressPieceClick = true;
  setTimeout(() => { if (insertionPracticeSession === session) session.interaction.suppressPieceClick = false; }, 0);
  const root = $('#practice-bidirectional-session');
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-insertion-action="slot"]');
  root.classList.remove('is-dragging');
  root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  document.querySelector('.insertion-drag-preview')?.remove();
  if (slot && root.contains(slot)) assignInsertionPiece(slot.dataset.slot, drag.pieceId);
}

function initializeInsertionPractice() {
  const root = $('#practice-bidirectional-session');
  root.addEventListener('click', handleInsertionPracticeClick);
  root.addEventListener('input', handleInsertionPracticeInput);
  root.addEventListener('pointerdown', handleInsertionPracticePointerDown);
  root.addEventListener('pointermove', handleInsertionPracticePointerMove, { passive: false });
  root.addEventListener('pointerup', handleInsertionPracticePointerUp);
  root.addEventListener('pointercancel', () => { if (insertionPracticeSession) insertionPracticeSession.interaction.pointerDrag = null; root.classList.remove('is-dragging'); document.querySelector('.insertion-drag-preview')?.remove(); });
  document.addEventListener('click', event => {
    const navigation = event.target.closest('[data-view], [data-go]');
    const destination = navigation?.dataset.view || navigation?.dataset.go;
    if (insertionPracticeSession && destination && destination !== 'practice') showPracticeSetup();
  });
}

initializeInsertionPractice();
