const LINEAR_PRACTICE_DEFAULT_VALUES = Object.freeze([3, 8, 4, 7, 2]);
const LINEAR_PRACTICE_DEFAULT_TARGET = 7;
const LINEAR_PRACTICE_CHALLENGE_VALUES = Object.freeze([6, 1, 4, 9, 3]);
const LINEAR_PRACTICE_CHALLENGE_TARGET = 9;

const LINEAR_PRACTICE_TEMPLATE = Object.freeze([
  '#include <iostream>', 'using namespace std;', '', 'int main() {',
  '    int a[] = { {{values}} };', '    const int n = {{size}};',
  '    const int target = {{target}};', '    {{result}}',
  '    {{loop}}', '        {{match}}', '            {{store}}', '            {{stop}}',
  '        }', '    }', "    cout << result << '\\n';", '    return 0;', '}',
]);

const LINEAR_PRACTICE_FILL_SLOTS = Object.freeze([
  { id: 'result', label: 'Mặc định là chưa tìm thấy', answer: 'int result = -1;' },
  { id: 'loop', label: 'Duyệt từ đầu đến cuối mảng', answer: 'for (int i = 0; i < n; ++i) {' },
  { id: 'match', label: 'So sánh phần tử hiện tại', answer: 'if (a[i] == target) {' },
  { id: 'store', label: 'Lưu chỉ số tìm thấy', answer: 'result = i;' },
  { id: 'stop', label: 'Dừng khi đã tìm thấy', answer: 'break;' },
]);

const LINEAR_PRACTICE_FILL_BANK = Object.freeze([
  { id: 'result', text: 'int result = -1;', slots: ['result'] },
  { id: 'result-zero', text: 'int result = 0;' },
  { id: 'result-size', text: 'int result = n;' },
  { id: 'loop', text: 'for (int i = 0; i < n; ++i) {', slots: ['loop'] },
  { id: 'loop-last', text: 'for (int i = 0; i < n - 1; ++i) {' },
  { id: 'loop-reverse', text: 'for (int i = n - 1; i >= 0; --i) {' },
  { id: 'match', text: 'if (a[i] == target) {', slots: ['match'] },
  { id: 'match-assign', text: 'if (a[i] = target) {' },
  { id: 'match-index', text: 'if (a[target] == i) {' },
  { id: 'store', text: 'result = i;', slots: ['store'] },
  { id: 'store-one-based', text: 'result = i + 1;' },
  { id: 'stop', text: 'break;', slots: ['stop'] },
  { id: 'stop-continue', text: 'continue;' },
]);

const LINEAR_PRACTICE_CORRECT_FILL = Object.freeze({ result: 'result', loop: 'loop', match: 'match', store: 'store', stop: 'stop' });
const LINEAR_PRACTICE_TEST_CASES = Object.freeze([
  { id: 'sample', name: 'Mảng mẫu · giữa', values: [3, 8, 4, 7, 2], target: 7, expected: 3 },
  { id: 'first', name: 'Phần tử đầu', values: [5, 1, 9], target: 5, expected: 0 },
  { id: 'last', name: 'Phần tử cuối', values: [3, 6, 9], target: 9, expected: 2 },
  { id: 'missing', name: 'Không có mục tiêu', values: [2, 5, 8], target: 7, expected: -1 },
  { id: 'duplicates', name: 'Giá trị trùng · lấy lần đầu', values: [4, 9, 9, 1], target: 9, expected: 1 },
  { id: 'single-hit', name: 'Một phần tử · có', values: [6], target: 6, expected: 0 },
  { id: 'single-miss', name: 'Một phần tử · không', values: [6], target: 4, expected: -1 },
  { id: 'negative', name: 'Số âm', values: [-4, 2, -7], target: -7, expected: 2 },
]);

function buildLinearPracticeTemplate(values = LINEAR_PRACTICE_DEFAULT_VALUES, target = LINEAR_PRACTICE_DEFAULT_TARGET) {
  return LINEAR_PRACTICE_TEMPLATE.map(line => line.replace('{{values}}', values.join(', ')).replace('{{size}}', String(values.length)).replace('{{target}}', String(target)));
}

function buildLinearPracticeSource(values = LINEAR_PRACTICE_DEFAULT_VALUES, target = LINEAR_PRACTICE_DEFAULT_TARGET, fill = LINEAR_PRACTICE_CORRECT_FILL) {
  const source = buildLinearPracticeTemplate(values, target);
  const lineBySlot = { result: 7, loop: 8, match: 9, store: 10, stop: 11 };
  const indentBySlot = { result: '    ', loop: '    ', match: '        ', store: '            ', stop: '            ' };
  for (const slot of LINEAR_PRACTICE_FILL_SLOTS) {
    const piece = LINEAR_PRACTICE_FILL_BANK.find(item => item.id === fill[slot.id]);
    source[lineBySlot[slot.id]] = `${indentBySlot[slot.id]}${piece?.text || ''}`;
  }
  return source;
}

function parseLinearPracticeSource(source) {
  if (!Array.isArray(source) || !source.every(line => typeof line === 'string')) throw new Error('Chương trình phải là danh sách dòng C++ dạng văn bản.');
  const findLine = pattern => source.findIndex(line => pattern.test(line));
  const lines = {
    values: findLine(/^\s*int a\[\] = \{\s*[-\d, ]+\s*\};$/),
    size: findLine(/^\s*const int n = \d+;$/),
    target: findLine(/^\s*const int target = -?\d+;$/),
    result: findLine(/^\s*int result = -?\d+;$/),
    loop: findLine(/^\s*for \(int i = 0; i < n( - 1)?; \+\+i\) \{$/),
    match: findLine(/^\s*if \(a\[i\] (==|!=) target\) \{$/),
    store: findLine(/^\s*result = i( \+ (\d+))?;$/),
    stop: findLine(/^\s*break;$/),
    output: findLine(/^\s*cout << result << '\\n';$/),
  };
  if (Object.values(lines).some(index => index < 0)) throw new Error('Không tìm thấy đủ cấu trúc C++ được hỗ trợ cho Linear Search.');
  const values = source[lines.values].match(/\{\s*([-\d, ]+)\s*\}/)[1].split(',').map(value => Number(value.trim()));
  const size = Number(source[lines.size].match(/=\s*(\d+);/)[1]);
  const target = Number(source[lines.target].match(/=\s*(-?\d+);/)[1]);
  const initialResult = Number(source[lines.result].match(/=\s*(-?\d+);/)[1]);
  if (values.some(value => !Number.isInteger(value)) || !Number.isInteger(target) || size !== values.length) throw new Error('Khai báo mảng, n và target phải khớp với nhau.');
  return {
    lines, values, size, target, initialResult,
    loopLimitMinus: source[lines.loop].includes('n - 1') ? 1 : 0,
    matchOperator: source[lines.match].match(/a\[i\] (==|!=) target/)[1],
    resultOffset: Number(source[lines.store].match(/result = i(?: \+ (\d+))?;/)[1] || 0),
  };
}

function validateLinearPracticeInput(values, target) {
  if (!Array.isArray(values) || values.length < 1 || values.length > 8 || values.some(value => !Number.isInteger(value))) throw new Error('Bộ chạy mẫu nhận từ 1 đến 8 số nguyên.');
  if (!Number.isInteger(target)) throw new Error('Giá trị cần tìm phải là số nguyên.');
}

function runLinearPracticeSource(values, target, source = buildLinearPracticeSource(values, target), makeTrace = false) {
  validateLinearPracticeInput(values, target);
  const parsed = parseLinearPracticeSource(source);
  if (parsed.values.join(',') !== values.join(',') || parsed.target !== target) throw new Error('Input của trace phải giống mảng và mục tiêu trong chương trình C++.');
  const frames = [];
  let index = 0, result = parsed.initialResult, comparisons = 0, iterations = 0, found = false;
  const emit = (phase, line, extra = {}) => {
    if (makeTrace) frames.push({ phase, line, values: [...values], index, target, result, comparisons, ...extra });
  };
  while (true) {
    if (++iterations > 12) throw new Error('Vòng lặp không tiến tới phần tử kế tiếp.');
    const inRange = index < values.length - parsed.loopLimitMinus;
    emit('loop-check', parsed.lines.loop, { inRange, summary: inRange ? `i = ${index} < n` : 'Đã duyệt hết phần tử được phép.' });
    if (!inRange) break;
    comparisons += 1;
    const equal = values[index] === target;
    const decision = parsed.matchOperator === '==' ? equal : !equal;
    emit('compare', parsed.lines.match, { equal, decision, value: values[index], summary: `a[${index}] = ${values[index]} ${parsed.matchOperator} ${target}` });
    if (decision) {
      result = index + parsed.resultOffset;
      found = true;
      emit('store', parsed.lines.store, { summary: `result = ${result}` });
      emit('break', parsed.lines.stop, { summary: 'Dừng vòng lặp sau khi đã ghi nhận kết quả.' });
      break;
    }
    index += 1;
  }
  emit('output', parsed.lines.output, { summary: `Kết quả chỉ số: ${result}` });
  return { values: [...values], target, index: result, found, comparisons, trace: frames, source: [...source], parsed };
}

if (typeof module !== 'undefined' && module.exports) module.exports = {
  LINEAR_PRACTICE_DEFAULT_VALUES, LINEAR_PRACTICE_DEFAULT_TARGET, LINEAR_PRACTICE_CHALLENGE_VALUES, LINEAR_PRACTICE_CHALLENGE_TARGET,
  LINEAR_PRACTICE_FILL_SLOTS, LINEAR_PRACTICE_FILL_BANK, LINEAR_PRACTICE_CORRECT_FILL, LINEAR_PRACTICE_TEST_CASES,
  buildLinearPracticeTemplate, buildLinearPracticeSource, parseLinearPracticeSource, validateLinearPracticeInput, runLinearPracticeSource,
};
