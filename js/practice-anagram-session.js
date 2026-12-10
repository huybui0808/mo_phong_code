let anagramPracticeSession = null;
let anagramPracticeFillTimer = null;

function startAnagramPractice() {
  stopBidirectionalPractice();
  for (const stop of [stopSelectionPractice, stopBubblePractice, stopInsertionPractice, stopBinaryPractice,
    stopLinearSearchPractice, stopArraySumPractice, stopReverseArrayPractice, stopTwoSumPractice,
    stopFrequencyPractice]) {
    if (typeof stop === 'function') stop();
  }
  if (typeof cancelPracticeTimer === 'function') cancelPracticeTimer();
  practiceSession = null;
  stopAnagramPractice();
  const input = { ...ANAGRAM_PRACTICE_DEFAULT_INPUT };
  anagramPracticeSession = {
    id: `${Date.now()}-${Math.random()}`,
    program: { lessonId: 'anagram', ...input, fill: {}, filledSource: null },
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
  $('#practice-bidirectional-session').classList.add('practice-anagram-session', 'practice-frequency-session');
  renderAnagramPractice();
  scrollSamplePracticeToTop();
}

function stopAnagramPractice() {
  if (anagramPracticeFillTimer) clearTimeout(anagramPracticeFillTimer);
  anagramPracticeFillTimer = null;
  anagramPracticeSession = null;
  const root = document.querySelector('#practice-bidirectional-session');
  root?.classList.remove('practice-anagram-session');
  root?.classList.remove('practice-frequency-session', 'is-dragging');
  document.querySelector('.anagram-drag-preview')?.remove();
}

function checkAnagramPracticeFill() {
  const session = anagramPracticeSession;
  if (!session || session.progress.stage !== 0) return;
  const state = session.interaction;
  const feedback = Object.fromEntries(ANAGRAM_PRACTICE_FILL_SLOTS.map(slot => {
    const piece = ANAGRAM_PRACTICE_FILL_BANK.find(item => item.id === session.program.fill[slot.id]);
    return [slot.id, Boolean(piece?.slots?.includes(slot.id))];
  }));
  const correct = Object.values(feedback).filter(Boolean).length;
  state.fillFeedback = feedback;
  state.fillReviewVisible = true;
  state.fillError = correct !== ANAGRAM_PRACTICE_FILL_SLOTS.length;
  state.fillMessage = state.fillError
    ? `${correct}/${ANAGRAM_PRACTICE_FILL_SLOTS.length} mảnh đúng. Mảnh sai sẽ quay lại khay; mảnh đúng được giữ nguyên.`
    : 'Đã ghép chương trình. Trace sẽ chỉ ra mỗi ký tự làm balance tăng hoặc giảm.';
  if (!state.fillError) {
    try {
      session.program.filledSource = buildAnagramPracticeSessionSource(session);
      const lessonSource = buildAnagramPracticeLessonSource(session.program);
      if (session.program.filledSource.join('\n') !== Array.from(lessonSource, String).join('\n')) {
        throw new Error('Code đã ghép chưa khớp nguyên văn với chương trình bài học.');
      }
      const result = runAnagramPracticeSource(session.program, session.program.filledSource, true);
      const branchEvents = buildAnagramPracticeBranchEvents(session);
      if (result.same !== true || result.events.length !== session.program.first.length + session.program.second.length
        || branchEvents.length !== result.events.length
        || result.trace.some(frame => frame.line < 0 || frame.line >= result.source.length)) {
        throw new Error('Trace phải xét đủ ký tự và giữ chương trình trong phạm vi nguồn.');
      }
      branchEvents.forEach((event, index) => {
        const expected = result.events[index];
        const expectedLine = expected.side === 'first' ? result.parsed.lines.firstLoop : result.parsed.lines.secondLoop;
        if (event.side !== expected.side || event.index !== expected.index || event.character !== expected.character || event.line !== expectedLine) {
          throw new Error('Checkpoint thật không khớp ký tự, thứ tự hoặc dòng C++ đang xét.');
        }
      });
      session.execution.result = result;
      session.execution.branchEvents = branchEvents;
      session.progress.completedStages[0] = true;
    } catch (error) {
      state.fillError = true;
      state.fillMessage = error.message;
    }
    renderAnagramPractice();
    return;
  }
  renderAnagramPractice();
  if (anagramPracticeFillTimer) clearTimeout(anagramPracticeFillTimer);
  const delay = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 2100;
  anagramPracticeFillTimer = setTimeout(() => {
    if (anagramPracticeSession !== session) return;
    for (const slot of ANAGRAM_PRACTICE_FILL_SLOTS) if (!feedback[slot.id]) delete session.program.fill[slot.id];
    state.fillFeedback = {};
    state.fillMessage = `${correct}/${ANAGRAM_PRACTICE_FILL_SLOTS.length} vị trí đúng. Đặt lại các mảnh sai.`;
    state.fillReviewVisible = false;
    anagramPracticeFillTimer = null;
    renderAnagramPractice();
  }, delay);
}

function assignAnagramPracticePiece(slotId, pieceId) {
  const session = anagramPracticeSession;
  if (!session || session.progress.stage !== 0 || !ANAGRAM_PRACTICE_FILL_SLOTS.some(slot => slot.id === slotId)
    || !ANAGRAM_PRACTICE_FILL_BANK.some(piece => piece.id === pieceId)) return;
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
  if (Object.keys(session.program.fill).length === ANAGRAM_PRACTICE_FILL_SLOTS.length) checkAnagramPracticeFill();
  else renderAnagramPractice();
}

function prepareAnagramDirectAction(session) {
  const input = { ...ANAGRAM_PRACTICE_CHALLENGE };
  const source = buildAnagramPracticeSource(input);
  const result = runAnagramPracticeSource(input, source, true);
  session.execution.challenge = result;
  session.interaction.action = {
    ...input, balance: { A: 0, B: 0 }, selected: { first: [], second: [] }, activeSide: 'first',
    done: false, same: null, feedback: null,
  };
}

function applyAnagramPracticeCharacter(side, index) {
  const session = anagramPracticeSession, action = session?.interaction.action;
  if (!session || session.progress.stage !== 2 || !action || action.done) return;
  const text = action[side], selected = action.selected[side];
  if (side !== action.activeSide || !text || !Number.isInteger(index) || index < 0 || index >= text.length || selected.includes(index)) return;
  const character = text[index], delta = side === 'first' ? 1 : -1;
  action.balance[character] += delta;
  selected.push(index);
  action.feedback = { good: true, message: `${side === 'first' ? '+' : '−'}1 balance[${character}] · ${side === 'first' ? 'chuỗi đầu' : 'chuỗi sau'}[${index}] đã được xử lý.` };
  if (selected.length === text.length && side === 'first') action.activeSide = 'second';
  else if (selected.length === text.length && side === 'second') {
    action.done = true;
    action.same = Object.values(action.balance).every(value => value === 0);
    action.feedback = action.same
      ? { good: true, message: 'Mọi số dư đều bằng 0; hai chuỗi có cùng số lần xuất hiện của từng ký tự.' }
      : { good: false, message: 'Còn số dư khác 0. Hãy xem lại các ký tự đã xử lý.' };
  }
  renderAnagramPractice();
}

function advanceAnagramPractice() {
  const session = anagramPracticeSession;
  if (!session) return;
  const stage = session.progress.stage, state = session.interaction;
  if (stage === 0 && session.progress.completedStages[0]) {
    session.progress.stage = 1;
    state.branchIndex = 0;
    state.branchSolved = false;
    state.branchResult = null;
  } else if (stage === 1 && state.branchSolved) {
    if (state.branchIndex < session.execution.branchEvents.length - 1) {
      state.branchIndex += 1;
      state.branchSolved = false;
      state.branchResult = null;
    } else {
      session.progress.completedStages[1] = true;
      session.progress.stage = 2;
      prepareAnagramDirectAction(session);
    }
  } else if (stage === 2 && state.action?.done && state.action.same) {
    session.progress.completedStages[2] = true;
    session.progress.stage = 3;
    prepareAnagramRepair(session);
  } else if (stage === 3 && session.assessment.repairValid
    && session.assessment.testResults.size === ANAGRAM_PRACTICE_TEST_CASES.length
    && [...session.assessment.testResults.values()].every(result => result.pass)) {
    session.progress.completedStages[3] = true;
    session.progress.stage = 4;
  }
  renderAnagramPractice();
  scrollSamplePracticeToTop();
}

function prepareAnagramPracticeSession() {
  const root = $('#practice-bidirectional-session');
  root.addEventListener('click', handleAnagramPracticeClick);
  root.addEventListener('input', handleAnagramPracticeInput);
  root.addEventListener('pointerdown', handleAnagramPracticePointerDown);
  root.addEventListener('pointermove', handleAnagramPracticePointerMove, { passive: false });
  root.addEventListener('pointerup', handleAnagramPracticePointerUp);
  root.addEventListener('pointercancel', () => {
    if (anagramPracticeSession) anagramPracticeSession.interaction.pointerDrag = null;
    root.classList.remove('is-dragging');
    document.querySelector('.anagram-drag-preview')?.remove();
  });
  document.addEventListener('click', event => {
    const navigation = event.target.closest('[data-view], [data-go]');
    const destination = navigation?.dataset.view || navigation?.dataset.go;
    if (anagramPracticeSession && destination && destination !== 'practice') {
      stopAnagramPractice();
      showPracticeSetup();
    }
  });
}

prepareAnagramPracticeSession();
