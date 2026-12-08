const BIDIR_PROGRAM_API = typeof module !== 'undefined' && module.exports
  ? require('./practice-bidirectional-program.js')
  : null;
const BIDIR_TEST_CASES = [
  { id: 'ascending', name: 'Mảng tăng dần', group: 'Thông thường', values: [1, 2, 3, 4, 5] },
  { id: 'descending', name: 'Mảng giảm dần', group: 'Thông thường', values: [9, 7, 5, 3, 1] },
  { id: 'duplicates', name: 'Có phần tử trùng', group: 'Thông thường', values: [4, 2, 4, 2, 4] },
  { id: 'negative', name: 'Có số âm', group: 'Thông thường', values: [-3, 5, -8, 0, 2] },
  { id: 'single', name: 'Một phần tử', group: 'Biên', values: [7] },
  { id: 'pair', name: 'Hai phần tử', group: 'Biên', values: [9, 1] },
  { id: 'max-at-left', name: 'max ở left trước swap min', group: 'Tình huống đặc biệt', values: [9, 5, 7, 2, 6, 1] },
  { id: 'same-extreme', name: 'Min và max cùng vị trí', group: 'Tình huống đặc biệt', values: [6, 6, 6, 6] },
  { id: 'inner-pair', name: 'Đoạn trong còn hai phần tử', group: 'Tình huống đặc biệt', values: [4, 1, 3, 2, 5] },
];

function bidirCompare(left, operator, right) {
  if (operator === '<') return left < right;
  if (operator === '<=') return left <= right;
  if (operator === '>') return left > right;
  if (operator === '>=') return left >= right;
  if (operator === '==') return left === right;
  if (operator === '!=') return left !== right;
  throw new Error(`Toán tử ${operator} chưa được bộ mô phỏng giới hạn hỗ trợ.`);
}

function runBidirectionalSort(values, sourceLines = null, makeTrace = false) {
  if (sourceLines === true) {
    makeTrace = true;
    sourceLines = null;
  }
  const program = sourceLines || (BIDIR_PROGRAM_API
    ? BIDIR_PROGRAM_API.buildBidirectionalSource(values)
    : buildBidirectionalSource(values));
  const parsed = BIDIR_PROGRAM_API
    ? BIDIR_PROGRAM_API.parseBidirectionalSource(program)
    : parseBidirectionalSource(program);
  const arr = [...values];
  const ids = values.map((_, index) => index);
  const trace = [];
  const counters = { comparisons: 0, minUpdates: 0, maxUpdates: 0, swapCalls: 0, exchanges: 0, rounds: 0 };
  const fixedPositions = [];
  let left = 0;
  let right = arr.length - 1;
  let k = null;
  let minIndex = null;
  let maxIndex = null;
  let stdout = '';
  const line = parsed.lines;
  const emit = (phase, label, detail, sourceLine, extra = {}) => {
    if (!makeTrace) return;
    trace.push({ phase, label, detail, line: sourceLine, arr: [...arr], ids: [...ids], left, right, k,
      minIndex, maxIndex, minValue: Number.isInteger(minIndex) ? arr[minIndex] : null,
      maxValue: Number.isInteger(maxIndex) ? arr[maxIndex] : null, ...counters,
      fixedPositions: [...fixedPositions], stdout, ...extra });
  };
  const swap = (first, second) => {
    counters.swapCalls += 1;
    if (first !== second) {
      [arr[first], arr[second]] = [arr[second], arr[first]];
      [ids[first], ids[second]] = [ids[second], ids[first]];
      counters.exchanges += 1;
    }
  };
  const seedIndex = (seed, outerLeft, outerRight) => seed === 'left' ? outerLeft : outerRight;
  const startAt = () => parsed.scanStart === 'right'
    ? right
    : left + Number(parsed.scanStart.match(/\+([0-9]+)/)?.[1] || 0);
  const maxRounds = Math.ceil(arr.length / 2) + 1;
  emit('start', 'Bắt đầu hàm sắp xếp', 'Mảng đầu vào được sao chép vào a; chưa có vị trí nào được cố định.', line.outer - 1);
  emit('bounds', 'Đặt hai biên', `left = ${left}, right = ${right}; mỗi lượt xử lý đoạn chưa xếp giữa hai biên.`, line.outer);

  while (counters.rounds < maxRounds) {
    const hasUnsorted = bidirCompare(left, parsed.outerOperator, right);
    emit(hasUnsorted ? 'outer-check' : 'done', hasUnsorted ? 'Kiểm tra đoạn chưa xếp' : 'Điều kiện vòng ngoài sai',
      `left ${parsed.outerOperator} right: ${left} ${parsed.outerOperator} ${right} là ${hasUnsorted ? 'đúng' : 'sai'}.`, line.outer,
      { condition: hasUnsorted });
    if (!hasUnsorted) break;

    minIndex = seedIndex(parsed.minSeed, left, right);
    maxIndex = seedIndex(parsed.maxSeed, left, right);
    emit('seed-minmax', 'Khởi tạo minIndex và maxIndex', `Cả hai chỉ số bắt đầu ở a[${left}] = ${arr[left]}.`, line.minSeed);
    for (k = startAt(); ; k += 1) {
      const inRange = bidirCompare(k, parsed.scanOperator, right);
      emit(inRange ? 'scan' : 'scan-end', inRange ? `Xét a[${k}]` : 'Kết thúc vòng quét',
        inRange ? `Ứng viên a[${k}] = ${arr[k]} còn nằm trong đoạn [${left}, ${right}].`
          : `k = ${k} đã ra ngoài đoạn cần xét.`, line.scan, { condition: inRange });
      if (!inRange) break;

      const minValue = arr[minIndex];
      const candidate = arr[k];
      const minResult = bidirCompare(candidate, parsed.min.operator, minValue);
      counters.comparisons += 1;
      emit('compare-min', 'So sánh ứng viên với min',
        `a[${k}] ${parsed.min.operator} a[${minIndex}]: ${candidate} ${parsed.min.operator} ${minValue} là ${minResult ? 'đúng' : 'sai'}.`,
        line.minCondition, { condition: minResult });
      if (minResult) {
        if (parsed.min.target === 'minIndex') counters.minUpdates += 1;
        else counters.maxUpdates += 1;
        ({ minIndex, maxIndex } = { minIndex: parsed.min.target === 'minIndex' ? k : minIndex,
          maxIndex: parsed.min.target === 'maxIndex' ? k : maxIndex });
        emit(parsed.min.target === 'minIndex' ? 'update-min' : 'update-max', 'Cập nhật chỉ số theo nhánh min',
          `${parsed.min.target} = ${k}; nhánh này đang gán biến ${parsed.min.target}.`, line.minUpdate);
      }

      const maxValue = arr[maxIndex];
      const maxResult = bidirCompare(arr[k], parsed.max.operator, maxValue);
      counters.comparisons += 1;
      emit('compare-max', 'So sánh ứng viên với max',
        `a[${k}] ${parsed.max.operator} a[${maxIndex}]: ${arr[k]} ${parsed.max.operator} ${maxValue} là ${maxResult ? 'đúng' : 'sai'}.`,
        line.maxCondition, { condition: maxResult });
      if (maxResult) {
        if (parsed.max.target === 'maxIndex') counters.maxUpdates += 1;
        else counters.minUpdates += 1;
        ({ minIndex, maxIndex } = { minIndex: parsed.max.target === 'minIndex' ? k : minIndex,
          maxIndex: parsed.max.target === 'maxIndex' ? k : maxIndex });
        emit(parsed.max.target === 'maxIndex' ? 'update-max' : 'update-min', 'Cập nhật chỉ số theo nhánh max',
          `${parsed.max.target} = ${k}; nhánh này đang gán biến ${parsed.max.target}.`, line.maxUpdate);
      }
    }

    const previousMin = minIndex;
    swap(left, minIndex);
    emit('swap-min', 'Đưa min về đầu đoạn', `swap(a[${left}], a[${previousMin}]); mảng: ${arr.join(', ')}.`, line.swapMin,
      { swappedIndices: [left, previousMin], swapped: left !== previousMin });
    const maxWasAtLeft = maxIndex === left;
    emit(maxWasAtLeft ? 'adjust-max' : 'keep-max', 'Kiểm tra chỉ số max sau swap đầu',
      maxWasAtLeft ? 'maxIndex trỏ tới phần tử vừa rời left nên phải chuyển sang chỉ số minIndex.'
        : `maxIndex = ${maxIndex} vẫn trỏ tới đúng phần tử sau swap đầu.`, line.adjust,
      { condition: maxWasAtLeft });
    if (maxWasAtLeft) maxIndex = minIndex;
    if (maxWasAtLeft) emit('update-max-after-swap', 'Điều chỉnh maxIndex',
      `maxIndex = minIndex = ${minIndex}; chỉ số vẫn theo phần tử cực đại.`, line.adjust);
    const previousMax = maxIndex;
    swap(right, maxIndex);
    emit('swap-max', 'Đưa max về cuối đoạn', `swap(a[${right}], a[${previousMax}]); mảng: ${arr.join(', ')}.`, line.swapMax,
      { swappedIndices: [right, previousMax], swapped: right !== previousMax });
    counters.rounds += 1;
    fixedPositions.push(left, right);
    emit('round-complete', 'Cố định hai đầu', `a[${left}] = ${arr[left]} và a[${right}] = ${arr[right]} đã ở đúng vị trí.`, line.outer,
      { round: counters.rounds, newlyFixed: [left, right] });
    left += 1;
    right -= 1;
  }
  if (counters.rounds >= maxRounds && left <= right) throw new Error('Vòng ngoài vượt giới hạn an toàn; hãy kiểm tra điều kiện left/right.');
  if (left === right && left >= 0 && left < arr.length) {
    fixedPositions.push(left);
    emit('center-fixed', 'Cố định phần tử giữa', `left = right = ${left}; phần tử giữa còn lại tự ở đúng vị trí.`, line.outer,
      { newlyFixed: [left] });
  }

  for (let index = 0; index < arr.length; index += 1) {
    stdout += `${index ? ' ' : ''}${arr[index]}`;
    emit('output', `Ghi a[${index}] ra kết quả`, `cout ghi ${arr[index]}; stdout hiện có: ${stdout}.`, line.output,
      { outputIndex: index });
  }
  emit('done-output', 'Kết thúc chương trình', `STDOUT: ${stdout}.`, line.output + 2);
  return { initial: [...values], values: arr, ids, comparisons: counters.comparisons,
    minUpdates: counters.minUpdates, maxUpdates: counters.maxUpdates, swapCalls: counters.swapCalls,
    exchanges: counters.exchanges, rounds: counters.rounds, fixedPositions: [...new Set(fixedPositions)].sort((a, b) => a - b),
    lineMap: { ...line },
    notable: trace.filter(frame => ['adjust-max', 'update-max-after-swap', 'swap-min', 'swap-max'].includes(frame.phase)),
    stdout, trace, sourceLines: [...program] };
}

function runClassicSelectionSort(values) {
  const arr = [...values];
  let comparisons = 0;
  let swapCalls = 0;
  let exchanges = 0;
  for (let i = 0; i < arr.length - 1; i += 1) {
    let minIndex = i;
    for (let j = i + 1; j < arr.length; j += 1) {
      comparisons += 1;
      if (arr[j] < arr[minIndex]) minIndex = j;
    }
    swapCalls += 1;
    if (minIndex !== i) {
      [arr[i], arr[minIndex]] = [arr[minIndex], arr[i]];
      exchanges += 1;
    }
  }
  return { values: arr, comparisons, swapCalls, exchanges };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    ...BIDIR_PROGRAM_API,
    BIDIR_CODE_LINES: BIDIR_PROGRAM_API.buildBidirectionalSource(BIDIR_PROGRAM_API.BIDIR_DEFAULT_VALUES),
    BIDIR_TEST_CASES,
    runBidirectionalSort,
    runClassicSelectionSort,
  };
}
