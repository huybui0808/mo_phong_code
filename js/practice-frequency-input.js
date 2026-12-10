function answerFrequencyPracticeBranch(choice) {
  const session = frequencyPracticeSession, state = session?.interaction;
  if (!session || !state || state.branchSolved) return;
  const frame = session.execution.compareEvents[state.branchIndex];
  const characterMode = isCharacterFrequencyPractice(session), sourceName = characterMode ? 'text' : 'a';
  const expected = frame.matches ? 'increase' : 'keep';
  state.branchSolved = choice === expected;
  state.branchResult = state.branchSolved
    ? { good: true, message: frame.matches
      ? `${frame.value} bằng ${frame.target}; thực hiện ++count: ${frame.countBefore} → ${frame.countBefore + 1}.`
      : `${frame.value} khác ${frame.target}; bỏ qua ++count, giữ count = ${frame.countBefore}.` }
    : { good: false, message: `${sourceName}[${frame.i}] = ${frame.value}; đối chiếu với ${characterMode ? 'ký tự đích' : 'target'} = ${frame.target} rồi thử lại.` };
  renderFrequencyPractice();
}

function handleFrequencyPracticeClick(event) {
  const button = event.target.closest('[data-frequency-action]'), session = frequencyPracticeSession;
  if (!button || !session) return;
  const action = button.dataset.frequencyAction, state = session.interaction;
  if (action === 'piece') {
    if (state.suppressPieceClick) { state.suppressPieceClick = false; return; }
    state.selectedPiece = button.dataset.piece;
    if (state.selectedSlot) assignFrequencyPracticePiece(state.selectedSlot, state.selectedPiece);
    else renderFrequencyPractice();
  } else if (action === 'slot') {
    state.selectedSlot = button.dataset.slot;
    if (state.selectedPiece) assignFrequencyPracticePiece(state.selectedSlot, state.selectedPiece);
    else renderFrequencyPractice();
  } else if (action === 'clear-slot') {
    if (frequencyPracticeFillTimer) clearTimeout(frequencyPracticeFillTimer);
    frequencyPracticeFillTimer = null;
    delete session.program.fill[button.dataset.slot];
    session.program.filledSource = null;
    session.execution.result = null;
    session.execution.compareEvents = [];
    session.progress.completedStages[0] = false;
    state.fillReviewVisible = false;
    state.fillFeedback = {};
    state.selectedPiece = null;
    state.selectedSlot = button.dataset.slot;
    renderFrequencyPractice();
  } else if (action === 'retry-fill') {
    if (frequencyPracticeFillTimer) clearTimeout(frequencyPracticeFillTimer);
    frequencyPracticeFillTimer = null;
    const slots = frequencyPracticeSlots(session), bank = frequencyPracticeBank(session);
    for (const slot of slots) {
      const piece = bank.find(item => item.id === session.program.fill[slot.id]);
      if (!piece?.slots?.includes(slot.id)) delete session.program.fill[slot.id];
    }
    state.fillError = false;
    state.fillReviewVisible = false;
    state.fillFeedback = {};
    renderFrequencyPractice();
  } else if (action === 'next-stage') advanceFrequencyPractice();
  else if (action === 'branch') answerFrequencyPracticeBranch(button.dataset.choice);
  else if (action === 'branch-next') advanceFrequencyPractice();
  else if (action === 'element') {
    const current = state.action, index = Number(button.dataset.index);
    if (!current || current.done) return;
    const characterMode = isCharacterFrequencyPractice(session), sourceName = characterMode ? 'text' : 'a';
    const noun = characterMode ? 'ký tự' : 'ô';
    current.wrongIndex = null;
    if (current.values[index] !== current.target) {
      current.wrongIndex = index;
      current.feedback = { good: false, title: `${characterMode ? 'Ký tự' : 'Ô'} này không làm count tăng`, message: `${sourceName}[${index}] = ${current.values[index]} khác ${characterMode ? 'ký tự đích' : 'target'} ${current.target}; count giữ nguyên ${current.selected.length}.` };
      renderFrequencyPractice();
      return;
    }
    const existing = current.selected.indexOf(index);
    if (existing >= 0) {
      current.selected.splice(existing, 1);
      current.feedback = { good: true, title: 'Đã bỏ lựa chọn', message: `Count trở về ${current.selected.length}; bạn có thể chọn lại ${noun} này.` };
    } else {
      current.selected.push(index);
      current.feedback = { good: true, title: 'Đúng · count tăng 1', message: `${sourceName}[${index}] khớp ${characterMode ? 'ký tự đích' : 'target'}; count = ${current.selected.length}.` };
    }
    if (current.selected.length === current.expectedTotal) {
      current.done = true;
      current.feedback = null;
    }
    renderFrequencyPractice();
  } else if (action === 'check-repair') checkFrequencyPracticeRepair();
  else if (action === 'run-tests') runFrequencyPracticeTests();
  else if (action === 'finish') {
    if (session.assessment.finalChallenge?.solved) {
      session.progress.completedStages[4] = true;
      session.progress.completed = true;
      renderFrequencyPractice();
      focusPracticeCompletion();
    }
  } else if (action === 'restart') startFrequencyPractice(session.program.lessonId);
  else if (action === 'back-setup') { stopFrequencyPractice(); showPracticeSetup(); }
}

function handleFrequencyPracticeInput(event) {
  const session = frequencyPracticeSession;
  if (!session) return;
  const repair = event.target.closest('[data-frequency-repair-line]');
  if (repair) {
    const index = Number(repair.dataset.frequencyRepairLine), assessment = session.assessment;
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
    if (count) count.textContent = `${Object.values(assessment.repairConfirmedLines).filter(Boolean).length}/${assessment.repairLineIndices.length} đúng`;
    stage?.querySelector('.bidir-repair-card .bidir-feedback')?.remove();
    const testCard = stage?.querySelector('.bidir-test-card');
    if (testCard) {
      const testCount = testCard.querySelector('.bidir-card-heading small');
      if (testCount) testCount.textContent = `0/${frequencyPracticeTests(session).length} ca đã chạy`;
      testCard.querySelectorAll('.bidir-test-result').forEach(result => {
        result.querySelector('span').textContent = 'Chưa chạy';
        result.querySelector('small')?.remove();
        result.classList.remove('is-fail');
      });
      testCard.querySelector('.bidir-feedback')?.remove();
      testCard.querySelector('[data-frequency-action="next-stage"]')?.remove();
      const run = testCard.querySelector('[data-frequency-action="run-tests"]');
      if (run) run.disabled = true;
    }
    return;
  }

}

function handleFrequencyPracticePointerDown(event) {
  const piece = event.target.closest('[data-frequency-action="piece"]');
  if (!piece || !frequencyPracticeSession || !event.isPrimary || event.button !== 0) return;
  frequencyPracticeSession.interaction.pointerDrag = { pieceId: piece.dataset.piece, pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
  piece.setPointerCapture?.(event.pointerId);
}

function handleFrequencyPracticePointerMove(event) {
  const root = $('#practice-bidirectional-session'), drag = frequencyPracticeSession?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
  drag.moved = true;
  event.preventDefault();
  root.classList.add('is-dragging');
  let preview = document.querySelector('.frequency-drag-preview');
  if (!preview) {
    preview = document.createElement('div');
    preview.className = 'bidir-drag-preview frequency-drag-preview';
    preview.innerHTML = `<span aria-hidden="true">⠿</span><code>${frequencyPracticeEscape(frequencyPracticeBank(frequencyPracticeSession).find(item => item.id === drag.pieceId)?.text || '')}</code>`;
    document.body.append(preview);
  }
  preview.style.left = `${event.clientX + 14}px`;
  preview.style.top = `${event.clientY + 14}px`;
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-frequency-action="slot"]');
  root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  slot?.classList.add('is-drop-target');
}

function handleFrequencyPracticePointerUp(event) {
  const session = frequencyPracticeSession, drag = session?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  session.interaction.pointerDrag = null;
  if (!drag.moved) return;
  event.preventDefault();
  session.interaction.suppressPieceClick = true;
  setTimeout(() => { if (frequencyPracticeSession === session) session.interaction.suppressPieceClick = false; }, 0);
  const root = $('#practice-bidirectional-session');
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-frequency-action="slot"]');
  root.classList.remove('is-dragging');
  root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  document.querySelector('.frequency-drag-preview')?.remove();
  if (slot && root.contains(slot)) assignFrequencyPracticePiece(slot.dataset.slot, drag.pieceId);
}
