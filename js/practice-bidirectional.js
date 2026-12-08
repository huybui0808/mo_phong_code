function finishBidirPractice() {
  const session = bidirectionalPracticeSession;
  if (!session?.rubricResults) return;
  session.completed = true;
  const key = 'selection:bidirectional-practice-v1';
  const store = practiceStorageRead();
  const old = store[key] || {};
  store[key] = {
    attempts: (Number(old.attempts) || 0) + 1,
    bestRubric: Math.max(Number(old.bestRubric) || 0, session.rubricResults.score),
    lastComparisons: session.run.comparisons,
    lastExchanges: session.run.exchanges,
  };
  practiceStorageWrite(store);
  stopBidirPlayback();
  renderBidirectionalPractice();
}

function handleBidirectionalPracticeClick(event) {
  const target = event.target.closest('[data-bidir-action]');
  const session = bidirectionalPracticeSession;
  if (!target || !session) return;
  const action = target.dataset.bidirAction;
  if (action === 'fill-piece') {
    const pieceId = target.dataset.piece;
    const usedElsewhere = Object.entries(session.fill).some(([slot, id]) => id === pieceId && slot !== session.selectedSlot);
    if (usedElsewhere) return;
    session.selectedPiece = pieceId;
    if (session.selectedSlot) assignBidirCodePiece(session.selectedSlot, pieceId);
    renderBidirectionalPractice();
  } else if (action === 'fill-slot') {
    session.selectedSlot = target.dataset.slot;
    if (session.selectedPiece) assignBidirCodePiece(session.selectedSlot, session.selectedPiece);
    renderBidirectionalPractice();
  } else if (action === 'check-fill') {
    checkBidirFill();
  } else if (action === 'trace-prev') {
    stopBidirPlayback(); setBidirTraceIndex(session.traceIndex - 1);
  } else if (action === 'trace-next') {
    stopBidirPlayback(); setBidirTraceIndex(session.traceIndex + 1);
  } else if (action === 'trace-play') {
    session.traceTimer ? (stopBidirPlayback(), renderBidirectionalPractice()) : startBidirPlayback();
  } else if (action === 'trace-reset') {
    stopBidirPlayback(); setBidirTraceIndex(0);
  } else if (action === 'trace-jump') {
    stopBidirPlayback(); setBidirTraceIndex(Number(target.dataset.index));
  } else if (action === 'trace-speed') {
    session.speed = Number(target.value) || 650;
  } else if (action === 'next-stage') {
    if (session.stage === 1 && !['start', 'compare', 'swap', 'finish'].every(key => session.visitedMilestones.has(key))) return;
    if (session.stage === 2 && session.stage3.substage !== 'done') return;
    if (session.stage === 3 && !(session.testResults.length === BIDIR_TEST_CASES.length && session.testResults.every(item => item.pass))) return;
    advanceBidirStage();
  } else if (action === 'cell') {
    const index = Number(target.dataset.index);
    const state = session.stage3;
    if (state.substage === 'pick-min' || state.substage === 'pick-max') state.pickedIndex = index;
    else if (state.substage === 'select-min' || state.substage === 'select-max') {
      if (state.pickedSwap.includes(index)) state.pickedSwap = state.pickedSwap.filter(item => item !== index);
      else if (state.pickedSwap.length < 2) state.pickedSwap.push(index);
    }
    state.feedback = '';
    renderBidirectionalPractice();
  } else if (action === 'confirm-extreme') {
    checkBidirExtreme();
  } else if (action === 'check-prediction') {
    checkBidirPrediction();
  } else if (action === 'perform-swap') {
    performBidirSwap();
  } else if (action === 'apply-repair') {
    applyBidirRepair();
  } else if (action === 'run-tests') {
    runBidirTests();
  } else if (action === 'check-reflection') {
    checkBidirReflection();
  } else if (action === 'finish') {
    finishBidirPractice();
  } else if (action === 'restart') {
    startBidirectionalPractice();
  } else if (action === 'back-setup') {
    showPracticeSetup();
  }
}

function handleBidirectionalPracticeChange(event) {
  const session = bidirectionalPracticeSession;
  if (!session) return;
  if (event.target.matches('[data-bidir-action="trace-speed"]')) {
    session.speed = Number(event.target.value) || 650;
    if (session.traceTimer) startBidirPlayback();
  }
  if (event.target.matches('[data-bidir-action="repair-choice"]')) {
    session.repairChoice = event.target.value;
    session.bugFixed = false;
    session.testResults = [];
  }
  if (event.target.matches('[data-bidir-action="repair-choice"]')) renderBidirectionalPractice();
}

function handleBidirectionalPracticeInput(event) {
  const session = bidirectionalPracticeSession;
  if (!session || !event.target.matches('[data-bidir-answer]')) return;
  session.answers[Number(event.target.dataset.bidirAnswer)] = event.target.value;
}

function initializeBidirectionalPractice() {
  const root = $('#practice-bidirectional-session');
  root.addEventListener('click', handleBidirectionalPracticeClick);
  root.addEventListener('change', handleBidirectionalPracticeChange);
  root.addEventListener('input', handleBidirectionalPracticeInput);
  $('#practice-start').addEventListener('click', event => {
    if ($('#practice-lesson-select').value !== 'selection') return;
    event.stopImmediatePropagation();
    startBidirectionalPractice();
  }, true);
  $('#practice-lesson-select').addEventListener('change', () => stopBidirectionalPractice());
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
