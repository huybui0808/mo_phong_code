const FREQUENCY_PRACTICE_DEFAULT_INPUT = Object.freeze([2, 5, 2, 1, 2, 4, 2]);
const FREQUENCY_PRACTICE_CHALLENGE = Object.freeze({ values: [4, 1, 4, 7, 2, 4, 1, 4], target: 4 });

const FREQUENCY_PRACTICE_FILL_SLOTS = Object.freeze([
  { id: 'count', pattern: /^\s*int count = 0;$/ },
  { id: 'loop', pattern: /^\s*for \(int i = 0; i < n; \+\+i\) \{$/ },
  { id: 'condition', pattern: /^\s*if \(a\[i\] == target\) \{$/ },
  { id: 'increment', pattern: /^\s*\+\+count;$/ },
]);

const FREQUENCY_PRACTICE_FILL_BANK = Object.freeze([
  { id: 'count', text: 'int count = 0;', slots: ['count'] },
  { id: 'count-one', text: 'int count = 1;' },
  { id: 'total', text: 'int total = 0;' },
  { id: 'loop', text: 'for (int i = 0; i < n; ++i) {', slots: ['loop'] },
  { id: 'loop-start-one', text: 'for (int i = 1; i < n; ++i) {' },
  { id: 'loop-equal', text: 'for (int i = 0; i <= n; ++i) {' },
  { id: 'condition', text: 'if (a[i] == target) {', slots: ['condition'] },
  { id: 'condition-different', text: 'if (a[i] != target) {' },
  { id: 'condition-index', text: 'if (a[i] == i) {' },
  { id: 'increment', text: '++count;', slots: ['increment'] },
  { id: 'increment-two', text: 'count += 2;' },
  { id: 'increment-index', text: '++i;' },
]);

const FREQUENCY_PRACTICE_CORRECT_FILL = Object.freeze({
  count: 'count', loop: 'loop', condition: 'condition', increment: 'increment',
});

const FREQUENCY_PRACTICE_TEST_CASES = Object.freeze([
  { id: 'sample', name: 'Dữ liệu mẫu · nhiều lần khớp', values: [2, 5, 2, 1, 2, 4], target: 2, expected: 3 },
  { id: 'absent', name: 'Không có target', values: [2, 5, 1, 4], target: 8, expected: 0 },
  { id: 'all', name: 'Mọi phần tử đều khớp', values: [6, 6, 6], target: 6, expected: 3 },
  { id: 'last', name: 'Khớp ở cuối dãy', values: [1, 3, 2, 3], target: 3, expected: 2 },
  { id: 'negative', name: 'Số âm và số 0', values: [-2, 0, -2, 5], target: -2, expected: 2 },
  { id: 'single', name: 'Một phần tử', values: [9], target: 9, expected: 1 },
  { id: 'pair', name: 'Cặp không trùng nhau', values: [5, 9], target: 9, expected: 1 },
  { id: 'duplicates', name: 'Target chỉ xuất hiện đầu dãy', values: [4, 1, 7, 2], target: 4, expected: 1 },
]);

const CHAR_FREQUENCY_PRACTICE_DEFAULT_INPUT = Object.freeze({ text: 'ABAA', target: 'A' });
const CHAR_FREQUENCY_PRACTICE_CHALLENGE = Object.freeze({ text: 'CABADAA', target: 'A' });
const CHAR_FREQUENCY_PRACTICE_FILL_SLOTS = Object.freeze([
  { id: 'count', pattern: /^\s*int count = 0;$/ },
  { id: 'loop', pattern: /^\s*for \(int i = 0; i < static_cast<int>\(text\.size\(\)\); \+\+i\) \{$/ },
  { id: 'condition', pattern: /^\s*if \(text\[i\] == target\) \+\+count;$/ },
]);
const CHAR_FREQUENCY_PRACTICE_FILL_BANK = Object.freeze([
  { id: 'count', text: 'int count = 0;', slots: ['count'] },
  { id: 'count-one', text: 'int count = 1;' },
  { id: 'total', text: 'int total = 0;' },
  { id: 'loop', text: 'for (int i = 0; i < static_cast<int>(text.size()); ++i) {', slots: ['loop'] },
  { id: 'loop-start-one', text: 'for (int i = 1; i < static_cast<int>(text.size()); ++i) {' },
  { id: 'loop-equal', text: 'for (int i = 0; i <= static_cast<int>(text.size()); ++i) {' },
  { id: 'loop-short', text: 'for (int i = 0; i < static_cast<int>(text.size()) - 1; ++i) {' },
  { id: 'condition', text: 'if (text[i] == target) ++count;', slots: ['condition'] },
  { id: 'condition-different', text: 'if (text[i] != target) ++count;' },
  { id: 'condition-index', text: 'if (text[i] == i) ++count;' },
  { id: 'condition-decrement', text: 'if (text[i] == target) --count;' },
  { id: 'condition-double', text: 'if (text[i] == target) count += 2;' },
]);
const CHAR_FREQUENCY_PRACTICE_CORRECT_FILL = Object.freeze({ count: 'count', loop: 'loop', condition: 'condition' });
const CHAR_FREQUENCY_PRACTICE_TEST_CASES = Object.freeze([
  { id: 'sample', name: 'Dữ liệu mẫu · lặp xen kẽ', text: 'ABAA', target: 'A', expected: 3 },
  { id: 'absent', name: 'Không có ký tự đích', text: 'BCDF', target: 'A', expected: 0 },
  { id: 'all', name: 'Mọi ký tự đều khớp', text: 'AAAA', target: 'A', expected: 4 },
  { id: 'last', name: 'Khớp ở cuối chuỗi', text: 'BCDA', target: 'A', expected: 1 },
  { id: 'repeated', name: 'Khớp xen giữa ký tự khác', text: 'ABACA', target: 'A', expected: 3 },
  { id: 'single-match', name: 'Một ký tự · có khớp', text: 'X', target: 'X', expected: 1 },
  { id: 'single-miss', name: 'Một ký tự · không khớp', text: 'X', target: 'A', expected: 0 },
  { id: 'maximum', name: 'Chuỗi dài nhất · ký tự lặp', text: 'BANANABANANA', target: 'A', expected: 6 },
]);

function isCharacterFrequencyPractice(session = frequencyPracticeSession) {
  return session?.program.lessonId === 'char-frequency';
}

function frequencyPracticeSlots(session = frequencyPracticeSession) {
  return isCharacterFrequencyPractice(session) ? CHAR_FREQUENCY_PRACTICE_FILL_SLOTS : FREQUENCY_PRACTICE_FILL_SLOTS;
}

function frequencyPracticeBank(session = frequencyPracticeSession) {
  return isCharacterFrequencyPractice(session) ? CHAR_FREQUENCY_PRACTICE_FILL_BANK : FREQUENCY_PRACTICE_FILL_BANK;
}

function frequencyPracticeTests(session = frequencyPracticeSession) {
  return isCharacterFrequencyPractice(session) ? CHAR_FREQUENCY_PRACTICE_TEST_CASES : FREQUENCY_PRACTICE_TEST_CASES;
}

function frequencyPracticeItems(session = frequencyPracticeSession) {
  return isCharacterFrequencyPractice(session) ? [...session.program.text] : [...session.program.values];
}

function frequencyPracticeInput(values, target) {
  return target === undefined ? [...values] : [...values, target];
}

function buildFrequencyPracticeTemplate(input = FREQUENCY_PRACTICE_DEFAULT_INPUT) {
  const builder = globalThis.buildLessonProgram;
  if (typeof builder !== 'function') throw new Error('Không tìm thấy bộ dựng chương trình C++ của bài Đếm tần suất.');
  const source = Array.from(builder('frequency', [...input]).lines, String);
  for (const slot of FREQUENCY_PRACTICE_FILL_SLOTS) {
    const index = source.findIndex(line => slot.pattern.test(line));
    if (index < 0) throw new Error(`Không tìm thấy dòng ${slot.id} trong chương trình bài học.`);
    const indent = source[index].match(/^\s*/)[0];
    source[index] = `${indent}{{${slot.id}}}`;
  }
  return source;
}

function buildFrequencyPracticeSource(input = FREQUENCY_PRACTICE_DEFAULT_INPUT, fill = FREQUENCY_PRACTICE_CORRECT_FILL) {
  const source = buildFrequencyPracticeTemplate(input);
  for (const slot of FREQUENCY_PRACTICE_FILL_SLOTS) {
    const index = source.findIndex(line => line.includes(`{{${slot.id}}}`));
    if (fill?.[slot.id] == null) continue;
    const piece = FREQUENCY_PRACTICE_FILL_BANK.find(item => item.id === fill[slot.id]);
    if (index < 0 || !piece) throw new Error(`Code không hợp lệ cho vị trí ${slot.id}.`);
    const indent = source[index].match(/^\s*/)[0];
    source[index] = `${indent}${piece.text}`;
  }
  return source;
}

function parseFrequencyPracticeSource(source) {
  if (!Array.isArray(source) || !source.every(line => typeof line === 'string')) {
    throw new Error('Chương trình phải là danh sách dòng C++ dạng văn bản.');
  }
  const findLine = pattern => source.findIndex(line => pattern.test(line));
  const lines = {
    array: findLine(/^\s*int a\[\] = \{\s*-?\d+(?:\s*,\s*-?\d+)*\s*\};$/),
    target: findLine(/^\s*int target = -?\d+;$/),
    count: findLine(/^\s*int count = -?\d+;$/),
    loop: findLine(/^\s*for \(int i = \d+; i (?:<|<=) n; \+\+i\) \{$/),
    condition: findLine(/^\s*if \(a\[i\] (?:==|!=) target\) \{$/),
    increment: findLine(/^\s*(?:\+\+count|--count|count \+= \d+|count -= \d+);$/),
    output: findLine(/^\s*cout << count;$/),
  };
  if (Object.values(lines).some(index => index < 0) || !source.some(line => line.includes('int main()'))
    || !source.some(line => line.includes('return 0;')) || source.at(-1)?.trim() !== '}') {
    throw new Error('Không tìm thấy đủ cấu trúc chương trình C++ đếm tần suất.');
  }
  const arrayMatch = source[lines.array].match(/\{\s*(-?\d+(?:\s*,\s*-?\d+)*)\s*\}/);
  const target = Number(source[lines.target].match(/int target = (-?\d+);/)[1]);
  const countInitial = Number(source[lines.count].match(/int count = (-?\d+);/)[1]);
  const loop = source[lines.loop].match(/for \(int i = (\d+); i (<|<=) n; \+\+i\) \{/);
  const comparison = source[lines.condition].match(/a\[i\] (==|!=) target/)[1];
  const increment = source[lines.increment].match(/(\+\+count|--count|count \+= (\d+)|count -= (\d+));/);
  const countDelta = increment[1] === '++count' ? 1 : increment[1] === '--count' ? -1
    : increment[2] ? Number(increment[2]) : -Number(increment[3]);
  return {
    lines,
    values: arrayMatch[1].split(',').map(value => Number(value.trim())),
    target, countInitial, loopStart: Number(loop[1]), loopOperator: loop[2], comparison, countDelta,
  };
}

function validateFrequencyPracticeInput(values, target) {
  if (!Array.isArray(values) || values.length < 1 || values.length > 8
    || values.some(value => !Number.isInteger(value)) || !Number.isInteger(target)) {
    throw new Error('Bài thực hành nhận từ 1 đến 8 số nguyên và một target nguyên.');
  }
}

function runFrequencyPracticeSource(values, target, source = buildFrequencyPracticeSource(frequencyPracticeInput(values, target)), makeTrace = false) {
  validateFrequencyPracticeInput(values, target);
  const parsed = parseFrequencyPracticeSource(source);
  if (parsed.values.join(',') !== values.join(',') || parsed.target !== target) {
    throw new Error('Dữ liệu mảng và target trong chương trình phải trùng với bộ test.');
  }
  const countEvents = [];
  let count = parsed.countInitial, i = parsed.loopStart, iterations = 0;
  const frames = [];
  const emit = (phase, extra = {}) => {
    if (makeTrace) frames.push({ phase, i, count, target, values: [...values], line: parsed.lines[phase === 'initialize' ? 'count' : phase === 'loop' ? 'loop' : phase === 'compare' ? 'condition' : phase === 'increment' ? 'increment' : 'output'], ...extra });
  };
  emit('initialize');
  while (true) {
    if (++iterations > values.length + 2) throw new Error('Vòng lặp không dừng trong giới hạn mảng.');
    const loopCondition = parsed.loopOperator === '<' ? i < values.length : i <= values.length;
    emit('loop', { condition: loopCondition });
    if (!loopCondition) break;
    const value = values[i];
    const matches = parsed.comparison === '==' ? value === target : value !== target;
    const event = { phase: 'compare', i, value, target, matches, countBefore: count, line: parsed.lines.condition };
    countEvents.push(event);
    emit('compare', { value, matches, countBefore: count });
    if (matches) {
      count += parsed.countDelta;
      emit('increment', { value, countBefore: count - parsed.countDelta, countDelta: parsed.countDelta });
    }
    i += 1;
  }
  emit('output');
  return { count, target, values: [...values], trace: frames, comparisons: countEvents, source: [...source], parsed };
}

function buildCharFrequencyPracticeTemplate(text = CHAR_FREQUENCY_PRACTICE_DEFAULT_INPUT.text, target = CHAR_FREQUENCY_PRACTICE_DEFAULT_INPUT.target) {
  const builder = globalThis.buildLessonProgram;
  if (typeof builder !== 'function') throw new Error('Không tìm thấy bộ dựng chương trình C++ của bài Đếm tần suất ký tự.');
  const source = Array.from(builder('char-frequency', []).lines, String);
  const textLine = source.findIndex(line => /^\s*const string text = "/.test(line));
  const targetLine = source.findIndex(line => /^\s*const char target = '/.test(line));
  if (textLine < 0 || targetLine < 0) throw new Error('Không tìm thấy dữ liệu chuỗi trong chương trình char-frequency.');
  source[textLine] = source[textLine].replace(/"[A-Za-z0-9]{1,12}"/, `"${text}"`);
  source[targetLine] = source[targetLine].replace(/'[A-Za-z0-9]'/, `'${target}'`);
  for (const slot of CHAR_FREQUENCY_PRACTICE_FILL_SLOTS) {
    const index = source.findIndex(line => slot.pattern.test(line));
    if (index < 0) throw new Error(`Không tìm thấy dòng ${slot.id} trong chương trình đếm ký tự.`);
    const indent = source[index].match(/^\s*/)[0];
    source[index] = `${indent}{{${slot.id}}}`;
  }
  return source;
}

function buildCharFrequencyPracticeSource(text = CHAR_FREQUENCY_PRACTICE_DEFAULT_INPUT.text, target = CHAR_FREQUENCY_PRACTICE_DEFAULT_INPUT.target, fill = CHAR_FREQUENCY_PRACTICE_CORRECT_FILL) {
  const source = buildCharFrequencyPracticeTemplate(text, target);
  for (const slot of CHAR_FREQUENCY_PRACTICE_FILL_SLOTS) {
    const index = source.findIndex(line => line.includes(`{{${slot.id}}}`));
    if (fill?.[slot.id] == null) continue;
    const piece = CHAR_FREQUENCY_PRACTICE_FILL_BANK.find(item => item.id === fill[slot.id]);
    if (index < 0 || !piece) throw new Error(`Code không hợp lệ cho vị trí ${slot.id}.`);
    const indent = source[index].match(/^\s*/)[0];
    source[index] = `${indent}${piece.text}`;
  }
  return source;
}

function parseCharFrequencyPracticeSource(source) {
  if (!Array.isArray(source) || !source.every(line => typeof line === 'string')) {
    throw new Error('Chương trình phải là danh sách dòng C++ dạng văn bản.');
  }
  const findLine = pattern => source.findIndex(line => pattern.test(line));
  const lines = {
    text: findLine(/^\s*const string text = "[A-Za-z0-9]{1,12}";$/),
    target: findLine(/^\s*const char target = '[A-Za-z0-9]';$/),
    count: findLine(/^\s*int count = -?\d+;$/),
    loop: findLine(/^\s*for \(int i = \d+; i (?:<|<=) static_cast<int>\(text\.size\(\)\)(?: - \d+)?; \+\+i\) \{$/),
    condition: findLine(/^\s*if \(text\[i\] (?:==|!=) (?:target|i)\) (?:\+\+count|--count|count \+= \d+);$/),
    output: findLine(/^\s*cout << count << '\\n';$/),
  };
  if (Object.values(lines).some(index => index < 0) || !source.some(line => line.includes('int main()'))
    || !source.some(line => line.includes('return 0;')) || source.at(-1)?.trim() !== '}') {
    throw new Error('Không tìm thấy đủ cấu trúc chương trình C++ đếm tần suất ký tự.');
  }
  const text = source[lines.text].match(/const string text = "([A-Za-z0-9]{1,12})";/)[1];
  const target = source[lines.target].match(/const char target = '([A-Za-z0-9])';/)[1];
  const countInitial = Number(source[lines.count].match(/int count = (-?\d+);/)[1]);
  const loop = source[lines.loop].match(/for \(int i = (\d+); i (<|<=) static_cast<int>\(text\.size\(\)\)(?: - (\d+))?; \+\+i\) \{/);
  const condition = source[lines.condition].match(/if \(text\[i\] (==|!=) (target|i)\) (\+\+count|--count|count \+= (\d+));/);
  const increment = condition[3];
  const countDelta = increment === '++count' ? 1 : increment === '--count' ? -1 : Number(condition[4]);
  return { lines, text, target, countInitial, loopStart: Number(loop[1]), loopOperator: loop[2], loopSubtract: Number(loop[3] || 0), comparison: condition[1], compareTo: condition[2], countDelta };
}

function validateCharFrequencyPracticeInput(text, target) {
  if (typeof text !== 'string' || !/^[A-Za-z0-9]{1,12}$/.test(text)
    || typeof target !== 'string' || !/^[A-Za-z0-9]$/.test(target)) {
    throw new Error('Bài thực hành nhận chuỗi 1–12 chữ cái/chữ số và đúng một ký tự mục tiêu.');
  }
}

function runCharFrequencyPracticeSource(text, target, source = buildCharFrequencyPracticeSource(text, target), makeTrace = false) {
  validateCharFrequencyPracticeInput(text, target);
  const parsed = parseCharFrequencyPracticeSource(source);
  if (parsed.text !== text || parsed.target !== target) throw new Error('Chuỗi và ký tự mục tiêu trong chương trình phải trùng với bộ test.');
  const comparisons = [], frames = [];
  let count = parsed.countInitial, i = parsed.loopStart, iterations = 0;
  const emit = (phase, extra = {}) => {
    if (makeTrace) frames.push({ phase, i, count, target, text, line: parsed.lines[phase === 'initialize' ? 'count' : phase === 'loop' ? 'loop' : phase === 'compare' ? 'condition' : 'output'], ...extra });
  };
  emit('initialize');
  while (true) {
    if (++iterations > text.length + 2) throw new Error('Vòng lặp không dừng trong giới hạn chuỗi.');
    const loopCondition = parsed.loopOperator === '<' ? i < text.length - parsed.loopSubtract : i <= text.length - parsed.loopSubtract;
    emit('loop', { condition: loopCondition });
    if (!loopCondition) break;
    const value = text[i];
    const compared = parsed.compareTo === 'target' ? value === target : value.charCodeAt(0) === i;
    const matches = parsed.comparison === '==' ? compared : !compared;
    const event = { phase: 'compare', i, value, target, matches, countBefore: count, line: parsed.lines.condition };
    comparisons.push(event);
    emit('compare', { value, matches, countBefore: count });
    if (matches) {
      count += parsed.countDelta;
      emit('increment', { value, countBefore: count - parsed.countDelta, countDelta: parsed.countDelta });
    }
    i += 1;
  }
  emit('output');
  return { count, target, text, values: [...text], trace: frames, comparisons, source: [...source], parsed };
}

function buildFrequencyPracticeSessionSource(session, input = session.program, fill = session.program.fill) {
  return isCharacterFrequencyPractice(session)
    ? buildCharFrequencyPracticeSource(input.text, input.target, fill)
    : buildFrequencyPracticeSource(frequencyPracticeInput(input.values, input.target), fill);
}

function runFrequencyPracticeSessionSource(session, input = session.program, source, makeTrace = false) {
  const program = source || buildFrequencyPracticeSessionSource(session, input);
  return isCharacterFrequencyPractice(session)
    ? runCharFrequencyPracticeSource(input.text, input.target, program, makeTrace)
    : runFrequencyPracticeSource(input.values, input.target, program, makeTrace);
}

function buildFrequencyPracticeBranchEvents(session) {
  if (!isCharacterFrequencyPractice(session)) return session.execution.result.comparisons;
  const previous = stringPairInput['char-frequency'];
  stringPairInput['char-frequency'] = [session.program.text, session.program.target];
  let frames;
  try { frames = completionTraceFactories['char-frequency'](); }
  finally { stringPairInput['char-frequency'] = previous; }
  return frames.filter(frame => ['match', 'skip'].includes(frame.scene?.stringAlgorithmView?.phase)).map(frame => {
    const view = frame.scene.stringAlgorithmView, matches = view.phase === 'match';
    return { phase: 'compare', i: view.index, value: session.program.text[view.index], target: view.target,
      matches, countBefore: view.count - (matches ? 1 : 0), line: frame.line, lessonFrame: frame };
  });
}

if (typeof module !== 'undefined' && module.exports) module.exports = {
  FREQUENCY_PRACTICE_DEFAULT_INPUT, FREQUENCY_PRACTICE_CHALLENGE,
  FREQUENCY_PRACTICE_FILL_SLOTS, FREQUENCY_PRACTICE_FILL_BANK, FREQUENCY_PRACTICE_CORRECT_FILL,
  FREQUENCY_PRACTICE_TEST_CASES, frequencyPracticeInput, buildFrequencyPracticeTemplate,
  buildFrequencyPracticeSource, parseFrequencyPracticeSource, validateFrequencyPracticeInput, runFrequencyPracticeSource,
  CHAR_FREQUENCY_PRACTICE_DEFAULT_INPUT, CHAR_FREQUENCY_PRACTICE_CHALLENGE,
  CHAR_FREQUENCY_PRACTICE_FILL_SLOTS, CHAR_FREQUENCY_PRACTICE_FILL_BANK, CHAR_FREQUENCY_PRACTICE_CORRECT_FILL,
  CHAR_FREQUENCY_PRACTICE_TEST_CASES, isCharacterFrequencyPractice, frequencyPracticeSlots,
  frequencyPracticeBank, frequencyPracticeTests, frequencyPracticeItems,
  buildCharFrequencyPracticeTemplate, buildCharFrequencyPracticeSource, parseCharFrequencyPracticeSource,
  validateCharFrequencyPracticeInput, runCharFrequencyPracticeSource, buildFrequencyPracticeSessionSource,
  runFrequencyPracticeSessionSource, buildFrequencyPracticeBranchEvents,
};
