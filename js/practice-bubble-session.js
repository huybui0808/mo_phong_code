let bubblePracticeSession = null;
let bubbleFillTimer = null;

function startBubblePractice() {
  stopBidirectionalPractice();
  stopSelectionPractice();
  if (typeof stopInsertionPractice === 'function') stopInsertionPractice();
  if (typeof stopBinaryPractice === 'function') stopBinaryPractice();
  if (typeof stopLinearSearchPractice === 'function') stopLinearSearchPractice();
  if (typeof stopArraySumPractice === 'function') stopArraySumPractice();
  if (typeof stopTwoSumPractice === 'function') stopTwoSumPractice();
  if (typeof cancelPracticeTimer === 'function') cancelPracticeTimer();
  practiceSession = null;
  stopBubblePractice();
  const input = [...BUBBLE_DEFAULT_VALUES];
  const source = buildBubbleSource(input);
  const result = runBubbleSource(input, source, true);
  const branchEvents = result.trace.filter(frame => frame.phase === 'compare' && frame.i === 0);
  const swapCheckpoint = result.trace.find(frame => frame.phase === 'compare' && frame.i === 1 && frame.j === 1);
  bubblePracticeSession = {
    id: `${Date.now()}-${Math.random()}`,
    program: { input, template: buildBubbleTemplate(input), fill: {}, filledSource: null },
    execution: { result, branchEvents, swapCheckpoint },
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
  $('#practice-bidirectional-session').classList.add('practice-bubble-session');
  renderBubblePractice();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function stopBubblePractice() {
  if (bubbleFillTimer) clearTimeout(bubbleFillTimer);
  bubbleFillTimer = null;
  bubblePracticeSession = null;
  const root = document.querySelector('#practice-bidirectional-session');
  root?.classList.remove('practice-bubble-session', 'is-dragging');
  document.querySelector('.bubble-drag-preview')?.remove();
}

function checkBubbleFill() {
  const session = bubblePracticeSession;
  if (!session || session.progress.stage !== 0) return;
  const feedback = {};
  let correct = 0;
  for (const slot of BUBBLE_FILL_SLOTS) {
    feedback[slot.id] = session.program.fill[slot.id] === BUBBLE_CORRECT_FILL[slot.id];
    if (feedback[slot.id]) correct += 1;
  }
  session.interaction.fillFeedback = feedback;
  session.interaction.fillReviewVisible = true;
  session.interaction.fillError = correct !== BUBBLE_FILL_SLOTS.length;
  session.interaction.fillMessage = session.interaction.fillError
    ? `${correct}/${BUBBLE_FILL_SLOTS.length} mảnh đúng. Mảnh sai sẽ trở về khay để bạn thử lại.`
    : 'Bốn dòng đã khớp với vòng lặp, điều kiện và phép đổi cặp kề.';
  if (!session.interaction.fillError) {
    session.program.filledSource = buildBubbleSource(session.program.input, session.program.fill);
    session.execution.result = runBubbleSource(session.program.input, session.program.filledSource, true);
    session.execution.branchEvents = session.execution.result.trace.filter(frame => frame.phase === 'compare' && frame.i === 0);
    session.execution.swapCheckpoint = session.execution.result.trace.find(frame => frame.phase === 'compare' && frame.i === 1 && frame.j === 1);
    session.progress.completedStages[0] = true;
    renderBubblePractice();
    return;
  }
  renderBubblePractice();
  if (bubbleFillTimer) clearTimeout(bubbleFillTimer);
  bubbleFillTimer = setTimeout(() => {
    if (bubblePracticeSession !== session) return;
    for (const slot of BUBBLE_FILL_SLOTS) if (!feedback[slot.id]) delete session.program.fill[slot.id];
    session.interaction.fillFeedback = {};
    session.interaction.fillReviewVisible = false;
    session.interaction.fillError = false;
    session.interaction.fillMessage = `${correct} mảnh giữ đúng vị trí. Đặt lại các mảnh sai.`;
    renderBubblePractice();
  }, window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 2200);
}

function assignBubblePiece(slotId, pieceId) {
  const session = bubblePracticeSession;
  if (!session || session.progress.stage !== 0 || !BUBBLE_FILL_SLOTS.some(slot => slot.id === slotId)) return;
  session.program.fill[slotId] = pieceId;
  session.interaction.selectedSlot = null;
  session.interaction.selectedPiece = null;
  session.interaction.fillReviewVisible = false;
  session.interaction.fillFeedback = {};
  if (Object.keys(session.program.fill).length === BUBBLE_FILL_SLOTS.length) checkBubbleFill();
  else renderBubblePractice();
}

function prepareBubbleRepair(session) {
  const source = [...session.program.filledSource];
  const parsed = parseBubbleSource(source);
  source[parsed.lines.inner] = source[parsed.lines.inner].replace('n - i - 1', 'n - i - 2');
  source[parsed.lines.compare] = source[parsed.lines.compare].replace(' > ', ' < ');
  const faulted = parseBubbleSource(source);
  session.assessment.repairSource = source;
  session.assessment.repairLineIndices = [faulted.lines.inner, faulted.lines.compare];
  session.assessment.repairLineValues = Object.fromEntries(session.assessment.repairLineIndices.map(index => [index, source[index].trim()]));
  session.assessment.repairConfirmedLines = {};
  session.assessment.repairValid = false;
  session.assessment.repairFeedback = '';
  session.assessment.testResults.clear();
  session.assessment.testMessage = '';
}

function bubbleRepairCandidate(session) {
  const candidate = [...session.assessment.repairSource];
  for (const index of session.assessment.repairLineIndices) {
    const indent = session.program.filledSource[index].match(/^ */)[0];
    candidate[index] = `${indent}${session.assessment.repairLineValues[index].trim()}`;
  }
  return candidate;
}

function checkBubbleRepair() {
  const session = bubblePracticeSession;
  const assessment = session.assessment;
  const candidate = bubbleRepairCandidate(session);
  assessment.testResults.clear();
  assessment.testMessage = '';
  try {
    const parsed = parseBubbleSource(candidate);
    const correct = parsed.innerOffset === 1 && parsed.compareOperator === '>';
    assessment.repairConfirmedLines = Object.fromEntries(assessment.repairLineIndices.map(index => [index, candidate[index].trim() === session.program.filledSource[index].trim()]));
    assessment.repairValid = correct;
    assessment.repairError = !correct;
    const fixed = Object.values(assessment.repairConfirmedLines).filter(Boolean).length;
    assessment.repairFeedback = correct
      ? 'Hai dòng đúng. Chạy các input khác để kiểm tra cặp cuối, số âm và phần tử trùng.'
      : `${fixed}/2 dòng đúng. Kiểm tra lại giới hạn j và chiều so sánh của cặp.`;
  } catch (error) {
    assessment.repairConfirmedLines = {};
    assessment.repairValid = false;
    assessment.repairError = true;
    assessment.repairFeedback = error.message;
  }
  renderBubblePractice();
}

function runBubbleTests() {
  const session = bubblePracticeSession;
  const source = bubbleRepairCandidate(session);
  const assessment = session.assessment;
  assessment.testResults.clear();
  for (const test of BUBBLE_TEST_CASES) {
    try {
      const result = runBubbleSource(test.values, source);
      const expected = [...test.values].sort((left, right) => left - right);
      assessment.testResults.set(test.id, { id: test.id, name: test.name, input: [...test.values], output: result.values, expected, pass: result.values.join(',') === expected.join(',') });
    } catch (error) {
      assessment.testResults.set(test.id, { id: test.id, name: test.name, input: [...test.values], output: [], expected: [...test.values].sort((left, right) => left - right), pass: false, error: error.message });
    }
  }
  const passed = [...assessment.testResults.values()].filter(item => item.pass).length;
  assessment.testError = passed !== BUBBLE_TEST_CASES.length;
  assessment.testMessage = `${passed}/${BUBBLE_TEST_CASES.length} ca đạt. ${assessment.testError ? 'Xem ca chưa đúng rồi sửa code.' : 'Cả ca thường, trùng, số âm và biên đều cho kết quả tăng dần.'}`;
  renderBubblePractice();
}

function advanceBubblePractice() {
  const session = bubblePracticeSession;
  if (!session) return;
  const stage = session.progress.stage;
  if (stage === 0 && session.progress.completedStages[0]) {
    session.progress.stage = 1;
    session.interaction.branchIndex = 0;
    session.interaction.branchSolved = false;
    session.interaction.branchResult = null;
  } else if (stage === 1) {
    if (!session.interaction.branchSolved) return;
    if (session.interaction.branchIndex < session.execution.branchEvents.length - 1) {
      session.interaction.branchIndex += 1;
      session.interaction.branchSolved = false;
      session.interaction.branchResult = null;
    } else {
      const frame = session.execution.swapCheckpoint;
      if (!frame) return;
      session.progress.completedStages[1] = true;
      session.progress.stage = 2;
      session.interaction.action = { substage: 'select-pair', values: [...frame.before], pickedSwap: [], prediction: { left: '', right: '' }, feedback: null };
    }
  } else if (stage === 2 && session.interaction.action?.substage === 'done') {
    session.progress.completedStages[2] = true;
    session.progress.stage = 3;
    prepareBubbleRepair(session);
  } else if (stage === 3 && session.assessment.repairValid && [...session.assessment.testResults.values()].length === BUBBLE_TEST_CASES.length && [...session.assessment.testResults.values()].every(item => item.pass)) {
    session.progress.completedStages[3] = true;
    session.progress.stage = 4;
  }
  renderBubblePractice();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function handleBubblePracticeClick(event) {
  const button = event.target.closest('[data-bubble-action]');
  const session = bubblePracticeSession;
  if (!button || !session) return;
  const action = button.dataset.bubbleAction;
  const state = session.interaction;
  if (action === 'piece') {
    if (state.suppressPieceClick) { state.suppressPieceClick = false; return; }
    state.selectedPiece = button.dataset.piece;
    if (state.selectedSlot) assignBubblePiece(state.selectedSlot, state.selectedPiece);
    else renderBubblePractice();
  } else if (action === 'slot') {
    state.selectedSlot = button.dataset.slot;
    if (state.selectedPiece) assignBubblePiece(state.selectedSlot, state.selectedPiece);
    else renderBubblePractice();
  } else if (action === 'clear-slot') {
    delete session.program.fill[button.dataset.slot];
    session.progress.completedStages[0] = false;
    state.selectedPiece = null;
    state.selectedSlot = button.dataset.slot;
    state.fillReviewVisible = false;
    state.fillFeedback = {};
    renderBubblePractice();
  } else if (action === 'retry-fill') {
    state.fillError = false;
    state.fillReviewVisible = false;
    state.fillFeedback = {};
    renderBubblePractice();
  } else if (action === 'next-stage') advanceBubblePractice();
  else if (action === 'branch') {
    if (state.branchSolved) return;
    const frame = session.execution.branchEvents[state.branchIndex];
    const expected = frame.shouldSwap ? 'swap' : 'keep';
    if (button.dataset.choice === expected) {
      state.branchSolved = true;
      state.branchResult = { choice: expected, message: frame.shouldSwap ? `Đúng · a[${frame.j}] > a[${frame.j + 1}], đổi hai ô kề.` : 'Đúng · cặp đã tăng dần, giữ nguyên vị trí.' };
    } else {
      state.branchResult = { choice: button.dataset.choice, message: `Chưa đúng · ${frame.left} và ${frame.right} ${frame.shouldSwap ? 'đang ngược thứ tự, cần đổi.' : 'đã đúng thứ tự, cần giữ.'}` };
    }
    renderBubblePractice();
  } else if (action === 'branch-next') advanceBubblePractice();
  else if (action === 'array-cell') {
    const current = Number(button.dataset.index);
    if (session.progress.stage === 2 && state.action?.substage === 'select-pair') {
      const picked = state.action.pickedSwap;
      state.action.pickedSwap = picked.includes(current) ? picked.filter(index => index !== current)
        : picked.length < 2 ? [...picked, current] : [current];
      state.action.feedback = null;
      renderBubblePractice();
    }
  } else if (action === 'confirm-pair') {
    const frame = session.execution.swapCheckpoint;
    const pair = state.action.pickedSwap;
    if (pair.length !== 2 || Math.abs(pair[0] - pair[1]) !== 1 || pair.slice().sort((a, b) => a - b).some((value, index) => value !== frame.pair[index])) {
      state.action.feedback = { good: false, title: 'Chưa chọn đúng cặp', message: `Chọn đúng hai ô kề a[${frame.j}] và a[${frame.j + 1}].` };
    } else {
      state.action.substage = 'predict';
      state.action.feedback = { good: true, title: 'Đúng cặp kề', message: `${frame.left} lớn hơn ${frame.right}; hãy dự đoán hai giá trị sau khi đổi.` };
    }
    renderBubblePractice();
  } else if (action === 'check-prediction') {
    const frame = session.execution.swapCheckpoint;
    const correct = Number(state.action.prediction.left) === frame.right && Number(state.action.prediction.right) === frame.left;
    state.action.feedback = correct
      ? { good: true, title: 'Dự đoán đúng', message: `Sau swap, a[${frame.j}] = ${frame.right} và a[${frame.j + 1}] = ${frame.left}.` }
      : { good: false, title: 'Dự đoán chưa đúng', message: `Đổi ${frame.left} với ${frame.right}; thử đảo vị trí của hai giá trị.` };
    if (correct) state.action.substage = 'execute';
    renderBubblePractice();
  } else if (action === 'execute-swap') {
    const frame = session.execution.swapCheckpoint;
    const values = state.action.values;
    [values[frame.j], values[frame.j + 1]] = [values[frame.j + 1], values[frame.j]];
    state.action.substage = 'done';
    state.action.feedback = { good: true, title: 'Swap đã chạy', message: `Mảng hiện tại: ${values.join(' · ')}.` };
    renderBubblePractice();
  } else if (action === 'check-repair') checkBubbleRepair();
  else if (action === 'run-tests' && session.assessment.repairValid) runBubbleTests();
  else if (action === 'finish') {
    const assessment = session.assessment;
    if (assessment.finalChallenge?.solved) {
      session.progress.completedStages[4] = true;
      session.progress.completed = true;
      renderBubblePractice();
      focusPracticeCompletion();
    }
  } else if (action === 'restart') startBubblePractice();
  else if (action === 'back-setup') showPracticeSetup();
}

function handleBubblePracticeInput(event) {
  const session = bubblePracticeSession;
  if (!session) return;
  const repairLine = event.target.closest('[data-bubble-repair-line]');
  if (repairLine) {
    session.assessment.repairLineValues[Number(repairLine.dataset.bubbleRepairLine)] = repairLine.value;
    session.assessment.repairConfirmedLines = {};
    session.assessment.repairValid = false;
    session.assessment.repairFeedback = '';
    session.assessment.testResults.clear();
    session.assessment.testMessage = '';
    const stage = repairLine.closest('.bidir-step-four');
    stage?.querySelectorAll('.bidir-repair-code-line.is-confirmed').forEach(line => line.classList.remove('is-confirmed'));
    const count = stage?.querySelector('.bidir-editor-toolbar small');
    if (count) count.textContent = '0/2 đúng';
    stage?.querySelector('.bidir-repair-card .bidir-feedback')?.remove();
    const testCard = stage?.querySelector('.bidir-test-card');
    const testCount = testCard?.querySelector('.bidir-card-heading small');
    if (testCount) testCount.textContent = `0/${BUBBLE_TEST_CASES.length} ca đã chạy`;
    testCard?.querySelectorAll('.bidir-test-result').forEach(result => {
      const state = result.querySelector('span');
      if (state) state.textContent = 'Chưa chạy';
      result.querySelector('small')?.remove();
      result.classList.remove('is-fail');
    });
    testCard?.querySelector('.bidir-feedback')?.remove();
    const runButton = testCard?.querySelector('[data-bubble-action="run-tests"]');
    if (runButton) runButton.disabled = true;
    testCard?.querySelector('[data-bubble-action="next-stage"]')?.remove();
    return;
  }
  const prediction = event.target.closest('[data-bubble-prediction]');
  if (prediction && session.interaction.action) session.interaction.action.prediction[prediction.dataset.bubblePrediction] = prediction.value;

}

function handleBubblePracticePointerDown(event) {
  const piece = event.target.closest('[data-bubble-action="piece"]');
  if (!piece || !bubblePracticeSession || event.button !== 0) return;
  bubblePracticeSession.interaction.pointerDrag = { pieceId: piece.dataset.piece, pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
}

function handleBubblePracticePointerMove(event) {
  const root = $('#practice-bidirectional-session');
  const drag = bubblePracticeSession?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 4) return;
  drag.moved = true;
  event.preventDefault();
  root.classList.add('is-dragging');
  let preview = document.querySelector('.bubble-drag-preview');
  if (!preview) {
    preview = document.createElement('div');
    preview.className = 'bubble-drag-preview';
    preview.innerHTML = `<span aria-hidden="true">⠿</span><code>${bubbleEscape(BUBBLE_FILL_BANK.find(piece => piece.id === drag.pieceId)?.text || '')}</code>`;
    document.body.append(preview);
  }
  preview.style.left = `${event.clientX + 14}px`;
  preview.style.top = `${event.clientY + 14}px`;
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-bubble-action="slot"]');
  root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  slot?.classList.add('is-drop-target');
}

function handleBubblePracticePointerUp(event) {
  const session = bubblePracticeSession;
  const drag = session?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  session.interaction.pointerDrag = null;
  if (!drag.moved) return;
  event.preventDefault();
  session.interaction.suppressPieceClick = true;
  setTimeout(() => { if (bubblePracticeSession === session) session.interaction.suppressPieceClick = false; }, 0);
  const root = $('#practice-bidirectional-session');
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-bubble-action="slot"]');
  root.classList.remove('is-dragging');
  root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  document.querySelector('.bubble-drag-preview')?.remove();
  if (slot && root.contains(slot)) assignBubblePiece(slot.dataset.slot, drag.pieceId);
}

function initializeBubblePractice() {
  const root = $('#practice-bidirectional-session');
  root.addEventListener('click', handleBubblePracticeClick);
  root.addEventListener('input', handleBubblePracticeInput);
  root.addEventListener('pointerdown', handleBubblePracticePointerDown);
  root.addEventListener('pointermove', handleBubblePracticePointerMove, { passive: false });
  root.addEventListener('pointerup', handleBubblePracticePointerUp);
  root.addEventListener('pointercancel', () => { if (bubblePracticeSession) bubblePracticeSession.interaction.pointerDrag = null; root.classList.remove('is-dragging'); document.querySelector('.bubble-drag-preview')?.remove(); });
  document.addEventListener('click', event => {
    const navigation = event.target.closest('[data-view], [data-go]');
    const destination = navigation?.dataset.view || navigation?.dataset.go;
    if (bubblePracticeSession && destination && destination !== 'practice') showPracticeSetup();
  });
}

initializeBubblePractice();
