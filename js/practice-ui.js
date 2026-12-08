let practiceSession = null;
let practiceTimer = null;
const practiceStorageKey = 'cpp-simulation-practice-v1';
const PRACTICE_READY_LESSON_IDS = Object.freeze([
  'loop', 'break-continue', 'sum-n', 'multiplication-table', 'prime-check',
  'pattern-rectangle', 'pattern-butterfly',
  'array-sum', 'find-max', 'reverse-array', 'frequency', 'matrix', 'substring-search',
  'factorial', 'gcd-euclid',
  'queue',
  'bubble', 'insertion', 'merge-sort', 'quick-sort', 'two-sum',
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
  const eligible = new Set(PRACTICE_READY_LESSON_IDS);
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
  const unassigned = PRACTICE_READY_LESSON_IDS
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
  const eligibleIds = new Set(PRACTICE_READY_LESSON_IDS.filter(id => lessonDetails[id]));
  select.value = eligibleIds.has(currentLesson) ? currentLesson : (PRACTICE_READY_LESSON_IDS.find(id => lessonDetails[id]) || 'loop');
  $('#practice-lesson-count').textContent = `${eligibleIds.size} bài thực hành`;
}

function updatePracticeSettings() {
  const lessonId = $('#practice-lesson-select').value;
  const lesson = lessonDetails[lessonId];
  if (!lesson) return;
  const dataset = generatePracticeDataset(lessonId);
  $('#practice-lesson-summary').textContent = lesson.summary || 'Các câu hỏi dùng trạng thái trong trace của bài.';
  const config = getDatasetConfig(lesson);
  $('#practice-setup-note').textContent = config.type === 'none'
      ? 'Bài này dùng dữ liệu mẫu cố định; các bước vẫn đi theo trace thật của mô phỏng.'
      : `Dữ liệu mỗi lượt được tạo và kiểm tra theo quy tắc nhập liệu của bài${dataset.randomized ? ' · dữ liệu mẫu đã sẵn sàng' : ''}.`;
  const record = practiceSavedRecord(lessonId);
  const reviewButton = $('#practice-review-saved');
  reviewButton.hidden = !record?.wrong?.questionKeys?.length;
  if (record && Number.isFinite(record.bestPoints)) {
    $('#practice-setup-note').textContent += ` Kỷ lục: ${record.bestPoints} điểm · ${record.stars || 1} sao.`;
  }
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
