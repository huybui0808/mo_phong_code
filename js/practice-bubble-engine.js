const BUBBLE_DEFAULT_VALUES = [5, 2, 8, 1, 6];
const BUBBLE_CODE_TEMPLATE = [
  '#include <iostream>', '#include <utility>', 'using namespace std;', '',
  'int main() {', '    int a[] = { {{values}} };', '    const int n = {{size}};',
  '    {{outer}}',
  '        {{inner}}',
  '            if ({{compare}}) {',
  '                {{swap}}',
  '            }', '        }', '    }',
  '    for (int value : a) cout << value << \' \';',
  "    cout << '\\n';", '    return 0;', '}',
];

const BUBBLE_FILL_SLOTS = [
  { id: 'outer', label: 'Lặp theo từng lượt', answer: 'for (int i = 0; i < n - 1; ++i) {', why: 'Mỗi lượt đưa phần tử lớn nhất còn lại về cuối vùng chưa xếp.' },
  { id: 'inner', label: 'So sánh các cặp kề', answer: 'for (int j = 0; j < n - i - 1; ++j) {', why: 'Vùng cuối đã xếp không cần được so sánh lại.' },
  { id: 'compare', label: 'Điều kiện đổi chỗ', answer: 'a[j] > a[j + 1]', why: 'Cặp sai thứ tự tăng dần khi ô trái lớn hơn ô phải.' },
  { id: 'swap', label: 'Đổi cặp liền kề', answer: 'swap(a[j], a[j + 1]);', why: 'Chỉ đổi hai ô đang được so sánh.' },
];

const BUBBLE_FILL_BANK = [
  { id: 'outer', text: 'for (int i = 0; i < n - 1; ++i) {', slots: ['outer'] },
  { id: 'outer-short', text: 'for (int i = 0; i < n; ++i) {' },
  { id: 'outer-j', text: 'for (int i = 0; i < n - 1; ++j) {' },
  { id: 'inner', text: 'for (int j = 0; j < n - i - 1; ++j) {', slots: ['inner'] },
  { id: 'inner-all', text: 'for (int j = 0; j < n; ++j) {' },
  { id: 'inner-bound', text: 'for (int j = 0; j < n - i - 2; ++j) {' },
  { id: 'compare', text: 'a[j] > a[j + 1]', slots: ['compare'] },
  { id: 'compare-reverse', text: 'a[j] < a[j + 1]' },
  { id: 'compare-equal', text: 'a[j] == a[j + 1]' },
  { id: 'swap', text: 'swap(a[j], a[j + 1]);', slots: ['swap'] },
  { id: 'swap-same', text: 'swap(a[j], a[j]);' },
  { id: 'swap-nonadjacent', text: 'swap(a[i], a[j]);' },
];

const BUBBLE_CORRECT_FILL = Object.freeze({ outer: 'outer', inner: 'inner', compare: 'compare', swap: 'swap' });

function buildBubbleTemplate(values = BUBBLE_DEFAULT_VALUES) {
  return BUBBLE_CODE_TEMPLATE.map(line => line.replace('{{values}}', values.join(', ')).replace('{{size}}', String(values.length)));
}

function buildBubbleSource(values = BUBBLE_DEFAULT_VALUES, fill = BUBBLE_CORRECT_FILL) {
  const source = buildBubbleTemplate(values);
  const replacements = { outer: [7, 4], inner: [8, 8], compare: [9, 12], swap: [10, 16] };
  for (const slot of BUBBLE_FILL_SLOTS) {
    const piece = BUBBLE_FILL_BANK.find(item => item.id === fill[slot.id]);
    const code = fill[slot.id] === BUBBLE_CORRECT_FILL[slot.id] ? slot.answer : piece?.text || '';
    const [line, indent] = replacements[slot.id];
    source[line] = `${' '.repeat(indent)}${slot.id === 'compare' ? `if (${code}) {` : code}`;
  }
  return source;
}

function parseBubbleSource(source) {
  const findLine = pattern => source.findIndex(line => pattern.test(line));
  const lines = {
    outer: findLine(/^\s*for \(int i = 0; i < n - 1; \+\+i\) \{$/),
    inner: findLine(/^\s*for \(int j = 0; j < n - i - (\d+); \+\+j\) \{$/),
    compare: findLine(/^\s*if \(a\[j\] ([><]) a\[j \+ 1\]\) \{$/),
    swap: findLine(/^\s*swap\(a\[j\], a\[j \+ 1\]\);$/),
  };
  if (Object.values(lines).some(index => index < 0)) throw new Error('Không tìm thấy vòng lặp, điều kiện hoặc phép đổi cặp kề được hỗ trợ.');
  const inner = source[lines.inner].match(/n - i - (\d+)/);
  const compare = source[lines.compare].match(/a\[j\] ([><]) a\[j \+ 1\]/);
  return { lines, innerOffset: Number(inner[1]), compareOperator: compare[1] };
}

function runBubbleSource(values, source = buildBubbleSource(values), makeTrace = false) {
  if (!Array.isArray(values) || values.length < 1 || values.length > 8 || values.some(value => !Number.isInteger(value))) {
    throw new Error('Bộ chạy mẫu chỉ nhận từ 1 đến 8 số nguyên.');
  }
  const parsed = parseBubbleSource(source);
  const arr = [...values];
  const trace = [];
  let comparisons = 0;
  let swaps = 0;
  const emit = (phase, line, extra = {}) => {
    if (makeTrace) trace.push({ phase, line, arr: [...arr], ...extra });
  };
  for (let i = 0; i < arr.length - 1; i += 1) {
    emit('pass-start', parsed.lines.outer, { i, summary: `Bắt đầu lượt ${i + 1}` });
    const limit = Math.min(arr.length - i - parsed.innerOffset, arr.length - 1);
    for (let j = 0; j < limit; j += 1) {
      const before = [...arr];
      const left = arr[j];
      const right = arr[j + 1];
      const shouldSwap = parsed.compareOperator === '>' ? left > right : left < right;
      comparisons += 1;
      emit('compare', parsed.lines.compare, { i, j, pair: [j, j + 1], before, left, right, shouldSwap, summary: `${left} ${parsed.compareOperator} ${right} → ${shouldSwap ? 'đổi' : 'giữ'}` });
      if (shouldSwap) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swaps += 1;
        emit('swap', parsed.lines.swap, { i, j, pair: [j, j + 1], before, summary: `Đổi a[${j}] với a[${j + 1}]` });
      }
    }
    emit('pass-complete', parsed.lines.outer, { i, summary: `Kết thúc lượt ${i + 1}` });
  }
  return { initial: [...values], values: arr, comparisons, swaps, trace, parsed, source: [...source] };
}

const BUBBLE_TEST_CASES = [
  { id: 'sample', name: 'Mảng mẫu', values: [5, 2, 8, 1, 6] },
  { id: 'ascending', name: 'Đã tăng dần', values: [1, 2, 3, 4, 5] },
  { id: 'descending', name: 'Giảm dần', values: [5, 4, 3, 2, 1] },
  { id: 'duplicates', name: 'Có phần tử trùng', values: [3, 1, 3, 2, 1] },
  { id: 'negative', name: 'Có số âm', values: [-3, 2, -8, 0, 4] },
  { id: 'last-pair', name: 'Cặp cuối cần đổi', values: [2, 3, 1] },
  { id: 'pair', name: 'Hai phần tử', values: [9, 1] },
  { id: 'equal', name: 'Các giá trị bằng nhau', values: [6, 6, 6, 6] },
];

if (typeof module !== 'undefined' && module.exports) module.exports = {
  BUBBLE_DEFAULT_VALUES, BUBBLE_CODE_TEMPLATE, BUBBLE_FILL_SLOTS, BUBBLE_FILL_BANK,
  BUBBLE_CORRECT_FILL, BUBBLE_TEST_CASES, buildBubbleTemplate, buildBubbleSource,
  parseBubbleSource, runBubbleSource,
};
