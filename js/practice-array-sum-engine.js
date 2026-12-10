const ARRAY_SUM_PRACTICE_DEFAULT_VALUES = Object.freeze([2, 5, 1, 4]);
const ARRAY_SUM_PRACTICE_CHALLENGE_VALUES = Object.freeze([6, -2, 3]);

const ARRAY_SUM_PRACTICE_TEMPLATE = Object.freeze([
  '#include <iostream>', 'using namespace std;', '', 'int main() {',
  '    int a[] = { {{values}} };', '    const int n = {{size}};',
  '    {{total}}', '    {{loop}}', '        {{add}}', '    }',
  "    cout << total << '\\n';", '    return 0;', '}',
]);

const ARRAY_SUM_PRACTICE_FILL_SLOTS = Object.freeze([
  { id: 'total', label: 'Khởi tạo tổng tích lũy', answer: 'int total = 0;' },
  { id: 'loop', label: 'Duyệt tất cả phần tử', answer: 'for (int i = 0; i < n; ++i) {' },
  { id: 'add', label: 'Cộng ô hiện tại vào tổng', answer: 'total += a[i];' },
]);

const ARRAY_SUM_PRACTICE_FILL_BANK = Object.freeze([
  { id: 'total', text: 'int total = 0;', slots: ['total'] },
  { id: 'total-one', text: 'int total = 1;' },
  { id: 'total-value', text: 'int total = a[0];' },
  { id: 'loop', text: 'for (int i = 0; i < n; ++i) {', slots: ['loop'] },
  { id: 'loop-last', text: 'for (int i = 0; i < n - 1; ++i) {' },
  { id: 'loop-start-one', text: 'for (int i = 1; i < n; ++i) {' },
  { id: 'add', text: 'total += a[i];', slots: ['add'] },
  { id: 'add-index', text: 'total += a[i - 1];' },
  { id: 'assign', text: 'total = a[i];' },
]);

const ARRAY_SUM_PRACTICE_CORRECT_FILL = Object.freeze({ total: 'total', loop: 'loop', add: 'add' });
const ARRAY_SUM_PRACTICE_TEST_CASES = Object.freeze([
  { id: 'sample', name: 'Mảng mẫu', values: [2, 5, 1, 4], expected: 12 },
  { id: 'positive', name: 'Số dương lớn', values: [8, 3, 12], expected: 23 },
  { id: 'last', name: 'Giá trị cuối khác 0', values: [-3, 1, 5], expected: 3 },
  { id: 'negative', name: 'Có số âm', values: [-4, 7, -2], expected: 1 },
  { id: 'single-positive', name: 'Một số dương', values: [8], expected: 8 },
  { id: 'single-negative', name: 'Một số âm', values: [-8], expected: -8 },
  { id: 'zeros', name: 'Toàn số 0', values: [0, 0, 0], expected: 0 },
  { id: 'cancels', name: 'Tổng triệt tiêu', values: [2, -2], expected: 0 },
]);

function buildArraySumPracticeTemplate(values = ARRAY_SUM_PRACTICE_DEFAULT_VALUES) {
  return ARRAY_SUM_PRACTICE_TEMPLATE.map(line => line.replace('{{values}}', values.join(', ')).replace('{{size}}', String(values.length)));
}

function buildArraySumPracticeSource(values = ARRAY_SUM_PRACTICE_DEFAULT_VALUES, fill = ARRAY_SUM_PRACTICE_CORRECT_FILL) {
  const source = buildArraySumPracticeTemplate(values);
  const lineBySlot = { total: 6, loop: 7, add: 8 };
  const indentBySlot = { total: '    ', loop: '    ', add: '        ' };
  for (const slot of ARRAY_SUM_PRACTICE_FILL_SLOTS) {
    const piece = ARRAY_SUM_PRACTICE_FILL_BANK.find(item => item.id === fill[slot.id]);
    source[lineBySlot[slot.id]] = `${indentBySlot[slot.id]}${piece?.text || ''}`;
  }
  return source;
}

function parseArraySumPracticeSource(source) {
  if (!Array.isArray(source) || !source.every(line => typeof line === 'string')) throw new Error('Chương trình phải là danh sách dòng C++ dạng văn bản.');
  const findLine = pattern => source.findIndex(line => pattern.test(line));
  const lines = {
    values: findLine(/^\s*int a\[\] = \{\s*[-\d, ]+\s*\};$/),
    size: findLine(/^\s*const int n = \d+;$/),
    total: findLine(/^\s*int total = -?\d+;$/),
    loop: findLine(/^\s*for \(int i = (\d+); i < n( - 1)?; \+\+i\) \{$/),
    add: findLine(/^\s*total \+= a\[(i|i - 1)\];$/),
    output: findLine(/^\s*cout << total << '\\n';$/),
  };
  if (Object.values(lines).some(index => index < 0)) throw new Error('Không tìm thấy đủ cấu trúc C++ được hỗ trợ cho Array Sum.');
  const values = source[lines.values].match(/\{\s*([-\d, ]+)\s*\}/)[1].split(',').map(value => Number(value.trim()));
  const size = Number(source[lines.size].match(/=\s*(\d+);/)[1]);
  const initialTotal = Number(source[lines.total].match(/=\s*(-?\d+);/)[1]);
  const loopStart = Number(source[lines.loop].match(/int i = (\d+);/)[1]);
  if (values.some(value => !Number.isInteger(value)) || size !== values.length) throw new Error('Khai báo mảng và n phải khớp với nhau.');
  return {
    lines, values, size, initialTotal, loopStart,
    loopLimitMinus: source[lines.loop].includes('n - 1') ? 1 : 0,
    addOffset: source[lines.add].includes('i - 1') ? 1 : 0,
  };
}

function validateArraySumPracticeInput(values) {
  if (!Array.isArray(values) || values.length < 1 || values.length > 8 || values.some(value => !Number.isInteger(value))) throw new Error('Bộ chạy mẫu nhận từ 1 đến 8 số nguyên.');
}

function runArraySumPracticeSource(values, source = buildArraySumPracticeSource(values), makeTrace = false) {
  validateArraySumPracticeInput(values);
  const parsed = parseArraySumPracticeSource(source);
  if (parsed.values.join(',') !== values.join(',')) throw new Error('Input của trace phải giống mảng trong chương trình C++.');
  const frames = [];
  let index = parsed.loopStart, total = parsed.initialTotal, iterations = 0;
  const emit = (phase, line, extra = {}) => {
    if (makeTrace) frames.push({ phase, line, values: [...values], index, total, ...extra });
  };
  emit('initialize', parsed.lines.total, { summary: `total bắt đầu bằng ${total}.` });
  while (true) {
    if (++iterations > 12) throw new Error('Vòng lặp không tiến tới phần tử kế tiếp.');
    const inRange = index < values.length - parsed.loopLimitMinus;
    emit('loop-check', parsed.lines.loop, { inRange, summary: inRange ? `i = ${index} < n` : 'Đã đi hết các phần tử được duyệt.' });
    if (!inRange) break;
    const readIndex = index - parsed.addOffset;
    if (readIndex < 0 || readIndex >= values.length) throw new Error('Chỉ số đọc a[i] nằm ngoài mảng.');
    const before = total;
    total += values[readIndex];
    emit('add', parsed.lines.add, { readIndex, value: values[readIndex], before, total, summary: `${before} + ${values[readIndex]} = ${total}` });
    index += 1;
  }
  emit('output', parsed.lines.output, { summary: `Tổng cuối cùng: ${total}` });
  return { values: [...values], total, trace: frames, source: [...source], parsed };
}

if (typeof module !== 'undefined' && module.exports) module.exports = {
  ARRAY_SUM_PRACTICE_DEFAULT_VALUES, ARRAY_SUM_PRACTICE_CHALLENGE_VALUES,
  ARRAY_SUM_PRACTICE_FILL_SLOTS, ARRAY_SUM_PRACTICE_FILL_BANK, ARRAY_SUM_PRACTICE_CORRECT_FILL, ARRAY_SUM_PRACTICE_TEST_CASES,
  buildArraySumPracticeTemplate, buildArraySumPracticeSource, parseArraySumPracticeSource, validateArraySumPracticeInput, runArraySumPracticeSource,
};
