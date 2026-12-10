function answerSubstringSearchPracticeBranch(choice) {
  const session = substringSearchPracticeSession;
  if (!session || session.progress.stage !== 1) return;
  const state = session.interaction, event = session.execution.branchEvents[state.branchIndex];
  if (state.branchSolved || !event) return;
  const good = choice === event.expected;
  state.branchSolved = good;
  state.branchResult = {
    good,
    message: good ? 'Đúng theo trạng thái ở frame trace này.' : 'Chưa đúng. Đọc ký tự và chỉ số j trong dòng C++ đang sáng rồi thử lại.',
  };
  renderSubstringSearchPractice();
}

function handleSubstringSearchPracticeClick(event) {
  const session = substringSearchPracticeSession;
  if (!session) return;
  const button = event.target.closest('[data-substring-action]');
  if (!button) return;
  const action = button.dataset.substringAction, state = session.interaction;
  if (action === 'piece' && state.suppressPieceClick) { state.suppressPieceClick = false; return; }
  if (action === 'clear-slot') {
    if (substringSearchPracticeFillTimer) clearTimeout(substringSearchPracticeFillTimer);
    substringSearchPracticeFillTimer = null;
    delete session.program.fill[button.dataset.slot]; session.program.filledSource = null;
    session.execution.result = null; session.execution.branchEvents = [];
    session.progress.completedStages = Array(5).fill(false); session.progress.stage = 0;
    state.fillReviewVisible = false; state.fillFeedback = {}; state.selectedPiece = null; state.selectedSlot = button.dataset.slot;
    renderSubstringSearchPractice();
  } else if (action === 'piece') {
    if (button.disabled || state.fillReviewVisible) return;
    if (state.selectedSlot) assignSubstringSearchPracticePiece(state.selectedSlot, button.dataset.piece);
    else { state.selectedPiece = button.dataset.piece; renderSubstringSearchPractice(); }
  } else if (action === 'slot') {
    if (state.fillReviewVisible) return;
    const slotId = button.dataset.slot;
    if (state.selectedPiece) assignSubstringSearchPracticePiece(slotId, state.selectedPiece);
    else { state.selectedSlot = slotId; renderSubstringSearchPractice(); }
  } else if (action === 'next-stage') advanceSubstringSearchPractice();
  else if (action === 'retry-fill') { state.fillReviewVisible = false; state.fillFeedback = {}; renderSubstringSearchPractice(); }
  else if (action === 'branch') answerSubstringSearchPracticeBranch(button.dataset.choice);
  else if (action === 'branch-next') advanceSubstringSearchPractice();
  else if (action === 'compare-window') answerSubstringSearchWindow(button.dataset.choice);
  else if (action === 'slide-window') slideSubstringSearchWindow();
  else if (action === 'check-repair') checkSubstringSearchPracticeRepair();
  else if (action === 'run-tests') runSubstringSearchPracticeTests();
  else if (action === 'finish') {
    if (session.assessment.finalChallenge?.solved) {
      session.progress.completedStages[4] = true; session.progress.completed = true;
      renderSubstringSearchPractice(); focusPracticeCompletion();
    }
  } else if (action === 'restart') startSubstringSearchPractice();
  else if (action === 'back-setup') { stopSubstringSearchPractice(); showPracticeSetup(); }
}

function handleSubstringSearchPracticeInput(event) {
  const session = substringSearchPracticeSession;
  if (!session) return;
  const repair = event.target.closest('[data-substring-repair-line]');
  if (repair) {
    const assessment = session.assessment;
    assessment.repairLineValue = repair.value; assessment.repairConfirmed = false;
    assessment.repairValid = false; assessment.repairError = false; assessment.repairFeedback = '';
    assessment.testResults.clear(); assessment.testMessage = ''; session.progress.completedStages[3] = false;
    repair.closest('.bidir-repair-code-line')?.classList.remove('is-confirmed', 'is-wrong');
    const stage = repair.closest('.bidir-step-four'), count = stage?.querySelector('.bidir-editor-toolbar small');
    if (count) count.textContent = '0/1 đúng';
    stage?.querySelector('.bidir-repair-card .bidir-feedback')?.remove();
    const testCard = stage?.querySelector('.bidir-test-card');
    if (testCard) {
      const testCount = testCard.querySelector('.bidir-card-heading small');
      if (testCount) testCount.textContent = `0/${SUBSTRING_SEARCH_PRACTICE_TEST_CASES.length} ca đã chạy`;
      testCard.querySelectorAll('.bidir-test-result').forEach(result => {
        result.querySelector('span').textContent = 'Chưa chạy'; result.querySelector('small')?.remove(); result.classList.remove('is-fail');
      });
      testCard.querySelector('.bidir-feedback')?.remove();
      const run = testCard.querySelector('[data-substring-action="run-tests"]');
      if (run) run.disabled = true;
      testCard.querySelector('[data-substring-action="next-stage"]')?.remove();
    }
    return;
  }

}

function handleSubstringSearchPracticePointerDown(event) {
  const session = substringSearchPracticeSession, piece = event.target.closest('[data-substring-action="piece"]');
  if (!session || !piece || piece.disabled || session.interaction.fillReviewVisible) return;
  session.interaction.pointerDrag = { pieceId: piece.dataset.piece, pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
}

function handleSubstringSearchPracticePointerMove(event) {
  const session = substringSearchPracticeSession, drag = session?.interaction.pointerDrag;
  if (!session || !drag || drag.pointerId !== event.pointerId) return;
  if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 5) return;
  drag.moved = true; event.preventDefault();
  const piece = SUBSTRING_SEARCH_PRACTICE_FILL_BANK.find(item => item.id === drag.pieceId);
  let preview = document.querySelector('.substring-search-drag-preview');
  if (!preview) {
    preview = document.createElement('div'); preview.className = 'bidir-drag-preview substring-search-drag-preview';
    preview.innerHTML = '<span aria-hidden="true">⠿</span><code></code>'; document.body.append(preview);
  }
  preview.querySelector('code').textContent = piece?.text || '';
  preview.style.left = `${event.clientX + 12}px`; preview.style.top = `${event.clientY + 12}px`;
  $('#practice-bidirectional-session').classList.add('is-dragging');
}

function handleSubstringSearchPracticePointerUp(event) {
  const session = substringSearchPracticeSession, drag = session?.interaction.pointerDrag;
  if (!session || !drag || drag.pointerId !== event.pointerId) return;
  session.interaction.pointerDrag = null; $('#practice-bidirectional-session').classList.remove('is-dragging');
  document.querySelector('.substring-search-drag-preview')?.remove();
  if (!drag.moved) return;
  session.interaction.suppressPieceClick = true;
  setTimeout(() => { if (substringSearchPracticeSession === session) session.interaction.suppressPieceClick = false; }, 0);
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-substring-action="slot"]');
  if (slot) assignSubstringSearchPracticePiece(slot.dataset.slot, drag.pieceId);
  else { session.interaction.selectedPiece = drag.pieceId; renderSubstringSearchPractice(); }
}
