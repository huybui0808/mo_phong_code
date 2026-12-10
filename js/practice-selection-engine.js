const SELECTION_DEFAULT_VALUES = [7, 3, 9, 2, 6, 1, 8];
const SELECTION_CODE_TEMPLATE = [
  '#include <iostream>', '#include <utility>', 'using namespace std;', '',
  'int main() {', '    int a[] = { {{input-values}} };', '    const int n = {{length}};',
  '    for (int i = 0; i < n - 1; ++i) {',
  '        {{seed}}', '        for (int j = i + 1; j < n; ++j) {',
  '            if ({{compare}}) {', '                {{update}}', '            }',
  '        }', '        if ({{swap-condition}}) {', '            {{swap}}', '        }',
  '    }', '    for (int value : a) {', "        cout << value << ' ';", '    }',
  "    cout << '\\n';", '    return 0;', '}',
];

const SELECTION_FILL_SLOTS = [
  { id: 'seed', label: 'Giá trị khởi tạo minIndex', answer: 'int minIndex = i;', why: 'Đầu mỗi lượt, phần tử đầu đoạn chưa xếp là min tạm thời.' },
  { id: 'compare', label: 'Điều kiện so sánh', answer: 'a[j] < a[minIndex]', why: 'Ứng viên nhỏ hơn min hiện tại thì mới cập nhật vị trí min.' },
  { id: 'update', label: 'Cập nhật vị trí nhỏ nhất', answer: 'minIndex = j;', why: 'Chỉ số j là vị trí ứng viên vừa thắng phép so sánh.' },
  { id: 'swap-condition', label: 'Điều kiện đổi chỗ', answer: 'minIndex != i', why: 'Chỉ cần swap khi phần tử nhỏ nhất không nằm sẵn ở đầu lượt.' },
  { id: 'swap', label: 'Đưa min về đầu đoạn', answer: 'swap(a[i], a[minIndex]);', why: 'Đổi phần tử nhỏ nhất với vị trí i của đoạn chưa xếp.' },
];

const SELECTION_FILL_BANK = [
  { id: 'seed', text: 'int minIndex = i;', slots: ['seed'] },
  { id: 'seed-zero', text: 'int minIndex = 0;' },
  { id: 'seed-j', text: 'int minIndex = j;' },
  { id: 'compare-min', text: 'a[j] < a[minIndex]', slots: ['compare'] },
  { id: 'compare-max', text: 'a[j] > a[minIndex]' },
  { id: 'compare-equal', text: 'a[j] == a[minIndex]' },
  { id: 'update-j', text: 'minIndex = j;', slots: ['update'] },
  { id: 'update-i', text: 'minIndex = i;' },
  { id: 'swap-needed', text: 'minIndex != i', slots: ['swap-condition'] },
  { id: 'swap-always', text: 'minIndex == i' },
  { id: 'swap-min', text: 'swap(a[i], a[minIndex]);', slots: ['swap'] },
  { id: 'swap-j', text: 'swap(a[i], a[j]);' },
];

const SELECTION_CORRECT_FILL = Object.freeze({
  seed: 'seed', compare: 'compare-min', update: 'update-j',
  'swap-condition': 'swap-needed', swap: 'swap-min',
});

function buildSelectionTemplate(values = SELECTION_DEFAULT_VALUES) {
  return SELECTION_CODE_TEMPLATE.map(line => line
    .replace('{{input-values}}', values.join(', '))
    .replace('{{length}}', String(values.length)));
}

function buildSelectionSource(values = SELECTION_DEFAULT_VALUES, fill = SELECTION_CORRECT_FILL) {
  return buildSelectionTemplate(values).map(line => line.replace(/\{\{([\w-]+)\}\}/g, (_token, slot) => {
    const piece = SELECTION_FILL_BANK.find(item => item.id === fill[slot]);
    if (!piece) throw new Error(`Thiếu mảnh code cho vị trí ${slot}.`);
    return piece.text;
  }));
}

function parseSelectionSource(source) {
  const lines = source.map(line => String(line).trim());
  const find = (pattern, label) => {
    const index = lines.findIndex(line => pattern.test(line));
    if (index < 0) throw new Error(`Không tìm thấy ${label} trong chương trình.`);
    return index;
  };
  const outer = find(/^for\s*\(\s*int\s+i\s*=\s*0\s*;\s*i\s*<\s*n\s*-\s*1\s*;\s*\+\+i\s*\)\s*\{$/, 'vòng ngoài Selection Sort');
  const seed = find(/^int\s+minIndex\s*=\s*i\s*;$/, 'khởi tạo minIndex');
  const scan = find(/^for\s*\(\s*int\s+j\s*=\s*i\s*\+\s*1\s*;\s*j\s*<\s*n(?:\s*-\s*1)?\s*;\s*\+\+j\s*\)\s*\{$/, 'vòng quét');
  const condition = find(/^if\s*\(\s*a\[j\]\s*(<|>)\s*a\[minIndex\]\s*\)\s*\{$/, 'điều kiện so sánh');
  const update = find(/^minIndex\s*=\s*(i|j)\s*;$/, 'phép cập nhật minIndex');
  if (condition + 1 !== update) throw new Error('Dòng cập nhật minIndex phải nằm ngay trong nhánh so sánh.');
  const guard = find(/^if\s*\(\s*minIndex\s*(!=|==)\s*i\s*\)\s*\{$/, 'điều kiện swap');
  const swap = find(/^swap\s*\(\s*a\[i\]\s*,\s*a\[(minIndex|j)\]\s*\)\s*;$/, 'phép swap');
  const values = find(/^int\s+a\[\]\s*=\s*\{/, 'mảng đầu vào');
  return {
    lines: { outer, seed, scan, condition, update, guard, swap, values },
    compare: lines[condition].match(/a\[j\]\s*(<|>)\s*a\[minIndex\]/)[1],
    scanLimit: /j\s*<\s*n\s*-\s*1/.test(lines[scan]) ? 'n-1' : 'n',
    updateTarget: lines[update].match(/=\s*(i|j)\s*;/)[1],
    swapCondition: lines[guard].match(/minIndex\s*(!=|==)\s*i/)[1],
    swapTarget: lines[swap].match(/a\[(minIndex|j)\]/)[1],
  };
}

function runSelectionSource(values, source = buildSelectionSource(values), makeTrace = false) {
  const parsed = parseSelectionSource(source);
  const arr = [...values];
  const trace = [];
  let comparisons = 0;
  let swaps = 0;
  const emit = (phase, line, extra = {}) => {
    if (makeTrace) trace.push({ phase, line, arr: [...arr], ...extra });
  };
  emit('start', parsed.lines.values, { summary: 'Mảng ban đầu', i: null, j: null, minIndex: null });
  for (let i = 0; i < arr.length - 1; i += 1) {
    let minIndex = i;
    emit('outer-start', parsed.lines.outer, { i, j: null, minIndex, summary: `Bắt đầu lượt i = ${i}` });
    emit('seed-min', parsed.lines.seed, { i, j: null, minIndex, summary: `Tạm chọn a[${i}] = ${arr[i]} làm min` });
    for (let j = i + 1; j < (parsed.scanLimit === 'n-1' ? arr.length - 1 : arr.length); j += 1) {
      const beforeIndex = minIndex;
      const candidate = arr[j];
      const currentMin = arr[minIndex];
      const condition = parsed.compare === '<' ? candidate < currentMin : candidate > currentMin;
      if (condition) minIndex = parsed.updateTarget === 'j' ? j : i;
      comparisons += 1;
      emit('compare', parsed.lines.condition, {
        i, j, minIndex: beforeIndex, minIndexAfter: minIndex, candidate, currentMin,
        condition, summary: `So sánh a[${j}] = ${candidate} với min = ${currentMin}`,
      });
      if (condition) emit('update-min', parsed.lines.update, { i, j, minIndex, summary: `minIndex = ${minIndex}` });
    }
    const shouldSwap = parsed.swapCondition === '!=' ? minIndex !== i : minIndex === i;
    emit('swap-check', parsed.lines.guard, { i, j: null, minIndex, condition: shouldSwap, summary: shouldSwap ? 'Cần đưa min về đầu đoạn' : 'Min đã ở đúng vị trí' });
    if (shouldSwap) {
      const target = parsed.swapTarget === 'j' ? i + 1 : minIndex;
      [arr[i], arr[target]] = [arr[target], arr[i]];
      swaps += 1;
      emit('swap', parsed.lines.swap, { i, j: target, minIndex, swappedIndices: [i, target], summary: `Đổi a[${i}] với a[${target}]` });
    }
    emit('pass-complete', parsed.lines.outer, { i, j: null, minIndex, summary: `Kết thúc lượt i = ${i}` });
  }
  return { initial: [...values], values: arr, comparisons, swaps, trace, parsed, source: [...source] };
}

const SELECTION_TEST_CASES = [
  { id: 'sample', name: 'Mảng mẫu', values: [7, 3, 9, 2, 6, 1, 8] },
  { id: 'ascending', name: 'Đã tăng dần', values: [1, 2, 3, 4, 5] },
  { id: 'descending', name: 'Giảm dần', values: [9, 7, 5, 3, 1] },
  { id: 'duplicates', name: 'Có phần tử trùng', values: [4, 2, 4, 2, 4] },
  { id: 'negative', name: 'Có số âm', values: [-3, 5, -8, 0, 2] },
  { id: 'minimum-last', name: 'Min ở cuối mảng', values: [8, 4, 7, 2, 1] },
  { id: 'pair', name: 'Hai phần tử', values: [9, 1] },
  { id: 'equal', name: 'Các giá trị bằng nhau', values: [6, 6, 6, 6] },
];

if (typeof module !== 'undefined' && module.exports) module.exports = {
  SELECTION_DEFAULT_VALUES, SELECTION_CODE_TEMPLATE, SELECTION_FILL_SLOTS, SELECTION_FILL_BANK,
  SELECTION_CORRECT_FILL, SELECTION_TEST_CASES, buildSelectionTemplate, buildSelectionSource,
  parseSelectionSource, runSelectionSource,
};
