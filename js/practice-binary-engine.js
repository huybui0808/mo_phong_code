const BINARY_PRACTICE_DEFAULT_VALUES = Object.freeze([1, 3, 5, 7, 9, 11, 13]);
const BINARY_PRACTICE_DEFAULT_TARGET = 9;
const BINARY_PRACTICE_CHALLENGE_TARGET = 8;

const BINARY_PRACTICE_TEMPLATE = Object.freeze([
  '#include <iostream>', 'using namespace std;', '', 'int main() {',
  '    int a[] = { {{values}} };', '    const int n = {{size}};',
  '    const int target = {{target}};', '    int left = 0, right = n - 1, result = -1;',
  '    {{loop}}', '        {{middle}}', '        {{equal}}',
  '            {{found}}', '            break;', '        }',
  '        {{less}}', '            {{lower}}', '        } else {',
  '            {{upper}}', '        }', '    }',
  "    cout << result << '\\n';", '    return 0;', '}',
]);

const BINARY_PRACTICE_FILL_SLOTS = Object.freeze([
  { id: 'loop', label: 'Tiếp tục khi khoảng còn phần tử', answer: 'while (left <= right) {' },
  { id: 'middle', label: 'Lấy vị trí giữa', answer: 'int mid = left + (right - left) / 2;' },
  { id: 'equal', label: 'Kiểm tra đã gặp mục tiêu', answer: 'if (a[mid] == target) {' },
  { id: 'found', label: 'Ghi nhận chỉ số tìm thấy', answer: 'result = mid;' },
  { id: 'less', label: 'So sánh để chọn nửa', answer: 'if (a[mid] < target) {' },
  { id: 'lower', label: 'Bỏ nửa trái đã xét', answer: 'left = mid + 1;' },
  { id: 'upper', label: 'Bỏ nửa phải đã xét', answer: 'right = mid - 1;' },
]);

const BINARY_PRACTICE_FILL_BANK = Object.freeze([
  { id: 'loop', text: 'while (left <= right) {', slots: ['loop'] },
  { id: 'loop-open', text: 'while (left < right) {' },
  { id: 'loop-never', text: 'while (left >= right) {' },
  { id: 'middle', text: 'int mid = left + (right - left) / 2;', slots: ['middle'] },
  { id: 'middle-overflow', text: 'int mid = (left + right) / 2;' },
  { id: 'middle-right', text: 'int mid = left + (right - left + 1) / 2;' },
  { id: 'equal', text: 'if (a[mid] == target) {', slots: ['equal'] },
  { id: 'equal-not', text: 'if (a[mid] != target) {' },
  { id: 'equal-index', text: 'if (a[left] == target) {' },
  { id: 'found', text: 'result = mid;', slots: ['found'] },
  { id: 'found-one-based', text: 'result = mid + 1;' },
  { id: 'less', text: 'if (a[mid] < target) {', slots: ['less'] },
  { id: 'less-reversed', text: 'if (a[mid] > target) {' },
  { id: 'lower', text: 'left = mid + 1;', slots: ['lower'] },
  { id: 'lower-stall', text: 'left = mid;' },
  { id: 'upper', text: 'right = mid - 1;', slots: ['upper'] },
  { id: 'upper-stall', text: 'right = mid;' },
]);

const BINARY_PRACTICE_CORRECT_FILL = Object.freeze({
  loop: 'loop', middle: 'middle', equal: 'equal', found: 'found', less: 'less', lower: 'lower', upper: 'upper',
});

const BINARY_PRACTICE_TEST_CASES = Object.freeze([
  { id: 'sample', name: 'Mảng mẫu · giữa', values: [1, 3, 5, 7, 9, 11, 13], target: 9 },
  { id: 'first', name: 'Phần tử đầu', values: [1, 3, 5, 7], target: 1 },
  { id: 'last', name: 'Phần tử cuối', values: [2, 4, 6, 8], target: 8 },
  { id: 'single-hit', name: 'Một phần tử · có', values: [6], target: 6 },
  { id: 'single-miss', name: 'Một phần tử · không', values: [6], target: 4 },
  { id: 'missing', name: 'Nằm giữa hai số', values: [2, 4, 6, 8], target: 5 },
  { id: 'duplicates', name: 'Giá trị trùng', values: [1, 2, 2, 2, 3], target: 2 },
  { id: 'pair', name: 'Hai phần tử', values: [10, 20], target: 10 },
]);

function buildBinaryPracticeTemplate(values = BINARY_PRACTICE_DEFAULT_VALUES, target = BINARY_PRACTICE_DEFAULT_TARGET) {
  return BINARY_PRACTICE_TEMPLATE.map(line => line.replace('{{values}}', values.join(', ')).replace('{{size}}', String(values.length)).replace('{{target}}', String(target)));
}

function buildBinaryPracticeSource(values = BINARY_PRACTICE_DEFAULT_VALUES, target = BINARY_PRACTICE_DEFAULT_TARGET, fill = BINARY_PRACTICE_CORRECT_FILL) {
  const source = buildBinaryPracticeTemplate(values, target);
  const lineBySlot = { loop: 8, middle: 9, equal: 10, found: 11, less: 14, lower: 15, upper: 17 };
  for (const slot of BINARY_PRACTICE_FILL_SLOTS) {
    const piece = BINARY_PRACTICE_FILL_BANK.find(item => item.id === fill[slot.id]);
    const indent = ['loop'].includes(slot.id) ? '    ' : ['middle', 'equal', 'less'].includes(slot.id) ? '        ' : '            ';
    source[lineBySlot[slot.id]] = `${indent}${piece?.text || ''}`;
  }
  return source;
}

function parseBinaryPracticeSource(source) {
  if (!Array.isArray(source) || !source.every(line => typeof line === 'string')) throw new Error('Chương trình phải là danh sách dòng C++ dạng văn bản.');
  const findLine = pattern => source.findIndex(line => pattern.test(line));
  const lines = {
    values: findLine(/^\s*int a\[\] = \{\s*[-\d, ]+\s*\};$/),
    target: findLine(/^\s*const int target = -?\d+;$/),
    loop: findLine(/^\s*while \(left (<=|<) right\) \{$/),
    middle: findLine(/^\s*int mid = left \+ \(right - left\) \/ 2;$/),
    equal: findLine(/^\s*if \(a\[mid\] (==|!=) target\) \{$/),
    found: findLine(/^\s*result = mid( \+ (\d+))?;$/),
    less: findLine(/^\s*if \(a\[mid\] ([<>]) target\) \{$/),
    lower: findLine(/^\s*left = mid( \+ (\d+))?;$/),
    upper: findLine(/^\s*right = mid( - (\d+))?;$/),
    output: findLine(/^\s*cout << result << '\\n';$/),
  };
  if (Object.values(lines).some(index => index < 0)) throw new Error('Không tìm thấy đủ cấu trúc C++ được hỗ trợ cho Binary Search.');
  const values = source[lines.values].match(/\{\s*([-\d, ]+)\s*\}/)[1].split(',').map(value => Number(value.trim()));
  const target = Number(source[lines.target].match(/=\s*(-?\d+);/)[1]);
  if (values.some(value => !Number.isInteger(value)) || !Number.isInteger(target)) throw new Error('Dữ liệu phải là các số nguyên.');
  return {
    lines,
    values,
    target,
    loopOperator: source[lines.loop].match(/left (<=|<) right/)[1],
    equalOperator: source[lines.equal].match(/a\[mid\] (==|!=) target/)[1],
    foundOffset: Number(source[lines.found].match(/result = mid(?: \+ (\d+))?;/)[1] || 0),
    lessOperator: source[lines.less].match(/a\[mid\] ([<>]) target/)[1],
    lowerOffset: Number(source[lines.lower].match(/left = mid(?: \+ (\d+))?;/)[1] || 0),
    upperOffset: Number(source[lines.upper].match(/right = mid(?: - (\d+))?;/)[1] || 0),
  };
}

function validateBinaryPracticeInput(values, target) {
  if (!Array.isArray(values) || values.length < 1 || values.length > 8 || values.some(value => !Number.isInteger(value))) {
    throw new Error('Bộ chạy mẫu nhận từ 1 đến 8 số nguyên đã tăng dần.');
  }
  if (values.some((value, index) => index > 0 && value < values[index - 1])) throw new Error('Binary Search cần dãy đã được sắp xếp tăng dần.');
  if (!Number.isInteger(target)) throw new Error('Giá trị cần tìm phải là số nguyên.');
}

function runBinaryPracticeSource(values, target, source = buildBinaryPracticeSource(values, target), makeTrace = false) {
  validateBinaryPracticeInput(values, target);
  const parsed = parseBinaryPracticeSource(source);
  if (parsed.values.join(',') !== values.join(',') || parsed.target !== target) throw new Error('Input của trace phải giống dãy và mục tiêu trong chương trình C++.');
  const array = [...values];
  const frames = [];
  let left = 0, right = array.length - 1, result = -1, comparisons = 0, loops = 0;
  const emit = (phase, line, extra = {}) => {
    if (makeTrace) frames.push({ phase, line, array: [...array], left, right, target, result, round: loops, ...extra });
  };
  while (true) {
    if (++loops > 32) throw new Error('Vòng lặp không thu hẹp khoảng tìm kiếm.');
    const inRange = parsed.loopOperator === '<=' ? left <= right : left < right;
    emit('bounds', parsed.lines.loop, { inRange, mid: null, value: null, summary: inRange ? `left = ${left} ≤ right = ${right}` : 'Khoảng tìm kiếm đã rỗng.' });
    if (!inRange) break;
    const mid = left + Math.floor((right - left) / 2);
    const value = array[mid];
    emit('middle', parsed.lines.middle, { mid, value, summary: `mid = ${mid} · a[${mid}] = ${value}` });
    comparisons += 1;
    const equalTest = parsed.equalOperator === '==' ? value === target : value !== target;
    emit('equal', parsed.lines.equal, { mid, value, actualEqual: value === target, decision: equalTest, summary: `${value} ${parsed.equalOperator} ${target}` });
    if (equalTest) {
      result = mid + parsed.foundOffset;
      emit('found', parsed.lines.found, { mid, value, summary: `result = ${result}` });
      break;
    }
    comparisons += 1;
    const goRight = parsed.lessOperator === '<' ? value < target : value > target;
    emit('less', parsed.lines.less, { mid, value, goRight, decision: goRight, summary: `${value} ${parsed.lessOperator} ${target} · ${goRight ? 'tìm ở nửa phải' : 'tìm ở nửa trái'}` });
    if (goRight) {
      left = mid + parsed.lowerOffset;
      emit('lower', parsed.lines.lower, { mid, value, summary: `left = ${left}` });
    } else {
      right = mid - parsed.upperOffset;
      emit('upper', parsed.lines.upper, { mid, value, summary: `right = ${right}` });
    }
  }
  emit('output', parsed.lines.output, { summary: `Kết quả chỉ số: ${result}` });
  return { values: array, target, index: result, comparisons, trace: frames, source: [...source], parsed };
}

if (typeof module !== 'undefined' && module.exports) module.exports = {
  BINARY_PRACTICE_DEFAULT_VALUES, BINARY_PRACTICE_DEFAULT_TARGET, BINARY_PRACTICE_CHALLENGE_TARGET,
  BINARY_PRACTICE_FILL_SLOTS, BINARY_PRACTICE_FILL_BANK, BINARY_PRACTICE_CORRECT_FILL,
  BINARY_PRACTICE_TEST_CASES, buildBinaryPracticeTemplate, buildBinaryPracticeSource,
  parseBinaryPracticeSource, runBinaryPracticeSource, validateBinaryPracticeInput,
};
