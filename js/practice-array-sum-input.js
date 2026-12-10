function handleArraySumPracticeClick(event) {
  const button = event.target.closest('[data-array-sum-action]');
  const session = arraySumPracticeSession;
  if (!button || !session) return;
  const action = button.dataset.arraySumAction;
  const state = session.interaction;
  if (action === 'piece') {
    if (state.suppressPieceClick) { state.suppressPieceClick = false; return; }
    state.selectedPiece = button.dataset.piece;
    if (state.selectedSlot) assignArraySumPracticePiece(state.selectedSlot, state.selectedPiece);
    else renderArraySumPractice();
  } else if (action === 'slot') {
    state.selectedSlot = button.dataset.slot;
    if (state.selectedPiece) assignArraySumPracticePiece(state.selectedSlot, state.selectedPiece);
    else renderArraySumPractice();
  } else if (action === 'clear-slot') {
    delete session.program.fill[button.dataset.slot];
    session.program.filledSource = null;
    session.execution.result = null;
    session.execution.addEvents = [];
    session.progress.completedStages[0] = false;
    state.selectedPiece = null;
    state.selectedSlot = button.dataset.slot;
    state.fillReviewVisible = false;
    state.fillFeedback = {};
    renderArraySumPractice();
  } else if (action === 'retry-fill') { state.fillError = false; state.fillReviewVisible = false; state.fillFeedback = {}; renderArraySumPractice(); }
  else if (action === 'next-stage') advanceArraySumPractice();
  else if (action === 'branch') answerArraySumPracticeTrace(button.dataset.choice);
  else if (action === 'branch-next') advanceArraySumPractice();
  else if (action === 'array-cell') {
    const operation = state.action;
    operation.selectedIndex = operation.selectedIndex === Number(button.dataset.index) ? null : Number(button.dataset.index);
    operation.feedback = null;
    renderArraySumPractice();
  } else if (action === 'add') applyArraySumPracticeAddition();
  else if (action === 'check-repair') checkArraySumPracticeRepair();
  else if (action === 'run-tests') runArraySumPracticeTests();
  else if (action === 'finish') {
    if (session.assessment.finalChallenge?.solved) {
      session.progress.completedStages[4] = true;
      session.progress.completed = true;
      renderArraySumPractice();
      focusPracticeCompletion();
    }
  } else if (action === 'restart') startArraySumPractice();
  else if (action === 'back-setup') showPracticeSetup();
}

function handleArraySumPracticeInput(event) {
  const session = arraySumPracticeSession;
  if (!session) return;
  const repair = event.target.closest('[data-array-sum-repair-line]');
  if (repair) {
    const index = Number(repair.dataset.arraySumRepairLine);
    const assessment = session.assessment;
    assessment.repairLineValues[index] = repair.value;
    assessment.repairValid = false;
    delete assessment.repairConfirmedLines[index];
    assessment.repairFeedback = '';
    assessment.testResults.clear();
    assessment.testMessage = '';
    session.progress.completedStages[3] = false;
    repair.closest('.bidir-repair-code-line')?.classList.remove('is-confirmed');
    const stage = repair.closest('.bidir-step-four');
    const count = stage?.querySelector('.bidir-editor-toolbar small');
    if (count) count.textContent = `${Object.values(assessment.repairConfirmedLines).filter(Boolean).length}/2 đúng`;
    stage?.querySelector('.bidir-repair-card .bidir-feedback')?.remove();
    const testCard = stage?.querySelector('.bidir-test-card');
    const testCount = testCard?.querySelector('.bidir-card-heading small');
    if (testCount) testCount.textContent = `0/${ARRAY_SUM_PRACTICE_TEST_CASES.length} ca đã chạy`;
    testCard?.querySelectorAll('.bidir-test-result').forEach(result => { result.querySelector('span').textContent = 'Chưa chạy'; result.querySelector('small')?.remove(); result.classList.remove('is-fail'); });
    testCard?.querySelector('.bidir-feedback')?.remove();
    testCard?.querySelector('[data-array-sum-action="next-stage"]')?.remove();
    const run = testCard?.querySelector('[data-array-sum-action="run-tests"]');
    if (run) run.disabled = true;
    return;
  }

}

function handleArraySumPracticePointerDown(event) {
  const piece = event.target.closest('[data-array-sum-action="piece"]');
  if (!piece || !arraySumPracticeSession || !event.isPrimary || event.button !== 0) return;
  arraySumPracticeSession.interaction.pointerDrag = { pieceId: piece.dataset.piece, pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
  piece.setPointerCapture?.(event.pointerId);
}

function handleArraySumPracticePointerMove(event) {
  const root = $('#practice-bidirectional-session');
  const drag = arraySumPracticeSession?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
  drag.moved = true;
  event.preventDefault();
  root.classList.add('is-dragging');
  let preview = document.querySelector('.array-sum-drag-preview');
  if (!preview) {
    preview = document.createElement('div');
    preview.className = 'bidir-drag-preview array-sum-drag-preview';
    preview.innerHTML = `<span aria-hidden="true">⠿</span><code>${arraySumPracticeEscape(ARRAY_SUM_PRACTICE_FILL_BANK.find(item => item.id === drag.pieceId)?.text || '')}</code>`;
    document.body.append(preview);
  }
  preview.style.left = `${event.clientX + 14}px`;
  preview.style.top = `${event.clientY + 14}px`;
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-array-sum-action="slot"]');
  root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  slot?.classList.add('is-drop-target');
}

function handleArraySumPracticePointerUp(event) {
  const session = arraySumPracticeSession;
  const drag = session?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  session.interaction.pointerDrag = null;
  if (!drag.moved) return;
  event.preventDefault();
  session.interaction.suppressPieceClick = true;
  setTimeout(() => { if (arraySumPracticeSession === session) session.interaction.suppressPieceClick = false; }, 0);
  const root = $('#practice-bidirectional-session');
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-array-sum-action="slot"]');
  root.classList.remove('is-dragging');
  root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  document.querySelector('.array-sum-drag-preview')?.remove();
  if (slot && root.contains(slot)) assignArraySumPracticePiece(slot.dataset.slot, drag.pieceId);
}

function initializeArraySumPractice() { initializeArraySumPracticeSession(); }
initializeArraySumPractice();
