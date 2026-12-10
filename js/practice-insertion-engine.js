const INSERTION_DEFAULT_VALUES = Object.freeze([5, 2, 8, 1, 6]);
const INSERTION_CODE_TEMPLATE = Object.freeze([
  '#include <iostream>', 'using namespace std;', '', 'int main() {',
  '    int a[] = { {{values}} };', '    const int n = {{size}};',
  '    {{outer}}', '        {{key}}', '        int j = i - 1;',
  '        {{condition}}', '            {{shift}}', '            --j;',
  '        }', '        {{insert}}', '    }',
  '    for (int value : a) cout << value << \' \';',
  "    cout << '\\n';", '    return 0;', '}',
]);

const INSERTION_FILL_SLOTS = Object.freeze([
  { id: 'outer', label: 'Lặp qua các key', answer: 'for (int i = 1; i < n; ++i) {' },
  { id: 'key', label: 'Giữ giá trị cần chèn', answer: 'int key = a[i];' },
  { id: 'condition', label: 'Kiểm tra phần tử bên trái', answer: 'while (j >= 0 && a[j] > key) {' },
  { id: 'shift', label: 'Dịch phần tử sang phải', answer: 'a[j + 1] = a[j];' },
  { id: 'insert', label: 'Đặt key vào khoảng trống', answer: 'a[j + 1] = key;' },
]);

const INSERTION_FILL_BANK = Object.freeze([
  { id: 'outer', text: 'for (int i = 1; i < n; ++i) {', slots: ['outer'] },
  { id: 'outer-zero', text: 'for (int i = 0; i < n; ++i) {' },
  { id: 'outer-last', text: 'for (int i = 1; i < n - 1; ++i) {' },
  { id: 'key', text: 'int key = a[i];', slots: ['key'] },
  { id: 'key-left', text: 'int key = a[j];' },
  { id: 'condition', text: 'while (j >= 0 && a[j] > key) {', slots: ['condition'] },
  { id: 'condition-bound', text: 'while (j > 0 && a[j] > key) {' },
  { id: 'condition-reverse', text: 'while (j >= 0 && a[j] < key) {' },
  { id: 'shift', text: 'a[j + 1] = a[j];', slots: ['shift'] },
  { id: 'shift-left', text: 'a[j - 1] = a[j];' },
  { id: 'insert', text: 'a[j + 1] = key;', slots: ['insert'] },
  { id: 'insert-wrong', text: 'a[j] = key;' },
]);

const INSERTION_CORRECT_FILL = Object.freeze({ outer: 'outer', key: 'key', condition: 'condition', shift: 'shift', insert: 'insert' });

const INSERTION_TEST_CASES = Object.freeze([
  { id: 'sample', name: 'Mảng mẫu', values: [5, 2, 8, 1, 6] },
  { id: 'ascending', name: 'Đã tăng dần', values: [1, 2, 3, 4, 5] },
  { id: 'descending', name: 'Giảm dần', values: [5, 4, 3, 2, 1] },
  { id: 'minimum-first', name: 'Key phải về đầu', values: [2, 3, 4, 1] },
  { id: 'negative', name: 'Có số âm', values: [-3, 2, -8, 0, 4] },
  { id: 'duplicates', name: 'Có phần tử trùng', values: [3, 1, 3, 2, 1] },
  { id: 'pair', name: 'Hai phần tử', values: [9, 1] },
  { id: 'equal', name: 'Các giá trị bằng nhau', values: [6, 6, 6, 6] },
]);

function buildInsertionTemplate(values = INSERTION_DEFAULT_VALUES) {
  return INSERTION_CODE_TEMPLATE.map(line => line.replace('{{values}}', values.join(', ')).replace('{{size}}', String(values.length)));
}

function buildInsertionSource(values = INSERTION_DEFAULT_VALUES, fill = INSERTION_CORRECT_FILL) {
  const source = buildInsertionTemplate(values);
  const lines = { outer: 6, key: 7, condition: 9, shift: 10, insert: 13 };
  for (const slot of INSERTION_FILL_SLOTS) {
    const piece = INSERTION_FILL_BANK.find(item => item.id === fill[slot.id]);
    source[lines[slot.id]] = `        ${piece?.text || ''}`;
    if (slot.id === 'outer') source[lines.outer] = `    ${piece?.text || ''}`;
  }
  return source;
}

function parseInsertionSource(source) {
  const findLine = pattern => source.findIndex(line => pattern.test(line));
  const lines = {
    outer: findLine(/^\s*for \(int i = 1; i < n(?: - (\d+))?; \+\+i\) \{$/),
    key: findLine(/^\s*int key = a\[i\];$/),
    condition: findLine(/^\s*while \(j (>=|>) 0 && a\[j\] ([><]) key\) \{$/),
    shift: findLine(/^\s*a\[j \+ (\d+)\] = a\[j\];$/),
    decrement: findLine(/^\s*--j;$/),
    insert: findLine(/^\s*a\[j(?: \+ (\d+))?\] = key;$/),
  };
  if (Object.values(lines).some(index => index < 0)) throw new Error('Không tìm thấy vòng lặp, điều kiện while hoặc thao tác dịch/chèn được hỗ trợ.');
  const outerMatch = source[lines.outer].match(/i < n(?: - (\d+))?/);
  const conditionMatch = source[lines.condition].match(/j (>=|>) 0 && a\[j\] ([><]) key/);
  const shiftMatch = source[lines.shift].match(/a\[j \+ (\d+)\] = a\[j\]/);
  const insertMatch = source[lines.insert].match(/a\[j(?: \+ (\d+))?\] = key/);
  return {
    lines,
    outerOffset: Number(outerMatch[1] || 0),
    boundOperator: conditionMatch[1],
    compareOperator: conditionMatch[2],
    shiftOffset: Number(shiftMatch[1]),
    insertOffset: Number(insertMatch[1] || 0),
  };
}

function runInsertionSource(values, source = buildInsertionSource(values), makeTrace = false) {
  if (!Array.isArray(values) || values.length < 1 || values.length > 8 || values.some(value => !Number.isInteger(value))) {
    throw new Error('Bộ chạy mẫu chỉ nhận từ 1 đến 8 số nguyên.');
  }
  const parsed = parseInsertionSource(source);
  const arr = [...values];
  const trace = [];
  let comparisons = 0;
  let shifts = 0;
  const emit = (phase, line, extra = {}) => {
    if (makeTrace) trace.push({ phase, line, arr: [...arr], ...extra });
  };
  const descending = parsed.compareOperator === '<';
  const lastI = Math.max(1, arr.length - parsed.outerOffset);
  for (let i = 1; i < lastI; i += 1) {
    const key = arr[i];
    const before = [...arr];
    arr[i] = null;
    let j = i - 1;
    emit('take', parsed.lines.key, { i, j, key, before, arr: [...arr], hole: i, summary: `Nhấc key ${key} khỏi a[${i}]` });
    while (true) {
      const inBounds = parsed.boundOperator === '>=' ? j >= 0 : j > 0;
      const left = inBounds ? arr[j] : null;
      const shouldShift = inBounds && (descending ? left < key : left > key);
      comparisons += 1;
      emit('compare', parsed.lines.condition, { i, j, key, left, inBounds, shouldShift, hole: j + 1, summary: !inBounds ? `j = ${j} · thoát while` : `${left} ${parsed.compareOperator} ${key} · ${shouldShift ? 'dịch' : 'dừng'}` });
      if (!shouldShift) break;
      const from = j;
      const to = j + parsed.shiftOffset;
      if (to < 0 || to >= arr.length) throw new Error('Dòng dịch làm chỉ số ra ngoài mảng.');
      arr[to] = arr[from];
      arr[from] = null;
      shifts += 1;
      emit('shift', parsed.lines.shift, { i, j, key, from, to, hole: from, summary: `a[${from}] → a[${to}]` });
      j -= 1;
      emit('advance', parsed.lines.decrement, { i, j, key, hole: j + 1, summary: `--j → ${j}` });
    }
    const insertAt = j + parsed.insertOffset;
    if (insertAt < 0 || insertAt >= arr.length) throw new Error('Dòng chèn làm chỉ số ra ngoài mảng.');
    arr[insertAt] = key;
    emit('place', parsed.lines.insert, { i, j, key, insertAt, hole: null, summary: `a[${insertAt}] = ${key}` });
  }
  return { initial: [...values], values: arr, comparisons, shifts, trace, parsed, source: [...source] };
}

if (typeof module !== 'undefined' && module.exports) module.exports = {
  INSERTION_DEFAULT_VALUES, INSERTION_CODE_TEMPLATE, INSERTION_FILL_SLOTS, INSERTION_FILL_BANK,
  INSERTION_CORRECT_FILL, INSERTION_TEST_CASES, buildInsertionTemplate, buildInsertionSource,
  parseInsertionSource, runInsertionSource,
};
