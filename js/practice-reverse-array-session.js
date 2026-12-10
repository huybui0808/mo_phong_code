let reverseArrayPracticeSession = null;
let reverseArrayPracticeFillTimer = null;

function startReverseArrayPractice() {
  stopBidirectionalPractice();
  for (const stop of [stopSelectionPractice, stopBubblePractice, stopInsertionPractice, stopBinaryPractice,
    stopLinearSearchPractice, stopArraySumPractice, stopTwoSumPractice]) if (typeof stop === 'function') stop();
  if (typeof cancelPracticeTimer === 'function') cancelPracticeTimer();
  practiceSession = null;
  stopReverseArrayPractice();
  const values = [...REVERSE_ARRAY_PRACTICE_DEFAULT_VALUES];
  reverseArrayPracticeSession = {
    program: { values, fill: {}, filledSource: null },
    execution: { result: null, conditionEvents: [], challenge: null },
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
  $('#practice-bidirectional-session').classList.add('practice-reverse-array-session');
  renderReverseArrayPractice();
  scrollSamplePracticeToTop();
}

function stopReverseArrayPractice() {
  if (reverseArrayPracticeFillTimer) clearTimeout(reverseArrayPracticeFillTimer);
  reverseArrayPracticeFillTimer = null;
  reverseArrayPracticeSession = null;
  const root = document.querySelector('#practice-bidirectional-session');
  root?.classList.remove('practice-reverse-array-session', 'is-dragging');
  document.querySelector('.reverse-array-drag-preview')?.remove();
}

function checkReverseArrayPracticeFill() {
  const session = reverseArrayPracticeSession;
  if (!session || session.progress.stage !== 0) return;
  const feedback = Object.fromEntries(REVERSE_ARRAY_PRACTICE_FILL_SLOTS.map(slot => {
    const piece = REVERSE_ARRAY_PRACTICE_FILL_BANK.find(item => item.id === session.program.fill[slot.id]);
    return [slot.id, Boolean(piece?.slots?.includes(slot.id))];
  }));
  const correct = Object.values(feedback).filter(Boolean).length;
  const state = session.interaction;
  state.fillFeedback = feedback;
  state.fillReviewVisible = true;
  state.fillError = correct !== REVERSE_ARRAY_PRACTICE_FILL_SLOTS.length;
  state.fillMessage = state.fillError
    ? `${correct}/${REVERSE_ARRAY_PRACTICE_FILL_SLOTS.length} mảnh đúng. Mảnh sai sẽ trở về khay để bạn đặt lại.`
    : 'Đã nối đủ chương trình đảo mảng. Trace sẽ kiểm tra hai nhánh của điều kiện while.';
  if (!state.fillError) {
    try {
      session.program.filledSource = buildReverseArrayPracticeSource(session.program.values, session.program.fill);
      const lessonProgram = buildLessonProgram('reverse-array', session.program.values).lines;
      if (lessonProgram.join('\n') !== session.program.filledSource.join('\n')) throw new Error('Code thực hành chưa khớp chương trình đầy đủ của bài học.');
      session.execution.result = runReverseArrayPracticeSource(session.program.values, session.program.filledSource, true);
      session.execution.conditionEvents = session.execution.result.trace.filter(frame => frame.phase === 'condition');
      const expected = [...session.program.values].reverse();
      if (session.execution.result.result.join(',') !== expected.join(',') || session.execution.conditionEvents.length !== 3
        || session.execution.conditionEvents.filter(frame => frame.condition).length !== 2) {
        throw new Error('Trace mẫu chưa đổi đúng hai cặp đầu-cuối rồi dừng ở giữa.');
      }
      if (session.execution.result.trace.some(frame => frame.line < 0 || frame.line >= session.execution.result.source.length)) throw new Error('Trace có dòng C++ nằm ngoài chương trình.');
      session.progress.completedStages[0] = true;
    } catch (error) {
      state.fillError = true;
      state.fillMessage = error.message;
    }
    renderReverseArrayPractice();
    return;
  }
  renderReverseArrayPractice();
  if (reverseArrayPracticeFillTimer) clearTimeout(reverseArrayPracticeFillTimer);
  const delay = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 2200;
  reverseArrayPracticeFillTimer = setTimeout(() => {
    if (reverseArrayPracticeSession !== session) return;
    for (const slot of REVERSE_ARRAY_PRACTICE_FILL_SLOTS) if (!feedback[slot.id]) delete session.program.fill[slot.id];
    state.fillFeedback = {};
    state.fillMessage = `${correct}/${REVERSE_ARRAY_PRACTICE_FILL_SLOTS.length} mảnh giữ đúng vị trí. Đặt lại mảnh sai.`;
    state.fillReviewVisible = false;
    reverseArrayPracticeFillTimer = null;
    renderReverseArrayPractice();
  }, delay);
}

function assignReverseArrayPracticePiece(slotId, pieceId) {
  const session = reverseArrayPracticeSession;
  if (!session || session.progress.stage !== 0 || !REVERSE_ARRAY_PRACTICE_FILL_SLOTS.some(slot => slot.id === slotId)) return;
  for (const [existingSlot, existingPiece] of Object.entries(session.program.fill)) if (existingPiece === pieceId && existingSlot !== slotId) delete session.program.fill[existingSlot];
  session.program.fill[slotId] = pieceId;
  const state = session.interaction;
  state.selectedPiece = null;
  state.selectedSlot = null;
  state.fillReviewVisible = false;
  state.fillFeedback = {};
  state.fillError = false;
  if (Object.keys(session.program.fill).length === REVERSE_ARRAY_PRACTICE_FILL_SLOTS.length) checkReverseArrayPracticeFill();
  else renderReverseArrayPractice();
}

function prepareReverseArrayDirectAction(session) {
  const result = runReverseArrayPracticeSource(REVERSE_ARRAY_PRACTICE_CHALLENGE_VALUES);
  session.execution.challenge = result;
  session.interaction.action = {
    values: [...REVERSE_ARRAY_PRACTICE_CHALLENGE_VALUES], left: 0, right: REVERSE_ARRAY_PRACTICE_CHALLENGE_VALUES.length - 1,
    selectedIndices: [], swaps: 0, done: false, feedback: null,
  };
}

function advanceReverseArrayPractice() {
  const session = reverseArrayPracticeSession;
  if (!session) return;
  const stage = session.progress.stage, state = session.interaction;
  if (stage === 0 && session.progress.completedStages[0]) {
    session.progress.stage = 1;
    state.branchIndex = 0;
    state.branchSolved = false;
    state.branchResult = null;
  } else if (stage === 1 && state.branchSolved) {
    if (state.branchIndex < session.execution.conditionEvents.length - 1) {
      state.branchIndex += 1;
      state.branchSolved = false;
      state.branchResult = null;
    } else {
      session.progress.completedStages[1] = true;
      session.progress.stage = 2;
      prepareReverseArrayDirectAction(session);
    }
  } else if (stage === 2 && state.action?.done) {
    session.progress.completedStages[2] = true;
    session.progress.stage = 3;
    prepareReverseArrayRepair(session);
  } else if (stage === 3 && session.assessment.repairValid
    && session.assessment.testResults.size === REVERSE_ARRAY_PRACTICE_TEST_CASES.length
    && [...session.assessment.testResults.values()].every(result => result.pass)) {
    session.progress.completedStages[3] = true;
    session.progress.stage = 4;
  }
  renderReverseArrayPractice();
  scrollSamplePracticeToTop();
}

function answerReverseArrayPracticeBranch(choice) {
  const session = reverseArrayPracticeSession, state = session?.interaction;
  if (!session || !state || state.branchSolved) return;
  const frame = session.execution.conditionEvents[state.branchIndex];
  const expected = frame.condition ? 'swap' : 'stop';
  if (choice === expected) {
    state.branchSolved = true;
    state.branchResult = { good: true, message: frame.condition
      ? `left = ${frame.left} vẫn nhỏ hơn right = ${frame.right}; thân while sẽ đổi cặp này.`
      : `left = ${frame.left} đã gặp hoặc vượt right = ${frame.right}; vòng lặp dừng.` };
  } else {
    state.branchResult = { good: false, message: 'Đối chiếu vị trí hai con trỏ với điều kiện left < right rồi chọn lại.' };
  }
  renderReverseArrayPractice();
}

function prepareReverseArrayPracticeSession() {
  const root = $('#practice-bidirectional-session');
  root.addEventListener('click', handleReverseArrayPracticeClick);
  root.addEventListener('input', handleReverseArrayPracticeInput);
  root.addEventListener('pointerdown', handleReverseArrayPracticePointerDown);
  root.addEventListener('pointermove', handleReverseArrayPracticePointerMove, { passive: false });
  root.addEventListener('pointerup', handleReverseArrayPracticePointerUp);
  root.addEventListener('pointercancel', () => {
    if (reverseArrayPracticeSession) reverseArrayPracticeSession.interaction.pointerDrag = null;
    root.classList.remove('is-dragging');
    document.querySelector('.reverse-array-drag-preview')?.remove();
  });
  document.addEventListener('click', event => {
    const navigation = event.target.closest('[data-view], [data-go]');
    const destination = navigation?.dataset.view || navigation?.dataset.go;
    if (reverseArrayPracticeSession && destination && destination !== 'practice') {
      stopReverseArrayPractice();
      showPracticeSetup();
    }
  });
}

prepareReverseArrayPracticeSession();
