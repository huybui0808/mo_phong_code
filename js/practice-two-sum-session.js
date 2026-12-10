let twoSumPracticeSession = null;
let twoSumPracticeFillTimer = null;

function startTwoSumPractice() {
  stopBidirectionalPractice();
  if (typeof stopSelectionPractice === 'function') stopSelectionPractice();
  if (typeof stopBubblePractice === 'function') stopBubblePractice();
  if (typeof stopInsertionPractice === 'function') stopInsertionPractice();
  if (typeof stopBinaryPractice === 'function') stopBinaryPractice();
  if (typeof stopLinearSearchPractice === 'function') stopLinearSearchPractice();
  if (typeof stopArraySumPractice === 'function') stopArraySumPractice();
  if (typeof cancelPracticeTimer === 'function') cancelPracticeTimer();
  practiceSession = null;
  stopTwoSumPractice();
  const values = [...TWO_SUM_PRACTICE_DEFAULT_VALUES], target = TWO_SUM_PRACTICE_DEFAULT_TARGET;
  twoSumPracticeSession = {
    program: { values, target, fill: {}, filledSource: null },
    execution: { result: null, challenge: null },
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
  $('#practice-bidirectional-session').classList.add('practice-two-sum-session');
  renderTwoSumPractice();
  scrollSamplePracticeToTop();
}

function stopTwoSumPractice() {
  if (twoSumPracticeFillTimer) clearTimeout(twoSumPracticeFillTimer);
  twoSumPracticeFillTimer = null;
  twoSumPracticeSession = null;
  const root = document.querySelector('#practice-bidirectional-session');
  root?.classList.remove('practice-two-sum-session', 'is-dragging');
  document.querySelector('.two-sum-drag-preview')?.remove();
}

function checkTwoSumPracticeFill() {
  const session = twoSumPracticeSession;
  if (!session || session.progress.stage !== 0) return;
  const feedback = Object.fromEntries(TWO_SUM_PRACTICE_FILL_SLOTS.map(slot => [slot.id, session.program.fill[slot.id] === TWO_SUM_PRACTICE_CORRECT_FILL[slot.id]]));
  const correct = Object.values(feedback).filter(Boolean).length;
  session.interaction.fillFeedback = feedback;
  session.interaction.fillReviewVisible = true;
  session.interaction.fillError = correct !== TWO_SUM_PRACTICE_FILL_SLOTS.length;
  session.interaction.fillMessage = session.interaction.fillError
    ? `${correct}/${TWO_SUM_PRACTICE_FILL_SLOTS.length} mảnh đúng. Mảnh sai sẽ trở về khay để bạn đặt lại.`
    : 'Chương trình đã ghép đủ. Dựa vào hai đầu dãy để chọn nhánh ở lượt kế tiếp.';
  if (!session.interaction.fillError) {
    try {
      session.program.filledSource = buildTwoSumPracticeSource(session.program.values, session.program.target, session.program.fill);
      session.execution.result = runTwoSumPracticeSource(session.program.values, session.program.target, session.program.filledSource);
      session.execution.challenge = runTwoSumPracticeSource(TWO_SUM_PRACTICE_CHALLENGE_VALUES, TWO_SUM_PRACTICE_CHALLENGE_TARGET);
      const choices = session.execution.result.comparisons.map(event => event.choice);
      if (session.execution.result.resultIndices?.join(',') !== '1,3' || choices.join(',') !== 'right,left,found'
        || session.execution.challenge.resultIndices?.join(',') !== '3,4') throw new Error('Trace hai con trỏ chưa khớp với bài mẫu và thử thách.');
      session.progress.completedStages[0] = true;
    } catch (error) {
      session.interaction.fillError = true;
      session.interaction.fillMessage = error.message;
    }
    renderTwoSumPractice();
    return;
  }
  renderTwoSumPractice();
  if (twoSumPracticeFillTimer) clearTimeout(twoSumPracticeFillTimer);
  const delay = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 1900;
  twoSumPracticeFillTimer = setTimeout(() => {
    if (twoSumPracticeSession !== session) return;
    for (const slot of TWO_SUM_PRACTICE_FILL_SLOTS) if (!feedback[slot.id]) delete session.program.fill[slot.id];
    session.interaction.fillFeedback = {};
    session.interaction.fillMessage = `${correct}/${TWO_SUM_PRACTICE_FILL_SLOTS.length} mảnh giữ đúng vị trí. Đặt lại mảnh sai.`;
    session.interaction.fillReviewVisible = false;
    twoSumPracticeFillTimer = null;
    renderTwoSumPractice();
  }, delay);
}

function assignTwoSumPracticePiece(slotId, pieceId) {
  const session = twoSumPracticeSession;
  if (!session || session.progress.stage !== 0 || !TWO_SUM_PRACTICE_FILL_SLOTS.some(slot => slot.id === slotId)) return;
  for (const [existingSlot, existingPiece] of Object.entries(session.program.fill)) if (existingPiece === pieceId && existingSlot !== slotId) delete session.program.fill[existingSlot];
  session.program.fill[slotId] = pieceId;
  session.interaction.selectedPiece = null;
  session.interaction.selectedSlot = null;
  session.interaction.fillReviewVisible = false;
  session.interaction.fillFeedback = {};
  session.interaction.fillError = false;
  if (Object.keys(session.program.fill).length === TWO_SUM_PRACTICE_FILL_SLOTS.length) checkTwoSumPracticeFill();
  else renderTwoSumPractice();
}

function prepareTwoSumDirectAction(session) {
  const trace = session.execution.challenge;
  session.interaction.action = {
    values: [...trace.values], target: trace.target, left: 0, right: trace.values.length - 1,
    comparisonIndex: 0, selectedLeft: null, selectedRight: null, prediction: '', sum: null,
    step: 'select', eliminated: [], resultIndices: null, done: false, feedback: null,
  };
}

function advanceTwoSumPractice() {
  const session = twoSumPracticeSession;
  if (!session) return;
  const stage = session.progress.stage, interaction = session.interaction;
  if (stage === 0 && session.progress.completedStages[0]) {
    session.progress.stage = 1; interaction.branchIndex = 0; interaction.branchSolved = false; interaction.branchResult = null;
  } else if (stage === 1 && interaction.branchSolved) {
    if (interaction.branchIndex < session.execution.result.comparisons.length - 1) {
      interaction.branchIndex += 1; interaction.branchSolved = false; interaction.branchResult = null;
    } else {
      session.progress.completedStages[1] = true; session.progress.stage = 2; prepareTwoSumDirectAction(session);
    }
  } else if (stage === 2 && interaction.action?.done) {
    session.progress.completedStages[2] = true; session.progress.stage = 3; prepareTwoSumPracticeRepair(session);
  } else if (stage === 3 && session.assessment.repairValid
    && session.assessment.testResults.size === TWO_SUM_PRACTICE_TEST_CASES.length
    && [...session.assessment.testResults.values()].every(result => result.pass)) {
    session.progress.completedStages[3] = true; session.progress.stage = 4;
  }
  renderTwoSumPractice();
  scrollSamplePracticeToTop();
}

function answerTwoSumPracticeBranch(choice) {
  const session = twoSumPracticeSession, state = session?.interaction;
  if (!session || !state || state.branchSolved) return;
  const event = session.execution.result.comparisons[state.branchIndex];
  const good = choice === event.choice;
  state.branchSolved = good;
  state.branchResult = good
    ? { good: true, message: event.choice === 'found' ? `${event.sum} = ${event.target}; lưu hai chỉ số rồi dừng.` : event.choice === 'left' ? `${event.sum} < ${event.target}; tăng left để tăng tổng.` : `${event.sum} > ${event.target}; giảm right để giảm tổng.` }
    : { good: false, message: 'So sánh tổng hai đầu với target rồi chọn thao tác tương ứng.' };
  renderTwoSumPractice();
}

function checkTwoSumPracticePrediction() {
  const session = twoSumPracticeSession, action = session?.interaction.action;
  if (!session || !action || action.step !== 'predict') return;
  const prediction = Number(action.prediction);
  const actual = action.values[action.left] + action.values[action.right];
  if (!Number.isInteger(prediction) || prediction !== actual) {
    action.feedback = { good: false, title: 'Tổng chưa khớp', message: `Cộng a[${action.left}] = ${action.values[action.left]} với a[${action.right}] = ${action.values[action.right]}.` };
  } else {
    action.sum = actual;
    action.step = 'branch';
    action.feedback = { good: true, title: 'Đúng tổng', message: `${action.values[action.left]} + ${action.values[action.right]} = ${actual}. Chọn cách dịch hoặc lưu cặp.` };
  }
  renderTwoSumPractice();
}

function applyTwoSumDirectBranch(choice) {
  const session = twoSumPracticeSession, action = session?.interaction.action;
  const expected = session?.execution.challenge.comparisons[action?.comparisonIndex];
  if (!session || !action || !expected || action.step !== 'branch') return;
  if (choice !== expected.choice) {
    action.feedback = { good: false, title: 'Chưa đúng hướng', message: choice === 'left' ? 'Chỉ tăng left khi tổng nhỏ hơn target.' : choice === 'right' ? 'Chỉ giảm right khi tổng lớn hơn target.' : 'Chỉ lưu cặp khi tổng bằng target.' };
    renderTwoSumPractice();
    return;
  }
  if (choice === 'found') {
    action.resultIndices = [action.left, action.right];
    action.done = true;
    action.step = 'done';
    action.feedback = { good: true, title: 'Đã tìm thấy cặp', message: `Hai giá trị cộng thành ${action.target}; lưu chỉ số và kết thúc.` };
  } else if (choice === 'left') {
    action.eliminated.push(action.left);
    action.left += 1;
    action.feedback = { good: true, title: 'left đã tiến một ô', message: 'Đã loại đầu nhỏ nhất vì tổng chưa đủ lớn.' };
  } else {
    action.eliminated.push(action.right);
    action.right -= 1;
    action.feedback = { good: true, title: 'right đã lùi một ô', message: 'Đã loại đầu lớn nhất vì tổng đã vượt target.' };
  }
  action.comparisonIndex += 1;
  action.selectedLeft = null; action.selectedRight = null; action.prediction = '';
  if (!action.done) { action.sum = null; action.step = 'select'; }
  renderTwoSumPractice();
}

function initializeTwoSumPracticeSession() {
  const root = $('#practice-bidirectional-session');
  root.addEventListener('click', handleTwoSumPracticeClick);
  root.addEventListener('input', handleTwoSumPracticeInput);
  root.addEventListener('pointerdown', handleTwoSumPracticePointerDown);
  root.addEventListener('pointermove', handleTwoSumPracticePointerMove, { passive: false });
  root.addEventListener('pointerup', handleTwoSumPracticePointerUp);
  root.addEventListener('pointercancel', () => {
    if (twoSumPracticeSession) twoSumPracticeSession.interaction.pointerDrag = null;
    root.classList.remove('is-dragging');
    document.querySelector('.two-sum-drag-preview')?.remove();
  });
  document.addEventListener('click', event => {
    const navigation = event.target.closest('[data-view], [data-go]');
    const destination = navigation?.dataset.view || navigation?.dataset.go;
    if (twoSumPracticeSession && destination && destination !== 'practice') showPracticeSetup();
  });
}

initializeTwoSumPracticeSession();
