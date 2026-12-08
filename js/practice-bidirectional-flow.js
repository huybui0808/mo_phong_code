function setBidirTraceIndex(index) {
  const session = bidirectionalPracticeSession;
  if (!session) return;
  session.traceIndex = Math.max(0, Math.min(session.trace.length - 1, index));
  renderBidirectionalPractice();
  document.querySelector('.bidir-log-row[aria-current="step"]')?.scrollIntoView({ block: 'nearest' });
}

function stopBidirPlayback() {
  const session = bidirectionalPracticeSession;
  if (!session?.traceTimer) return;
  clearInterval(session.traceTimer);
  session.traceTimer = null;
}

function startBidirPlayback() {
  const session = bidirectionalPracticeSession;
  if (!session || session.stage !== 1) return;
  stopBidirPlayback();
  session.traceTimer = setInterval(() => {
    if (!bidirectionalPracticeSession || session.traceIndex >= session.trace.length - 1) {
      stopBidirPlayback();
      renderBidirectionalPractice();
      return;
    }
    session.traceIndex += 1;
    renderBidirectionalPractice();
  }, session.speed);
  renderBidirectionalPractice();
}

function advanceBidirStage() {
  const session = bidirectionalPracticeSession;
  if (!session || session.stage >= 4) return;
  stopBidirPlayback();
  session.stage += 1;
  renderBidirectionalPractice();
}

function checkBidirFill() {
  const session = bidirectionalPracticeSession;
  session.fillChecked = true;
  const correct = BIDIR_FILL_SLOTS.every(slot => BIDIR_FILL_BANK.find(piece => piece.id === session.fill[slot.id])?.slot === slot.id);
  if (correct) advanceBidirStage();
  else renderBidirectionalPractice();
}

function assignBidirCodePiece(slotId, pieceId) {
  const session = bidirectionalPracticeSession;
  const usedElsewhere = Object.entries(session.fill).some(([slot, id]) => id === pieceId && slot !== slotId);
  if (usedElsewhere) return;
  session.fill[slotId] = pieceId;
  session.selectedSlot = null;
  session.selectedPiece = null;
  session.fillChecked = false;
}

function checkBidirExtreme() {
  const state = bidirectionalPracticeSession.stage3;
  const expected = getBidirExtremes(state.arr, state.left, state.right);
  const isMin = state.substage === 'pick-min';
  const expectedIndex = isMin ? expected.minIndex : expected.maxIndex;
  if (state.pickedIndex === null || state.arr[state.pickedIndex] !== state.arr[expectedIndex]) {
    state.feedback = `Chưa đúng. Xem các ô có chỉ số ${state.left} đến ${state.right} rồi thử lại.`;
    state.feedbackKind = 'is-error';
    renderBidirectionalPractice();
    return;
  }
  state.feedback = `${isMin ? 'Đúng min' : 'Đúng max'}: a[${state.pickedIndex}] = ${state.arr[state.pickedIndex]}.`;
  state.feedbackKind = 'is-good';
  if (isMin) {
    state.minIndex = state.pickedIndex;
    state.substage = 'pick-max';
  } else {
    state.maxIndex = state.pickedIndex;
    state.substage = 'predict';
  }
  state.pickedIndex = null;
  renderBidirectionalPractice();
}

function checkBidirPrediction() {
  const session = bidirectionalPracticeSession;
  const state = session.stage3;
  const leftValue = Number(document.querySelector('[data-bidir-action="predict-left"]')?.value);
  const rightValue = Number(document.querySelector('[data-bidir-action="predict-right"]')?.value);
  const expectedLeft = state.arr[state.minIndex];
  const expectedRight = state.arr[state.maxIndex];
  if (leftValue !== expectedLeft || rightValue !== expectedRight) {
    state.feedback = `Chưa đúng. Min sẽ tới a[${state.left}], max tới a[${state.right}]; hãy dự đoán cả hai.`;
    state.feedbackKind = 'is-error';
  } else {
    state.substage = 'select-min';
    state.feedback = `Dự đoán đúng: hai đầu sẽ nhận ${leftValue} và ${rightValue}. Hãy chọn cặp swap đầu tiên.`;
    state.feedbackKind = 'is-good';
  }
  renderBidirectionalPractice();
}

function performBidirSwap() {
  const state = bidirectionalPracticeSession.stage3;
  const isMinSwap = state.substage === 'select-min';
  const expected = isMinSwap ? [state.left, state.minIndex] : [state.right, state.maxIndex];
  if (state.pickedSwap.length !== 2 || !expected.every(index => state.pickedSwap.includes(index))) {
    state.feedback = 'Chọn đúng hai ô tham gia swap rồi thử lại.';
    state.feedbackKind = 'is-error';
    renderBidirectionalPractice();
    return;
  }
  const [a, b] = expected;
  [state.arr[a], state.arr[b]] = [state.arr[b], state.arr[a]];
  state.pickedSwap = [];
  if (isMinSwap) {
    if (state.maxIndex === state.left) state.maxIndex = state.minIndex;
    state.substage = 'select-max';
    state.feedback = 'Swap thứ nhất đã chạy. Nếu max ở vị trí left cũ, maxIndex đã được cập nhật theo phần tử.';
  } else {
    state.substage = 'done';
    state.feedback = `Swap thứ hai hoàn tất. Dãy ở checkpoint: ${state.arr.join(', ')}.`;
  }
  state.feedbackKind = 'is-good';
  renderBidirectionalPractice();
}

function applyBidirRepair() {
  const session = bidirectionalPracticeSession;
  session.bugFixed = session.repairChoice === 'maxIndex = k;';
  session.repairFeedback = session.bugFixed
    ? 'Đúng. Nhánh này cập nhật vị trí của phần tử lớn nhất.'
    : 'Chưa đúng. Điều kiện đang so với maxIndex, nên nhánh phải cập nhật maxIndex.';
  session.repairFeedbackKind = session.bugFixed ? 'is-good' : 'is-error';
  if (!session.bugFixed) session.testResults = [];
  renderBidirectionalPractice();
}

function runBidirTests() {
  const session = bidirectionalPracticeSession;
  if (!session.bugFixed) return;
  session.testResults = BIDIR_TEST_CASES.map(test => {
    const result = runBidirectionalSort(test.values);
    const classic = runClassicSelectionSort(test.values);
    const expected = [...test.values].sort((a, b) => a - b);
    return {
      name: test.name, input: [...test.values], output: result.values,
      pass: JSON.stringify(result.values) === JSON.stringify(expected),
      bidirComparisons: result.comparisons, classicComparisons: classic.comparisons,
      bidirExchanges: result.exchanges, classicExchanges: classic.exchanges,
    };
  });
  renderBidirectionalPractice();
}

function checkBidirReflection() {
  const session = bidirectionalPracticeSession;
  session.answers = [...document.querySelectorAll('[data-bidir-answer]')].map(input => input.value.trim());
  session.rubricChecks = [...document.querySelectorAll('[data-bidir-rubric]')].map(input => input.checked);
  const titles = ['Mục tiêu hai đầu', 'Điều chỉnh maxIndex', 'Vùng đã xử lý', 'Ca biên'];
  const items = titles.map((title, index) => ({
    title,
    written: session.answers[index].length >= 12,
    met: session.answers[index].length >= 12 && session.rubricChecks[index],
  }));
  session.rubricResults = { items, score: items.filter(item => item.met).length * 2 };
  renderBidirectionalPractice();
}
