let selectionPracticeSession = null;
let selectionFillTimer = null;
const SELECTION_SESSION_STORAGE_KEY = 'selection:classic-practice-v1';

function startSelectionPractice() {
  stopBidirectionalPractice();
  if (typeof stopBubblePractice === 'function') stopBubblePractice();
  if (typeof stopInsertionPractice === 'function') stopInsertionPractice();
  if (typeof stopBinaryPractice === 'function') stopBinaryPractice();
  if (typeof stopLinearSearchPractice === 'function') stopLinearSearchPractice();
  if (typeof stopArraySumPractice === 'function') stopArraySumPractice();
  if (typeof stopTwoSumPractice === 'function') stopTwoSumPractice();
  if (typeof stopFrequencyPractice === 'function') stopFrequencyPractice();
  if (typeof cancelPracticeTimer === 'function') cancelPracticeTimer();
  practiceSession = null;
  const input = [...SELECTION_DEFAULT_VALUES];
  selectionPracticeSession = {
    id: `${Date.now()}-${Math.random()}`,
    program: { input, template: buildSelectionTemplate(input), fill: {}, filledSource: null },
    execution: { result: null, branchEvents: [], checkpoint: null },
    interaction: {
      selectedPiece: null, selectedSlot: null, pointerDrag: null, suppressPieceClick: false,
      fillFeedback: null, fillMessage: '', fillReviewVisible: false,
      branchEvents: [], branchIndex: 0, branchSolved: false, branchFeedback: '',
      checkpoint: null, action: null,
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
  $('#practice-bidirectional-session').classList.add('practice-selection-session');
  renderSelectionPractice();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function stopSelectionPractice() {
  if (selectionFillTimer) clearTimeout(selectionFillTimer);
  selectionFillTimer = null;
  selectionPracticeSession = null;
  const root = document.querySelector('#practice-bidirectional-session');
  root?.classList.remove('practice-selection-session');
  root?.classList.remove('is-dragging');
  document.querySelector('.selection-drag-preview')?.remove();
}

function startSampleStylePractice(lessonId) {
  if (typeof stopAnagramPractice === 'function') stopAnagramPractice();
  if (typeof stopSubstringSearchPractice === 'function') stopSubstringSearchPractice();
  if (typeof stopReverseArrayPractice === 'function') stopReverseArrayPractice();
  if (typeof stopFrequencyPractice === 'function') stopFrequencyPractice();
  if (lessonId === 'selection') return startSelectionPractice();
  if (lessonId === 'bubble') return startBubblePractice();
  if (lessonId === 'insertion') return startInsertionPractice();
  if (lessonId === 'binary') return startBinaryPractice();
  if (lessonId === 'linear-search') return startLinearSearchPractice();
  if (lessonId === 'array-sum') return startArraySumPractice();
  if (lessonId === 'reverse-array') return startReverseArrayPractice();
  if (lessonId === 'frequency') return startFrequencyPractice();
  if (lessonId === 'char-frequency') return startFrequencyPractice('char-frequency');
  if (lessonId === 'anagram') return startAnagramPractice();
  if (lessonId === 'substring-search') return startSubstringSearchPractice();
  if (lessonId === 'two-sum') return startTwoSumPractice();
  return startPracticeSession(lessonId);
}

function checkSelectionFill() {
  const session = selectionPracticeSession;
  if (!session || session.progress.stage !== 0) return;
  const feedback = {};
  for (const slot of SELECTION_FILL_SLOTS) {
    const piece = SELECTION_FILL_BANK.find(item => item.id === session.program.fill[slot.id]);
    feedback[slot.id] = { correct: Boolean(piece?.slots?.includes(slot.id)), expected: slot.answer };
  }
  session.interaction.fillFeedback = feedback;
  const wrong = Object.entries(feedback).filter(([, result]) => !result.correct).map(([id]) => id);
  if (wrong.length) {
    session.interaction.fillMessage = `${SELECTION_FILL_SLOTS.length - wrong.length}/${SELECTION_FILL_SLOTS.length} mảnh đúng · mảnh sai sẽ quay về khay.`;
    renderSelectionPractice();
    const sessionId = session.id;
    selectionFillTimer = setTimeout(() => {
      if (selectionPracticeSession?.id !== sessionId || selectionPracticeSession.progress.stage !== 0) return;
      for (const id of wrong) delete selectionPracticeSession.program.fill[id];
      selectionPracticeSession.interaction.fillFeedback = null;
      selectionPracticeSession.interaction.fillMessage = '';
      selectionPracticeSession.interaction.fillReviewVisible = false;
      selectionPracticeSession.interaction.selectedPiece = null;
      selectionFillTimer = null;
      renderSelectionPractice();
    }, window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 2200);
    return;
  }
  try {
    session.program.filledSource = buildSelectionSource(session.program.input, session.program.fill);
    session.execution.result = runSelectionSource(session.program.input, session.program.filledSource, true);
    session.interaction.branchEvents = session.execution.result.trace.filter(frame => frame.phase === 'compare' && frame.i === 1);
    session.interaction.checkpoint = session.execution.result.trace.find(frame => frame.phase === 'outer-start' && frame.i === 1);
    if (session.interaction.branchEvents.length < 2 || !session.interaction.checkpoint) throw new Error('Trace chưa có đủ tình huống để luyện lượt thứ hai.');
    session.progress.completedStages[0] = true;
    session.interaction.fillMessage = 'Đủ 5 mảnh đúng · chương trình chạy được với trace của bài.';
    session.interaction.fillReviewVisible = true;
  } catch (error) {
    session.interaction.fillFeedback = { program: { correct: false } };
    session.interaction.fillMessage = error.message;
    session.interaction.fillReviewVisible = true;
  }
  renderSelectionPractice();
}

function assignSelectionPiece(slotId, pieceId) {
  const session = selectionPracticeSession;
  const piece = SELECTION_FILL_BANK.find(item => item.id === pieceId);
  if (!session || !piece) return;
  for (const [existingSlot, existingPiece] of Object.entries(session.program.fill)) {
    if (existingPiece === pieceId && existingSlot !== slotId) delete session.program.fill[existingSlot];
  }
  session.program.fill[slotId] = pieceId;
  session.program.filledSource = null;
  session.progress.completedStages[0] = false;
  session.interaction.fillFeedback = null;
  session.interaction.fillMessage = '';
  session.interaction.fillReviewVisible = false;
  session.interaction.selectedSlot = null;
  session.interaction.selectedPiece = null;
  if (Object.keys(session.program.fill).length === SELECTION_FILL_SLOTS.length) {
    const sessionId = session.id;
    queueMicrotask(() => {
      if (selectionPracticeSession?.id === sessionId && selectionPracticeSession.progress.stage === 0) checkSelectionFill();
    });
  } else renderSelectionPractice();
}

function advanceSelectionPractice() {
  const session = selectionPracticeSession;
  if (!session) return;
  const stage = session.progress.stage;
  if (stage === 0 && session.progress.completedStages[0]) {
    session.progress.stage = 1;
    session.interaction.branchIndex = 0;
    session.interaction.branchSolved = false;
    session.interaction.branchFeedback = '';
  } else if (stage === 1) {
    if (!session.interaction.branchSolved) return;
    const last = session.interaction.branchIndex === session.interaction.branchEvents.length - 1;
    if (!last) {
      session.interaction.branchIndex += 1;
      session.interaction.branchSolved = false;
      session.interaction.branchFeedback = '';
    } else {
      session.progress.completedStages[1] = true;
      session.progress.stage = 2;
      const checkpoint = session.interaction.checkpoint;
      session.interaction.action = {
        substage: 'select-min', values: [...checkpoint.arr], selectedMin: null,
        expectedMin: null, pickedSwap: [], prediction: { left: '', right: '' }, feedback: null,
      };
    }
  } else if (stage === 2 && session.interaction.action?.substage === 'done') {
    session.progress.completedStages[2] = true;
    session.progress.stage = 3;
    prepareSelectionRepair(session);
  } else if (stage === 3 && SELECTION_TEST_CASES.every(test => session.assessment.testResults.get(test.id)?.pass)) {
    session.progress.completedStages[3] = true;
    session.progress.stage = 4;
  }
  renderSelectionPractice();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function prepareSelectionRepair(session) {
  const source = [...session.program.filledSource];
  const parsed = parseSelectionSource(source);
  source[parsed.lines.scan] = source[parsed.lines.scan].replace('j < n;', 'j < n - 1;');
  source[parsed.lines.update] = source[parsed.lines.update].replace('minIndex = j;', 'minIndex = i;');
  const bug = parseSelectionSource(source);
  session.assessment.repairSource = source;
  session.assessment.repairLineIndices = [bug.lines.scan, bug.lines.update];
  session.assessment.repairLineValues = Object.fromEntries(session.assessment.repairLineIndices.map(index => [index, source[index].trim()]));
  session.assessment.repairConfirmedLines = {};
  session.assessment.repairValid = false;
  session.assessment.repairFeedback = '';
  session.assessment.testResults.clear();
  session.assessment.testMessage = '';
}

function selectionRepairCandidate(session) {
  const candidate = [...session.assessment.repairSource];
  for (const index of session.assessment.repairLineIndices) {
    const indent = session.program.filledSource[index].match(/^ */)[0];
    candidate[index] = `${indent}${session.assessment.repairLineValues[index].trim()}`;
  }
  return candidate;
}

function checkSelectionRepair() {
  const session = selectionPracticeSession;
  const assessment = session.assessment;
  try {
    const parsed = parseSelectionSource(selectionRepairCandidate(session));
    assessment.repairValid = true;
    assessment.repairError = false;
    assessment.repairConfirmedLines = {
      [parsed.lines.scan]: parsed.scanLimit === 'n',
      [parsed.lines.update]: parsed.updateTarget === 'j',
    };
    const correct = Object.values(assessment.repairConfirmedLines).filter(Boolean).length;
    assessment.repairError = correct !== 2;
    assessment.repairFeedback = correct === 2
      ? 'Hai dòng đúng. Hãy chạy toàn bộ ca để kiểm chứng kết quả sắp xếp.'
      : `${correct}/2 dòng đúng. Vòng quét phải đi tới phần tử cuối và nhánh đúng phải lưu chỉ số j.`;
  } catch (error) {
    assessment.repairValid = false;
    assessment.repairError = true;
    assessment.repairConfirmedLines = {};
    assessment.repairFeedback = `${error.message} Hãy giữ cấu trúc for và phép gán minIndex.`;
  }
  assessment.testResults.clear();
  assessment.testMessage = '';
  renderSelectionPractice();
}

function runSelectionTests() {
  const session = selectionPracticeSession;
  const assessment = session?.assessment;
  if (!assessment?.repairValid) return;
  const source = selectionRepairCandidate(session);
  assessment.testResults.clear();
  for (const test of SELECTION_TEST_CASES) {
    try {
      const result = runSelectionSource(test.values, source);
      const expected = [...test.values].sort((left, right) => left - right);
      assessment.testResults.set(test.id, { id: test.id, name: test.name, input: [...test.values], output: result.values, expected, pass: result.values.join(',') === expected.join(',') });
    } catch (error) {
      assessment.testResults.set(test.id, { id: test.id, name: test.name, input: [...test.values], output: [], pass: false, error: error.message });
    }
  }
  const passed = [...assessment.testResults.values()].filter(item => item.pass).length;
  assessment.testError = passed !== SELECTION_TEST_CASES.length;
  assessment.testMessage = `${passed}/${SELECTION_TEST_CASES.length} ca đạt. ${assessment.testError ? 'Xem các kết quả chưa đúng rồi sửa code.' : 'Mảng đã đúng ở mọi ca, gồm biên và phần tử trùng.'}`;
  renderSelectionPractice();
}

function selectionArrayAction(index) {
  const session = selectionPracticeSession;
  const action = session.interaction.action;
  if (action.substage === 'select-min') action.selectedMin = index;
  else if (action.substage === 'select-swap') {
    action.pickedSwap = action.pickedSwap.includes(index) ? action.pickedSwap.filter(value => value !== index)
      : action.pickedSwap.length < 2 ? [...action.pickedSwap, index] : action.pickedSwap;
  }
  action.feedback = null;
  renderSelectionPractice();
}

function handleSelectionPracticeClick(event) {
  const button = event.target.closest('[data-selection-action]');
  const session = selectionPracticeSession;
  if (!button || !session) return;
  const action = button.dataset.selectionAction;
  const state = session.interaction;
  if (action === 'fill-piece') {
    if (state.suppressPieceClick) { state.suppressPieceClick = false; return; }
    state.selectedPiece = button.dataset.piece;
    if (state.selectedSlot) assignSelectionPiece(state.selectedSlot, state.selectedPiece);
    else renderSelectionPractice();
  } else if (action === 'fill-slot') {
    state.selectedSlot = button.dataset.slot;
    if (state.selectedPiece) assignSelectionPiece(state.selectedSlot, state.selectedPiece);
    else renderSelectionPractice();
  } else if (action === 'clear-slot') {
    delete session.program.fill[button.dataset.slot];
    session.progress.completedStages[0] = false;
    state.selectedSlot = button.dataset.slot;
    state.selectedPiece = null;
    state.fillFeedback = null;
    state.fillReviewVisible = false;
    renderSelectionPractice();
  } else if (action === 'retry-fill') {
    state.fillReviewVisible = false;
    state.fillFeedback = null;
    renderSelectionPractice();
  } else if (action === 'next-stage' || action === 'branch-next') advanceSelectionPractice();
  else if (action === 'branch-answer') {
    const frame = state.branchEvents[state.branchIndex];
    const wanted = frame.condition ? 'update' : 'keep';
    if (button.dataset.choice === wanted) state.branchSolved = true;
    else state.branchFeedback = frame.condition ? 'a[j] đang nhỏ hơn min nên dòng minIndex = j được chạy.' : 'Ứng viên không nhỏ hơn min hiện tại nên minIndex giữ nguyên.';
    renderSelectionPractice();
  } else if (action === 'array-cell') selectionArrayAction(Number(button.dataset.index));
  else if (action === 'confirm-min') {
    const values = state.action.values;
    const start = state.checkpoint.i;
    const min = Math.min(...values.slice(start));
    const expected = values.indexOf(min, start);
    if (state.action.selectedMin === expected) {
      state.action.expectedMin = expected;
      state.action.substage = 'predict';
      state.action.feedback = { good: true, title: 'Đúng vị trí min', message: `a[${expected}] = ${min} là nhỏ nhất trong phần chưa xếp.` };
    } else state.action.feedback = { good: false, title: 'Chọn lại min', message: 'Chỉ so các ô từ i đến cuối mảng; phần bên trái đã xếp xong.' };
    renderSelectionPractice();
  } else if (action === 'check-prediction') {
    const operation = state.action;
    const values = operation.values;
    const i = state.checkpoint.i;
    const min = operation.expectedMin;
    const expectedLeft = values[min];
    const expectedRight = values[i];
    const leftPrediction = operation.prediction.left.trim();
    const rightPrediction = operation.prediction.right.trim();
    if (leftPrediction !== '' && rightPrediction !== '' && Number(leftPrediction) === expectedLeft && Number(rightPrediction) === expectedRight) {
      operation.substage = 'select-swap';
      operation.feedback = { good: true, title: 'Dự đoán đúng', message: `Sau swap, a[${i}] nhận ${expectedLeft} và a[${min}] nhận ${expectedRight}.` };
    } else operation.feedback = { good: false, title: 'Dự đoán chưa khớp', message: 'Swap đổi chéo hai giá trị ở đầu đoạn và vị trí min.' };
    renderSelectionPractice();
  } else if (action === 'perform-swap') {
    const operation = state.action;
    const wanted = [state.checkpoint.i, operation.expectedMin].sort((a, b) => a - b);
    const picked = [...operation.pickedSwap].sort((a, b) => a - b);
    if (picked.join(',') !== wanted.join(',')) operation.feedback = { good: false, title: 'Chưa chọn đúng hai ô', message: 'Một ô là đầu lượt i; ô còn lại là vị trí min vừa tìm.' };
    else {
      [operation.values[wanted[0]], operation.values[wanted[1]]] = [operation.values[wanted[1]], operation.values[wanted[0]]];
      operation.substage = 'done';
      operation.feedback = { good: true, title: 'Swap đã chạy', message: `Mảng hiện tại: ${operation.values.join(' · ')}.` };
    }
    renderSelectionPractice();
  } else if (action === 'check-repair') checkSelectionRepair();
  else if (action === 'run-tests') runSelectionTests();
  else if (action === 'finish') {
    if (session.assessment.finalChallenge?.solved) {
      session.progress.completedStages[4] = true;
      session.progress.completed = true;
      const store = practiceStorageRead();
      const previous = store[SELECTION_SESSION_STORAGE_KEY] || {};
      store[SELECTION_SESSION_STORAGE_KEY] = { attempts: (Number(previous.attempts) || 0) + 1, bestFinalChallenge: true, testsPassed: SELECTION_TEST_CASES.length };
      practiceStorageWrite(store);
      renderSelectionPractice();
      focusPracticeCompletion();
    }
  } else if (action === 'restart') startSelectionPractice();
  else if (action === 'back-setup') showPracticeSetup();
}

function handleSelectionPracticeInput(event) {
  const session = selectionPracticeSession;
  if (!session) return;
  const target = event.target;
  if (target.matches('[data-selection-prediction]')) session.interaction.action.prediction[target.dataset.selectionPrediction] = target.value;
  else if (target.matches('[data-selection-repair-line]')) {
    const index = Number(target.dataset.selectionRepairLine);
    const assessment = session.assessment;
    assessment.repairLineValues[index] = target.value;
    assessment.repairValid = false;
    delete assessment.repairConfirmedLines[index];
    assessment.repairFeedback = '';
    assessment.testResults.clear();
    assessment.testMessage = '';
    session.progress.completedStages[3] = false;
    target.closest('.bidir-repair-code-line')?.classList.remove('is-confirmed');
    const testsCard = document.querySelector('#bidir-stage-content .bidir-step-four .bidir-tests-card');
    const results = testsCard?.querySelector('.bidir-test-result-list');
    if (results) results.replaceChildren();
    const testStatus = testsCard?.querySelector('.bidir-card-heading > small');
    if (testStatus) testStatus.textContent = `0/${SELECTION_TEST_CASES.length} ca đã chạy`;
    testsCard?.querySelectorAll('.bidir-feedback').forEach(item => item.remove());
    testsCard?.querySelector('[data-selection-action="next-stage"]')?.remove();
    const runButton = testsCard?.querySelector('[data-selection-action="run-tests"]');
    if (runButton) runButton.disabled = true;
  }
}

function handleSelectionPracticePointerDown(event) {
  const piece = event.target.closest('[data-selection-action="fill-piece"]');
  const session = selectionPracticeSession;
  if (!piece || !session || !event.isPrimary || event.button !== 0) return;
  session.interaction.pointerDrag = { pieceId: piece.dataset.piece, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, moved: false };
  piece.setPointerCapture?.(event.pointerId);
}

function handleSelectionPracticePointerMove(event) {
  const drag = selectionPracticeSession?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 7) return;
  drag.moved = true;
  event.preventDefault();
  const root = $('#practice-bidirectional-session');
  root.classList.add('is-dragging');
  let preview = document.querySelector('.selection-drag-preview');
  if (!preview) {
    preview = document.createElement('div');
    preview.className = 'bidir-drag-preview selection-drag-preview';
    preview.innerHTML = `<span aria-hidden="true">⠿</span><code>${selectionEscape(SELECTION_FILL_BANK.find(item => item.id === drag.pieceId)?.text || '')}</code>`;
    document.body.append(preview);
  }
  preview.style.left = `${event.clientX + 14}px`;
  preview.style.top = `${event.clientY + 14}px`;
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-selection-action="fill-slot"]');
  root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  slot?.classList.add('is-drop-target');
}

function handleSelectionPracticePointerUp(event) {
  const session = selectionPracticeSession;
  const drag = session?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  session.interaction.pointerDrag = null;
  if (!drag.moved) return;
  event.preventDefault();
  session.interaction.suppressPieceClick = true;
  setTimeout(() => { if (selectionPracticeSession === session) session.interaction.suppressPieceClick = false; }, 0);
  const root = $('#practice-bidirectional-session');
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-selection-action="fill-slot"]');
  root.classList.remove('is-dragging');
  root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  document.querySelector('.selection-drag-preview')?.remove();
  if (slot && root.contains(slot)) assignSelectionPiece(slot.dataset.slot, drag.pieceId);
}

function initializeSelectionPractice() {
  const root = $('#practice-bidirectional-session');
  root.addEventListener('click', handleSelectionPracticeClick);
  root.addEventListener('input', handleSelectionPracticeInput);
  root.addEventListener('pointerdown', handleSelectionPracticePointerDown);
  root.addEventListener('pointermove', handleSelectionPracticePointerMove, { passive: false });
  root.addEventListener('pointerup', handleSelectionPracticePointerUp);
  root.addEventListener('pointercancel', () => { selectionPracticeSession && (selectionPracticeSession.interaction.pointerDrag = null); root.classList.remove('is-dragging'); document.querySelector('.selection-drag-preview')?.remove(); });
  document.addEventListener('click', event => {
    const navigation = event.target.closest('[data-view], [data-go]');
    const destination = navigation?.dataset.view || navigation?.dataset.go;
    if (selectionPracticeSession && destination && destination !== 'practice') showPracticeSetup();
  });
}

initializeSelectionPractice();
