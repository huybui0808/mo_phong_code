function handleBinaryPracticeClick(event) {
  const button = event.target.closest('[data-binary-action]');
  const session = binaryPracticeSession;
  if (!button || !session) return;
  const action = button.dataset.binaryAction;
  const state = session.interaction;
  if (action === 'piece') {
    if (state.suppressPieceClick) { state.suppressPieceClick = false; return; }
    state.selectedPiece = button.dataset.piece;
    if (state.selectedSlot) assignBinaryPracticePiece(state.selectedSlot, state.selectedPiece);
    else renderBinaryPractice();
  } else if (action === 'slot') {
    state.selectedSlot = button.dataset.slot;
    if (state.selectedPiece) assignBinaryPracticePiece(state.selectedSlot, state.selectedPiece);
    else renderBinaryPractice();
  } else if (action === 'clear-slot') {
    delete session.program.fill[button.dataset.slot];
    session.progress.completedStages[0] = false;
    state.selectedPiece = null;
    state.selectedSlot = button.dataset.slot;
    state.fillReviewVisible = false;
    state.fillFeedback = {};
    renderBinaryPractice();
  } else if (action === 'retry-fill') { state.fillError = false; state.fillReviewVisible = false; state.fillFeedback = {}; renderBinaryPractice(); }
  else if (action === 'next-stage') advanceBinaryPractice();
  else if (action === 'branch') answerBinaryPracticeBranch(button.dataset.choice);
  else if (action === 'branch-next') advanceBinaryPractice();
  else if (action === 'array-cell' && session.progress.stage === 2) {
    const operation = state.action;
    operation.selectedIndex = operation.selectedIndex === Number(button.dataset.index) ? null : Number(button.dataset.index);
    operation.feedback = null;
    operation.lastLine = null;
    renderBinaryPractice();
  } else if (action === 'relation') applyBinaryPracticeRelation(button.dataset.choice);
  else if (action === 'check-repair') checkBinaryPracticeRepair();
  else if (action === 'run-tests') runBinaryPracticeTests();
  else if (action === 'finish') {
    if (session.assessment.finalChallenge?.solved) {
      session.progress.completedStages[4] = true;
      session.progress.completed = true;
      renderBinaryPractice();
      focusPracticeCompletion();
    }
  } else if (action === 'restart') startBinaryPractice();
  else if (action === 'back-setup') showPracticeSetup();
}

function handleBinaryPracticeInput(event) {
  const session = binaryPracticeSession;
  if (!session) return;
  const repair = event.target.closest('[data-binary-repair-line]');
  if (repair) {
    const index = Number(repair.dataset.binaryRepairLine);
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
    if (testCount) testCount.textContent = `0/${BINARY_PRACTICE_TEST_CASES.length} ca đã chạy`;
    testCard?.querySelectorAll('.bidir-test-result').forEach(result => { result.querySelector('span').textContent = 'Chưa chạy'; result.querySelector('small')?.remove(); result.classList.remove('is-fail'); });
    testCard?.querySelector('.bidir-feedback')?.remove();
    testCard?.querySelector('[data-binary-action="next-stage"]')?.remove();
    const run = testCard?.querySelector('[data-binary-action="run-tests"]');
    if (run) run.disabled = true;
  }
}

function handleBinaryPracticePointerDown(event) {
  const piece = event.target.closest('[data-binary-action="piece"]');
  if (!piece || !binaryPracticeSession || event.button !== 0) return;
  binaryPracticeSession.interaction.pointerDrag = { pieceId: piece.dataset.piece, pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
  piece.setPointerCapture?.(event.pointerId);
}

function handleBinaryPracticePointerMove(event) {
  const root = $('#practice-bidirectional-session');
  const drag = binaryPracticeSession?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
  drag.moved = true;
  event.preventDefault();
  root.classList.add('is-dragging');
  let preview = document.querySelector('.binary-drag-preview');
  if (!preview) {
    preview = document.createElement('div');
    preview.className = 'bidir-drag-preview binary-drag-preview';
    preview.innerHTML = `<span aria-hidden="true">⠿</span><code>${binaryPracticeEscape(BINARY_PRACTICE_FILL_BANK.find(item => item.id === drag.pieceId)?.text || '')}</code>`;
    document.body.append(preview);
  }
  preview.style.left = `${event.clientX + 14}px`;
  preview.style.top = `${event.clientY + 14}px`;
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-binary-action="slot"]');
  root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  slot?.classList.add('is-drop-target');
}

function handleBinaryPracticePointerUp(event) {
  const session = binaryPracticeSession;
  const drag = session?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  session.interaction.pointerDrag = null;
  if (!drag.moved) return;
  event.preventDefault();
  session.interaction.suppressPieceClick = true;
  setTimeout(() => { if (binaryPracticeSession === session) session.interaction.suppressPieceClick = false; }, 0);
  const root = $('#practice-bidirectional-session');
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-binary-action="slot"]');
  root.classList.remove('is-dragging');
  root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  document.querySelector('.binary-drag-preview')?.remove();
  if (slot && root.contains(slot)) assignBinaryPracticePiece(slot.dataset.slot, drag.pieceId);
}

function initializeBinaryPractice() {
  const root = $('#practice-bidirectional-session');
  root.addEventListener('click', handleBinaryPracticeClick);
  root.addEventListener('input', handleBinaryPracticeInput);
  root.addEventListener('pointerdown', handleBinaryPracticePointerDown);
  root.addEventListener('pointermove', handleBinaryPracticePointerMove, { passive: false });
  root.addEventListener('pointerup', handleBinaryPracticePointerUp);
  root.addEventListener('pointercancel', () => {
    if (binaryPracticeSession) binaryPracticeSession.interaction.pointerDrag = null;
    root.classList.remove('is-dragging');
    document.querySelector('.binary-drag-preview')?.remove();
  });
  document.addEventListener('click', event => {
    const navigation = event.target.closest('[data-view], [data-go]');
    const destination = navigation?.dataset.view || navigation?.dataset.go;
    if (binaryPracticeSession && destination && destination !== 'practice') showPracticeSetup();
  });
}

initializeBinaryPractice();
