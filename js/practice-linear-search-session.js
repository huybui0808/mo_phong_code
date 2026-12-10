let linearPracticeSession = null;
let linearPracticeFillTimer = null;

function startLinearSearchPractice() {
  stopBidirectionalPractice();
  if (typeof stopSelectionPractice === 'function') stopSelectionPractice();
  if (typeof stopBubblePractice === 'function') stopBubblePractice();
  if (typeof stopInsertionPractice === 'function') stopInsertionPractice();
  if (typeof stopBinaryPractice === 'function') stopBinaryPractice();
  if (typeof stopArraySumPractice === 'function') stopArraySumPractice();
  if (typeof stopTwoSumPractice === 'function') stopTwoSumPractice();
  if (typeof cancelPracticeTimer === 'function') cancelPracticeTimer();
  practiceSession = null;
  stopLinearSearchPractice();
  const values = [...LINEAR_PRACTICE_DEFAULT_VALUES];
  const target = LINEAR_PRACTICE_DEFAULT_TARGET;
  linearPracticeSession = {
    id: `${Date.now()}-${Math.random()}`,
    program: { values, target, fill: {}, filledSource: null },
    execution: { result: null, branchEvents: [], challengeSource: null },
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
  $('#practice-bidirectional-session').classList.add('practice-linear-session');
  renderLinearPractice();
  scrollSamplePracticeToTop();
}

function stopLinearSearchPractice() {
  if (linearPracticeFillTimer) clearTimeout(linearPracticeFillTimer);
  linearPracticeFillTimer = null;
  linearPracticeSession = null;
  const root = document.querySelector('#practice-bidirectional-session');
  root?.classList.remove('practice-linear-session', 'is-dragging');
  document.querySelector('.linear-drag-preview')?.remove();
}

function checkLinearPracticeFill() {
  const session = linearPracticeSession;
  if (!session || session.progress.stage !== 0) return;
  const feedback = Object.fromEntries(LINEAR_PRACTICE_FILL_SLOTS.map(slot => [slot.id, session.program.fill[slot.id] === LINEAR_PRACTICE_CORRECT_FILL[slot.id]]));
  const correct = Object.values(feedback).filter(Boolean).length;
  session.interaction.fillFeedback = feedback;
  session.interaction.fillReviewVisible = true;
  session.interaction.fillError = correct !== LINEAR_PRACTICE_FILL_SLOTS.length;
  session.interaction.fillMessage = session.interaction.fillError
    ? `${correct}/${LINEAR_PRACTICE_FILL_SLOTS.length} mảnh đúng. Mảnh sai sẽ trở về khay để bạn thử lại.`
    : 'Các dòng đã ghép thành lượt quét từ trái sang phải và dừng ở lần khớp đầu tiên.';
  if (!session.interaction.fillError) {
    try {
      session.program.filledSource = buildLinearPracticeSource(session.program.values, session.program.target, session.program.fill);
      session.execution.result = runLinearPracticeSource(session.program.values, session.program.target, session.program.filledSource, true);
      session.execution.branchEvents = session.execution.result.trace.filter(frame => frame.phase === 'compare');
      session.execution.challengeSource = buildLinearPracticeSource(LINEAR_PRACTICE_CHALLENGE_VALUES, LINEAR_PRACTICE_CHALLENGE_TARGET);
      if (session.execution.branchEvents.length !== 4 || session.execution.result.index !== 3) throw new Error('Trace mẫu chưa tạo đúng bốn phép so sánh và kết quả index = 3.');
      session.progress.completedStages[0] = true;
    } catch (error) {
      session.interaction.fillError = true;
      session.interaction.fillMessage = error.message;
    }
    renderLinearPractice();
    return;
  }
  renderLinearPractice();
  if (linearPracticeFillTimer) clearTimeout(linearPracticeFillTimer);
  const delay = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 2200;
  linearPracticeFillTimer = setTimeout(() => {
    if (linearPracticeSession !== session) return;
    for (const slot of LINEAR_PRACTICE_FILL_SLOTS) if (!feedback[slot.id]) delete session.program.fill[slot.id];
    session.interaction.fillFeedback = {};
    session.interaction.fillMessage = `${correct}/${LINEAR_PRACTICE_FILL_SLOTS.length} mảnh giữ đúng vị trí. Đặt lại mảnh sai.`;
    session.interaction.fillReviewVisible = false;
    linearPracticeFillTimer = null;
    renderLinearPractice();
  }, delay);
}

function assignLinearPracticePiece(slotId, pieceId) {
  const session = linearPracticeSession;
  if (!session || session.progress.stage !== 0 || !LINEAR_PRACTICE_FILL_SLOTS.some(slot => slot.id === slotId)) return;
  for (const [existingSlot, existingPiece] of Object.entries(session.program.fill)) if (existingPiece === pieceId && existingSlot !== slotId) delete session.program.fill[existingSlot];
  session.program.fill[slotId] = pieceId;
  session.interaction.selectedPiece = null;
  session.interaction.selectedSlot = null;
  session.interaction.fillReviewVisible = false;
  session.interaction.fillFeedback = {};
  session.interaction.fillError = false;
  if (Object.keys(session.program.fill).length === LINEAR_PRACTICE_FILL_SLOTS.length) checkLinearPracticeFill();
  else renderLinearPractice();
}

function prepareLinearDirectAction(session) {
  session.interaction.action = {
    values: [...LINEAR_PRACTICE_CHALLENGE_VALUES], target: LINEAR_PRACTICE_CHALLENGE_TARGET,
    index: 0, selectedIndex: null, foundIndex: -1, done: false, message: '', feedback: null, lastLine: null,
  };
}

function advanceLinearPractice() {
  const session = linearPracticeSession;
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
      prepareLinearDirectAction(session);
    }
  } else if (stage === 2 && session.interaction.action?.done) {
    session.progress.completedStages[2] = true;
    session.progress.stage = 3;
    prepareLinearPracticeRepair(session);
  } else if (stage === 3 && session.assessment.repairValid
    && session.assessment.testResults.size === LINEAR_PRACTICE_TEST_CASES.length
    && [...session.assessment.testResults.values()].every(result => result.pass)) {
    session.progress.completedStages[3] = true;
    session.progress.stage = 4;
  }
  renderLinearPractice();
  scrollSamplePracticeToTop();
}

function answerLinearPracticeBranch(choice) {
  const session = linearPracticeSession;
  const state = session?.interaction;
  if (!session || !state || state.branchSolved) return;
  const frame = session.execution.branchEvents[state.branchIndex];
  const expected = frame.equal ? 'found' : 'continue';
  if (choice === expected) {
    state.branchSolved = true;
    state.branchResult = { good: true, message: frame.equal
      ? `a[${frame.index}] = ${frame.target}; lưu chỉ số ${frame.index} và dừng.`
      : `a[${frame.index}] = ${frame.value} chưa bằng ${frame.target}; tăng i để xét phần tử kế tiếp.` };
  } else {
    state.branchResult = { good: false, message: frame.equal
      ? `Giá trị hiện tại đã bằng target; cần lưu chỉ số rồi dừng.`
      : `Giá trị hiện tại chưa khớp target; vòng lặp phải tiếp tục.` };
  }
  renderLinearPractice();
}

function applyLinearPracticeScan(choice) {
  const session = linearPracticeSession;
  const action = session?.interaction.action;
  if (!session || !action || action.done) return;
  if (action.selectedIndex !== action.index) {
    action.lastLine = session.execution.challengeSource.findIndex(line => line.includes('if (a[i]'));
    action.feedback = { good: false, title: 'Quét theo thứ tự', message: `Bước hiện tại là i = ${action.index}. Chọn a[${action.index}] trước khi so sánh.` };
    renderLinearPractice();
    return;
  }
  const equal = action.values[action.index] === action.target;
  const expected = equal ? 'found' : 'continue';
  if (choice !== expected) {
    action.lastLine = session.execution.challengeSource.findIndex(line => line.includes('if (a[i]'));
    action.feedback = { good: false, title: 'Kiểm tra lại phép so sánh', message: equal
      ? `${action.values[action.index]} bằng ${action.target}; cần lưu chỉ số rồi dừng.`
      : `${action.values[action.index]} khác ${action.target}; chuyển sang phần tử kế tiếp.` };
    renderLinearPractice();
    return;
  }
  action.selectedIndex = null;
  action.lastLine = session.execution.challengeSource.findIndex(line => line.includes(equal ? 'result = i;' : 'if (a[i]'));
  if (equal) {
    action.foundIndex = action.index;
    action.done = true;
    action.message = `Đã tìm thấy ${action.target} tại chỉ số ${action.index}; lượt quét dừng ngay ở lần khớp đầu tiên.`;
    action.feedback = { good: true, title: 'Đã tìm thấy', message: action.message };
  } else {
    const oldIndex = action.index;
    action.index += 1;
    action.feedback = { good: true, title: 'Chưa khớp · tiếp tục', message: `a[${oldIndex}] khác ${action.target}; chuyển i sang ${action.index}.` };
    if (action.index >= action.values.length) {
      action.done = true;
      action.foundIndex = -1;
      action.lastLine = session.execution.challengeSource.findIndex(line => line.includes("cout << result"));
      action.message = `${action.target} không có trong mảng; result giữ giá trị -1.`;
    }
  }
  renderLinearPractice();
}

function initializeLinearPracticeSession() {
  const root = $('#practice-bidirectional-session');
  root.addEventListener('click', handleLinearPracticeClick);
  root.addEventListener('input', handleLinearPracticeInput);
  root.addEventListener('pointerdown', handleLinearPracticePointerDown);
  root.addEventListener('pointermove', handleLinearPracticePointerMove, { passive: false });
  root.addEventListener('pointerup', handleLinearPracticePointerUp);
  root.addEventListener('pointercancel', () => {
    if (linearPracticeSession) linearPracticeSession.interaction.pointerDrag = null;
    root.classList.remove('is-dragging');
    document.querySelector('.linear-drag-preview')?.remove();
  });
  document.addEventListener('click', event => {
    const navigation = event.target.closest('[data-view], [data-go]');
    const destination = navigation?.dataset.view || navigation?.dataset.go;
    if (linearPracticeSession && destination && destination !== 'practice') showPracticeSetup();
  });
}
