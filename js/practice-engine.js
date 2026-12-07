const PRACTICE_STEP_LABELS = Object.freeze([
  'Đọc trạng thái',
  'Dự đoán',
  'Nối với code',
  'Sửa / áp dụng',
  'Thử dữ liệu khác',
]);

function practiceRandomInt(min, max) {
  const low = Math.ceil(Math.min(min, max));
  const high = Math.floor(Math.max(min, max));
  return low + Math.floor(Math.random() * (high - low + 1));
}

function practiceWithLessonId(lessonId, callback) {
  const previousLesson = currentLesson;
  currentLesson = lessonId;
  try {
    return callback();
  } finally {
    currentLesson = previousLesson;
  }
}

function practiceRandomArray(config, lessonId) {
  const needsSeveralValues = ['bubble', 'selection', 'insertion'].includes(lessonId);
  const minimum = Math.max(1, config.minItems || 1, needsSeveralValues ? 4 : 1);
  const preferred = lessonId === 'loop' ? 5 : 4;
  const count = Math.min(MAX_SEQUENCE_ITEMS, Math.max(minimum, Math.min(6, preferred)));
  const min = Math.max(config.min ?? -1000000, -9);
  const max = Math.min(config.max ?? 1000000, 14);
  const values = Array.from({ length: count }, () => practiceRandomInt(min, max));
  if (['bubble', 'selection', 'insertion'].includes(lessonId)
      && values.length > 1
      && values.every((value, index) => index === 0 || values[index - 1] <= value)) {
    [values[0], values[values.length - 1]] = [values.at(-1), values[0]];
  }
  return values;
}

function buildRandomPracticeInput(lessonId, type, config) {
  const min = config.min ?? 0;
  const max = config.max ?? 20;
  const smallMax = Math.min(max, Math.max(min, min + 12));
  if (type === 'array') return practiceRandomArray(config, lessonId);
  if (type === 'array-target' || type === 'sorted-target') {
    const arrayConfig = { ...config, minItems: Math.max(4, config.minItems || 1) };
    let values = practiceRandomArray(arrayConfig, lessonId);
    if (type === 'sorted-target') values = [...new Set(values)].sort((a, b) => a - b);
    if (values.length < 2) values = [1, 3, 5, 7];
    const target = values[practiceRandomInt(0, values.length - 1)];
    return `${values.join(', ')}; ${target}`;
  }
  if (type === 'scalar') {
    const upper = max - min > 40 ? Math.min(max, Math.max(min, smallMax)) : max;
    return String(practiceRandomInt(min, upper));
  }
  if (type === 'pair') {
    const first = practiceRandomInt(min, Math.min(max, Math.max(min, smallMax)));
    let second = practiceRandomInt(min, Math.min(max, Math.max(min, smallMax)));
    if (config.nonZeroIndices?.includes(1) && second === 0) second = 1;
    if (lessonId === 'condition') return `${practiceRandomInt(45, 95)}; ${practiceRandomInt(50, 80)}`;
    return `${first}, ${second}`;
  }
  if (type === 'string') {
    const choices = ['level', 'rotor', 'code', '1221'];
    return choices[practiceRandomInt(0, choices.length - 1)];
  }
  if (type === 'string-pair') {
    const choices = ['ABCD; ACD', 'BANANA; ANA', 'LEVEL; LEV', 'CODE; DOE'];
    return choices[practiceRandomInt(0, choices.length - 1)];
  }
  if (type === 'string-target') return 'ABACA; A';
  if (type === 'coin-change') return '9; 1, 3, 4';
  if (type === 'knapsack') return '6; 2:3, 3:5, 4:6';
  return null;
}

function generatePracticeDataset(lessonId) {
  const lesson = lessonDetails[lessonId];
  if (!lesson) return null;
  const config = getDatasetConfig(lesson);
  const direction = sortDirectionFor(lessonId);
  if (config.type === 'none') {
    return {
      type: config.type,
      values: [...(savedNumberData[lessonId] || initialValues)],
      stringInput: lessonId === 'palindrome' ? stringInput : null,
      stringPair: stringPairInput[lessonId] ? [...stringPairInput[lessonId]] : null,
      direction,
      randomized: false,
    };
  }

  for (let attempt = 0; attempt < 24; attempt++) {
    const raw = buildRandomPracticeInput(lessonId, config.type, config);
    if (raw === null) break;
    const validation = practiceWithLessonId(lessonId, () => validateConfiguredNumbers(String(raw), config));
    if (!validation.ok) continue;
    const values = [...validation.values];
    const dataset = {
      type: config.type,
      values: config.type === 'string' ? [] : values,
      stringInput: config.type === 'string' ? String(values[0]) : null,
      stringPair: ['string-pair', 'string-target'].includes(config.type) ? values.map(String) : null,
      direction,
      randomized: true,
    };
    return dataset;
  }

  const fallbackValues = [...(savedNumberData[lessonId] || initialValues)];
  return {
    type: config.type,
    values: config.type === 'string' ? [] : fallbackValues,
    stringInput: config.type === 'string' ? stringInput : null,
    stringPair: ['string-pair', 'string-target'].includes(config.type)
      ? [...(stringPairInput[lessonId] || [])]
      : null,
    direction,
    randomized: false,
  };
}

function withPracticeState(lessonId, dataset, callback) {
  const previous = {
    lesson: currentLesson,
    values: dataValues,
    string: stringInput,
    pair: stringPairInput[lessonId] ? [...stringPairInput[lessonId]] : null,
    step: stepIndex,
    direction: savedSortDirections[lessonId],
  };
  currentLesson = lessonId;
  dataValues = [...(dataset.values || [])];
  if (dataset.stringInput !== null && dataset.stringInput !== undefined) stringInput = dataset.stringInput;
  if (dataset.stringPair) stringPairInput[lessonId] = [...dataset.stringPair];
  if (dataset.direction && sortingLessonIds.has(lessonId)) savedSortDirections[lessonId] = dataset.direction;
  stepIndex = 0;
  try {
    return callback();
  } finally {
    currentLesson = previous.lesson;
    dataValues = previous.values;
    stringInput = previous.string;
    if (previous.pair) stringPairInput[lessonId] = previous.pair;
    else delete stringPairInput[lessonId];
    stepIndex = previous.step;
    if (previous.direction === undefined) delete savedSortDirections[lessonId];
    else savedSortDirections[lessonId] = previous.direction;
  }
}

function buildPracticeTrace(lessonId, dataset) {
  return withPracticeState(lessonId, dataset, () => getLessonSteps().slice());
}
