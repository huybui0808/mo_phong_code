const SUBSTRING_SEARCH_PRACTICE_DEFAULT_INPUT = Object.freeze({ text: 'BANANA', pattern: 'ANA' });
const SUBSTRING_SEARCH_PRACTICE_CHALLENGE = Object.freeze({ text: 'BACABA', pattern: 'CA' });
const SUBSTRING_SEARCH_PRACTICE_FILL_SLOTS = Object.freeze([
  { id: 'found', pattern: /^\s*int found = -1;$/ },
  { id: 'outer-loop', pattern: /^\s*while \(start \+ static_cast<int>\(pattern\.size\(\)\) <= static_cast<int>\(text\.size\(\)\)\) \{$/ },
  { id: 'reset-j', pattern: /^\s*j = 0;$/ },
  { id: 'inner-loop', pattern: /^\s*while \(j < static_cast<int>\(pattern\.size\(\)\) && text\[start \+ j\] == pattern\[j\]\) \+\+j;$/ },
]);
const SUBSTRING_SEARCH_PRACTICE_FILL_BANK = Object.freeze([
  { id: 'found-zero', text: 'int found = 0;' },
  { id: 'outer-loop', text: 'while (start + static_cast<int>(pattern.size()) <= static_cast<int>(text.size())) {', slots: ['outer-loop'] },
  { id: 'inner-reversed', text: 'while (j < static_cast<int>(pattern.size()) && text[start + j] != pattern[j]) ++j;' },
  { id: 'found', text: 'int found = -1;', slots: ['found'] },
  { id: 'reset-start', text: 'start = 0;' },
  { id: 'reset-j', text: 'j = 0;', slots: ['reset-j'] },
  { id: 'outer-strict', text: 'while (start + static_cast<int>(pattern.size()) < static_cast<int>(text.size())) {' },
  { id: 'inner-loop', text: 'while (j < static_cast<int>(pattern.size()) && text[start + j] == pattern[j]) ++j;', slots: ['inner-loop'] },
]);
const SUBSTRING_SEARCH_PRACTICE_CORRECT_FILL = Object.freeze({
  found: 'found', 'outer-loop': 'outer-loop', 'reset-j': 'reset-j', 'inner-loop': 'inner-loop',
});
const SUBSTRING_SEARCH_PRACTICE_TEST_CASES = Object.freeze([
  { id: 'sample', name: 'Mẫu xuất hiện ở giữa', text: 'BANANA', pattern: 'ANA', expected: 1 },
  { id: 'first', name: 'Khớp ngay đầu chuỗi', text: 'ANA', pattern: 'ANA', expected: 0 },
  { id: 'last-window', name: 'Khớp ở cửa sổ cuối', text: 'CAB', pattern: 'AB', expected: 1 },
  { id: 'missing', name: 'Không có mẫu', text: 'BANANA', pattern: 'XYZ', expected: -1 },
  { id: 'overlap', name: 'Nhiều vị trí chồng lấn', text: 'AAAAA', pattern: 'AAA', expected: 0 },
  { id: 'later', name: 'Khớp sau một cửa sổ sai', text: 'ABABA', pattern: 'BA', expected: 1 },
  { id: 'single', name: 'Mẫu một ký tự ở cuối', text: 'XYZ', pattern: 'Z', expected: 2 },
  { id: 'too-long', name: 'Mẫu dài hơn văn bản', text: 'AB', pattern: 'ABC', expected: -1 },
]);

function validateSubstringSearchPracticeInput(input) {
  if (!input || typeof input.text !== 'string' || typeof input.pattern !== 'string'
    || !/^[A-Za-z0-9]{1,6}$/.test(input.text) || !/^[A-Za-z0-9]{1,6}$/.test(input.pattern)) {
    throw new Error('Bài thực hành nhận chuỗi văn bản và mẫu chữ/số ASCII, mỗi chuỗi từ 1 đến 6 ký tự.');
  }
}

function buildSubstringSearchPracticeLessonSource(input = SUBSTRING_SEARCH_PRACTICE_DEFAULT_INPUT) {
  validateSubstringSearchPracticeInput(input);
  const builder = globalThis.buildLessonProgram;
  if (typeof builder !== 'function' || typeof stringPairInput === 'undefined') {
    throw new Error('Không tìm thấy bộ dựng C++ hoặc dữ liệu của bài tìm chuỗi con.');
  }
  const previous = stringPairInput['substring-search'];
  stringPairInput['substring-search'] = [input.text, input.pattern];
  try { return Array.from(builder('substring-search', []).lines, String); }
  finally { stringPairInput['substring-search'] = previous; }
}

function buildSubstringSearchPracticeTemplate(input = SUBSTRING_SEARCH_PRACTICE_DEFAULT_INPUT) {
  const source = buildSubstringSearchPracticeLessonSource(input);
  for (const slot of SUBSTRING_SEARCH_PRACTICE_FILL_SLOTS) {
    const index = source.findIndex(line => slot.pattern.test(line));
    if (index < 0) throw new Error(`Không tìm thấy dòng ${slot.id} trong chương trình tìm chuỗi con.`);
    source[index] = `${source[index].match(/^\s*/)[0]}{{${slot.id}}}`;
  }
  return source;
}

function buildSubstringSearchPracticeSource(input = SUBSTRING_SEARCH_PRACTICE_DEFAULT_INPUT, fill = SUBSTRING_SEARCH_PRACTICE_CORRECT_FILL) {
  const source = buildSubstringSearchPracticeTemplate(input);
  for (const slot of SUBSTRING_SEARCH_PRACTICE_FILL_SLOTS) {
    const index = source.findIndex(line => line.includes(`{{${slot.id}}}`));
    if (fill?.[slot.id] == null) continue;
    const piece = SUBSTRING_SEARCH_PRACTICE_FILL_BANK.find(item => item.id === fill[slot.id]);
    if (index < 0 || !piece) throw new Error(`Code không hợp lệ cho vị trí ${slot.id}.`);
    source[index] = `${source[index].match(/^\s*/)[0]}${piece.text}`;
  }
  return source;
}

function parseSubstringSearchPracticeSource(source) {
  if (!Array.isArray(source) || !source.every(line => typeof line === 'string')) throw new Error('Chương trình phải là danh sách dòng C++.');
  const find = pattern => source.findIndex(line => pattern.test(line));
  const lines = {
    text: find(/^\s*const string text = "[A-Za-z0-9]{1,6}";$/),
    pattern: find(/^\s*const string pattern = "[A-Za-z0-9]{1,6}";$/),
    found: find(/^\s*int found = -?\d+;$/),
    start: find(/^\s*int start = \d+;$/),
    j: find(/^\s*int j = \d+;$/),
    outerLoop: find(/^\s*while \(start \+ static_cast<int>\(pattern\.size\(\)\) (?:<|<=) static_cast<int>\(text\.size\(\)\)\) \{$/),
    resetJ: find(/^\s*j = \d+;$/),
    innerLoop: find(/^\s*while \(j (?:<|<=) static_cast<int>\(pattern\.size\(\)\) && text\[start \+ j\] (?:==|!=) pattern\[j\]\) \+\+j;$/),
    matchCheck: find(/^\s*if \(j == static_cast<int>\(pattern\.size\(\)\)\) \{$/),
    assign: find(/^\s*found = start; break;$/),
    advance: find(/^\s*\+\+start;$/),
    output: find(/^\s*cout << found << '\\n';$/),
  };
  if (Object.values(lines).some(index => index < 0) || !source.some(line => line.includes('int main()'))
    || !source.some(line => line.includes('return 0;')) || source.at(-1)?.trim() !== '}') {
    throw new Error('Không tìm thấy đủ cấu trúc chương trình C++ tìm chuỗi con.');
  }
  const text = source[lines.text].match(/const string text = "([A-Za-z0-9]{1,6})";/)[1];
  const pattern = source[lines.pattern].match(/const string pattern = "([A-Za-z0-9]{1,6})";/)[1];
  const foundInitial = Number(source[lines.found].match(/int found = (-?\d+);/)[1]);
  const startInitial = Number(source[lines.start].match(/int start = (\d+);/)[1]);
  const jInitial = Number(source[lines.j].match(/int j = (\d+);/)[1]);
  const inner = source[lines.innerLoop].match(/while \(j (<|<=) static_cast<int>\(pattern\.size\(\)\) && text\[start \+ j\] (==|!=) pattern\[j\]\)/);
  return { lines, text, pattern, foundInitial, startInitial, jInitial, jOperator: inner[1], comparison: inner[2] };
}

function isSubstringSearchPracticeRepairValid(parsed, confirmed) {
  return Boolean(confirmed && parsed?.foundInitial === -1 && parsed.startInitial === 0
    && parsed.jInitial === 0 && parsed.jOperator === '<' && parsed.comparison === '==');
}

function runSubstringSearchPracticeSource(input = SUBSTRING_SEARCH_PRACTICE_DEFAULT_INPUT, source = buildSubstringSearchPracticeSource(input), makeTrace = false) {
  validateSubstringSearchPracticeInput(input);
  const parsed = parseSubstringSearchPracticeSource(source);
  if (parsed.text !== input.text || parsed.pattern !== input.pattern) throw new Error('Chuỗi trong chương trình phải trùng với dữ liệu đang chạy.');
  let start = parsed.startInitial, found = parsed.foundInitial, windows = 0;
  const comparisons = [], trace = [];
  const emit = event => { if (makeTrace) trace.push({ ...event, line: event.line ?? parsed.lines.innerLoop }); };
  while (start + input.pattern.length <= input.text.length) {
    if (++windows > input.text.length + 1) throw new Error('Vòng tìm kiếm không dừng trong giới hạn chuỗi.');
    let j = parsed.jInitial;
    while (j < input.pattern.length) {
      const textIndex = start + j, textCharacter = input.text[textIndex], patternCharacter = input.pattern[j];
      const equal = textCharacter === patternCharacter;
      const accepted = parsed.comparison === '==' ? equal : !equal;
      const event = { start, j, textIndex, textCharacter, patternCharacter, equal, accepted, line: parsed.lines.innerLoop };
      comparisons.push(event); emit({ phase: 'compare', ...event });
      if (!accepted) break;
      j += 1;
    }
    emit({ phase: 'window-check', start, j, complete: j === input.pattern.length, line: parsed.lines.matchCheck });
    if (j === input.pattern.length) { found = start; break; }
    start += 1;
  }
  return { text: input.text, pattern: input.pattern, found, comparisons, trace, parsed, source: [...source] };
}

function buildSubstringSearchPracticeSessionSource(session, input = session.program, fill = session.program.fill) {
  return buildSubstringSearchPracticeSource(input, fill);
}

function buildSubstringSearchPracticeBranchEvents(session) {
  const previous = stringPairInput['substring-search'];
  stringPairInput['substring-search'] = [session.program.text, session.program.pattern];
  let frames;
  try { frames = completionTraceFactories['substring-search'](); }
  finally { stringPairInput['substring-search'] = previous; }
  return frames.flatMap(frame => {
    const view = frame.scene?.stringAlgorithmView;
    if (!view || !['compare', 'mismatch', 'not-found', 'found'].includes(view.phase)) return [];
    const type = ['compare', 'mismatch'].includes(view.phase) ? 'character' : 'window';
    return [{ type, phase: view.phase, text: view.text, pattern: view.pattern, start: view.start, j: view.j,
      textCharacter: view.text[view.start + view.j], patternCharacter: view.pattern[view.j],
      expected: type === 'character' ? (view.phase === 'compare' ? 'match' : 'different') : (view.phase === 'found' ? 'complete' : 'continue'),
      line: frame.line, frame }];
  });
}

if (typeof module !== 'undefined' && module.exports) module.exports = {
  SUBSTRING_SEARCH_PRACTICE_DEFAULT_INPUT, SUBSTRING_SEARCH_PRACTICE_CHALLENGE,
  SUBSTRING_SEARCH_PRACTICE_FILL_SLOTS, SUBSTRING_SEARCH_PRACTICE_FILL_BANK,
  SUBSTRING_SEARCH_PRACTICE_CORRECT_FILL, SUBSTRING_SEARCH_PRACTICE_TEST_CASES,
  validateSubstringSearchPracticeInput, buildSubstringSearchPracticeLessonSource,
  buildSubstringSearchPracticeTemplate, buildSubstringSearchPracticeSource, parseSubstringSearchPracticeSource,
  runSubstringSearchPracticeSource, buildSubstringSearchPracticeSessionSource,
  buildSubstringSearchPracticeBranchEvents, isSubstringSearchPracticeRepairValid,
};
