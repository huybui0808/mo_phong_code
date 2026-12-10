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
  const sampleMin = Math.max(min, -9);
  const sampleMax = Math.max(sampleMin, Math.min(max, 12));
  const smallMax = sampleMax;
  if (type === 'array') return practiceRandomArray(config, lessonId);
  if (type === 'array-target' || type === 'sorted-target') {
    const arrayConfig = { ...config, minItems: Math.max(4, config.minItems || 1) };
    let values = practiceRandomArray(arrayConfig, lessonId);
    if (lessonId === 'linear-search') {
      const minimum = Math.max(arrayConfig.min ?? -1000000, -9);
      const maximum = Math.min(arrayConfig.max ?? 1000000, 14);
      const distinct = Array.from({ length: maximum - minimum + 1 }, (_, index) => minimum + index);
      for (let index = distinct.length - 1; index > 0; index--) {
        const swapIndex = practiceRandomInt(0, index);
        [distinct[index], distinct[swapIndex]] = [distinct[swapIndex], distinct[index]];
      }
      values = distinct.slice(0, values.length);
    }
    if (type === 'sorted-target') values = [...new Set(values)].sort((a, b) => a - b);
    if (values.length < 2) values = [1, 3, 5, 7];
    const target = values[practiceRandomInt(0, values.length - 1)];
    return `${values.join(', ')}; ${target}`;
  }
  if (type === 'scalar') {
    const scalarMin = lessonDetails[lessonId]?.kind === 'pattern' ? Math.max(sampleMin, 2) : sampleMin;
    let upper = max - min > 40 ? Math.min(max, Math.max(scalarMin, sampleMax)) : max;
    if (lessonDetails[lessonId]?.kind === 'pattern') upper = Math.min(upper, Math.max(scalarMin, 5));
    if (lessonId === 'fibonacci') upper = Math.min(upper, scalarMin + 8);
    return String(practiceRandomInt(scalarMin, upper));
  }
  if (type === 'pair') {
    const pairMin = ['multiplication-table', 'gcd-euclid'].includes(lessonId)
      ? Math.max(sampleMin, 1)
      : sampleMin;
    const firstMin = lessonId === 'multiplication-table' ? Math.max(pairMin, 2) : pairMin;
    const pairMax = Math.min(max, Math.max(firstMin, smallMax));
    const first = practiceRandomInt(firstMin, pairMax);
    let second = practiceRandomInt(firstMin, pairMax);
    if (config.nonZeroIndices?.includes(1) && second === 0) second = 1;
    if (lessonId === 'condition') {
      const score = practiceRandomInt(45, 95);
      let passingScore = practiceRandomInt(50, 80);
      if (score === passingScore) passingScore = score === 80 ? 79 : score + 1;
      return `${score}, ${passingScore}`;
    }
    if (lessonId === 'multiplication-table') second = Math.max(2, second);
    if (['scope', 'pointer-swap', 'reference-function', 'gcd-euclid'].includes(lessonId) && first === second) {
      const upper = Math.min(max, Math.max(min, smallMax));
      if (first < upper) second = first + 1;
      else if (first > pairMin) second = first - 1;
    }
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
  if (type === 'string-target') {
    const choices = ['ABAA; A', 'BANANA; N', 'MISSISSIPPI; S', 'LEVEL; E'];
    return choices[practiceRandomInt(0, choices.length - 1)];
  }
  if (type === 'coin-change') {
    const amount = practiceRandomInt(5, 12);
    const pool = [1, 2, 3, 4, 5, 6];
    for (let index = pool.length - 1; index > 0; index--) {
      const swapIndex = practiceRandomInt(0, index);
      [pool[index], pool[swapIndex]] = [pool[swapIndex], pool[index]];
    }
    const coins = [...new Set([1, ...pool.slice(0, practiceRandomInt(2, 4))])].sort((a, b) => a - b);
    return `${amount}; ${coins.join(', ')}`;
  }
  if (type === 'knapsack') {
    const capacity = practiceRandomInt(3, 8);
    const count = practiceRandomInt(2, 4);
    const items = Array.from({ length: count }, () => `${practiceRandomInt(1, Math.min(8, capacity + 2))}:${practiceRandomInt(2, 12)}`);
    return `${capacity}; ${items.join(', ')}`;
  }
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
