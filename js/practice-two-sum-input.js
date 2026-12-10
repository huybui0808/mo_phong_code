function handleTwoSumPracticeClick(event) {
  const button = event.target.closest('[data-two-sum-action]'), session = twoSumPracticeSession;
  if (!button || !session) return;
  const state = session.interaction, action = button.dataset.twoSumAction;
  if (action === 'piece') {
    if (state.suppressPieceClick) { state.suppressPieceClick = false; return; }
    state.selectedPiece = button.dataset.piece;
    if (state.selectedSlot) assignTwoSumPracticePiece(state.selectedSlot, state.selectedPiece);
    else renderTwoSumPractice();
  } else if (action === 'slot') {
    state.selectedSlot = button.dataset.slot;
    if (state.selectedPiece) assignTwoSumPracticePiece(state.selectedSlot, state.selectedPiece);
    else renderTwoSumPractice();
  } else if (action === 'clear-slot') {
    delete session.program.fill[button.dataset.slot];
    session.program.filledSource = null;
    session.execution.result = null; session.execution.challenge = null;
    session.progress.completedStages[0] = false;
    state.selectedPiece = null; state.selectedSlot = button.dataset.slot;
    state.fillReviewVisible = false; state.fillFeedback = {};
    renderTwoSumPractice();
  } else if (action === 'retry-fill') { state.fillError = false; state.fillReviewVisible = false; state.fillFeedback = {}; renderTwoSumPractice(); }
  else if (action === 'next-stage') advanceTwoSumPractice();
  else if (action === 'branch') answerTwoSumPracticeBranch(button.dataset.choice);
  else if (action === 'branch-next') advanceTwoSumPractice();
  else if (action === 'array-cell') {
    const direct = state.action, index = Number(button.dataset.index);
    if (!direct || direct.step !== 'select') return;
    if (index === direct.left) direct.selectedLeft = index;
    else if (index === direct.right) direct.selectedRight = index;
    else direct.feedback = { good: false, title: 'Chọn đúng hai đầu', message: 'Ở lượt này chỉ lấy giá trị đang được left và right trỏ tới.' };
    if (direct.selectedLeft === direct.left && direct.selectedRight === direct.right) {
      direct.step = 'predict';
      direct.feedback = { good: true, title: 'Đã chọn hai đầu', message: 'Tự tính tổng trước khi xem kết quả.' };
    }
    renderTwoSumPractice();
  } else if (action === 'check-prediction') checkTwoSumPracticePrediction();
  else if (action === 'direct-branch') applyTwoSumDirectBranch(button.dataset.choice);
  else if (action === 'check-repair') checkTwoSumPracticeRepair();
  else if (action === 'run-tests') runTwoSumPracticeTests();
  else if (action === 'finish') {
    if (session.assessment.finalChallenge?.solved) {
      session.progress.completedStages[4] = true; session.progress.completed = true; renderTwoSumPractice(); focusPracticeCompletion();
    }
  } else if (action === 'restart') startTwoSumPractice();
  else if (action === 'back-setup') showPracticeSetup();
}

function handleTwoSumPracticeInput(event) {
  const session = twoSumPracticeSession;
  if (!session) return;
  const repair = event.target.closest('[data-two-sum-repair-line]');
  if (repair) {
    const index = Number(repair.dataset.twoSumRepairLine), assessment = session.assessment;
    assessment.repairLineValues[index] = repair.value;
    assessment.repairValid = false; delete assessment.repairConfirmedLines[index];
    assessment.repairFeedback = ''; assessment.testResults.clear(); assessment.testMessage = '';
    session.progress.completedStages[3] = false;
    repair.closest('.bidir-repair-code-line')?.classList.remove('is-confirmed');
    const stage = repair.closest('.bidir-step-four'), count = stage?.querySelector('.bidir-editor-toolbar small');
    if (count) count.textContent = `${Object.values(assessment.repairConfirmedLines).filter(Boolean).length}/2 đúng`;
    stage?.querySelector('.bidir-repair-card .bidir-feedback')?.remove();
    const testCard = stage?.querySelector('.bidir-test-card'), testCount = testCard?.querySelector('.bidir-card-heading small');
    if (testCount) testCount.textContent = `0/${TWO_SUM_PRACTICE_TEST_CASES.length} ca đã chạy`;
    testCard?.querySelectorAll('.bidir-test-result').forEach(result => { result.querySelector('span').textContent = 'Chưa chạy'; result.querySelector('small')?.remove(); result.classList.remove('is-fail'); });
    testCard?.querySelector('.bidir-feedback')?.remove();
    testCard?.querySelector('[data-two-sum-action="next-stage"]')?.remove();
    const run = testCard?.querySelector('[data-two-sum-action="run-tests"]');
    if (run) run.disabled = true;
    return;
  }
  const prediction = event.target.closest('[data-two-sum-prediction]');
  if (prediction) { session.interaction.action.prediction = prediction.value; return; }

}

function handleTwoSumPracticePointerDown(event) {
  const piece = event.target.closest('[data-two-sum-action="piece"]');
  if (!piece || !twoSumPracticeSession || !event.isPrimary || event.button !== 0) return;
  twoSumPracticeSession.interaction.pointerDrag = { pieceId: piece.dataset.piece, pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
  piece.setPointerCapture?.(event.pointerId);
}

function handleTwoSumPracticePointerMove(event) {
  const root = $('#practice-bidirectional-session'), drag = twoSumPracticeSession?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
  drag.moved = true; event.preventDefault(); root.classList.add('is-dragging');
  let preview = document.querySelector('.two-sum-drag-preview');
  if (!preview) {
    preview = document.createElement('div'); preview.className = 'bidir-drag-preview two-sum-drag-preview';
    preview.innerHTML = `<span aria-hidden="true">⠿</span><code>${twoSumPracticeEscape(TWO_SUM_PRACTICE_FILL_BANK.find(item => item.id === drag.pieceId)?.text || '')}</code>`;
    document.body.append(preview);
  }
  preview.style.left = `${event.clientX + 14}px`; preview.style.top = `${event.clientY + 14}px`;
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-two-sum-action="slot"]');
  root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  slot?.classList.add('is-drop-target');
}

function handleTwoSumPracticePointerUp(event) {
  const session = twoSumPracticeSession, drag = session?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  session.interaction.pointerDrag = null;
  if (!drag.moved) return;
  event.preventDefault(); session.interaction.suppressPieceClick = true;
  setTimeout(() => { if (twoSumPracticeSession === session) session.interaction.suppressPieceClick = false; }, 0);
  const root = $('#practice-bidirectional-session'), slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-two-sum-action="slot"]');
  root.classList.remove('is-dragging'); root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  document.querySelector('.two-sum-drag-preview')?.remove();
  if (slot && root.contains(slot)) assignTwoSumPracticePiece(slot.dataset.slot, drag.pieceId);
}
