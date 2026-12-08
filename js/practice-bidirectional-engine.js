const BIDIR_CODE_LINES = [
  '#include <iostream>',
  '#include <utility>',
  'using namespace std;',
  '',
  'void selectionSortBidirectional(int a[], int n) {',
  '    for (int left = 0, right = n - 1; left < right; ++left, --right) {',
  '        int minIndex = left;',
  '        int maxIndex = left;',
  '        for (int k = left + 1; k <= right; ++k) {',
  '            if (a[k] < a[minIndex]) minIndex = k;',
  '            if (a[k] > a[maxIndex]) maxIndex = k;',
  '        }',
  '        swap(a[left], a[minIndex]);',
  '        if (maxIndex == left) maxIndex = minIndex;',
  '        swap(a[right], a[maxIndex]);',
  '    }',
  '}',
  '',
  'int main() {',
  '    int a[] = {7, 3, 9, 2, 6, 1, 8};',
  '    int n = sizeof(a) / sizeof(a[0]);',
  '    selectionSortBidirectional(a, n);',
  "    for (int i = 0; i < n; ++i) cout << a[i] << ' ';",
  "    cout << '\\n';",
  '    return 0;',
  '}',
];

const BIDIR_FILL_SLOTS = [
  { id: 'outer', answer: 'left < right', label: 'Điều kiện vòng ngoài' },
  { id: 'min', answer: 'a[k] < a[minIndex]', label: 'Điều kiện cập nhật minIndex' },
  { id: 'max', answer: 'a[k] > a[maxIndex]', label: 'Điều kiện cập nhật maxIndex' },
  { id: 'adjust-condition', answer: 'maxIndex == left', label: 'Trường hợp cần điều chỉnh maxIndex' },
  { id: 'adjust', answer: 'maxIndex = minIndex;', label: 'Chỉ số maxIndex sau lần đổi thứ nhất' },
];

const BIDIR_FILL_BANK = [
  { id: 'outer-good', slot: 'outer', text: 'left < right' },
  { id: 'outer-bad', text: 'left <= right' },
  { id: 'min-good', slot: 'min', text: 'a[k] < a[minIndex]' },
  { id: 'max-good', slot: 'max', text: 'a[k] > a[maxIndex]' },
  { id: 'max-bad', text: 'a[k] < a[maxIndex]' },
  { id: 'adjust-condition-good', slot: 'adjust-condition', text: 'maxIndex == left' },
  { id: 'adjust-condition-bad', text: 'minIndex == left' },
  { id: 'adjust-good', slot: 'adjust', text: 'maxIndex = minIndex;' },
  { id: 'adjust-bad', text: 'minIndex = maxIndex;' },
];

const BIDIR_TEST_CASES = [
  { name: 'Đã tăng', values: [1, 2, 3, 4, 5] },
  { name: 'Đảo ngược · max ở đầu', values: [9, 5, 7, 2, 6, 1] },
  { name: 'Có giá trị trùng', values: [4, 2, 4, 2, 4] },
  { name: 'Có số âm', values: [-3, 5, -8, 0, 2] },
  { name: 'Một phần tử', values: [7] },
  { name: 'Hai phần tử', values: [9, 1] },
  { name: 'Min và max trùng giá trị', values: [6, 6, 6, 6] },
  { name: 'Đoạn ngắn còn lộn xộn', values: [1, 4, 3, 2, 5] },
];

function buildBidirectionalSource(values = [7, 3, 9, 2, 6, 1, 8]) {
  return BIDIR_CODE_LINES.map(line => line === '    int a[] = {7, 3, 9, 2, 6, 1, 8};'
    ? `    int a[] = {${values.join(', ')}};`
    : line);
}

function runBidirectionalSort(values, makeTrace = false) {
  const arr = [...values];
  const trace = [];
  let comparisons = 0;
  let swapCalls = 0;
  let exchanges = 0;
  let rounds = 0;
  let stdout = '';
  let left = null;
  let right = null;
  let minIndex = null;
  let maxIndex = null;
  let k = null;

  const emit = (phase, label, detail, line, extra = {}) => {
    if (!makeTrace) return;
    trace.push({
      phase, label, detail, line, arr: [...arr], left, right, minIndex,
      maxIndex, k, comparisons, swapCalls, exchanges, rounds, stdout,
      ...extra,
    });
  };
  const swap = (a, b) => {
    swapCalls += 1;
    if (a !== b) {
      [arr[a], arr[b]] = [arr[b], arr[a]];
      exchanges += 1;
    }
  };

  emit('start', 'Bắt đầu hàm sắp xếp', 'Mảng đầu vào đã được sao chép vào a; chưa có phần tử nào được cố định.', 4);
  left = 0;
  right = arr.length - 1;
  emit('bounds', 'Đặt hai biên', `left = 0, right = ${right}. Mỗi lượt sẽ đưa min ra trái và max ra phải.`, 5);

  while (true) {
    const hasUnsorted = left < right;
    emit(hasUnsorted ? 'outer-check' : 'done', hasUnsorted ? 'Kiểm tra đoạn chưa xếp' : 'Hai biên đã gặp nhau',
      `left < right: ${left} < ${right} là ${hasUnsorted ? 'đúng' : 'sai'}.${hasUnsorted ? ' Bắt đầu một lượt hai đầu.' : ' Không còn đoạn cần xử lý.'}`,
      5, { condition: hasUnsorted });
    if (!hasUnsorted) break;

    minIndex = left;
    maxIndex = left;
    emit('seed-minmax', 'Khởi tạo min và max', `Tạm chọn a[${left}] = ${arr[left]} cho cả minIndex và maxIndex.`, 6);
    for (k = left + 1; ; k += 1) {
      const inRange = k <= right;
      emit(inRange ? 'scan' : 'scan-end', inRange ? `Xét a[${k}]` : 'Đã quét hết đoạn',
        inRange ? `Ứng viên a[${k}] = ${arr[k]} nằm trong đoạn chưa xếp [${left}, ${right}].` : `k = ${k} đã vượt right = ${right}; kết thúc lượt quét.`,
        8, { condition: inRange });
      if (!inRange) break;

      comparisons += 1;
      const isNewMin = arr[k] < arr[minIndex];
      emit('compare-min', 'So sánh với min hiện tại',
        `a[${k}] < a[${minIndex}]: ${arr[k]} < ${arr[minIndex]} là ${isNewMin ? 'đúng' : 'sai'}.`,
        9, { condition: isNewMin });
      if (isNewMin) {
        minIndex = k;
        emit('update-min', 'Cập nhật minIndex', `minIndex = ${k}; min mới là ${arr[k]}.`, 9);
      }

      comparisons += 1;
      const isNewMax = arr[k] > arr[maxIndex];
      emit('compare-max', 'So sánh với max hiện tại',
        `a[${k}] > a[${maxIndex}]: ${arr[k]} > ${arr[maxIndex]} là ${isNewMax ? 'đúng' : 'sai'}.`,
        10, { condition: isNewMax });
      if (isNewMax) {
        maxIndex = k;
        emit('update-max', 'Cập nhật maxIndex', `maxIndex = ${k}; max mới là ${arr[k]}.`, 10);
      }
    }

    swap(left, minIndex);
    emit('swap-min', 'Đưa min về đầu đoạn', `Gọi swap(a[${left}], a[${minIndex}]); dãy hiện tại: ${arr.join(', ')}.`, 12,
      { swapped: left !== minIndex });
    const maxWasAtLeft = maxIndex === left;
    emit(maxWasAtLeft ? 'adjust-max' : 'keep-max', 'Kiểm tra chỉ số max sau swap',
      maxWasAtLeft ? 'maxIndex cũ bằng left. Phần tử max vừa chuyển tới vị trí minIndex, nên phải cập nhật chỉ số.'
        : `maxIndex = ${maxIndex} không trùng left = ${left}; giữ nguyên chỉ số.`,
      13, { condition: maxWasAtLeft });
    if (maxWasAtLeft) {
      maxIndex = minIndex;
      emit('update-max-after-swap', 'Điều chỉnh maxIndex', `maxIndex = minIndex = ${minIndex}; max vẫn được trỏ đúng sau swap đầu.`, 13);
    }
    swap(right, maxIndex);
    emit('swap-max', 'Đưa max về cuối đoạn', `Gọi swap(a[${right}], a[${maxIndex}]); dãy hiện tại: ${arr.join(', ')}.`, 14,
      { swapped: right !== maxIndex });
    rounds += 1;
    emit('round-complete', 'Cố định hai đầu', `a[${left}] = ${arr[left]} và a[${right}] = ${arr[right]} đã đúng vị trí. Đoạn còn lại nằm giữa hai biên.`, 5,
      { round: rounds });
    left += 1;
    right -= 1;
  }

  for (let index = 0; index < arr.length; index += 1) {
    stdout += `${index ? ' ' : ''}${arr[index]}`;
    emit('output', `Ghi a[${index}] ra kết quả`, `cout ghi ${arr[index]}; stdout hiện có: ${stdout}.`, 22,
      { outputIndex: index });
  }
  emit('done-output', 'Hoàn tất sắp xếp', `STDOUT: ${stdout}. Thuật toán đã dừng với mảng tăng dần.`, 24);
  return { values: arr, comparisons, swapCalls, exchanges, rounds, stdout, trace };
}

function runClassicSelectionSort(values) {
  const arr = [...values];
  let comparisons = 0;
  let exchanges = 0;
  for (let i = 0; i < arr.length - 1; i += 1) {
    let minIndex = i;
    for (let j = i + 1; j < arr.length; j += 1) {
      comparisons += 1;
      if (arr[j] < arr[minIndex]) minIndex = j;
    }
    if (minIndex !== i) {
      [arr[i], arr[minIndex]] = [arr[minIndex], arr[i]];
      exchanges += 1;
    }
  }
  return { values: arr, comparisons, exchanges };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    BIDIR_CODE_LINES,
    BIDIR_FILL_SLOTS,
    BIDIR_FILL_BANK,
    BIDIR_TEST_CASES,
    buildBidirectionalSource,
    runBidirectionalSort,
    runClassicSelectionSort,
  };
}
