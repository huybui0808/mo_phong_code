function answerAnagramPracticeBranch(choice) {
  const session = anagramPracticeSession;
  if (!session || session.progress.stage !== 1) return;
  const state = session.interaction, event = session.execution.branchEvents[state.branchIndex];
  if (state.branchSolved || !event) return;
  const expected = event.side === 'first' ? 'increase' : 'decrease';
  const good = choice === expected;
  state.branchSolved = good;
  state.branchResult = {
    good,
    message: good
      ? `Đúng: ${event.side === 'first' ? 'first' : 'second'} làm balance[${event.character}] ${expected === 'increase' ? 'tăng' : 'giảm'} 1.`
      : `Chưa đúng. Đọc dấu trong dòng C++ đang xét rồi thử lại.`,
  };
  renderAnagramPractice();
}

function handleAnagramPracticeClick(event) {
  const session = anagramPracticeSession;
  if (!session) return;
  const button = event.target.closest('[data-anagram-action]');
  if (!button) return;
  const action = button.dataset.anagramAction, state = session.interaction;
  if (action === 'piece' && state.suppressPieceClick) { state.suppressPieceClick = false; return; }
  if (action === 'clear-slot') {
    if (anagramPracticeFillTimer) clearTimeout(anagramPracticeFillTimer);
    anagramPracticeFillTimer = null;
    delete session.program.fill[button.dataset.slot];
    session.program.filledSource = null;
    session.execution.result = null;
    session.execution.branchEvents = [];
    session.progress.completedStages[0] = false;
    state.fillReviewVisible = false;
    state.fillFeedback = {};
    state.selectedPiece = null;
    state.selectedSlot = button.dataset.slot;
    renderAnagramPractice();
  } else if (action === 'piece') {
    if (button.disabled || state.fillReviewVisible) return;
    if (state.selectedSlot) assignAnagramPracticePiece(state.selectedSlot, button.dataset.piece);
    else { state.selectedPiece = button.dataset.piece; renderAnagramPractice(); }
  } else if (action === 'slot') {
    if (state.fillReviewVisible) return;
    const slotId = button.dataset.slot;
    if (session.program.fill[slotId]) {
      state.selectedSlot = slotId;
      state.selectedPiece = null;
      renderAnagramPractice();
    } else if (state.selectedPiece) assignAnagramPracticePiece(slotId, state.selectedPiece);
    else { state.selectedSlot = slotId; renderAnagramPractice(); }
  } else if (action === 'retry-fill') {
    if (anagramPracticeFillTimer) clearTimeout(anagramPracticeFillTimer);
    anagramPracticeFillTimer = null;
    for (const slot of ANAGRAM_PRACTICE_FILL_SLOTS) {
      const piece = ANAGRAM_PRACTICE_FILL_BANK.find(item => item.id === session.program.fill[slot.id]);
      if (!piece?.slots?.includes(slot.id)) delete session.program.fill[slot.id];
    }
    state.fillError = false;
    state.fillReviewVisible = false;
    state.fillFeedback = {};
    renderAnagramPractice();
  } else if (action === 'next-stage') advanceAnagramPractice();
  else if (action === 'branch') answerAnagramPracticeBranch(button.dataset.choice);
  else if (action === 'branch-next') advanceAnagramPractice();
  else if (action === 'character') applyAnagramPracticeCharacter(button.dataset.side, Number(button.dataset.index));
  else if (action === 'check-repair') checkAnagramPracticeRepair();
  else if (action === 'run-tests') runAnagramPracticeTests();
  else if (action === 'finish') {
    if (session.assessment.finalChallenge?.solved) {
      session.progress.completedStages[4] = true;
      session.progress.completed = true;
      renderAnagramPractice();
      focusPracticeCompletion();
    }
  } else if (action === 'restart') startAnagramPractice();
  else if (action === 'back-setup') { stopAnagramPractice(); showPracticeSetup(); }
}

function handleAnagramPracticeInput(event) {
  const session = anagramPracticeSession;
  if (!session) return;
  const repair = event.target.closest('[data-anagram-repair-line]');
  if (repair) {
    const assessment = session.assessment;
    assessment.repairLineValue = repair.value;
    assessment.repairConfirmed = false;
    assessment.repairValid = false;
    assessment.repairError = false;
    assessment.repairFeedback = '';
    assessment.testResults.clear();
    assessment.testMessage = '';
    session.progress.completedStages[3] = false;
    repair.closest('.bidir-repair-code-line')?.classList.remove('is-confirmed', 'is-wrong');
    const stage = repair.closest('.bidir-step-four');
    const count = stage?.querySelector('.bidir-editor-toolbar small');
    if (count) count.textContent = '0/1 đúng';
    stage?.querySelector('.bidir-repair-card .bidir-feedback')?.remove();
    const testCard = stage?.querySelector('.bidir-test-card');
    if (testCard) {
      const testCount = testCard.querySelector('.bidir-card-heading small');
      if (testCount) testCount.textContent = `0/${ANAGRAM_PRACTICE_TEST_CASES.length} ca đã chạy`;
      testCard.querySelectorAll('.bidir-test-result').forEach(result => {
        result.querySelector('span').textContent = 'Chưa chạy';
        result.querySelector('small')?.remove();
        result.classList.remove('is-fail');
      });
      testCard.querySelector('.bidir-feedback')?.remove();
      testCard.querySelector('[data-anagram-action="next-stage"]')?.remove();
      const run = testCard.querySelector('[data-anagram-action="run-tests"]');
      if (run) run.disabled = true;
    }
    return;
  }

}

function handleAnagramPracticePointerDown(event) {
  const piece = event.target.closest('[data-anagram-action="piece"]');
  if (!piece || !anagramPracticeSession || !event.isPrimary || event.button !== 0 || piece.disabled) return;
  anagramPracticeSession.interaction.pointerDrag = { pieceId: piece.dataset.piece, pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
}

function handleAnagramPracticePointerMove(event) {
  const session = anagramPracticeSession, drag = session?.interaction.pointerDrag;
  if (!session || !drag || drag.pointerId !== event.pointerId) return;
  if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 5) return;
  drag.moved = true;
  event.preventDefault();
  const piece = ANAGRAM_PRACTICE_FILL_BANK.find(item => item.id === drag.pieceId);
  let preview = document.querySelector('.anagram-drag-preview');
  if (!preview) {
    preview = document.createElement('div');
    preview.className = 'bidir-drag-preview anagram-drag-preview';
    preview.innerHTML = '<span aria-hidden="true">⠿</span><code></code>';
    document.body.append(preview);
  }
  preview.querySelector('code').textContent = piece?.text || '';
  preview.style.left = `${event.clientX + 12}px`;
  preview.style.top = `${event.clientY + 12}px`;
  $('#practice-bidirectional-session').classList.add('is-dragging');
}

function handleAnagramPracticePointerUp(event) {
  const session = anagramPracticeSession, drag = session?.interaction.pointerDrag;
  if (!session || !drag || drag.pointerId !== event.pointerId) return;
  session.interaction.pointerDrag = null;
  $('#practice-bidirectional-session').classList.remove('is-dragging');
  document.querySelector('.anagram-drag-preview')?.remove();
  if (!drag.moved) return;
  session.interaction.suppressPieceClick = true;
  setTimeout(() => { if (anagramPracticeSession === session) session.interaction.suppressPieceClick = false; }, 0);
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-anagram-action="slot"]');
  if (slot) assignAnagramPracticePiece(slot.dataset.slot, drag.pieceId);
  else { session.interaction.selectedPiece = drag.pieceId; renderAnagramPractice(); }
}
