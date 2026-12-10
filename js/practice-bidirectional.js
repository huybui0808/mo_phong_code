function handleBidirectionalPracticeClick(event) {
  const target = event.target.closest('[data-bidir-action]');
  const session = bidirectionalPracticeSession;
  if (!target || !session) return;
  const action = target.dataset.bidirAction;
  const interaction = session.interaction;
  if (action === 'fill-piece') {
    if (interaction.suppressPieceClick) {
      interaction.suppressPieceClick = false;
      return;
    }
    interaction.selectedPiece = target.dataset.piece;
    if (interaction.selectedSlot) captureFillSlot(session, interaction.selectedSlot, interaction.selectedPiece);
    renderBidirectionalPractice();
  } else if (action === 'fill-slot') {
    interaction.selectedSlot = target.dataset.slot;
    if (interaction.selectedPiece) captureFillSlot(session, interaction.selectedSlot, interaction.selectedPiece);
    renderBidirectionalPractice();
  } else if (action === 'clear-slot') {
    delete session.program.fill[target.dataset.slot];
    session.program.filledSource = null;
    interaction.fillChecked = false;
    interaction.fillFeedback = null;
    interaction.fillReviewVisible = false;
    interaction.selectedSlot = target.dataset.slot;
    interaction.selectedPiece = null;
    session.progress.completedStages[0] = false;
    renderBidirectionalPractice();
  } else if (action === 'retry-fill') {
    const card = document.querySelector('.bidir-fill-bank-card');
    card?.classList.remove('is-flipped');
    if (card) {
      card.querySelector('.bidir-fill-front').inert = false;
      card.querySelector('.bidir-fill-back').inert = true;
    }
    interaction.fillReviewVisible = false;
    for (const slot of BIDIR_FILL_SLOTS) if (interaction.fillFeedback?.[slot.id]?.correct === false) delete session.program.fill[slot.id];
    setTimeout(() => {
      if (bidirectionalPracticeSession !== session || session.progress.stage !== 0) return;
      interaction.fillChecked = false;
      interaction.fillFeedback = null;
      renderBidirectionalPractice();
    }, window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 560);
  } else if (action === 'branch-answer') {
    answerBidirBranch(target.dataset.choice);
  } else if (action === 'branch-next') {
    nextBidirBranch();
  } else if (action === 'next-stage') {
    if (session.progress.stage === 2 && session.interaction.substage !== 'done') return;
    if (session.progress.stage === 3 && !BIDIR_TEST_CASES.every(test => session.assessment.testResults.get(test.id)?.pass)) return;
    advanceBidirStage();
  } else if (action === 'cell') {
    const index = Number(target.dataset.index);
    if (['pick-min', 'pick-max'].includes(interaction.substage)) interaction.pickedIndex = index;
    else if (['select-min', 'select-max'].includes(interaction.substage)) {
      if (interaction.pickedSwap.includes(index)) interaction.pickedSwap = interaction.pickedSwap.filter(item => item !== index);
      else if (interaction.pickedSwap.length < 2) interaction.pickedSwap.push(index);
    }
    interaction.feedback = null;
    interaction.hintIndex = null;
    renderBidirectionalPractice();
  } else if (action === 'confirm-extreme') {
    checkBidirExtreme();
  } else if (action === 'check-prediction') {
    checkBidirPrediction();
  } else if (action === 'perform-swap') {
    performBidirSwap();
  } else if (action === 'check-repair') {
    checkBidirRepair();
  } else if (action === 'run-tests') {
    runBidirTests();
  } else if (action === 'finish') {
    finishBidirPractice();
  } else if (action === 'restart') {
    startBidirectionalPractice();
  } else if (action === 'back-setup') {
    showPracticeSetup();
  }
}

function handleBidirectionalPracticePointerDown(event) {
  const piece = event.target.closest('[data-bidir-action="fill-piece"]');
  const session = bidirectionalPracticeSession;
  if (!piece || !session || !event.isPrimary || event.button !== 0) return;
  session.interaction.pointerDrag = {
    pieceId: piece.dataset.piece,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    moved: false,
  };
  piece.setPointerCapture?.(event.pointerId);
}

function handleBidirectionalPracticePointerMove(event) {
  const session = bidirectionalPracticeSession;
  const drag = session?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 7) return;
  drag.moved = true;
  event.preventDefault();
  const root = $('#practice-bidirectional-session');
  root.classList.add('is-dragging');
  let preview = document.querySelector('.bidir-drag-preview');
  if (!preview) {
    preview = document.createElement('div');
    preview.className = 'bidir-drag-preview';
    preview.innerHTML = `<span aria-hidden="true">⠿</span><code>${bidirEscape(BIDIR_FILL_BANK.find(item => item.id === drag.pieceId)?.text || '')}</code>`;
    document.body.appendChild(preview);
  }
  preview.style.left = `${event.clientX + 14}px`;
  preview.style.top = `${event.clientY + 14}px`;
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-bidir-action="fill-slot"]');
  root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  if (slot && root.contains(slot)) slot.classList.add('is-drop-target');
}

function handleBidirectionalPracticePointerUp(event) {
  const session = bidirectionalPracticeSession;
  const drag = session?.interaction.pointerDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  session.interaction.pointerDrag = null;
  if (!drag.moved) return;
  event.preventDefault();
  session.interaction.suppressPieceClick = true;
  setTimeout(() => {
    if (bidirectionalPracticeSession === session) session.interaction.suppressPieceClick = false;
  }, 0);
  const root = $('#practice-bidirectional-session');
  const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-bidir-action="fill-slot"]');
  clearBidirectionalPracticeDrag();
  if (!slot || !root.contains(slot)) return;
  captureFillSlot(session, slot.dataset.slot, drag.pieceId);
  renderBidirectionalPractice();
}

function handleBidirectionalPracticePointerCancel(event) {
  const session = bidirectionalPracticeSession;
  if (!session?.interaction.pointerDrag || session.interaction.pointerDrag.pointerId !== event.pointerId) return;
  session.interaction.pointerDrag = null;
  clearBidirectionalPracticeDrag();
}

function clearBidirectionalPracticeDrag() {
  const root = $('#practice-bidirectional-session');
  root.classList.remove('is-dragging');
  root.querySelectorAll('.is-drop-target').forEach(item => item.classList.remove('is-drop-target'));
  document.querySelector('.bidir-drag-preview')?.remove();
}

function handleBidirectionalPracticeChange(event) {
  const session = bidirectionalPracticeSession;
  if (!session) return;
  const target = event.target;
  if (target.matches('[data-bidir-test]')) {
    if (target.checked) session.assessment.selectedTestIds.add(target.dataset.bidirTest);
    else session.assessment.selectedTestIds.delete(target.dataset.bidirTest);
    renderBidirectionalPractice();
  }
}

function handleBidirectionalPracticeInput(event) {
  const session = bidirectionalPracticeSession;
  if (!session) return;
  const target = event.target;
  if (target.matches('[data-bidir-prediction]')) {
    session.interaction.prediction[target.dataset.bidirPrediction] = target.value;
  } else if (target.matches('[data-bidir-repair-line]')) {
    const assessment = session.assessment;
    const lineIndex = Number(target.dataset.bidirRepairLine);
    assessment.repairLineValues[lineIndex] = target.value;
    assessment.repairValid = false;
    delete assessment.repairConfirmedLines[lineIndex];
    assessment.repairFeedback = null;
    assessment.repairError = null;
    assessment.testResults.clear();
    assessment.testMessage = '';
    assessment.testError = false;
    session.progress.completedStages[3] = false;
    target.closest('.bidir-repair-code-line')?.classList.remove('is-confirmed');
    const card = target.closest('.bidir-repair-card');
    card?.classList.remove('is-confirmed');
    const count = Object.values(assessment.repairConfirmedLines).filter(Boolean).length;
    const status = card?.querySelector('.bidir-card-heading > small');
    if (status) status.textContent = count ? `${count}/2 dòng đúng` : 'Đang chờ sửa';
    card?.querySelector('.bidir-feedback')?.remove();
    const testsCard = document.querySelector('.bidir-step-four .bidir-tests-card');
    testsCard?.querySelector('.bidir-test-results')?.remove();
    testsCard?.querySelector('.bidir-fill-success')?.remove();
    testsCard?.querySelector('.bidir-feedback')?.remove();
    testsCard?.querySelectorAll('.bidir-test-case').forEach(item => {
      item.classList.remove('is-pass', 'is-fail');
      item.querySelector('em')?.remove();
    });
    const testsStatus = testsCard?.querySelector('.bidir-card-heading > small');
    if (testsStatus) testsStatus.textContent = '0/0 ca vừa đạt';
    const runButton = testsCard?.querySelector('[data-bidir-action="run-tests"]');
    if (runButton) runButton.disabled = true;
  }
}

function initializeBidirectionalPractice() {
  const root = $('#practice-bidirectional-session');
  root.addEventListener('click', handleBidirectionalPracticeClick);
  root.addEventListener('pointerdown', handleBidirectionalPracticePointerDown);
  root.addEventListener('pointermove', handleBidirectionalPracticePointerMove, { passive: false });
  root.addEventListener('pointerup', handleBidirectionalPracticePointerUp);
  root.addEventListener('pointercancel', handleBidirectionalPracticePointerCancel);
  root.addEventListener('change', handleBidirectionalPracticeChange);
  root.addEventListener('input', handleBidirectionalPracticeInput);
  $('#practice-bidir-start').addEventListener('click', startBidirectionalPractice);
  $('#practice-bidir-change').addEventListener('click', showPracticeSetup);
  $('#practice-bidir-exit').addEventListener('click', showPracticeSetup);
  document.addEventListener('click', event => {
    const navigation = event.target.closest('[data-view], [data-go]');
    if (!navigation || !bidirectionalPracticeSession) return;
    const destination = navigation.dataset.view || navigation.dataset.go;
    if (destination && destination !== 'practice') showPracticeSetup();
  });
}

initializeBidirectionalPractice();
