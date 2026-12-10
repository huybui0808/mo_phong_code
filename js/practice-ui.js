let practiceSession = null;
let practiceTimer = null;
const practiceStorageKey = 'cpp-simulation-practice-v1';
// Only IDs with the complete five-stage, hands-on format belong in the active picker.
const PRACTICE_SAMPLE_STYLE_IDS = Object.freeze(['selection', 'bubble', 'insertion', 'binary', 'linear-search', 'array-sum', 'reverse-array', 'frequency', 'char-frequency', 'anagram', 'substring-search', 'two-sum']);
const PRACTICE_DEVELOPMENT_IDS = Object.freeze(['find-max', 'merge-sort', 'quick-sort']);

function focusPracticeCompletion() {
  const heading = document.querySelector('#bidir-stage-content .bidir-completion h3');
  heading?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'auto' });
  requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'auto' }));
}

let practiceStageScrollTimer = null;

function scrollSamplePracticeToTop() {
  if (practiceStageScrollTimer) clearTimeout(practiceStageScrollTimer);
  const reset = () => {
    const heading = document.querySelector('#bidir-stage-description');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };
  reset();
  requestAnimationFrame(() => {
    reset();
    requestAnimationFrame(reset);
  });
  practiceStageScrollTimer = setTimeout(() => {
    practiceStageScrollTimer = null;
    reset();
  }, 260);
}

const PRACTICE_READY_LESSON_IDS = Object.freeze([
  'loop', 'break-continue', 'sum-n', 'multiplication-table', 'prime-check',
  'pattern-rectangle', 'pattern-butterfly', 'nested-loops',
  'pattern-inverted-triangle', 'pattern-pyramid', 'pattern-diamond',
  'pattern-hollow-square', 'pattern-x', 'pattern-right-triangle',
  'pattern-inverted-pyramid', 'pattern-hollow-pyramid', 'pattern-hollow-diamond',
  'pattern-checkerboard', 'pattern-floyd-triangle', 'pattern-number-triangle',
  'array-sum', 'find-max', 'reverse-array', 'frequency', 'matrix', 'substring-search',
  'factorial', 'gcd-euclid',
  'queue', 'linkedlist', 'condition', 'casts', 'char-frequency', 'pointer',
  'bubble', 'insertion', 'merge-sort', 'quick-sort', 'two-sum',
  'binary', 'linear-search', 'switch-case', 'do-while',
  'palindrome', 'anagram', 'function-parameters', 'fibonacci',
  'pointer-deref', 'reference-function', 'pointer-swap', 'operators', 'scope', 'complexity-basics',
  'stack', 'graph', 'grid', 'queens', 'hanoi', 'knapsack', 'tree', 'oop', 'variables', 'io',
  'precedence', 'base-summary', 'backtracking-basics', 'dynamic-array', 'memory-lifetime',
  'doubly-linked-list', 'bst-search', 'heap-priority', 'hash-table', 'choose-structure',
  'sorting-comparison', 'graph-representation', 'dfs', 'connected-components', 'dijkstra',
  'mst-prim', 'coin-change', 'lis', 'lcs', 'encapsulation-inheritance', 'polymorphism',
  'oop-summary', 'kruskal-dsu', 'topological-sort', 'edit-distance',
]);

function practiceStorageRead() {
  try {
    const value = JSON.parse(localStorage.getItem(practiceStorageKey) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

function practiceStorageWrite(value) {
  try {
    localStorage.setItem(practiceStorageKey, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function practiceRecordKey(lessonId) {
  return `${lessonId}:guided-five`;
}

function practiceSavedRecord(lessonId) {
  const record = practiceStorageRead()[practiceRecordKey(lessonId)];
  return record && typeof record === 'object' ? record : null;
}

function cancelPracticeTimer() {
  if (practiceTimer) clearTimeout(practiceTimer);
  practiceTimer = null;
}

function schedulePractice(callback, delay) {
  cancelPracticeTimer();
  practiceTimer = setTimeout(() => {
    practiceTimer = null;
    callback();
  }, delay);
}

function practiceLessonEntries() {
  const eligible = new Set(PRACTICE_SAMPLE_STYLE_IDS);
  const entries = [];
  const seen = new Set();
  for (const chapter of chapterData) {
    const lessons = chapter.lessons
      .filter(id => eligible.has(id) && lessonDetails[id] && !seen.has(id))
      .map(id => {
        seen.add(id);
        return { id, lesson: lessonDetails[id] };
      });
    if (lessons.length) entries.push({ title: chapter.title, lessons });
  }
  const unassigned = PRACTICE_SAMPLE_STYLE_IDS
    .filter(id => lessonDetails[id] && !seen.has(id))
    .map(id => ({ id, lesson: lessonDetails[id] }));
  if (unassigned.length) entries.push({ title: 'Bài thực hành khác', lessons: unassigned });
  return entries;
}

function fillPracticeLessonOptions() {
  const select = $('#practice-lesson-select');
  const entries = practiceLessonEntries();
  select.replaceChildren();
  for (const group of entries) {
    const optionGroup = document.createElement('optgroup');
    optionGroup.label = group.title;
    for (const item of group.lessons) {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = item.lesson.title;
      optionGroup.append(option);
    }
    select.append(optionGroup);
  }
  const eligibleIds = new Set(PRACTICE_SAMPLE_STYLE_IDS.filter(id => lessonDetails[id]));
  select.value = eligibleIds.has(currentLesson) ? currentLesson : (PRACTICE_SAMPLE_STYLE_IDS.find(id => lessonDetails[id]) || 'selection');
  $('#practice-lesson-count').textContent = `${eligibleIds.size + 1} phòng theo mẫu`;
  $('#practice-lesson-kicker').textContent = `${eligibleIds.size} BÀI ĐÃ THEO MẪU`;
  const names = ['Bidirectional Selection Sort', ...[...eligibleIds].map(id => lessonDetails[id].title)];
  const development = PRACTICE_DEVELOPMENT_IDS.map(id => lessonDetails[id]?.title).filter(Boolean);
  $('#practice-eligibility-note').textContent = `Đã theo mẫu (${names.length} phòng): ${names.join(', ')}. Đang phát triển: ${development.join(', ')}. Các bài còn lại đang chờ rà và chưa mở trong bộ chọn.`;
}

function updatePracticeSettings() {
  const lessonId = $('#practice-lesson-select').value;
  const lesson = lessonDetails[lessonId];
  if (!lesson) return;
  $('#practice-lesson-summary').textContent = 'Hoàn thiện năm giai đoạn tương tác theo tiến trình của bài.';
  $('#practice-setup-note').textContent = `Bài này đã có đủ năm giai đoạn thao tác theo mẫu. ${PRACTICE_DEVELOPMENT_IDS.map(id => lessonDetails[id]?.title).filter(Boolean).join(', ')} đang phát triển theo hoạt động riêng; các bài còn lại tiếp tục được rà.`;
  $('#practice-review-saved').hidden = true;
}

function practiceDatasetsMatch(left, right) {
  return JSON.stringify({
    type: left?.type,
    values: left?.values || [],
    stringInput: left?.stringInput || null,
    stringPair: left?.stringPair || null,
    direction: left?.direction || 'asc',
  }) === JSON.stringify({
    type: right?.type,
    values: right?.values || [],
    stringInput: right?.stringInput || null,
    stringPair: right?.stringPair || null,
    direction: right?.direction || 'asc',
  });
}

function generateChallengePracticeDataset(lessonId, baseDataset) {
  if (getDatasetConfig(lessonDetails[lessonId]).type === 'none') return baseDataset;
  for (let attempt = 0; attempt < 24; attempt++) {
    const candidate = generatePracticeDataset(lessonId);
    if (candidate && !practiceDatasetsMatch(candidate, baseDataset)) return candidate;
  }
  return baseDataset;
}

function normalizeStoredPracticeDataset(lessonId, stored) {
  if (!stored || typeof stored !== 'object' || !Array.isArray(stored.values)) return null;
  const config = getDatasetConfig(lessonDetails[lessonId]);
  let raw;
  if (config.type === 'none') {
    if (stored.values.some(value => !Number.isSafeInteger(value))) return null;
    return { ...stored, values: [...stored.values], randomized: false };
  }
  if (config.type === 'string') raw = stored.stringInput;
  else if (config.type === 'string-pair' || config.type === 'string-target') raw = (stored.stringPair || []).join('; ');
  else if (config.type === 'array-target' || config.type === 'sorted-target') {
    const target = stored.values.at(-1);
    raw = `${stored.values.slice(0, -1).join(', ')}; ${target}`;
  } else if (config.type === 'coin-change') {
    raw = `${stored.values[0]}; ${stored.values.slice(1).join(', ')}`;
  } else if (config.type === 'knapsack') {
    const items = [];
    for (let index = 1; index < stored.values.length; index += 2) items.push(`${stored.values[index]}:${stored.values[index + 1]}`);
    raw = `${stored.values[0]}; ${items.join(', ')}`;
  } else raw = stored.values.join(', ');
  const validation = practiceWithLessonId(lessonId, () => validateConfiguredNumbers(String(raw ?? ''), config));
  if (!validation.ok) return null;
  return {
    type: config.type,
    values: config.type === 'string' ? [] : [...validation.values],
    stringInput: config.type === 'string' ? String(validation.values[0]) : null,
    stringPair: ['string-pair', 'string-target'].includes(config.type) ? validation.values.map(String) : null,
    direction: stored.direction === 'desc' ? 'desc' : 'asc',
    randomized: false,
  };
}
