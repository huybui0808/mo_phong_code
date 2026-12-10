let frequencyPracticeSession = null;
let frequencyPracticeFillTimer = null;

function startFrequencyPractice(lessonId = 'frequency') {
  stopBidirectionalPractice();
  for (const stop of [stopSelectionPractice, stopBubblePractice, stopInsertionPractice, stopBinaryPractice,
    stopLinearSearchPractice, stopArraySumPractice, stopReverseArrayPractice, stopTwoSumPractice]) {
    if (typeof stop === 'function') stop();
  }
  if (typeof cancelPracticeTimer === 'function') cancelPracticeTimer();
  practiceSession = null;
  stopFrequencyPractice();
  const isCharacter = lessonId === 'char-frequency';
  const input = isCharacter ? { ...CHAR_FREQUENCY_PRACTICE_DEFAULT_INPUT } : [...FREQUENCY_PRACTICE_DEFAULT_INPUT];
  frequencyPracticeSession = {
    program: {
      lessonId,
      values: isCharacter ? [] : input.slice(0, -1),
      text: isCharacter ? input.text : '',
      target: isCharacter ? input.target : input.at(-1),
      fill: {}, filledSource: null,
    },
    execution: { result: null, compareEvents: [], challenge: null },
    interaction: {
      selectedPiece: null, selectedSlot: null, pointerDrag: null, suppressPieceClick: false,
      fillFeedback: {}, fillError: false, fillMessage: '', fillReviewVisible: false,
      branchIndex: 0, branchSolved: false, branchResult: null, action: null,
    },
    assessment: {
      repairSource: null, repairLineIndices: [], repairLineValues: {}, repairConfirmedLines: {},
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
  $('#practice-bidirectional-session').classList.add('practice-frequency-session');
  renderFrequencyPractice();
  scrollSamplePracticeToTop();
}

function stopFrequencyPractice() {
  if (frequencyPracticeFillTimer) clearTimeout(frequencyPracticeFillTimer);
  frequencyPracticeFillTimer = null;
  frequencyPracticeSession = null;
  const root = document.querySelector('#practice-bidirectional-session');
  root?.classList.remove('practice-frequency-session', 'is-dragging');
  document.querySelector('.frequency-drag-preview')?.remove();
}

function checkFrequencyPracticeFill() {
  const session = frequencyPracticeSession;
  if (!session || session.progress.stage !== 0) return;
  const state = session.interaction;
  const slots = frequencyPracticeSlots(session), bank = frequencyPracticeBank(session);
  const feedback = Object.fromEntries(slots.map(slot => {
    const piece = bank.find(item => item.id === session.program.fill[slot.id]);
    return [slot.id, Boolean(piece?.slots?.includes(slot.id))];
  }));
  const correct = Object.values(feedback).filter(Boolean).length;
  state.fillFeedback = feedback;
  state.fillReviewVisible = true;
  state.fillError = correct !== slots.length;
  state.fillMessage = state.fillError
    ? `${correct}/${slots.length} mảnh đúng. Mảnh sai sẽ rơi về khay; các mảnh đúng vẫn giữ chỗ.`
    : 'Đã nối đủ chương trình. Trace sẽ lần lượt kiểm tra điều kiện với từng phần tử.';
  if (!state.fillError) {
    try {
      session.program.filledSource = buildFrequencyPracticeSessionSource(session);
      const lessonProgram = isCharacterFrequencyPractice(session)
        ? buildLessonProgram('char-frequency', []).lines
        : buildLessonProgram('frequency', frequencyPracticeInput(session.program.values, session.program.target)).lines;
      if (lessonProgram.join('\n') !== session.program.filledSource.join('\n')) throw new Error('Code thực hành chưa khớp chương trình đầy đủ của bài học.');
      session.execution.result = runFrequencyPracticeSessionSource(session, session.program, session.program.filledSource, true);
      session.execution.compareEvents = buildFrequencyPracticeBranchEvents(session);
      const items = frequencyPracticeItems(session);
      if (session.execution.result.count !== items.filter(value => value === session.program.target).length
        || session.execution.compareEvents.length !== items.length
        || session.execution.result.trace.some(frame => frame.line < 0 || frame.line >= session.execution.result.source.length)) {
        throw new Error('Trace chưa xét đủ phần tử hoặc count chưa khớp dữ liệu mẫu.');
      }
      if (session.execution.compareEvents.some(frame => frame.line !== session.execution.result.parsed.lines.condition)) {
        throw new Error('Trace điều kiện không khớp dòng C++ đang xét.');
      }
      session.progress.completedStages[0] = true;
    } catch (error) {
      state.fillError = true;
      state.fillMessage = error.message;
    }
    renderFrequencyPractice();
    return;
  }
  renderFrequencyPractice();
  if (frequencyPracticeFillTimer) clearTimeout(frequencyPracticeFillTimer);
  const delay = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 2100;
  frequencyPracticeFillTimer = setTimeout(() => {
    if (frequencyPracticeSession !== session) return;
    for (const slot of slots) if (!feedback[slot.id]) delete session.program.fill[slot.id];
    state.fillFeedback = {};
    state.fillMessage = `${correct}/${slots.length} vị trí đúng. Đặt lại code ở vị trí sai.`;
    state.fillReviewVisible = false;
    frequencyPracticeFillTimer = null;
    renderFrequencyPractice();
  }, delay);
}

function assignFrequencyPracticePiece(slotId, pieceId) {
  const session = frequencyPracticeSession;
  const slots = frequencyPracticeSlots(session), bank = frequencyPracticeBank(session);
  if (!session || session.progress.stage !== 0 || !slots.some(slot => slot.id === slotId)) return;
  if (!bank.some(piece => piece.id === pieceId)) return;
  for (const [existingSlot, existingPiece] of Object.entries(session.program.fill)) {
    if (existingPiece === pieceId && existingSlot !== slotId) delete session.program.fill[existingSlot];
  }
  session.program.fill[slotId] = pieceId;
  const state = session.interaction;
  state.selectedPiece = null;
  state.selectedSlot = null;
  state.fillReviewVisible = false;
  state.fillFeedback = {};
  state.fillError = false;
  if (Object.keys(session.program.fill).length === slots.length) checkFrequencyPracticeFill();
  else renderFrequencyPractice();
}

function prepareFrequencyDirectCount(session) {
  const characterMode = isCharacterFrequencyPractice(session);
  const challenge = characterMode ? CHAR_FREQUENCY_PRACTICE_CHALLENGE : FREQUENCY_PRACTICE_CHALLENGE;
  const input = characterMode
    ? { ...challenge, values: [...challenge.text] }
    : { ...challenge };
  const result = runFrequencyPracticeSessionSource(session, input);
  session.execution.challenge = result;
  session.interaction.action = {
    values: [...result.values], text: characterMode ? challenge.text : '', target: challenge.target,
    expectedTotal: result.values.filter(value => value === challenge.target).length,
    selected: [], wrongIndex: null, done: false, feedback: null,
  };
}

function advanceFrequencyPractice() {
  const session = frequencyPracticeSession;
  if (!session) return;
  const stage = session.progress.stage, state = session.interaction;
  if (stage === 0 && session.progress.completedStages[0]) {
    session.progress.stage = 1;
    state.branchIndex = 0;
    state.branchSolved = false;
    state.branchResult = null;
  } else if (stage === 1 && state.branchSolved) {
    if (state.branchIndex < session.execution.compareEvents.length - 1) {
      state.branchIndex += 1;
      state.branchSolved = false;
      state.branchResult = null;
    } else {
      session.progress.completedStages[1] = true;
      session.progress.stage = 2;
      prepareFrequencyDirectCount(session);
    }
  } else if (stage === 2 && state.action?.done) {
    session.progress.completedStages[2] = true;
    session.progress.stage = 3;
    prepareFrequencyRepair(session);
  } else if (stage === 3 && session.assessment.repairValid
    && session.assessment.testResults.size === frequencyPracticeTests(session).length
    && [...session.assessment.testResults.values()].every(result => result.pass)) {
    session.progress.completedStages[3] = true;
    session.progress.stage = 4;
  }
  renderFrequencyPractice();
  scrollSamplePracticeToTop();
}

function prepareFrequencyPracticeSession() {
  const root = $('#practice-bidirectional-session');
  root.addEventListener('click', handleFrequencyPracticeClick);
  root.addEventListener('input', handleFrequencyPracticeInput);
  root.addEventListener('pointerdown', handleFrequencyPracticePointerDown);
  root.addEventListener('pointermove', handleFrequencyPracticePointerMove, { passive: false });
  root.addEventListener('pointerup', handleFrequencyPracticePointerUp);
  root.addEventListener('pointercancel', () => {
    if (frequencyPracticeSession) frequencyPracticeSession.interaction.pointerDrag = null;
    root.classList.remove('is-dragging');
    document.querySelector('.frequency-drag-preview')?.remove();
  });
  document.addEventListener('click', event => {
    const navigation = event.target.closest('[data-view], [data-go]');
    const destination = navigation?.dataset.view || navigation?.dataset.go;
    if (frequencyPracticeSession && destination && destination !== 'practice') {
      stopFrequencyPractice();
      showPracticeSetup();
    }
  });
}

prepareFrequencyPracticeSession();
