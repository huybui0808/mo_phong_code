let binaryPracticeSession = null;
let binaryPracticeFillTimer = null;

function startBinaryPractice() {
  stopBidirectionalPractice();
  if (typeof stopSelectionPractice === 'function') stopSelectionPractice();
  if (typeof stopBubblePractice === 'function') stopBubblePractice();
  if (typeof stopInsertionPractice === 'function') stopInsertionPractice();
  if (typeof stopLinearSearchPractice === 'function') stopLinearSearchPractice();
  if (typeof stopArraySumPractice === 'function') stopArraySumPractice();
  if (typeof stopTwoSumPractice === 'function') stopTwoSumPractice();
  if (typeof cancelPracticeTimer === 'function') cancelPracticeTimer();
  practiceSession = null;
  stopBinaryPractice();
  const values = [...BINARY_PRACTICE_DEFAULT_VALUES];
  const target = BINARY_PRACTICE_DEFAULT_TARGET;
  binaryPracticeSession = {
    id: `${Date.now()}-${Math.random()}`,
    program: { values, target, fill: {}, filledSource: null },
    execution: { result: null, branchEvents: [], challengeSource: null, challengeResult: null },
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
  $('#practice-bidirectional-session').classList.add('practice-binary-session');
  renderBinaryPractice();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function stopBinaryPractice() {
  if (binaryPracticeFillTimer) clearTimeout(binaryPracticeFillTimer);
  binaryPracticeFillTimer = null;
  binaryPracticeSession = null;
  const root = document.querySelector('#practice-bidirectional-session');
  root?.classList.remove('practice-binary-session', 'is-dragging');
  document.querySelector('.binary-drag-preview')?.remove();
}

function checkBinaryPracticeFill() {
  const session = binaryPracticeSession;
  if (!session || session.progress.stage !== 0) return;
  const feedback = {};
  for (const slot of BINARY_PRACTICE_FILL_SLOTS) feedback[slot.id] = session.program.fill[slot.id] === BINARY_PRACTICE_CORRECT_FILL[slot.id];
  const correct = Object.values(feedback).filter(Boolean).length;
  session.interaction.fillFeedback = feedback;
  session.interaction.fillReviewVisible = true;
  session.interaction.fillError = correct !== BINARY_PRACTICE_FILL_SLOTS.length;
  session.interaction.fillMessage = session.interaction.fillError
    ? `${correct}/${BINARY_PRACTICE_FILL_SLOTS.length} mảnh đúng. Các mảnh sai sẽ trở về khay để bạn thử lại.`
    : 'Bảy dòng đã nối đúng điều kiện, phép so sánh và hai hướng thu hẹp khoảng.';
  if (!session.interaction.fillError) {
    try {
      session.program.filledSource = buildBinaryPracticeSource(session.program.values, session.program.target, session.program.fill);
      session.execution.result = runBinaryPracticeSource(session.program.values, session.program.target, session.program.filledSource, true);
      session.execution.branchEvents = session.execution.result.trace.filter(frame => frame.phase === 'equal' || frame.phase === 'less');
      session.execution.challengeSource = buildBinaryPracticeSource(session.program.values, BINARY_PRACTICE_CHALLENGE_TARGET);
      session.execution.challengeResult = runBinaryPracticeSource(session.program.values, BINARY_PRACTICE_CHALLENGE_TARGET, session.execution.challengeSource, true);
      if (session.execution.branchEvents.length !== 5 || session.execution.challengeResult.index !== -1) throw new Error('Trace chưa tạo đúng năm nhánh hoặc ca thử chưa phải trường hợp không tìm thấy.');
      session.progress.completedStages[0] = true;
    } catch (error) {
      session.interaction.fillError = true;
      session.interaction.fillMessage = error.message;
    }
    renderBinaryPractice();
    return;
  }
  renderBinaryPractice();
  if (binaryPracticeFillTimer) clearTimeout(binaryPracticeFillTimer);
  const delay = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 2200;
  binaryPracticeFillTimer = setTimeout(() => {
    if (binaryPracticeSession !== session) return;
    for (const slot of BINARY_PRACTICE_FILL_SLOTS) if (!feedback[slot.id]) delete session.program.fill[slot.id];
    session.interaction.fillFeedback = {};
    session.interaction.fillMessage = `${correct} mảnh giữ đúng vị trí. Đặt lại mảnh sai.`;
    session.interaction.fillReviewVisible = false;
    renderBinaryPractice();
  }, delay);
}

function assignBinaryPracticePiece(slotId, pieceId) {
  const session = binaryPracticeSession;
  if (!session || session.progress.stage !== 0 || !BINARY_PRACTICE_FILL_SLOTS.some(slot => slot.id === slotId)) return;
  for (const [existingSlot, existingPiece] of Object.entries(session.program.fill)) {
    if (existingPiece === pieceId && existingSlot !== slotId) delete session.program.fill[existingSlot];
  }
  session.program.fill[slotId] = pieceId;
  session.interaction.selectedPiece = null;
  session.interaction.selectedSlot = null;
  session.interaction.fillReviewVisible = false;
  session.interaction.fillFeedback = {};
  session.interaction.fillError = false;
  if (Object.keys(session.program.fill).length === BINARY_PRACTICE_FILL_SLOTS.length) checkBinaryPracticeFill();
  else renderBinaryPractice();
}

function prepareBinaryDirectAction(session) {
  session.interaction.action = {
    values: [...session.program.values], target: BINARY_PRACTICE_CHALLENGE_TARGET,
    left: 0, right: session.program.values.length - 1, selectedIndex: null,
    foundIndex: null, done: false, message: '', feedback: null, lastLine: null,
  };
}

function advanceBinaryPractice() {
  const session = binaryPracticeSession;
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
      prepareBinaryDirectAction(session);
    }
  } else if (stage === 2 && session.interaction.action?.done) {
    session.progress.completedStages[2] = true;
    session.progress.stage = 3;
    prepareBinaryRepair(session);
  } else if (stage === 3 && session.assessment.repairValid
    && session.assessment.testResults.size === BINARY_PRACTICE_TEST_CASES.length
    && [...session.assessment.testResults.values()].every(result => result.pass)) {
    session.progress.completedStages[3] = true;
    session.progress.stage = 4;
  }
  renderBinaryPractice();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function answerBinaryPracticeBranch(choice) {
  const session = binaryPracticeSession;
  const state = session?.interaction;
  if (!session || !state || state.branchSolved) return;
  const frame = session.execution.branchEvents[state.branchIndex];
  const expected = frame.phase === 'equal'
    ? frame.decision ? 'found' : 'continue'
    : frame.decision ? 'right' : 'left';
  if (choice === expected) {
    state.branchSolved = true;
    const message = frame.phase === 'equal'
      ? frame.decision ? `a[${frame.mid}] = target; result giữ chỉ số ${frame.mid} rồi dừng.` : `a[${frame.mid}] khác target; tiếp tục xét phép so sánh kế.`
      : frame.decision ? `${frame.value} < ${frame.target}; giữ nửa phải bắt đầu từ mid + 1.` : `${frame.value} > ${frame.target}; giữ nửa trái kết thúc ở mid - 1.`;
    state.branchResult = { good: true, message };
  } else {
    state.branchResult = { good: false, message: frame.phase === 'equal'
      ? frame.value === frame.target ? 'Giá trị giữa bằng target nên thuật toán ghi nhận chỉ số và thoát.' : 'Giá trị giữa chưa bằng target nên Binary Search tiếp tục.'
      : frame.value < frame.target ? 'Giá trị giữa nhỏ hơn target nên giữ nửa phải.' : 'Giá trị giữa lớn hơn target nên giữ nửa trái.' };
  }
  renderBinaryPractice();
}

function applyBinaryPracticeRelation(choice) {
  const session = binaryPracticeSession;
  const action = session?.interaction.action;
  if (!session || !action || action.done) return;
  const mid = action.left + Math.floor((action.right - action.left) / 2);
  const value = action.values[mid];
  if (action.selectedIndex !== mid) {
    action.lastLine = value === action.target ? session.execution.challengeResult.parsed.lines.equal : session.execution.challengeResult.parsed.lines.less;
    action.feedback = { good: false, title: 'Chưa chọn đúng mid', message: `Khoảng [${action.left}, ${action.right}] có vị trí giữa a[${mid}].` };
    renderBinaryPractice();
    return;
  }
  const expected = value === action.target ? 'found' : value < action.target ? 'right' : 'left';
  if (choice !== expected) {
    action.lastLine = value === action.target ? session.execution.challengeResult.parsed.lines.equal : session.execution.challengeResult.parsed.lines.less;
    action.feedback = { good: false, title: 'Chưa giữ đúng nửa', message: value === action.target
      ? `a[${mid}] đã bằng target ${action.target}; ghi nhận kết quả.`
      : value < action.target ? `${value} nhỏ hơn ${action.target}; mục tiêu chỉ có thể ở nửa phải.` : `${value} lớn hơn ${action.target}; mục tiêu chỉ có thể ở nửa trái.` };
    renderBinaryPractice();
    return;
  }
  action.selectedIndex = null;
  if (choice === 'found') {
    action.lastLine = session.execution.challengeResult.parsed.lines.found;
    action.foundIndex = mid;
    action.done = true;
    action.message = `Đã tìm target = ${action.target} ở chỉ số ${mid}.`;
    action.feedback = { good: true, title: 'Đã tìm thấy', message: action.message };
  } else if (choice === 'right') {
    action.lastLine = session.execution.challengeResult.parsed.lines.lower;
    action.left = mid + 1;
    action.feedback = { good: true, title: 'Đã bỏ nửa trái', message: action.left > action.right ? `left = ${action.left} vượt right = ${action.right}; dãy không có ${action.target}.` : `Chỉ xét tiếp a[${action.left}..${action.right}].` };
  } else {
    action.lastLine = session.execution.challengeResult.parsed.lines.upper;
    action.right = mid - 1;
    action.feedback = { good: true, title: 'Đã bỏ nửa phải', message: action.left > action.right ? `right = ${action.right} lùi trước left = ${action.left}; dãy không có ${action.target}.` : `Chỉ xét tiếp a[${action.left}..${action.right}].` };
  }
  if (!action.done && action.left > action.right) {
    action.done = true;
    action.lastLine = session.execution.challengeResult.parsed.lines.output;
    action.message = `Khoảng đã rỗng; ${action.target} không có trong dãy, trả về -1.`;
  }
  renderBinaryPractice();
}

