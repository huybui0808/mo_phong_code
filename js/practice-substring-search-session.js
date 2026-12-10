let substringSearchPracticeSession = null;
let substringSearchPracticeFillTimer = null;

function startSubstringSearchPractice() {
  stopBidirectionalPractice();
  for (const stop of [stopSelectionPractice, stopBubblePractice, stopInsertionPractice, stopBinaryPractice,
    stopLinearSearchPractice, stopArraySumPractice, stopReverseArrayPractice, stopTwoSumPractice,
    stopFrequencyPractice, stopAnagramPractice]) if (typeof stop === 'function') stop();
  if (typeof cancelPracticeTimer === 'function') cancelPracticeTimer();
  practiceSession = null;
  stopSubstringSearchPractice();
  substringSearchPracticeSession = {
    id: `${Date.now()}-${Math.random()}`,
    program: { lessonId: 'substring-search', ...SUBSTRING_SEARCH_PRACTICE_DEFAULT_INPUT, fill: {}, filledSource: null },
    execution: { result: null, branchEvents: [], challenge: null },
    interaction: {
      selectedPiece: null, selectedSlot: null, pointerDrag: null, suppressPieceClick: false,
      fillFeedback: {}, fillError: false, fillMessage: '', fillReviewVisible: false,
      branchIndex: 0, branchSolved: false, branchResult: null, action: null,
    },
    assessment: {
      repairSource: null, repairLineIndex: -1, repairLineValue: '', repairConfirmed: false,
      repairValid: false, repairError: false, repairFeedback: '', testResults: new Map(), testMessage: '', testError: false,

    },
    progress: { stage: 0, completedStages: Array(5).fill(false), completed: false },
  };
  document.body.classList.add('is-bidir-practice');
  $('#view-practice').classList.add('is-bidir-session');
  $('#practice-lab-feature').hidden = true;
  $('#practice-setup').hidden = true;
  $('#practice-session').hidden = true;
  $('#practice-result').hidden = true;
  $('#practice-bidirectional-session').hidden = false;
  $('#practice-bidirectional-session').classList.add('practice-substring-search-session', 'practice-frequency-session');
  renderSubstringSearchPractice();
  scrollSamplePracticeToTop();
}

function stopSubstringSearchPractice() {
  if (substringSearchPracticeFillTimer) clearTimeout(substringSearchPracticeFillTimer);
  substringSearchPracticeFillTimer = null;
  substringSearchPracticeSession = null;
  const root = document.querySelector('#practice-bidirectional-session');
  root?.classList.remove('practice-substring-search-session', 'is-dragging');
  document.querySelector('.substring-search-drag-preview')?.remove();
}

function checkSubstringSearchPracticeFill() {
  const session = substringSearchPracticeSession;
  if (!session || session.progress.stage !== 0) return;
  const state = session.interaction;
  const feedback = Object.fromEntries(SUBSTRING_SEARCH_PRACTICE_FILL_SLOTS.map(slot => {
    const piece = SUBSTRING_SEARCH_PRACTICE_FILL_BANK.find(item => item.id === session.program.fill[slot.id]);
    return [slot.id, Boolean(piece?.slots?.includes(slot.id))];
  }));
  const correct = Object.values(feedback).filter(Boolean).length;
  state.fillFeedback = feedback;
  state.fillReviewVisible = true;
  state.fillError = correct !== SUBSTRING_SEARCH_PRACTICE_FILL_SLOTS.length;
  state.fillMessage = state.fillError
    ? `${correct}/${SUBSTRING_SEARCH_PRACTICE_FILL_SLOTS.length} dòng đúng. Dòng sai sẽ về khay; dòng đúng được giữ.`
    : 'Chương trình đã ghép. Trace sẽ cho thấy cách so từng ký tự và trượt cửa sổ.';
  if (!state.fillError) {
    try {
      session.program.filledSource = buildSubstringSearchPracticeSessionSource(session);
      const lessonSource = buildSubstringSearchPracticeLessonSource(session.program);
      if (session.program.filledSource.join('\n') !== lessonSource.join('\n')) throw new Error('Code ghép chưa khớp nguyên văn với chương trình bài học.');
      const result = runSubstringSearchPracticeSource(session.program, session.program.filledSource, true);
      const branchEvents = buildSubstringSearchPracticeBranchEvents(session);
      if (result.found !== 1 || !branchEvents.length || branchEvents.some(event => event.line < 0 || event.line >= result.source.length)) {
        throw new Error('Trace không khớp với chương trình C++ của bài.');
      }
      session.execution.result = result;
      session.execution.branchEvents = branchEvents;
      session.progress.completedStages[0] = true;
    } catch (error) {
      state.fillError = true;
      state.fillMessage = error.message;
    }
    renderSubstringSearchPractice();
    return;
  }
  renderSubstringSearchPractice();
  if (substringSearchPracticeFillTimer) clearTimeout(substringSearchPracticeFillTimer);
  const delay = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 2000;
  substringSearchPracticeFillTimer = setTimeout(() => {
    if (substringSearchPracticeSession !== session) return;
    for (const slot of SUBSTRING_SEARCH_PRACTICE_FILL_SLOTS) if (!feedback[slot.id]) delete session.program.fill[slot.id];
    state.fillFeedback = {};
    state.fillMessage = `${correct}/${SUBSTRING_SEARCH_PRACTICE_FILL_SLOTS.length} dòng đúng. Ghép lại vị trí sai.`;
    state.fillReviewVisible = false;
    substringSearchPracticeFillTimer = null;
    renderSubstringSearchPractice();
  }, delay);
}

function assignSubstringSearchPracticePiece(slotId, pieceId) {
  const session = substringSearchPracticeSession;
  if (!session || session.progress.stage !== 0 || !SUBSTRING_SEARCH_PRACTICE_FILL_SLOTS.some(slot => slot.id === slotId)
    || !SUBSTRING_SEARCH_PRACTICE_FILL_BANK.some(piece => piece.id === pieceId)) return;
  for (const [oldSlot, oldPiece] of Object.entries(session.program.fill)) if (oldPiece === pieceId && oldSlot !== slotId) delete session.program.fill[oldSlot];
  session.program.fill[slotId] = pieceId;
  const state = session.interaction;
  state.selectedPiece = null; state.selectedSlot = null; state.fillReviewVisible = false;
  state.fillFeedback = {}; state.fillError = false;
  if (Object.keys(session.program.fill).length === SUBSTRING_SEARCH_PRACTICE_FILL_SLOTS.length) checkSubstringSearchPracticeFill();
  else renderSubstringSearchPractice();
}

function prepareSubstringSearchDirectAction(session) {
  const input = { ...SUBSTRING_SEARCH_PRACTICE_CHALLENGE };
  session.execution.challenge = runSubstringSearchPracticeSource(input, buildSubstringSearchPracticeSource(input), true);
  session.interaction.action = {
    ...input, start: 0, j: 0, comparisons: [], needsSlide: false, done: false, found: null, feedback: null,
  };
}

function answerSubstringSearchWindow(choice) {
  const session = substringSearchPracticeSession, action = session?.interaction.action;
  if (!session || session.progress.stage !== 2 || !action || action.done || action.needsSlide) return;
  const textCharacter = action.text[action.start + action.j], patternCharacter = action.pattern[action.j];
  const equal = textCharacter === patternCharacter, good = choice === (equal ? 'match' : 'different');
  if (!good) {
    action.feedback = { good: false, message: 'Đọc hai ký tự đang viền rồi thử lại.' };
    renderSubstringSearchPractice();
    return;
  }
  action.comparisons.push({ start: action.start, j: action.j, textCharacter, patternCharacter, equal });
  if (equal) {
    action.j += 1;
    if (action.j === action.pattern.length) {
      action.done = true; action.found = action.start;
      action.feedback = { good: true, message: `Đã khớp toàn bộ mẫu tại chỉ số ${action.found}.` };
    } else action.feedback = { good: true, message: 'Khớp. Sang ký tự kế tiếp của pattern trong cùng cửa sổ.' };
  } else {
    action.needsSlide = true;
    action.feedback = { good: true, message: `Cửa sổ tại ${action.start} sai. Trượt sang vị trí kế tiếp; j sẽ trở về 0.` };
  }
  renderSubstringSearchPractice();
}

function slideSubstringSearchWindow() {
  const action = substringSearchPracticeSession?.interaction.action;
  if (!action || !action.needsSlide || action.done) return;
  action.start += 1; action.j = 0; action.needsSlide = false; action.feedback = null;
  if (action.start + action.pattern.length > action.text.length) {
    action.done = true; action.found = -1;
    action.feedback = { good: true, message: 'Đã hết cửa sổ đủ dài. Không tìm thấy pattern.' };
  }
  renderSubstringSearchPractice();
}

function advanceSubstringSearchPractice() {
  const session = substringSearchPracticeSession;
  if (!session) return;
  const stage = session.progress.stage, state = session.interaction;
  if (stage === 0 && session.progress.completedStages[0]) {
    session.progress.stage = 1; state.branchIndex = 0; state.branchSolved = false; state.branchResult = null;
  } else if (stage === 1 && state.branchSolved) {
    if (state.branchIndex < session.execution.branchEvents.length - 1) {
      state.branchIndex += 1; state.branchSolved = false; state.branchResult = null;
    } else {
      session.progress.completedStages[1] = true; session.progress.stage = 2;
      prepareSubstringSearchDirectAction(session);
    }
  } else if (stage === 2 && state.action?.done && state.action.found !== null) {
    session.progress.completedStages[2] = true; session.progress.stage = 3;
    prepareSubstringSearchRepair(session);
  } else if (stage === 3 && session.assessment.repairValid
    && session.assessment.testResults.size === SUBSTRING_SEARCH_PRACTICE_TEST_CASES.length
    && [...session.assessment.testResults.values()].every(result => result.pass)) {
    session.progress.completedStages[3] = true; session.progress.stage = 4;
  }
  renderSubstringSearchPractice();
  scrollSamplePracticeToTop();
}

function prepareSubstringSearchPracticeSession() {
  const root = $('#practice-bidirectional-session');
  root.addEventListener('click', handleSubstringSearchPracticeClick);
  root.addEventListener('input', handleSubstringSearchPracticeInput);
  root.addEventListener('pointerdown', handleSubstringSearchPracticePointerDown);
  root.addEventListener('pointermove', handleSubstringSearchPracticePointerMove, { passive: false });
  root.addEventListener('pointerup', handleSubstringSearchPracticePointerUp);
  root.addEventListener('pointercancel', () => {
    if (substringSearchPracticeSession) substringSearchPracticeSession.interaction.pointerDrag = null;
    root.classList.remove('is-dragging'); document.querySelector('.substring-search-drag-preview')?.remove();
  });
  document.addEventListener('click', event => {
    const navigation = event.target.closest('[data-view], [data-go]');
    const destination = navigation?.dataset.view || navigation?.dataset.go;
    if (substringSearchPracticeSession && destination && destination !== 'practice') {
      stopSubstringSearchPractice(); showPracticeSetup();
    }
  });
}

prepareSubstringSearchPracticeSession();
