const TWO_SUM_PRACTICE_DEFAULT_VALUES = Object.freeze([1, 2, 4, 7, 11]);
const TWO_SUM_PRACTICE_DEFAULT_TARGET = 9;
const TWO_SUM_PRACTICE_CHALLENGE_VALUES = Object.freeze([1, 3, 5, 6, 8, 10]);
const TWO_SUM_PRACTICE_CHALLENGE_TARGET = 14;

const TWO_SUM_PRACTICE_TEMPLATE = Object.freeze([
  '#include <iostream>', '#include <utility>', 'using namespace std;', 'int main() {',
  '    int a[] = {{{values}}};', '    int n = sizeof(a) / sizeof(a[0]);',
  '    int target = {{target}};', '    {{left}}', '    {{right}}', '    {{result}}',
  '    {{loop}}', '        {{sum}}', '        {{equal}}', '            {{save}}',
  '            break;', '        }', '        {{less}}', '            {{advanceLeft}}',
  '        } else {', '            {{advanceRight}}', '        }', '    }',
  '    if (result.first == -1) {', '        cout << "Not found\\n";', '    } else {',
  '        cout << "Indices: (" << result.first << ", " << result.second << ")\\n";',
  '        cout << "Values: (" << a[result.first] << ", " << a[result.second] << ")\\n";',
  '    }', '    return 0;', '}',
]);

const TWO_SUM_PRACTICE_FILL_SLOTS = Object.freeze([
  { id: 'left', answer: 'int left = 0;' },
  { id: 'right', answer: 'int right = n - 1;' },
  { id: 'result', answer: 'pair<int, int> result{-1, -1};' },
  { id: 'loop', answer: 'while (left < right) {' },
  { id: 'sum', answer: 'int sum = a[left] + a[right];' },
  { id: 'equal', answer: 'if (sum == target) {' },
  { id: 'save', answer: 'result = {left, right};' },
  { id: 'less', answer: 'if (sum < target) {' },
  { id: 'advanceLeft', answer: '++left;' },
  { id: 'advanceRight', answer: '--right;' },
]);

const TWO_SUM_PRACTICE_FILL_BANK = Object.freeze([
  { id: 'left', text: 'int left = 0;', slot: 'left' },
  { id: 'left-one', text: 'int left = 1;' },
  { id: 'right', text: 'int right = n - 1;', slot: 'right' },
  { id: 'right-short', text: 'int right = n - 2;' },
  { id: 'result', text: 'pair<int, int> result{-1, -1};', slot: 'result' },
  { id: 'result-zero', text: 'pair<int, int> result{0, 0};' },
  { id: 'loop', text: 'while (left < right) {', slot: 'loop' },
  { id: 'loop-equal', text: 'while (left <= right) {' },
  { id: 'loop-reversed', text: 'while (left > right) {' },
  { id: 'sum', text: 'int sum = a[left] + a[right];', slot: 'sum' },
  { id: 'sum-next', text: 'int sum = a[left] + a[right + 1];' },
  { id: 'equal', text: 'if (sum == target) {', slot: 'equal' },
  { id: 'equal-not', text: 'if (sum != target) {' },
  { id: 'save', text: 'result = {left, right};', slot: 'save' },
  { id: 'save-reversed', text: 'result = {right, left};' },
  { id: 'less', text: 'if (sum < target) {', slot: 'less' },
  { id: 'less-reversed', text: 'if (sum > target) {' },
  { id: 'advanceLeft', text: '++left;', slot: 'advanceLeft' },
  { id: 'advanceLeft-wrong', text: '--left;' },
  { id: 'advanceRight', text: '--right;', slot: 'advanceRight' },
  { id: 'advanceRight-wrong', text: '++right;' },
]);

const TWO_SUM_PRACTICE_CORRECT_FILL = Object.freeze(Object.fromEntries(
  TWO_SUM_PRACTICE_FILL_SLOTS.map(slot => [slot.id, slot.id]),
));

const TWO_SUM_PRACTICE_TEST_CASES = Object.freeze([
  { id: 'sample', name: 'Cặp trong mảng mẫu', values: [1, 2, 4, 7, 11], target: 9, expected: [1, 3] },
  { id: 'first', name: 'Cặp bắt đầu ở đầu dãy', values: [2, 4, 8, 11], target: 6, expected: [0, 1] },
  { id: 'last', name: 'Cặp ở cuối dãy', values: [1, 3, 5, 7, 10], target: 17, expected: [3, 4] },
  { id: 'missing', name: 'Không có cặp phù hợp', values: [1, 2, 5, 9], target: 8, expected: null },
  { id: 'duplicates', name: 'Giá trị trùng', values: [1, 2, 2, 3], target: 4, expected: [0, 3] },
  { id: 'negative', name: 'Có số âm', values: [-9, -5, -3, 1, 8], target: 3, expected: [1, 4] },
  { id: 'two-items', name: 'Dãy chỉ có hai số', values: [3, 8], target: 11, expected: [0, 1] },
  { id: 'pair-same-value', name: 'Hai vị trí có cùng giá trị', values: [2, 2, 5], target: 4, expected: [0, 1] },
]);

function buildTwoSumPracticeTemplate(values = TWO_SUM_PRACTICE_DEFAULT_VALUES, target = TWO_SUM_PRACTICE_DEFAULT_TARGET) {
  return TWO_SUM_PRACTICE_TEMPLATE.map(line => line.replace('{{values}}', values.join(', ')).replace('{{target}}', String(target)));
}

function buildTwoSumPracticeSource(values = TWO_SUM_PRACTICE_DEFAULT_VALUES, target = TWO_SUM_PRACTICE_DEFAULT_TARGET, fill = TWO_SUM_PRACTICE_CORRECT_FILL) {
  const source = buildTwoSumPracticeTemplate(values, target);
  const lineBySlot = { left: 7, right: 8, result: 9, loop: 10, sum: 11, equal: 12, save: 13, less: 16, advanceLeft: 17, advanceRight: 19 };
  const indentBySlot = { left: '    ', right: '    ', result: '    ', loop: '    ', sum: '        ', equal: '        ', save: '            ', less: '        ', advanceLeft: '            ', advanceRight: '            ' };
  for (const slot of TWO_SUM_PRACTICE_FILL_SLOTS) {
    const piece = TWO_SUM_PRACTICE_FILL_BANK.find(item => item.id === fill[slot.id]);
    source[lineBySlot[slot.id]] = `${indentBySlot[slot.id]}${piece?.text || ''}`;
  }
  return source;
}

function validateTwoSumPracticeInput(values, target) {
  if (!Array.isArray(values) || values.length < 2 || values.length > 8 || values.some(value => !Number.isInteger(value) || Math.abs(value) > 1_000_000)) throw new Error('Bộ chạy nhận từ 2 đến 8 số nguyên trong khoảng ±1.000.000.');
  if (values.some((value, index) => index > 0 && values[index - 1] > value)) throw new Error('Dãy đầu vào phải được sắp xếp tăng dần.');
  if (!Number.isInteger(target) || Math.abs(target) > 2_000_000) throw new Error('Target phải là số nguyên trong khoảng ±2.000.000.');
}

function parseTwoSumPracticeSource(source) {
  if (!Array.isArray(source) || !source.every(line => typeof line === 'string')) throw new Error('Chương trình phải là danh sách dòng C++ dạng văn bản.');
  const findLine = pattern => source.findIndex(line => pattern.test(line));
  const lines = {
    values: findLine(/^\s*int a\[\] = \{\s*[-\d, ]+\s*\};$/),
    size: findLine(/^\s*int n = sizeof\(a\) \/ sizeof\(a\[0\]\);$/),
    target: findLine(/^\s*int target = -?\d+;$/),
    left: findLine(/^\s*int left = (\d+);$/),
    right: findLine(/^\s*int right = n - (\d+);$/),
    result: findLine(/^\s*pair<int, int> result\{-?\d+, -?\d+\};$/),
    loop: findLine(/^\s*while \(left (<=|<) right\) \{$/),
    sum: findLine(/^\s*int sum = a\[left\] \+ a\[right\];$/),
    equal: findLine(/^\s*if \(sum (==|!=) target\) \{$/),
    save: findLine(/^\s*result = \{left, right\};$/),
    less: findLine(/^\s*if \(sum ([<>]) target\) \{$/),
    advanceLeft: findLine(/^\s*(\+\+left|left\+\+|--left|left--);$/),
    advanceRight: findLine(/^\s*(--right|right--|\+\+right|right\+\+);$/),
    notFound: findLine(/^\s*if \(result\.first == -1\) \{$/),
    output: findLine(/^\s*cout << "Not found\\n";$/),
  };
  if (Object.values(lines).some(index => index < 0)) throw new Error('Không tìm thấy đủ cấu trúc C++ được hỗ trợ cho Two Sum.');
  const values = source[lines.values].match(/\{\s*([-\d, ]+)\s*\}/)[1].split(',').map(value => Number(value.trim()));
  const target = Number(source[lines.target].match(/=\s*(-?\d+);/)[1]);
  const size = values.length;
  const leftStart = Number(source[lines.left].match(/=\s*(\d+);/)[1]);
  const rightOffset = Number(source[lines.right].match(/n - (\d+);/)[1]);
  const resultStart = source[lines.result].match(/\{\s*(-?\d+)\s*,\s*(-?\d+)\s*\}/).slice(1).map(Number);
  if (values.some(value => !Number.isInteger(value)) || values.length !== size) throw new Error('Khai báo mảng và số phần tử n phải khớp.');
  return {
    lines, values, target, size, leftStart, rightOffset, resultStart,
    loopInclusive: source[lines.loop].includes('<= right'),
    equalOperator: source[lines.equal].includes('!= target') ? '!=' : '==',
    directionOperator: source[lines.less].includes('> target') ? '>' : '<',
    advanceLeft: /^(--left|left--)/.test(source[lines.advanceLeft].trim()) ? -1 : 1,
    advanceRight: /^(\+\+right|right\+\+)/.test(source[lines.advanceRight].trim()) ? 1 : -1,
  };
}

function runTwoSumPracticeSource(values, target, source = buildTwoSumPracticeSource(values, target)) {
  validateTwoSumPracticeInput(values, target);
  const parsed = parseTwoSumPracticeSource(source);
  if (parsed.values.join(',') !== values.join(',') || parsed.target !== target) throw new Error('Input của trace phải giống dãy và target trong chương trình C++.');
  let left = parsed.leftStart, right = parsed.size - parsed.rightOffset;
  let resultIndices = parsed.resultStart[0] === -1 ? null : [...parsed.resultStart];
  const trace = [], comparisons = [];
  const emit = (phase, line, detail = {}) => trace.push({ phase, line, left, right, ...detail });
  emit('initialize', parsed.lines.left, { summary: `left = ${left}; right = ${right}` });
  for (let turn = 0; ; turn += 1) {
    if (turn > 12) throw new Error('Hai con trỏ không tiến tới điểm dừng.');
    const inRange = parsed.loopInclusive ? left <= right : left < right;
    emit('loop-check', parsed.lines.loop, { inRange });
    if (!inRange) break;
    if (left < 0 || right >= values.length || left >= values.length || right < 0) throw new Error('Con trỏ nằm ngoài phạm vi mảng.');
    const sum = values[left] + values[right];
    emit('sum', parsed.lines.sum, { sum, leftValue: values[left], rightValue: values[right] });
    const equal = parsed.equalOperator === '==' ? sum === target : sum !== target;
    if (equal) {
      const decision = { left, right, sum, target, choice: 'found', line: parsed.lines.equal };
      comparisons.push(decision); emit('decision', parsed.lines.equal, decision);
      resultIndices = [left, right];
      emit('save', parsed.lines.save, { resultIndices: [...resultIndices] });
      break;
    }
    const goesLeft = parsed.directionOperator === '<' ? sum < target : sum > target;
    const choice = goesLeft ? 'left' : 'right';
    const decision = { left, right, sum, target, choice, line: goesLeft ? parsed.lines.advanceLeft : parsed.lines.advanceRight };
    comparisons.push(decision); emit('decision', parsed.lines.less, decision);
    if (goesLeft) { left += parsed.advanceLeft; emit('move-left', parsed.lines.advanceLeft); }
    else { right += parsed.advanceRight; emit('move-right', parsed.lines.advanceRight); }
  }
  const output = resultIndices
    ? [`Indices: (${resultIndices[0]}, ${resultIndices[1]})`, `Values: (${values[resultIndices[0]]}, ${values[resultIndices[1]]})`]
    : ['Not found'];
  emit('output', parsed.lines.notFound, { resultIndices: resultIndices ? [...resultIndices] : null, output: [...output] });
  return { values: [...values], target, resultIndices, output, comparisons, trace, source: [...source], parsed };
}

if (typeof module !== 'undefined' && module.exports) module.exports = {
  TWO_SUM_PRACTICE_DEFAULT_VALUES, TWO_SUM_PRACTICE_DEFAULT_TARGET,
  TWO_SUM_PRACTICE_CHALLENGE_VALUES, TWO_SUM_PRACTICE_CHALLENGE_TARGET,
  TWO_SUM_PRACTICE_FILL_SLOTS, TWO_SUM_PRACTICE_FILL_BANK, TWO_SUM_PRACTICE_CORRECT_FILL,
  TWO_SUM_PRACTICE_TEST_CASES, buildTwoSumPracticeTemplate, buildTwoSumPracticeSource,
  validateTwoSumPracticeInput, parseTwoSumPracticeSource, runTwoSumPracticeSource,
};
