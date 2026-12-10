const BIDIR_DEFAULT_VALUES = [7, 3, 9, 2, 6, 1, 8];
const BIDIR_CODE_TEMPLATE = [
  '#include <iostream>',
  '#include <utility>',
  'using namespace std;',
  '',
  'void bidirectionalSelectionSort(int a[], int n) {',
  '    for (int left = 0, right = n - 1; left < right; ++left, --right) {',
  '        int minIndex = {{min-seed}};',
  '        int maxIndex = {{max-seed}};',
  '        for (int k = {{scan-start}}; k <= right; ++k) {',
  '            if ({{min-condition}}) {',
  '                {{min-update}}',
  '            }',
  '            if ({{max-condition}}) {',
  '                {{max-update}}',
  '            }',
  '        }',
  '        {{swap-min}}',
  '        if (maxIndex == left) maxIndex = minIndex;',
  '        {{swap-max}}',
  '    }',
  '}',
  '',
  'int main() {',
  '    int a[] = {{input-values}};',
  '    int n = sizeof(a) / sizeof(a[0]);',
  '    bidirectionalSelectionSort(a, n);',
  "    for (int i = 0; i < n; ++i) cout << a[i] << ' ';",
  "    cout << '\\n';",
  '    return 0;',
  '}',
];

const BIDIR_FILL_SLOTS = [
  { id: 'min-seed', label: 'Giá trị ban đầu của minIndex', answer: 'left', why: 'Min bắt đầu ở đầu trái của đoạn chưa xếp.' },
  { id: 'max-seed', label: 'Giá trị ban đầu của maxIndex', answer: 'left', why: 'Max cũng bắt đầu từ một phần tử trong đoạn; vòng quét sẽ so các ứng viên tiếp theo.' },
  { id: 'scan-start', label: 'Vị trí bắt đầu quét', answer: 'left + 1', why: 'Phần tử tại left đã được dùng để khởi tạo min và max nên bắt đầu từ ô kế tiếp.' },
  { id: 'min-condition', label: 'Điều kiện tìm min', answer: 'a[k] < a[minIndex]', why: 'Chỉ thay min khi ứng viên nhỏ hơn giá trị min đang giữ.' },
  { id: 'min-update', label: 'Cập nhật minIndex', answer: 'minIndex = k;', why: 'Khi điều kiện đúng, biến phải nhớ vị trí k của ứng viên mới.' },
  { id: 'max-condition', label: 'Điều kiện tìm max', answer: 'a[k] > a[maxIndex]', why: 'Chỉ thay max khi ứng viên lớn hơn giá trị max đang giữ.' },
  { id: 'max-update', label: 'Cập nhật maxIndex', answer: 'maxIndex = k;', why: 'Nhánh tìm cực đại phải cập nhật maxIndex, không làm thay đổi minIndex.' },
  { id: 'swap-min', label: 'Đưa min về đầu đoạn', answer: 'swap(a[left], a[minIndex]);', why: 'Đổi phần tử nhỏ nhất với ô ở biên trái.' },
  { id: 'swap-max', label: 'Đưa max về cuối đoạn', answer: 'swap(a[right], a[maxIndex]);', why: 'Sau khi đã cập nhật chỉ số nếu cần, đưa phần tử lớn nhất về biên phải.' },
];

const BIDIR_FILL_BANK = [
  { id: 'left-seed', text: 'left', slots: ['min-seed', 'max-seed'] },
  { id: 'right-seed', text: 'right' },
  { id: 'scan-next', text: 'left + 1', slots: ['scan-start'] },
  { id: 'scan-skip', text: 'left + 2' },
  { id: 'min-compare', text: 'a[k] < a[minIndex]', slots: ['min-condition'] },
  { id: 'min-reverse', text: 'a[k] > a[minIndex]' },
  { id: 'max-compare', text: 'a[k] > a[maxIndex]', slots: ['max-condition'] },
  { id: 'max-reverse', text: 'a[k] < a[maxIndex]' },
  { id: 'min-update', text: 'minIndex = k;', slots: ['min-update'] },
  { id: 'max-update', text: 'maxIndex = k;', slots: ['max-update'] },
  { id: 'wrong-update', text: 'minIndex = k;' },
  { id: 'swap-min', text: 'swap(a[left], a[minIndex]);', slots: ['swap-min'] },
  { id: 'swap-min-wrong', text: 'swap(a[left], a[maxIndex]);' },
  { id: 'swap-max', text: 'swap(a[right], a[maxIndex]);', slots: ['swap-max'] },
  { id: 'swap-max-wrong', text: 'swap(a[right], a[minIndex]);' },
];

const BIDIR_CORRECT_FILL = Object.freeze({
  'min-seed': 'left-seed',
  'max-seed': 'left-seed',
  'scan-start': 'scan-next',
  'min-condition': 'min-compare',
  'min-update': 'min-update',
  'max-condition': 'max-compare',
  'max-update': 'max-update',
  'swap-min': 'swap-min',
  'swap-max': 'swap-max',
});

function bidirInputLine(values) {
  return `    int a[] = {${values.join(', ')}};`;
}

function buildBidirectionalTemplate(values = BIDIR_DEFAULT_VALUES) {
  return BIDIR_CODE_TEMPLATE.map(line => line === '    int a[] = {{input-values}};'
    ? bidirInputLine(values)
    : line);
}

function buildBidirectionalSource(values = BIDIR_DEFAULT_VALUES, fill = BIDIR_CORRECT_FILL) {
  return buildBidirectionalTemplate(values).map(line => line.replace(/\{\{([\w-]+)\}\}/g, (token, slotId) => {
    const piece = BIDIR_FILL_BANK.find(item => item.id === fill[slotId]);
    if (!piece) throw new Error(`Thiếu mảnh code cho vị trí ${slotId}.`);
    return piece.text;
  }));
}

function buildBidirectionalBugSource(sourceLines) {
  const parsed = parseBidirectionalSource(sourceLines);
  return sourceLines.map((line, index) => index === parsed.lines.scan ? line.replace('left + 1', 'left + 2')
    : index === parsed.lines.maxUpdate ? line.replace('maxIndex = k;', 'minIndex = k;') : line);
}

function parseBidirectionalUpdate(lines, role) {
  const blocks = [];
  const ifPattern = /^if\s*\(\s*a\[k\]\s*(<=|>=|<|>|==|!=)\s*a\[(minIndex|maxIndex)\]\s*\)\s*\{$/;
  const assignmentPattern = /^(minIndex|maxIndex)\s*=\s*k\s*;$/;
  for (let index = 0; index < lines.length; index += 1) {
    const condition = lines[index].trim().match(ifPattern);
    if (!condition) continue;
    let assignmentIndex = index + 1;
    while (assignmentIndex < lines.length && !lines[assignmentIndex].trim()) assignmentIndex += 1;
    const assignment = lines[assignmentIndex]?.trim().match(assignmentPattern);
    if (!assignment) throw new Error(`Dòng ${index + 1}: thân if chưa phải phép gán chỉ số k được hỗ trợ.`);
    blocks.push({ operator: condition[1], comparedIndex: condition[2], target: assignment[1], condition: index, assignment: assignmentIndex });
  }
  const operator = role === 'min' ? '<' : '>';
  const comparedIndex = role === 'min' ? 'minIndex' : 'maxIndex';
  const block = blocks.find(item => item.operator === operator && item.comparedIndex === comparedIndex);
  if (!block) throw new Error(`Không tìm thấy điều kiện cập nhật ${role} trong code.`);
  return block;
}

function parseBidirectionalSource(sourceLines) {
  const lines = sourceLines.map(line => String(line).trim());
  const find = (pattern, label) => {
    const index = lines.findIndex(line => pattern.test(line));
    if (index < 0) throw new Error(`Không tìm thấy ${label} trong chương trình.`);
    return index;
  };
  const outer = find(/^for\s*\(\s*int\s+left\s*=\s*0\s*,\s*right\s*=\s*n\s*-\s*1\s*;\s*left\s*(<|<=)\s*right\s*;.*\)\s*\{$/, 'vòng lặp hai biên');
  const minSeed = find(/^int\s+minIndex\s*=\s*(left|right)\s*;$/, 'khởi tạo minIndex');
  const maxSeed = find(/^int\s+maxIndex\s*=\s*(left|right)\s*;$/, 'khởi tạo maxIndex');
  const scan = find(/^for\s*\(\s*int\s+k\s*=\s*(left\s*\+\s*\d+|right)\s*;\s*k\s*(<=|<)\s*right\s*;\s*\+\+k\s*\)\s*\{$/, 'vòng quét');
  const minBlock = parseBidirectionalUpdate(lines, 'min');
  const maxBlock = parseBidirectionalUpdate(lines, 'max');
  const swapMin = find(/^swap\s*\(\s*a\[left\]\s*,\s*a\[minIndex\]\s*\)\s*;$/, 'swap min');
  const adjust = find(/^if\s*\(\s*maxIndex\s*==\s*left\s*\)\s*maxIndex\s*=\s*minIndex\s*;$/, 'điều chỉnh maxIndex sau swap min');
  const swapMax = find(/^swap\s*\(\s*a\[right\]\s*,\s*a\[maxIndex\]\s*\)\s*;$/, 'swap max');
  const output = find(/^for\s*\(\s*int\s+i\s*=\s*0\s*;\s*i\s*<\s*n\s*;.*\)\s*cout\s*<<\s*a\[i\]/, 'vòng in kết quả');
  const values = lines.findIndex(line => /^int\s+a\[\]\s*=\s*\{/.test(line));
  if (values < 0) throw new Error('Không tìm thấy mảng đầu vào trong main.');
  return {
    lines: { outer, minSeed, maxSeed, scan, minCondition: minBlock.condition, minUpdate: minBlock.assignment,
      maxCondition: maxBlock.condition, maxUpdate: maxBlock.assignment, swapMin, adjust, swapMax, output, values },
    outerOperator: lines[outer].match(/left\s*(<|<=)\s*right/)[1],
    minSeed: lines[minSeed].match(/=\s*(left|right)/)[1],
    maxSeed: lines[maxSeed].match(/=\s*(left|right)/)[1],
    scanStart: lines[scan].match(/k\s*=\s*(left\s*\+\s*\d+|right)/)[1].replace(/\s+/g, ''),
    scanOperator: lines[scan].match(/k\s*(<=|<)\s*right/)[1],
    min: { ...minBlock, operator: minBlock.operator, comparedIndex: minBlock.comparedIndex },
    max: { ...maxBlock, operator: maxBlock.operator, comparedIndex: maxBlock.comparedIndex },
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { BIDIR_DEFAULT_VALUES, BIDIR_CODE_TEMPLATE, BIDIR_FILL_SLOTS, BIDIR_FILL_BANK,
    BIDIR_CORRECT_FILL, buildBidirectionalTemplate, buildBidirectionalSource, buildBidirectionalBugSource,
    parseBidirectionalSource };
}
