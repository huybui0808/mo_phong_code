function handleLinearPracticeClick(event) {
  const button = event.target.closest('[data-linear-action]');
  const session = linearPracticeSession;
  if (!button || !session) return;
  const action = button.dataset.linearAction;
  const state = session.interaction;
  if (action === 'piece') {
    if (state.suppressPieceClick) { state.suppressPieceClick = false; return; }
    state.selectedPiece = button.dataset.piece;
    if (state.selectedSlot) assignLinearPracticePiece(state.selectedSlot, state.selectedPiece);
    else renderLinearPractice();
  } else if (action === 'slot') {
    state.selectedSlot = button.dataset.slot;
    if (state.selectedPiece) assignLinearPracticePiece(state.selectedSlot, state.selectedPiece);
    else renderLinearPractice();
  } else if (action === 'clear-slot') {
    delete session.program.fill[button.dataset.slot];
    session.progress.completedStages[0] = false;
    state.selectedPiece = null;
    state.selectedSlot = button.dataset.slot;
    state.fillReviewVisible = false;
    state.fillFeedback = {};
    renderLinearPractice();
  } else if (action === 'retry-fill') { state.fillError = false; state.fillReviewVisible = false; state.fillFeedback = {}; renderLinearPractice(); }
  else if (action === 'next-stage') advanceLinearPractice();
  else if (action === 'branch') answerLinearPracticeBranch(button.dataset.choice);
  else if (action === 'branch-next') advanceLinearPractice();
  else if (action === 'array-cell' && session.progress.stage === 2) {
    const scan = state.action;
    scan.selectedIndex = scan.selectedIndex === Number(button.dataset.index) ? null : Number(button.dataset.index);
    scan.feedback = null;
    scan.lastLine = null;
    renderLinearPractice();
  } else if (action === 'scan') applyLinearPracticeScan(button.dataset.choice);
  else if (action === 'check-repair') checkLinearPracticeRepair();
  else if (action === 'run-tests') runLinearPracticeTests();
  else if (action === 'finish') {
    if (session.assessment.finalChallenge?.solved) {
      session.progress.completedStages[4] = true;
      session.progress.completed = true;
      renderLinearPractice();
      focusPracticeCompletion();
    }
  } else if (action === 'restart') startLinearSearchPractice();
  else if (action === 'back-setup') showPracticeSetup();
}

function handleLinearPracticeInput(event) {
  const session = linearPracticeSession;
  if (!session) return;
  const repair = event.target.closest('[data-linear-repair-line]');
  if (repair) {
    const index = Number(repair.dataset.linearRepairLine);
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
    if (testCount) testCount.textContent = `0/${LINEAR_PRACTICE_TEST_CASES.length} ca đã chạy`;
    testCard?.querySelectorAll('.bidir-test-result').forEach(result => { result.querySelector('span').textContent = 'Chưa chạy'; result.querySelector('small')?.remove(); result.classList.remove('is-fail'); });
    testCard?.querySelector('.bidir-feedback')?.remove();
    testCard?.querySelector('[data-linear-action="next-stage"]')?.remove();
    const run = testCard?.querySelector('[data-linear-action="run-tests"]');
    if (run) run.disabled = true;
  }
}

function handleLinearPracticePointerDown(event) {
  const piece = event.target.closest('[data-linear-action="piece"]');
  if (!piece || !linearPracticeSession || event.button !== 0) return;
  linearPracticeSession.interaction.pointerDrag = { pieceId: piece.dataset.piece, pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
  piece.setPointerCapture?.(event.pointerId);
}

function handleLinearPracticePointerMove(event) {
  const root = $('#practice-bidirectional-session');
  const drag = linearPracticeSession?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
  drag.moved = true;
  event.preventDefault();
  root.classList.add('is-dragging');
  let preview = document.querySelector('.linear-drag-preview');
  if (!preview) {
    preview = document.createElement('div');
    preview.className = 'bidir-drag-preview linear-drag-preview';
    preview.innerHTML = `<span aria-hidden="true">⠿</span><code>${linearPracticeEscape(LINEAR_PRACTICE_FILL_BANK.find(item => item.id === drag.pieceId)?.text || '')}</code>`;
    document.body.append(preview);
  }
  preview.style.left = `${event.clientX + 14}px`;
  preview.style.top = `${event.clientY + 14}px`;
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-linear-action="slot"]');
  root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  slot?.classList.add('is-drop-target');
}

function handleLinearPracticePointerUp(event) {
  const session = linearPracticeSession;
  const drag = session?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  session.interaction.pointerDrag = null;
  if (!drag.moved) return;
  event.preventDefault();
  session.interaction.suppressPieceClick = true;
  setTimeout(() => { if (linearPracticeSession === session) session.interaction.suppressPieceClick = false; }, 0);
  const root = $('#practice-bidirectional-session');
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-linear-action="slot"]');
  root.classList.remove('is-dragging');
  root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  document.querySelector('.linear-drag-preview')?.remove();
  if (slot && root.contains(slot)) assignLinearPracticePiece(slot.dataset.slot, drag.pieceId);
}

function initializeLinearPractice() {
  initializeLinearPracticeSession();
}

initializeLinearPractice();
