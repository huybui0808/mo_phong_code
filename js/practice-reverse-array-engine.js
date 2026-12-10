const REVERSE_ARRAY_PRACTICE_DEFAULT_VALUES = Object.freeze([2, 5, 1, 4, 8]);
const REVERSE_ARRAY_PRACTICE_CHALLENGE_VALUES = Object.freeze([7, 2, 9, 4, 6, 1]);

const REVERSE_ARRAY_PRACTICE_TEMPLATE = Object.freeze([
  '#include <algorithm>', '#include <iostream>', 'using namespace std;', 'int main() {',
  '    int a[] = {{{values}}};', '    int n = sizeof(a) / sizeof(a[0]);',
  '    {{indices}}', '    {{loop}}', '        {{swap}}', '        {{advance}}', '    }',
  "    for (int i = 0; i < n; ++i) cout << a[i] << ' ';", '    return 0;', '}',
]);

const REVERSE_ARRAY_PRACTICE_FILL_SLOTS = Object.freeze([
  { id: 'indices', answer: 'int left = 0, right = n - 1;' },
  { id: 'loop', answer: 'while (left < right) {' },
  { id: 'swap', answer: 'swap(a[left], a[right]);' },
  { id: 'advance', answer: '++left; --right;' },
]);

const REVERSE_ARRAY_PRACTICE_FILL_BANK = Object.freeze([
  { id: 'indices', text: 'int left = 0, right = n - 1;', slots: ['indices'] },
  { id: 'indices-start-one', text: 'int left = 1, right = n - 1;' },
  { id: 'indices-right-n', text: 'int left = 0, right = n;' },
  { id: 'indices-short', text: 'int left = 0, right = n - 2;' },
  { id: 'loop', text: 'while (left < right) {', slots: ['loop'] },
  { id: 'loop-equal', text: 'while (left <= right) {' },
  { id: 'loop-wrong', text: 'while (left > right) {' },
  { id: 'swap', text: 'swap(a[left], a[right]);', slots: ['swap'] },
  { id: 'swap-neighbor', text: 'swap(a[left], a[right - 1]);' },
  { id: 'copy', text: 'a[left] = a[right];' },
  { id: 'advance', text: '++left; --right;', slots: ['advance'] },
  { id: 'advance-away', text: '--left; ++right;' },
  { id: 'advance-left', text: '++left; ++right;' },
]);

const REVERSE_ARRAY_PRACTICE_CORRECT_FILL = Object.freeze({ indices: 'indices', loop: 'loop', swap: 'swap', advance: 'advance' });
const REVERSE_ARRAY_PRACTICE_TEST_CASES = Object.freeze([
  { id: 'sample', name: 'Mảng mẫu, số phần tử lẻ', values: [2, 5, 1, 4, 8], expected: [8, 4, 1, 5, 2] },
  { id: 'challenge', name: 'Mảng chẵn', values: [7, 2, 9, 4, 6, 1], expected: [1, 6, 4, 9, 2, 7] },
  { id: 'single', name: 'Một phần tử', values: [3], expected: [3] },
  { id: 'pair', name: 'Hai phần tử', values: [2, 9], expected: [9, 2] },
  { id: 'even', name: 'Bốn phần tử', values: [1, 4, 6, 8], expected: [8, 6, 4, 1] },
  { id: 'negative', name: 'Có số âm và số 0', values: [-4, 0, 7, -2], expected: [-2, 7, 0, -4] },
  { id: 'duplicates', name: 'Có giá trị trùng', values: [5, 1, 5, 1], expected: [1, 5, 1, 5] },
  { id: 'maximum', name: 'Tám phần tử', values: [-3, 6, -7, 8, 2, 0, 11, 4], expected: [4, 11, 0, 2, 8, -7, 6, -3] },
]);

function buildReverseArrayPracticeTemplate(values = REVERSE_ARRAY_PRACTICE_DEFAULT_VALUES) {
  return REVERSE_ARRAY_PRACTICE_TEMPLATE.map(line => line
    .replace('{{values}}', values.join(', '))
    .replace('{{size}}', String(values.length)));
}

function buildReverseArrayPracticeSource(values = REVERSE_ARRAY_PRACTICE_DEFAULT_VALUES, fill = REVERSE_ARRAY_PRACTICE_CORRECT_FILL) {
  const source = buildReverseArrayPracticeTemplate(values);
  const lineBySlot = { indices: 6, loop: 7, swap: 8, advance: 9 };
  const indentBySlot = { indices: '    ', loop: '    ', swap: '        ', advance: '        ' };
  for (const slot of REVERSE_ARRAY_PRACTICE_FILL_SLOTS) {
    const piece = REVERSE_ARRAY_PRACTICE_FILL_BANK.find(item => item.id === fill[slot.id]);
    source[lineBySlot[slot.id]] = `${indentBySlot[slot.id]}${piece?.text || ''}`;
  }
  return source;
}

function parseReverseArrayPracticeSource(source) {
  if (!Array.isArray(source) || !source.every(line => typeof line === 'string')) throw new Error('Chương trình phải là danh sách dòng C++ dạng văn bản.');
  const findLine = pattern => source.findIndex(line => pattern.test(line));
  const lines = {
    array: findLine(/^\s*int a\[\] = \{\s*-?\d+(?:\s*,\s*-?\d+)*\s*\};$/),
    indices: findLine(/^\s*int left = -?\d+, right = n(?: - \d+)?;$/),
    loop: findLine(/^\s*while \(left (?:<|<=|>|>=) right\) \{$/),
    swap: findLine(/^\s*swap\(a\[left(?: \+ \d+)?\], a\[right(?: - \d+)?\]\);$/),
    advance: findLine(/^\s*(?:\+\+|--)left;\s*(?:\+\+|--)right;$/),
    output: findLine(/^\s*for \(int i = 0; i < n; \+\+i\) cout << a\[i\] << ' ';$/),
  };
  if (Object.values(lines).some(index => index < 0) || !source.some(line => line.includes('int main()'))
    || !source.some(line => line.includes('return 0;')) || source.at(-1)?.trim() !== '}') {
    throw new Error('Không tìm thấy đủ cấu trúc C++ của chương trình đảo mảng.');
  }
  const values = source[lines.array].match(/\{\s*(-?\d+(?:\s*,\s*-?\d+)*)\s*\}/)[1].split(',').map(value => Number(value.trim()));
  const indices = source[lines.indices].match(/int left = (-?\d+), right = n(?: - (\d+))?;/);
  const condition = source[lines.loop].match(/left (<=|>=|<|>) right/)[1];
  const swap = source[lines.swap].match(/swap\(a\[left(?: \+ (\d+))?\], a\[right(?: - (\d+))?\]\);/);
  const moves = source[lines.advance].match(/(\+\+|--)(left);\s*(\+\+|--)(right);/);
  return {
    lines, values, leftStart: Number(indices[1]), rightOffset: indices[2] === undefined ? 0 : Number(indices[2]), condition,
    leftSwapOffset: swap[1] === undefined ? 0 : Number(swap[1]), rightSwapOffset: swap[2] === undefined ? 0 : Number(swap[2]),
    leftDelta: moves[1] === '++' ? 1 : -1, rightDelta: moves[3] === '++' ? 1 : -1,
  };
}

function validateReverseArrayPracticeInput(values) {
  if (!Array.isArray(values) || values.length < 1 || values.length > 8 || values.some(value => !Number.isInteger(value))) {
    throw new Error('Bộ chạy mẫu nhận từ 1 đến 8 số nguyên.');
  }
}

function runReverseArrayPracticeSource(values, source = buildReverseArrayPracticeSource(values), makeTrace = false) {
  validateReverseArrayPracticeInput(values);
  const parsed = parseReverseArrayPracticeSource(source);
  if (parsed.values.join(',') !== values.join(',')) throw new Error('Input của trace phải giống mảng trong chương trình C++.');
  const result = [...values], frames = [];
  let left = parsed.leftStart, right = values.length - parsed.rightOffset, iterations = 0;
  const conditionIsTrue = () => parsed.condition === '<' ? left < right
    : parsed.condition === '<=' ? left <= right : parsed.condition === '>' ? left > right : left >= right;
  const emit = (phase, line, extra = {}) => {
    if (makeTrace) frames.push({ phase, line, values: [...result], left, right, ...extra });
  };
  emit('initialize', parsed.lines.indices);
  while (true) {
    if (++iterations > values.length + 2) throw new Error('Vòng lặp không tiến về giữa mảng.');
    const condition = conditionIsTrue();
    emit('condition', parsed.lines.loop, { condition, summary: condition ? 'left còn đứng trước right.' : 'Hai đầu đã gặp hoặc đi qua nhau.' });
    if (!condition) break;
    const leftIndex = left + parsed.leftSwapOffset, rightIndex = right - parsed.rightSwapOffset;
    if (leftIndex < 0 || rightIndex < 0 || leftIndex >= result.length || rightIndex >= result.length) throw new Error('Cặp chỉ số swap nằm ngoài mảng.');
    const before = [...result];
    [result[leftIndex], result[rightIndex]] = [result[rightIndex], result[leftIndex]];
    emit('swap', parsed.lines.swap, { leftIndex, rightIndex, before, summary: `Đổi a[${leftIndex}] với a[${rightIndex}].` });
    left += parsed.leftDelta;
    right += parsed.rightDelta;
    emit('advance', parsed.lines.advance, { summary: `left = ${left}; right = ${right}.` });
  }
  emit('output', parsed.lines.output, { summary: 'In mảng sau khi đảo.' });
  return { values: [...values], result, trace: frames, source: [...source], parsed };
}

if (typeof module !== 'undefined' && module.exports) module.exports = {
  REVERSE_ARRAY_PRACTICE_DEFAULT_VALUES, REVERSE_ARRAY_PRACTICE_CHALLENGE_VALUES,
  REVERSE_ARRAY_PRACTICE_FILL_SLOTS, REVERSE_ARRAY_PRACTICE_FILL_BANK, REVERSE_ARRAY_PRACTICE_CORRECT_FILL,
  REVERSE_ARRAY_PRACTICE_TEST_CASES, buildReverseArrayPracticeTemplate, buildReverseArrayPracticeSource,
  parseReverseArrayPracticeSource, validateReverseArrayPracticeInput, runReverseArrayPracticeSource,
};
