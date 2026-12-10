let arraySumPracticeSession = null;
let arraySumPracticeFillTimer = null;

function startArraySumPractice() {
  stopBidirectionalPractice();
  if (typeof stopSelectionPractice === 'function') stopSelectionPractice();
  if (typeof stopBubblePractice === 'function') stopBubblePractice();
  if (typeof stopInsertionPractice === 'function') stopInsertionPractice();
  if (typeof stopBinaryPractice === 'function') stopBinaryPractice();
  if (typeof stopLinearSearchPractice === 'function') stopLinearSearchPractice();
  if (typeof stopTwoSumPractice === 'function') stopTwoSumPractice();
  if (typeof cancelPracticeTimer === 'function') cancelPracticeTimer();
  practiceSession = null;
  stopArraySumPractice();
  const values = [...ARRAY_SUM_PRACTICE_DEFAULT_VALUES];
  arraySumPracticeSession = {
    id: `${Date.now()}-${Math.random()}`,
    program: { values, fill: {}, filledSource: null },
    execution: { result: null, addEvents: [], challengeSource: null },
    interaction: {
      selectedPiece: null, selectedSlot: null, pointerDrag: null, suppressPieceClick: false,
      fillFeedback: {}, fillError: false, fillMessage: '', fillReviewVisible: false,
      branchIndex: 0, branchSolved: false, branchResult: null, action: null,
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
  $('#practice-bidirectional-session').classList.add('practice-array-sum-session');
  renderArraySumPractice();
  scrollSamplePracticeToTop();
}

function stopArraySumPractice() {
  if (arraySumPracticeFillTimer) clearTimeout(arraySumPracticeFillTimer);
  arraySumPracticeFillTimer = null;
  arraySumPracticeSession = null;
  const root = document.querySelector('#practice-bidirectional-session');
  root?.classList.remove('practice-array-sum-session', 'is-dragging');
  document.querySelector('.array-sum-drag-preview')?.remove();
}

function checkArraySumPracticeFill() {
  const session = arraySumPracticeSession;
  if (!session || session.progress.stage !== 0) return;
  const feedback = Object.fromEntries(ARRAY_SUM_PRACTICE_FILL_SLOTS.map(slot => [slot.id, session.program.fill[slot.id] === ARRAY_SUM_PRACTICE_CORRECT_FILL[slot.id]]));
  const correct = Object.values(feedback).filter(Boolean).length;
  session.interaction.fillFeedback = feedback;
  session.interaction.fillReviewVisible = true;
  session.interaction.fillError = correct !== ARRAY_SUM_PRACTICE_FILL_SLOTS.length;
  session.interaction.fillMessage = session.interaction.fillError
    ? `${correct}/${ARRAY_SUM_PRACTICE_FILL_SLOTS.length} mảnh đúng. Mảnh sai sẽ trở về khay để bạn đặt lại.`
    : 'Code đã nối đủ: mỗi lượt đọc một ô, cộng vào total rồi in kết quả sau vòng lặp.';
  if (!session.interaction.fillError) {
    try {
      session.program.filledSource = buildArraySumPracticeSource(session.program.values, session.program.fill);
      session.execution.result = runArraySumPracticeSource(session.program.values, session.program.filledSource, true);
      session.execution.addEvents = session.execution.result.trace.filter(frame => frame.phase === 'add');
      session.execution.challengeSource = buildArraySumPracticeSource(ARRAY_SUM_PRACTICE_CHALLENGE_VALUES);
      if (session.execution.addEvents.length !== session.program.values.length || session.execution.result.total !== 12) throw new Error('Trace mẫu chưa cộng đúng đủ bốn phần tử thành 12.');
      session.progress.completedStages[0] = true;
    } catch (error) {
      session.interaction.fillError = true;
      session.interaction.fillMessage = error.message;
    }
    renderArraySumPractice();
    return;
  }
  renderArraySumPractice();
  if (arraySumPracticeFillTimer) clearTimeout(arraySumPracticeFillTimer);
  const delay = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 2200;
  arraySumPracticeFillTimer = setTimeout(() => {
    if (arraySumPracticeSession !== session) return;
    for (const slot of ARRAY_SUM_PRACTICE_FILL_SLOTS) if (!feedback[slot.id]) delete session.program.fill[slot.id];
    session.interaction.fillFeedback = {};
    session.interaction.fillMessage = `${correct}/${ARRAY_SUM_PRACTICE_FILL_SLOTS.length} mảnh giữ đúng vị trí. Đặt lại mảnh sai.`;
    session.interaction.fillReviewVisible = false;
    arraySumPracticeFillTimer = null;
    renderArraySumPractice();
  }, delay);
}

function assignArraySumPracticePiece(slotId, pieceId) {
  const session = arraySumPracticeSession;
  if (!session || session.progress.stage !== 0 || !ARRAY_SUM_PRACTICE_FILL_SLOTS.some(slot => slot.id === slotId)) return;
  for (const [existingSlot, existingPiece] of Object.entries(session.program.fill)) if (existingPiece === pieceId && existingSlot !== slotId) delete session.program.fill[existingSlot];
  session.program.fill[slotId] = pieceId;
  session.interaction.selectedPiece = null;
  session.interaction.selectedSlot = null;
  session.interaction.fillReviewVisible = false;
  session.interaction.fillFeedback = {};
  session.interaction.fillError = false;
  if (Object.keys(session.program.fill).length === ARRAY_SUM_PRACTICE_FILL_SLOTS.length) checkArraySumPracticeFill();
  else renderArraySumPractice();
}

function prepareArraySumDirectAction(session) {
  session.interaction.action = {
    values: [...ARRAY_SUM_PRACTICE_CHALLENGE_VALUES], total: 0, index: 0,
    selectedIndex: null, done: false, message: '', feedback: null, lastLine: null,
  };
}

function advanceArraySumPractice() {
  const session = arraySumPracticeSession;
  if (!session) return;
  const stage = session.progress.stage;
  if (stage === 0 && session.progress.completedStages[0]) {
    session.progress.stage = 1;
    session.interaction.branchIndex = 0;
    session.interaction.branchSolved = false;
    session.interaction.branchResult = null;
  } else if (stage === 1 && session.interaction.branchSolved) {
    if (session.interaction.branchIndex < session.execution.addEvents.length - 1) {
      session.interaction.branchIndex += 1;
      session.interaction.branchSolved = false;
      session.interaction.branchResult = null;
    } else {
      session.progress.completedStages[1] = true;
      session.progress.stage = 2;
      prepareArraySumDirectAction(session);
    }
  } else if (stage === 2 && session.interaction.action?.done) {
    session.progress.completedStages[2] = true;
    session.progress.stage = 3;
    prepareArraySumRepair(session);
  } else if (stage === 3 && session.assessment.repairValid
    && session.assessment.testResults.size === ARRAY_SUM_PRACTICE_TEST_CASES.length
    && [...session.assessment.testResults.values()].every(result => result.pass)) {
    session.progress.completedStages[3] = true;
    session.progress.stage = 4;
  }
  renderArraySumPractice();
  scrollSamplePracticeToTop();
}

function answerArraySumPracticeTrace(choice) {
  const session = arraySumPracticeSession;
  const state = session?.interaction;
  if (!session || !state || state.branchSolved) return;
  const frame = session.execution.addEvents[state.branchIndex];
  if (Number(choice) === frame.total) {
    state.branchSolved = true;
    state.branchResult = { good: true, message: `${frame.before} + ${frame.value} = ${frame.total}; total giữ tổng cộng dồn sau khi đọc a[${frame.readIndex}].` };
  } else {
    state.branchResult = { good: false, message: `Cộng total trước đó (${frame.before}) với a[${frame.readIndex}] = ${frame.value}.` };
  }
  renderArraySumPractice();
}

function applyArraySumPracticeAddition() {
  const session = arraySumPracticeSession;
  const action = session?.interaction.action;
  if (!session || !action || action.done) return;
  if (action.selectedIndex !== action.index) {
    action.lastLine = session.execution.challengeSource.findIndex(line => line.includes('total += a[i]'));
    action.feedback = { good: false, title: 'Giữ thứ tự quét', message: `Tổng cần đọc a[${action.index}] trước. Chọn ô hiện tại rồi cộng vào total.` };
    renderArraySumPractice();
    return;
  }
  const value = action.values[action.index];
  const before = action.total;
  action.total += value;
  action.selectedIndex = null;
  action.lastLine = session.execution.challengeSource.findIndex(line => line.includes('total += a[i]'));
  action.feedback = { good: true, title: 'Đã cộng vào tổng', message: `${before} + (${value}) = ${action.total}.` };
  action.index += 1;
  if (action.index >= action.values.length) {
    action.done = true;
    action.lastLine = session.execution.challengeSource.findIndex(line => line.includes("cout << total"));
    action.message = `Đã cộng đủ ${action.values.length} ô; total = ${action.total}.`;
  }
  renderArraySumPractice();
}

function initializeArraySumPracticeSession() {
  const root = $('#practice-bidirectional-session');
  root.addEventListener('click', handleArraySumPracticeClick);
  root.addEventListener('input', handleArraySumPracticeInput);
  root.addEventListener('pointerdown', handleArraySumPracticePointerDown);
  root.addEventListener('pointermove', handleArraySumPracticePointerMove, { passive: false });
  root.addEventListener('pointerup', handleArraySumPracticePointerUp);
  root.addEventListener('pointercancel', () => {
    if (arraySumPracticeSession) arraySumPracticeSession.interaction.pointerDrag = null;
    root.classList.remove('is-dragging');
    document.querySelector('.array-sum-drag-preview')?.remove();
  });
  document.addEventListener('click', event => {
    const navigation = event.target.closest('[data-view], [data-go]');
    const destination = navigation?.dataset.view || navigation?.dataset.go;
    if (arraySumPracticeSession && destination && destination !== 'practice') showPracticeSetup();
  });
}
