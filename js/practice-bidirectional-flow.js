function buildBidirExecutionFromProgram(session) {
  const result = runBidirectionalSort(session.program.input, session.program.filledSource, true);
  session.execution.result = result;
  session.execution.trace = result.trace;
  session.execution.summary = result;
  session.execution.current = result.trace[0];
  session.execution.interactiveEvents = [];
}

function prepareBidirCheckpoint(session) {
  const checkpointIndex = session.execution.trace.findIndex(frame => frame.phase === 'outer-check' && frame.left === 1);
  if (checkpointIndex < 0) throw new Error('Trace không có checkpoint bắt đầu ở lượt thứ hai.');
  const frame = session.execution.trace[checkpointIndex];
  session.execution.current = {
    ...frame,
    arr: [...frame.arr],
    ids: [...frame.ids],
    minIndex: null,
    maxIndex: null,
    minValue: null,
    maxValue: null,
    k: null,
    fixedPositions: [...frame.fixedPositions],
  };
  session.interaction.checkpointIndex = checkpointIndex;
  session.interaction.substage = 'pick-min';
  session.interaction.pickedIndex = null;
  session.interaction.pickedSwap = [];
  session.interaction.prediction = { left: '', right: '' };
  session.interaction.feedback = null;
  session.interaction.actionHistory = [];
}

function prepareBidirRepair(session) {
  const buggySource = buildBidirectionalBugSource(session.program.filledSource);
  const parsed = parseBidirectionalSource(buggySource);
  session.assessment.repairSource = buggySource;
  session.assessment.repairLineIndices = [parsed.lines.scan, parsed.lines.maxUpdate];
  session.assessment.repairLineValues = Object.fromEntries(session.assessment.repairLineIndices.map(index => [index, buggySource[index].trim()]));
  session.assessment.repairConfirmedLines = {};
  session.assessment.repairValid = false;
  session.assessment.repairFeedback = null;
  session.assessment.repairError = null;
  session.assessment.testResults.clear();
  session.assessment.testMessage = '';
  session.assessment.testError = false;
}

function advanceBidirStage() {
  const session = bidirectionalPracticeSession;
  if (!session || session.progress.stage >= 4) return;
  const stage = session.progress.stage;
  if (stage === 0) {
    if (!session.progress.completedStages[0] || !session.program.filledSource) return;
    try {
      buildBidirExecutionFromProgram(session);
      prepareBidirBranchGame(session);
      session.progress.stage = 1;
    } catch (error) {
      session.interaction.fillChecked = true;
      session.interaction.fillFeedback = { program: { correct: false, message: error.message } };
    }
  } else if (stage === 1) {
    if (!session.interaction.branch?.finished) return;
    completeBidirStage(1);
    prepareBidirCheckpoint(session);
    session.progress.stage = 2;
  } else if (stage === 2) {
    if (session.interaction.substage !== 'done') return;
    completeBidirStage(2);
    prepareBidirRepair(session);
    session.progress.stage = 3;
  } else if (stage === 3) {
    const allPassed = BIDIR_TEST_CASES.every(test => session.assessment.testResults.get(test.id)?.pass);
    if (!allPassed) return;
    completeBidirStage(3);
    session.progress.stage = 4;
  }
  renderBidirectionalPractice();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function checkBidirFill() {
  const session = bidirectionalPracticeSession;
  const results = {};
  let correctCount = 0;
  for (const slot of BIDIR_FILL_SLOTS) {
    const piece = BIDIR_FILL_BANK.find(item => item.id === session.program.fill[slot.id]);
    const correct = Boolean(piece?.slots?.includes(slot.id));
    if (correct) correctCount += 1;
    results[slot.id] = {
      correct,
      message: correct
        ? slot.why
        : `Mảnh phù hợp là “${slot.answer}”. ${slot.why}`,
    };
  }
  session.interaction.fillChecked = true;
  session.interaction.fillFeedback = results;
  session.interaction.fillReviewVisible = false;
  if (correctCount !== BIDIR_FILL_SLOTS.length) {
    session.progress.completedStages[0] = false;
    revealBidirFillReview(session, results);
    const delay = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 80 : 2200;
    setTimeout(() => {
      if (bidirectionalPracticeSession !== session || session.interaction.fillFeedback !== results) return;
      for (const slot of BIDIR_FILL_SLOTS) if (!results[slot.id].correct) delete session.program.fill[slot.id];
      renderBidirectionalPractice();
    }, delay);
    return;
  }
  try {
    const source = buildBidirectionalSource(session.program.input, session.program.fill);
    parseBidirectionalSource(source);
    session.program.filledSource = source;
    session.progress.completedStages[0] = true;
  } catch (error) {
    session.progress.completedStages[0] = false;
    session.interaction.fillFeedback.program = { correct: false, message: error.message };
  }
  revealBidirFillReview(session, results);
}

function revealBidirFillReview(session, results) {
  if (bidirectionalPracticeSession !== session || session.progress.stage !== 0 || session.interaction.fillFeedback !== results) return;
  session.interaction.fillReviewVisible = true;
  renderBidirectionalPractice();
  const root = document.querySelector('#practice-bidirectional-session');
  const card = root?.querySelector('.bidir-fill-bank-card');
  if (!card) return;
  card.querySelector('.bidir-fill-front').inert = true;
  card.querySelector('.bidir-fill-back').inert = false;
  void card.offsetWidth;
  card.classList.add('is-flipped');
}

function assignBidirCodePiece(slotId, pieceId) {
  const session = bidirectionalPracticeSession;
  const slot = BIDIR_FILL_SLOTS.find(item => item.id === slotId);
  const piece = BIDIR_FILL_BANK.find(item => item.id === pieceId);
  if (!slot || !piece) return;
  session.program.fill[slotId] = pieceId;
  session.program.filledSource = null;
  session.interaction.selectedSlot = null;
  session.interaction.selectedPiece = null;
  session.interaction.fillChecked = false;
  session.interaction.fillFeedback = null;
  session.interaction.fillReviewVisible = false;
  session.progress.completedStages[0] = false;
}

function findBidirExtremes(values, left, right) {
  let minIndex = left;
  let maxIndex = left;
  for (let index = left + 1; index <= right; index += 1) {
    if (values[index] < values[minIndex]) minIndex = index;
    if (values[index] > values[maxIndex]) maxIndex = index;
  }
  return { minIndex, maxIndex };
}

function checkBidirExtreme() {
  const session = bidirectionalPracticeSession;
  const state = session.execution.current;
  const action = session.interaction;
  if (!Number.isInteger(action.pickedIndex)) return;
  const expected = findBidirExtremes(state.arr, state.left, state.right);
  const seekingMin = action.substage === 'pick-min';
  const expectedIndex = seekingMin ? expected.minIndex : expected.maxIndex;
  const picked = action.pickedIndex;
  if (picked !== expectedIndex) {
    const operator = seekingMin ? '<' : '>';
    const relation = seekingMin ? 'lớn hơn' : 'nhỏ hơn';
    action.feedback = {
      kind: 'is-error',
      title: 'Còn một giá trị cần đối chiếu',
      message: `a[${picked}] = ${state.arr[picked]} ${relation} giá trị cực trị a[${expectedIndex}] = ${state.arr[expectedIndex]}; trong đoạn [${state.left}, ${state.right}], điều kiện ${operator} vẫn cần được kiểm tra. Hãy thử ô khác.`,
    };
    action.hintIndex = expectedIndex;
    renderBidirectionalPractice();
    return;
  }
  action.feedback = {
    kind: 'is-good',
    title: `Đã tìm đúng ${seekingMin ? 'min' : 'max'}`,
    message: `a[${picked}] = ${state.arr[picked]} là ${seekingMin ? 'nhỏ nhất' : 'lớn nhất'} trong đoạn chưa xếp.`,
  };
  action.hintIndex = null;
  if (seekingMin) {
    state.minIndex = picked;
    state.minValue = state.arr[picked];
    action.substage = 'pick-max';
  } else {
    state.maxIndex = picked;
    state.maxValue = state.arr[picked];
    action.substage = 'predict';
  }
  action.pickedIndex = null;
  renderBidirectionalPractice();
}

function checkBidirPrediction() {
  const session = bidirectionalPracticeSession;
  const action = session.interaction;
  const state = session.execution.current;
  const leftInput = document.querySelector('[data-bidir-prediction="left"]')?.value.trim() ?? '';
  const rightInput = document.querySelector('[data-bidir-prediction="right"]')?.value.trim() ?? '';
  action.prediction = { left: leftInput, right: rightInput };
  const leftValue = Number(leftInput);
  const rightValue = Number(rightInput);
  const expectedLeft = state.arr[state.minIndex];
  const expectedRight = state.arr[state.maxIndex];
  if (!leftInput || !rightInput || leftValue !== expectedLeft || rightValue !== expectedRight) {
    action.feedback = {
      kind: 'is-error', title: 'Hãy kiểm tra cả hai đầu',
      message: `Min được tìm ở a[${state.minIndex}] và max ở a[${state.maxIndex}]. Dự đoán giá trị sẽ tới a[${state.left}] và a[${state.right}] rồi thử lại.`,
    };
  } else {
    action.substage = 'select-min';
    action.feedback = { kind: 'is-good', title: 'Dự đoán khớp với hai vị trí đã chọn', message: 'Giờ hãy tự chọn cặp ô của swap thứ nhất.' };
  }
  renderBidirectionalPractice();
}

function captureBidirItemPositions() {
  return new Map([...document.querySelectorAll('.bidir-action-array [data-item-id]')].map(element => [
    element.dataset.itemId, element.getBoundingClientRect(),
  ]));
}

function animateBidirItemMoves(previousPositions) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  requestAnimationFrame(() => {
    for (const element of document.querySelectorAll('.bidir-action-array [data-item-id]')) {
      const previous = previousPositions.get(element.dataset.itemId);
      if (!previous || typeof element.animate !== 'function') continue;
      const current = element.getBoundingClientRect();
      const x = previous.left - current.left;
      const y = previous.top - current.top;
      if (Math.abs(x) < 1 && Math.abs(y) < 1) continue;
      element.animate([
        { transform: `translate(${x}px, ${y}px)` },
        { transform: 'translate(0, 0)' },
      ], { duration: 420, easing: 'cubic-bezier(.2,.75,.25,1)' });
    }
  });
}

function performBidirSwap() {
  const session = bidirectionalPracticeSession;
  const state = session.execution.current;
  const action = session.interaction;
  const isMinSwap = action.substage === 'select-min';
  const targetIndices = isMinSwap ? [state.left, state.minIndex] : [state.right, state.maxIndex];
  if (action.pickedSwap.length !== 2 || !targetIndices.every(index => action.pickedSwap.includes(index))) {
    action.feedback = { kind: 'is-error', title: 'Chưa đúng cặp swap', message: `Cần chọn đúng a[${targetIndices[0]}] và a[${targetIndices[1]}].` };
    renderBidirectionalPractice();
    return;
  }
  const oldPositions = captureBidirItemPositions();
  const [first, second] = targetIndices;
  const minIndexBeforeSwap = state.minIndex;
  const maxWasAtLeft = isMinSwap && state.maxIndex === state.left;
  const before = [...state.arr];
  const beforeIds = [...state.ids];
  [state.arr[first], state.arr[second]] = [state.arr[second], state.arr[first]];
  [state.ids[first], state.ids[second]] = [state.ids[second], state.ids[first]];
  state.swapCalls = (state.swapCalls || 0) + 1;
  if (first !== second) state.exchanges = (state.exchanges || 0) + 1;
  let explanation;
  if (isMinSwap) {
    state.minIndex = state.left;
    if (maxWasAtLeft) state.maxIndex = minIndexBeforeSwap;
    action.substage = 'select-max';
    explanation = maxWasAtLeft
      ? 'Sau swap, max ở left cũ đã chuyển sang vị trí minIndex; chỉ số max được cập nhật theo phần tử.'
      : 'Min đã về đầu đoạn; maxIndex vẫn trỏ đúng phần tử cực đại.';
  } else {
    state.maxIndex = state.right;
    action.substage = 'done';
    state.rounds = (state.rounds || 0) + 1;
    state.fixedPositions = [...new Set([...(state.fixedPositions || []), state.left, state.right])].sort((a, b) => a - b);
    explanation = 'Min ở đầu trái và max ở cuối phải; hai biên của lượt này đã cố định.';
  }
  state.minValue = state.arr[state.minIndex];
  state.maxValue = state.arr[state.maxIndex];
  const event = { kind: isMinSwap ? 'swap-min' : 'swap-max', before, beforeIds, after: [...state.arr], afterIds: [...state.ids],
    indices: targetIndices, explanation, maxAdjusted: maxWasAtLeft };
  action.actionHistory.push(event);
  session.execution.interactiveEvents.push(event);
  action.pickedSwap = [];
  action.feedback = { kind: 'is-good', title: isMinSwap ? 'Swap thứ nhất đã chạy' : 'Swap thứ hai đã chạy', message: explanation };
  renderBidirectionalPractice();
  animateBidirItemMoves(oldPositions);
}

function buildBidirRepairCandidate(session) {
  const candidate = [...session.assessment.repairSource];
  for (const index of session.assessment.repairLineIndices) {
    const indent = session.program.filledSource[index].match(/^ */)[0];
    candidate[index] = indent + session.assessment.repairLineValues[index].trim();
  }
  return candidate;
}

function checkBidirRepair() {
  const session = bidirectionalPracticeSession;
  const assessment = session.assessment;
  const candidate = buildBidirRepairCandidate(session);
  try {
    const parsed = parseBidirectionalSource(candidate);
    assessment.repairSource = candidate;
    assessment.repairValid = true;
    assessment.repairConfirmedLines = {
      [assessment.repairLineIndices[0]]: parsed.scanStart === 'left+1',
      [assessment.repairLineIndices[1]]: parsed.max.target === 'maxIndex',
    };
    const correctCount = Object.values(assessment.repairConfirmedLines).filter(Boolean).length;
    assessment.repairError = correctCount !== assessment.repairLineIndices.length;
    assessment.repairFeedback = correctCount === assessment.repairLineIndices.length
      ? 'Hai dòng đã sửa đúng. Hãy chạy các ca bên cạnh để kiểm chứng chương trình.'
      : `${correctCount}/2 dòng đúng. ${parsed.scanStart !== 'left+1' ? 'Vòng quét còn bỏ sót ô sát left. ' : ''}${parsed.max.target !== 'maxIndex' ? 'Nhánh tìm max còn cập nhật nhầm chỉ số.' : ''}`;
    assessment.testResults.clear();
    assessment.testMessage = '';
    assessment.testError = false;
  } catch (error) {
    assessment.repairValid = false;
    assessment.repairError = true;
    assessment.repairConfirmedLines = {};
    assessment.repairFeedback = `${error.message} Hãy giữ cấu trúc vòng for và câu lệnh gán chỉ số từ k.`;
    assessment.testResults.clear();
    assessment.testMessage = '';
  }
  renderBidirectionalPractice();
}

function runBidirTests() {
  const session = bidirectionalPracticeSession;
  const assessment = session.assessment;
  if (!assessment.repairValid || !assessment.selectedTestIds.size) return;
  const source = buildBidirRepairCandidate(session);
  let passed = 0;
  for (const test of BIDIR_TEST_CASES.filter(item => assessment.selectedTestIds.has(item.id))) {
    try {
      const result = runBidirectionalSort(test.values, source);
      const classic = runClassicSelectionSort(test.values);
      const expected = [...test.values].sort((a, b) => a - b);
      const sameItems = [...result.values].sort((a, b) => a - b).join(',') === expected.join(',');
      const pass = result.values.join(',') === expected.join(',') && sameItems;
      const item = {
        id: test.id, name: test.name, input: [...test.values], output: result.values,
        expected, pass, stats: {
          bidirComparisons: result.comparisons, classicComparisons: classic.comparisons,
          bidirMinUpdates: result.minUpdates, bidirMaxUpdates: result.maxUpdates,
          bidirExchanges: result.exchanges, classicExchanges: classic.exchanges,
          bidirSwapCalls: result.swapCalls, classicSwapCalls: classic.swapCalls,
        },
      };
      assessment.testResults.set(test.id, item);
      if (pass) passed += 1;
    } catch (error) {
      assessment.testResults.set(test.id, { id: test.id, name: test.name, input: [...test.values], output: [], pass: false, error: error.message });
    }
  }
  const selected = assessment.selectedTestIds.size;
  const allPassed = BIDIR_TEST_CASES.every(test => assessment.testResults.get(test.id)?.pass);
  assessment.testMessage = `${passed}/${selected} ca vừa chạy đạt.${allPassed ? ' Đã chạy đủ bộ 9 ca.' : ' Còn ca chưa chạy hoặc cần sửa code.'}`;
  assessment.testError = passed !== selected;
  if (allPassed) completeBidirStage(3);
  renderBidirectionalPractice();
}

function finishBidirPractice() {
  const session = bidirectionalPracticeSession;
  if (!session?.assessment.finalChallenge?.solved) return;
  session.progress.completed = true;
  completeBidirStage(4);
  const key = 'selection:bidirectional-practice-v3';
  const store = practiceStorageRead();
  const old = store[key] || {};
  store[key] = {
    attempts: (Number(old.attempts) || 0) + 1,
    finalChallengePassed: true,
    lastComparisons: session.execution.summary.comparisons,
    lastExchanges: session.execution.summary.exchanges,
    testsPassed: [...session.assessment.testResults.values()].filter(result => result.pass).length,
  };
  practiceStorageWrite(store);
  renderBidirectionalPractice();
  focusPracticeCompletion();
}

function captureFillSlot(session, slotId, pieceId) {
  const used = BIDIR_FILL_SLOTS.filter(slot => session.program.fill[slot.id] === pieceId && slot.id !== slotId);
  const piece = BIDIR_FILL_BANK.find(item => item.id === pieceId);
  if (!piece || (used.length && !piece.slots?.length)) return;
  assignBidirCodePiece(slotId, pieceId);
  if (Object.keys(session.program.fill).length === BIDIR_FILL_SLOTS.length) {
    queueMicrotask(() => {
      if (bidirectionalPracticeSession === session && session.progress.stage === 0) checkBidirFill();
    });
  }
}
