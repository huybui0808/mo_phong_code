const ANAGRAM_PRACTICE_DEFAULT_INPUT = Object.freeze({ first: 'AB', second: 'BA' });
const ANAGRAM_PRACTICE_CHALLENGE = Object.freeze({ first: 'ABBA', second: 'BAAB' });
const ANAGRAM_PRACTICE_BALANCE_SIZE = 128;
const ANAGRAM_PRACTICE_FILL_SLOTS = Object.freeze([
  { id: 'balance', pattern: /^\s*array<int, 128> balance\{\};$/ },
  { id: 'first-loop', pattern: /^\s*for \(char ch : first\) \+\+balance\[static_cast<unsigned char>\(ch\)\];$/ },
  { id: 'second-loop', pattern: /^\s*for \(char ch : second\) --balance\[static_cast<unsigned char>\(ch\)\];$/ },
  { id: 'compare', pattern: /^\s*const bool same = all_of\(balance\.begin\(\), balance\.end\(\), \[\]\(int value\) \{ return value == 0; \}\);$/ },
]);
const ANAGRAM_PRACTICE_FILL_BANK = Object.freeze([
  { id: 'balance', text: 'array<int, 128> balance{};', slots: ['balance'] },
  { id: 'balance-64', text: 'array<int, 64> balance{};' },
  { id: 'balance-unset', text: 'array<int, 128> balance;' },
  { id: 'first-loop', text: 'for (char ch : first) ++balance[static_cast<unsigned char>(ch)];', slots: ['first-loop'] },
  { id: 'first-minus', text: 'for (char ch : first) --balance[static_cast<unsigned char>(ch)];' },
  { id: 'first-second', text: 'for (char ch : second) ++balance[static_cast<unsigned char>(ch)];' },
  { id: 'second-loop', text: 'for (char ch : second) --balance[static_cast<unsigned char>(ch)];', slots: ['second-loop'] },
  { id: 'second-plus', text: 'for (char ch : second) ++balance[static_cast<unsigned char>(ch)];' },
  { id: 'second-first', text: 'for (char ch : first) --balance[static_cast<unsigned char>(ch)];' },
  { id: 'compare', text: 'const bool same = all_of(balance.begin(), balance.end(), [](int value) { return value == 0; });', slots: ['compare'] },
  { id: 'compare-any', text: 'const bool same = any_of(balance.begin(), balance.end(), [](int value) { return value == 0; });' },
  { id: 'compare-nonzero', text: 'const bool same = all_of(balance.begin(), balance.end(), [](int value) { return value != 0; });' },
]);
const ANAGRAM_PRACTICE_CORRECT_FILL = Object.freeze({
  balance: 'balance', 'first-loop': 'first-loop', 'second-loop': 'second-loop', compare: 'compare',
});
const ANAGRAM_PRACTICE_TEST_CASES = Object.freeze([
  { id: 'sample', name: 'Cùng ký tự · đảo thứ tự', first: 'AB', second: 'BA', expected: true },
  { id: 'repeated', name: 'Ký tự lặp · khác thứ tự', first: 'AAB', second: 'ABA', expected: true },
  { id: 'same', name: 'Hai chuỗi giống nhau', first: 'AAAA', second: 'AAAA', expected: true },
  { id: 'reverse', name: 'Đảo ngược chuỗi', first: 'ABCD', second: 'DCBA', expected: true },
  { id: 'missing', name: 'Khác một ký tự', first: 'ABCA', second: 'ABCD', expected: false },
  { id: 'length', name: 'Độ dài khác nhau', first: 'A', second: 'AA', expected: false },
  { id: 'multiplicity', name: 'Số lần lặp khác nhau', first: 'AABB', second: 'ABBB', expected: false },
  { id: 'alphanumeric', name: 'Chữ và số', first: 'A1B', second: 'B1A', expected: true },
]);

function validateAnagramPracticeInput(input) {
  if (!input || typeof input.first !== 'string' || typeof input.second !== 'string'
    || !/^[A-Za-z0-9]{1,6}$/.test(input.first) || !/^[A-Za-z0-9]{1,6}$/.test(input.second)) {
    throw new Error('Bài thực hành nhận hai chuỗi chữ/số ASCII, mỗi chuỗi từ 1 đến 6 ký tự.');
  }
}

function buildAnagramPracticeLessonSource(input = ANAGRAM_PRACTICE_DEFAULT_INPUT) {
  validateAnagramPracticeInput(input);
  const builder = globalThis.buildLessonProgram;
  if (typeof builder !== 'function') throw new Error('Không tìm thấy bộ dựng chương trình C++ của bài Anagram.');
  if (typeof stringPairInput === 'undefined') throw new Error('Không tìm thấy dữ liệu chuỗi của bài Anagram.');
  const previous = stringPairInput.anagram;
  stringPairInput.anagram = [input.first, input.second];
  let source;
  try { source = Array.from(builder('anagram', []).lines, String); }
  finally { stringPairInput.anagram = previous; }
  return source;
}

function buildAnagramPracticeTemplate(input = ANAGRAM_PRACTICE_DEFAULT_INPUT) {
  const source = buildAnagramPracticeLessonSource(input);
  const firstLine = source.findIndex(line => /^\s*const string first = "/.test(line));
  const secondLine = source.findIndex(line => /^\s*const string second = "/.test(line));
  if (firstLine < 0 || secondLine < 0) throw new Error('Không tìm thấy hai chuỗi trong chương trình Anagram.');
  for (const slot of ANAGRAM_PRACTICE_FILL_SLOTS) {
    const index = source.findIndex(line => slot.pattern.test(line));
    if (index < 0) throw new Error(`Không tìm thấy dòng ${slot.id} trong chương trình Anagram.`);
    const indent = source[index].match(/^\s*/)[0];
    source[index] = `${indent}{{${slot.id}}}`;
  }
  return source;
}

function buildAnagramPracticeSource(input = ANAGRAM_PRACTICE_DEFAULT_INPUT, fill = ANAGRAM_PRACTICE_CORRECT_FILL) {
  const source = buildAnagramPracticeTemplate(input);
  for (const slot of ANAGRAM_PRACTICE_FILL_SLOTS) {
    const index = source.findIndex(line => line.includes(`{{${slot.id}}}`));
    if (fill?.[slot.id] == null) continue;
    const piece = ANAGRAM_PRACTICE_FILL_BANK.find(item => item.id === fill[slot.id]);
    if (index < 0 || !piece) throw new Error(`Code không hợp lệ cho vị trí ${slot.id}.`);
    const indent = source[index].match(/^\s*/)[0];
    source[index] = `${indent}${piece.text}`;
  }
  return source;
}

function parseAnagramPracticeSource(source) {
  if (!Array.isArray(source) || !source.every(line => typeof line === 'string')) {
    throw new Error('Chương trình phải là danh sách dòng C++ dạng văn bản.');
  }
  const find = pattern => source.findIndex(line => pattern.test(line));
  const lines = {
    first: find(/^\s*const string first = "[A-Za-z0-9]{1,6}";$/),
    second: find(/^\s*const string second = "[A-Za-z0-9]{1,6}";$/),
    balance: find(/^\s*array<int, (\d+)> balance(?:\{\})?;$/),
    firstLoop: find(/^\s*for \(char ch : first\) (?:\+\+|--)balance\[static_cast<unsigned char>\(ch\)\];$/),
    secondLoop: find(/^\s*for \(char ch : second\) (?:\+\+|--)balance\[static_cast<unsigned char>\(ch\)\];$/),
    compare: find(/^\s*const bool same = (?:all_of|any_of)\(balance\.begin\(\), balance\.end\(\), \[\]\(int value\) \{ return value (?:==|!=) 0; \}\);$/),
    output: find(/^\s*cout << boolalpha << same << '\\n';$/),
  };
  if (Object.values(lines).some(index => index < 0) || !source.some(line => line.includes('int main()'))
    || !source.some(line => line.includes('return 0;')) || source.at(-1)?.trim() !== '}') {
    throw new Error('Không tìm thấy đủ cấu trúc chương trình C++ Anagram.');
  }
  const first = source[lines.first].match(/const string first = "([A-Za-z0-9]{1,6})";/)[1];
  const second = source[lines.second].match(/const string second = "([A-Za-z0-9]{1,6})";/)[1];
  const balanceSize = Number(source[lines.balance].match(/array<int, (\d+)>/)[1]);
  const firstLoop = source[lines.firstLoop].match(/for \(char ch : first\) (\+\+|--)balance/)[1];
  const secondLoop = source[lines.secondLoop].match(/for \(char ch : second\) (\+\+|--)balance/)[1];
  const compare = source[lines.compare].match(/const bool same = (all_of|any_of)\(balance\.begin\(\), balance\.end\(\), \[\]\(int value\) \{ return value (==|!=) 0;/);
  return {
    lines, first, second, balanceSize, firstDelta: firstLoop === '++' ? 1 : -1,
    secondDelta: secondLoop === '++' ? 1 : -1, quantifier: compare[1], comparison: compare[2],
  };
}

function isAnagramPracticeRepairValid(parsed, repairConfirmed) {
  return Boolean(repairConfirmed && parsed?.firstDelta === 1 && parsed.secondDelta === -1
    && parsed.balanceSize === ANAGRAM_PRACTICE_BALANCE_SIZE
    && parsed.quantifier === 'all_of' && parsed.comparison === '==');
}

function runAnagramPracticeSource(input = ANAGRAM_PRACTICE_DEFAULT_INPUT, source = buildAnagramPracticeSource(input), makeTrace = false) {
  validateAnagramPracticeInput(input);
  const parsed = parseAnagramPracticeSource(source);
  if (parsed.first !== input.first || parsed.second !== input.second) {
    throw new Error('Chuỗi trong chương trình phải trùng với cặp đang kiểm tra.');
  }
  const balance = Array(parsed.balanceSize).fill(0), events = [], trace = [];
  const emit = (phase, event = null) => {
    if (makeTrace) trace.push({ phase, balance: [...balance], event, line: event?.line ?? parsed.lines.compare });
  };
  emit('initialize');
  for (const [side, text, delta, line] of [
    ['first', input.first, parsed.firstDelta, parsed.lines.firstLoop],
    ['second', input.second, parsed.secondDelta, parsed.lines.secondLoop],
  ]) {
    for (let index = 0; index < text.length; index += 1) {
      const character = text[index], bucket = character.charCodeAt(0);
      if (bucket < 0 || bucket >= balance.length) throw new Error(`balance không có ô cho ký tự ${character}.`);
      const before = balance[bucket];
      balance[bucket] += delta;
      const event = { side, index, character, bucket, delta, before, after: balance[bucket], line };
      events.push(event);
      emit(side === 'first' ? 'count-first' : 'subtract-second', event);
    }
  }
  const predicate = value => parsed.comparison === '==' ? value === 0 : value !== 0;
  const same = parsed.quantifier === 'all_of' ? balance.every(predicate) : balance.some(predicate);
  emit('compare');
  return { first: input.first, second: input.second, balance, events, same, parsed, source: [...source], trace };
}

function buildAnagramPracticeSessionSource(session, input = session.program, fill = session.program.fill) {
  return buildAnagramPracticeSource(input, fill);
}

function buildAnagramPracticeBranchEvents(session) {
  const previous = stringPairInput.anagram;
  stringPairInput.anagram = [session.program.first, session.program.second];
  let frames;
  try { frames = completionTraceFactories.anagram(); }
  finally { stringPairInput.anagram = previous; }
  return frames.flatMap(frame => {
    const view = frame.scene?.stringAlgorithmView;
    if (!view || !['count-first', 'subtract-second'].includes(view.phase)) return [];
    return [{ side: view.activeString, index: view.index, character: view.currentKey,
      balance: { ...view.balance }, phase: view.phase, line: frame.line, frame }];
  });
}

if (typeof module !== 'undefined' && module.exports) module.exports = {
  ANAGRAM_PRACTICE_DEFAULT_INPUT, ANAGRAM_PRACTICE_CHALLENGE,
  ANAGRAM_PRACTICE_BALANCE_SIZE, ANAGRAM_PRACTICE_FILL_SLOTS, ANAGRAM_PRACTICE_FILL_BANK, ANAGRAM_PRACTICE_CORRECT_FILL,
  ANAGRAM_PRACTICE_TEST_CASES, validateAnagramPracticeInput, buildAnagramPracticeTemplate,
  buildAnagramPracticeLessonSource, buildAnagramPracticeSource, parseAnagramPracticeSource, runAnagramPracticeSource,
  buildAnagramPracticeSessionSource, buildAnagramPracticeBranchEvents, isAnagramPracticeRepairValid,
};
