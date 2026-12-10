function handleReverseArrayPracticeClick(event) {
  const button = event.target.closest('[data-reverse-array-action]');
  const session = reverseArrayPracticeSession;
  if (!button || !session) return;
  const action = button.dataset.reverseArrayAction, state = session.interaction;
  if (action === 'piece') {
    if (state.suppressPieceClick) { state.suppressPieceClick = false; return; }
    state.selectedPiece = button.dataset.piece;
    if (state.selectedSlot) assignReverseArrayPracticePiece(state.selectedSlot, state.selectedPiece);
    else renderReverseArrayPractice();
  } else if (action === 'slot') {
    state.selectedSlot = button.dataset.slot;
    if (state.selectedPiece) assignReverseArrayPracticePiece(state.selectedSlot, state.selectedPiece);
    else renderReverseArrayPractice();
  } else if (action === 'clear-slot') {
    if (reverseArrayPracticeFillTimer) clearTimeout(reverseArrayPracticeFillTimer);
    reverseArrayPracticeFillTimer = null;
    delete session.program.fill[button.dataset.slot];
    session.program.filledSource = null;
    session.execution.result = null;
    session.execution.conditionEvents = [];
    session.progress.completedStages[0] = false;
    state.fillReviewVisible = false;
    state.fillFeedback = {};
    state.selectedPiece = null;
    state.selectedSlot = button.dataset.slot;
    renderReverseArrayPractice();
  } else if (action === 'retry-fill') {
    if (reverseArrayPracticeFillTimer) clearTimeout(reverseArrayPracticeFillTimer);
    reverseArrayPracticeFillTimer = null;
    for (const slot of REVERSE_ARRAY_PRACTICE_FILL_SLOTS) {
      const piece = REVERSE_ARRAY_PRACTICE_FILL_BANK.find(item => item.id === session.program.fill[slot.id]);
      if (!piece?.slots?.includes(slot.id)) delete session.program.fill[slot.id];
    }
    state.fillError = false;
    state.fillReviewVisible = false;
    state.fillFeedback = {};
    renderReverseArrayPractice();
  } else if (action === 'next-stage') advanceReverseArrayPractice();
  else if (action === 'branch') answerReverseArrayPracticeBranch(button.dataset.choice);
  else if (action === 'branch-next') advanceReverseArrayPractice();
  else if (action === 'cell') {
    const index = Number(button.dataset.index), current = state.action;
    if (!current || current.done) return;
    current.selectedIndices = current.selectedIndices.includes(index)
      ? current.selectedIndices.filter(value => value !== index)
      : current.selectedIndices.length < 2 ? [...current.selectedIndices, index] : [current.selectedIndices[1], index];
    current.feedback = null;
    renderReverseArrayPractice();
  } else if (action === 'swap-selected') {
    const current = state.action;
    if (!current || current.done) return;
    const selected = [...current.selectedIndices].sort((a, b) => a - b);
    if (selected[0] !== current.left || selected[1] !== current.right) {
      current.selectedIndices = [];
      current.feedback = { good: false, title: 'Chưa đúng cặp', message: 'Hãy chọn đúng hai ô đang được đánh dấu L và R.' };
      renderReverseArrayPractice();
      return;
    }
    const leftValue = current.values[current.left], rightValue = current.values[current.right];
    [current.values[current.left], current.values[current.right]] = [rightValue, leftValue];
    current.swaps += 1;
    current.left += 1;
    current.right -= 1;
    current.selectedIndices = [];
    current.done = current.left >= current.right;
    current.feedback = { good: true, title: current.done ? 'Mảng đã đảo xong' : 'Đã đổi đúng cặp', message: `${leftValue} ↔ ${rightValue}${current.done ? ` · kết quả [${current.values.join(', ')}]` : ` · lượt tiếp theo: L=${current.left}, R=${current.right}`}.` };
    renderReverseArrayPractice();
  } else if (action === 'check-repair') checkReverseArrayPracticeRepair();
  else if (action === 'run-tests') runReverseArrayPracticeTests();
  else if (action === 'finish') {
    if (session.assessment.finalChallenge?.solved) {
      session.progress.completedStages[4] = true;
      session.progress.completed = true;
      renderReverseArrayPractice();
      focusPracticeCompletion();
    }
  } else if (action === 'restart') startReverseArrayPractice();
  else if (action === 'back-setup') { stopReverseArrayPractice(); showPracticeSetup(); }
}

function handleReverseArrayPracticeInput(event) {
  const session = reverseArrayPracticeSession;
  if (!session) return;
  const repair = event.target.closest('[data-reverse-array-repair-line]');
  if (repair) {
    const index = Number(repair.dataset.reverseArrayRepairLine), assessment = session.assessment;
    assessment.repairLineValues[index] = repair.value;
    assessment.repairValid = false;
    delete assessment.repairConfirmedLines[index];
    assessment.repairFeedback = '';
    assessment.testResults.clear();
    assessment.testMessage = '';
    session.progress.completedStages[3] = false;
    repair.closest('.bidir-repair-code-line')?.classList.remove('is-confirmed', 'is-wrong');
    const stage = repair.closest('.bidir-step-four');
    const count = stage?.querySelector('.bidir-editor-toolbar small');
    if (count) count.textContent = `${Object.values(assessment.repairConfirmedLines).filter(Boolean).length}/2 đúng`;
    stage?.querySelector('.bidir-repair-card .bidir-feedback')?.remove();
    const testCard = stage?.querySelector('.bidir-test-card');
    const testCount = testCard?.querySelector('.bidir-card-heading small');
    if (testCount) testCount.textContent = `0/${REVERSE_ARRAY_PRACTICE_TEST_CASES.length} ca đã chạy`;
    testCard?.querySelectorAll('.bidir-test-result').forEach(result => {
      result.querySelector('span').textContent = 'Chưa chạy';
      result.querySelector('small')?.remove();
      result.classList.remove('is-fail');
    });
    testCard?.querySelector('.bidir-feedback')?.remove();
    testCard?.querySelector('[data-reverse-array-action="next-stage"]')?.remove();
    const run = testCard?.querySelector('[data-reverse-array-action="run-tests"]');
    if (run) run.disabled = true;
    return;
  }

}

function handleReverseArrayPracticePointerDown(event) {
  const piece = event.target.closest('[data-reverse-array-action="piece"]');
  if (!piece || !reverseArrayPracticeSession || !event.isPrimary || event.button !== 0) return;
  reverseArrayPracticeSession.interaction.pointerDrag = { pieceId: piece.dataset.piece, pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
  piece.setPointerCapture?.(event.pointerId);
}

function handleReverseArrayPracticePointerMove(event) {
  const root = $('#practice-bidirectional-session'), drag = reverseArrayPracticeSession?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
  drag.moved = true;
  event.preventDefault();
  root.classList.add('is-dragging');
  let preview = document.querySelector('.reverse-array-drag-preview');
  if (!preview) {
    preview = document.createElement('div');
    preview.className = 'bidir-drag-preview reverse-array-drag-preview';
    preview.innerHTML = `<span aria-hidden="true">⠿</span><code>${reverseArrayPracticeEscape(REVERSE_ARRAY_PRACTICE_FILL_BANK.find(item => item.id === drag.pieceId)?.text || '')}</code>`;
    document.body.append(preview);
  }
  preview.style.left = `${event.clientX + 14}px`;
  preview.style.top = `${event.clientY + 14}px`;
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-reverse-array-action="slot"]');
  root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  slot?.classList.add('is-drop-target');
}

function handleReverseArrayPracticePointerUp(event) {
  const session = reverseArrayPracticeSession, drag = session?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  session.interaction.pointerDrag = null;
  if (!drag.moved) return;
  event.preventDefault();
  session.interaction.suppressPieceClick = true;
  setTimeout(() => { if (reverseArrayPracticeSession === session) session.interaction.suppressPieceClick = false; }, 0);
  const root = $('#practice-bidirectional-session');
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-reverse-array-action="slot"]');
  root.classList.remove('is-dragging');
  root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  document.querySelector('.reverse-array-drag-preview')?.remove();
  if (slot && root.contains(slot)) assignReverseArrayPracticePiece(slot.dataset.slot, drag.pieceId);
}
