function practiceFrameLabel(frame) {
  return String(frame?.label || frame?.summary || frame?.detail || 'Bước trong mô phỏng');
}

function practiceFrameAnswer(frame) {
  return practiceFrameLabel(frame);
}

function shufflePracticeOptions(options) {
  const result = [...options];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function makePracticeQuestion(type, frames, sourceIndex, nextIndex, prompt, answer, options, extras = {}) {
  const source = frames[sourceIndex] || {};
  const next = frames[nextIndex] || {};
  return {
    key: `${type}:${sourceIndex}:${nextIndex}`,
    type,
    sourceIndex,
    nextIndex,
    prompt,
    answer: String(answer),
    options: options ? shufflePracticeOptions([...new Set(options.map(String))]) : null,
    context: extras.context || source.detail || source.summary || source.label || '',
    hint: extras.hint || source.detail || 'Đọc trạng thái hiện tại và xem dòng C++ đang chạy.',
    explanation: extras.explanation || next.detail || next.summary || next.label || '',
    retryLimit: extras.retryLimit || 0,
    variableName: extras.variableName || '',
    codeFrameIndex: extras.codeFrameIndex ?? sourceIndex,
  };
}

function buildCpuPracticeQuestions(lessonId, frames) {
  const kind = lessonDetails[lessonId]?.kind;
  const questions = [];
  frames.forEach((frame, index) => {
    const next = frames[index + 1];
    if (!next) return;
    if (kind === 'bubble' && frame.phase === 'compare') {
      const answer = next.phase === 'swap' ? 'Đổi chỗ' : 'Giữ nguyên';
      questions.push(makePracticeQuestion('cpu', frames, index, index + 1,
        'Hai phần tử đang so sánh có cần đổi chỗ không?', answer,
        ['Đổi chỗ', 'Giữ nguyên'], { hint: frame.detail, explanation: next.detail }));
    } else if (kind === 'selection' && frame.phase === 'compare') {
      const answer = next.phase === 'update-min' ? 'Cập nhật min hiện tại' : 'Giữ min hiện tại';
      questions.push(makePracticeQuestion('cpu', frames, index, index + 1,
        'Ứng viên này có thay min đang chọn không?', answer,
        ['Cập nhật min hiện tại', 'Giữ min hiện tại'], { hint: frame.detail, explanation: next.detail }));
    } else if (kind === 'insertion' && frame.phase === 'compare') {
      const answer = next.phase === 'shift' ? 'Dịch phần tử sang phải' : 'Dừng dịch và đặt key';
      questions.push(makePracticeQuestion('cpu', frames, index, index + 1,
        'Điều kiện while cho biết cần làm gì với key?', answer,
        ['Dịch phần tử sang phải', 'Dừng dịch và đặt key'], { hint: frame.detail, explanation: next.detail }));
    } else if (kind === 'condition' && frame.scene?.phase === 'evaluate') {
      const answer = /TRUE|if/i.test(next.label || '') ? 'Đi vào nhánh if' : 'Đi vào nhánh else';
      questions.push(makePracticeQuestion('cpu', frames, index, index + 1,
        'Điều kiện vừa xét sẽ đưa chương trình vào nhánh nào?', answer,
        ['Đi vào nhánh if', 'Đi vào nhánh else'], { hint: frame.detail, explanation: next.detail }));
    }
  });
  return questions;
}

function buildPositionPracticeQuestions(frames) {
  const questions = [];
  frames.forEach((frame, index) => {
    const next = frames[index + 1];
    if (!next) return;
    const currentScene = frame.scene || {};
    const nextScene = next.scene || {};
    const slots = currentScene.insertionSlots || currentScene.slots;
    const position = next.insertionIndex ?? next.position ?? nextScene.insertionIndex ?? nextScene.position;
    const alreadyThere = Boolean(next.duplicate || next.alreadyExists || nextScene.duplicate || nextScene.alreadyExists);
    if (!Array.isArray(slots) || (!Number.isInteger(position) && !alreadyThere)) return;
    const options = alreadyThere
      ? [...slots.map((_, slotIndex) => `Vị trí ${slotIndex + 1}`), 'Đã có rồi, bỏ qua']
      : slots.map((_, slotIndex) => `Vị trí ${slotIndex + 1}`);
    const answer = alreadyThere ? 'Đã có rồi, bỏ qua' : `Vị trí ${position + 1}`;
    if (!options.includes(answer)) return;
    questions.push(makePracticeQuestion('position', frames, index, index + 1,
      'Giá trị mới nên được đặt ở đâu?', answer, options,
      { hint: frame.detail, explanation: next.detail }));
  });
  return questions;
}

function practiceInteger(value) {
  if (Number.isSafeInteger(value)) return value;
  const text = String(value ?? '').trim().split(/→|->/).at(-1).trim();
  return /^[-+]?\d+$/.test(text) && Number.isSafeInteger(Number(text)) ? Number(text) : null;
}

function traceVariableValues(frame) {
  const values = new Map();
  for (const item of frame?.vars || []) {
    if (!Array.isArray(item) || item.length < 2) continue;
    const value = practiceInteger(item[1]);
    if (value !== null) values.set(String(item[0]), { value, active: Boolean(item[3]), description: String(item[2] || '') });
  }
  for (const name of ['sum', 'total', 'best', 'min', 'max', 'count', 'result', 'i', 'j', 'n', 'left', 'right', 'mid']) {
    const value = practiceInteger(frame?.[name]);
    if (value !== null && !values.has(name)) values.set(name, { value, active: true, description: name });
  }
  return values;
}

function buildVariablePracticeQuestions(lessonId, frames, dataset = null) {
  const questions = [];
  if (lessonDetails[lessonId]?.kind === 'loop') {
    frames.forEach((frame, index) => {
      const next = frames[index + 1];
      if (frame.phase !== 'condition' || !frame.condition || next?.phase !== 'body') return;
      const value = dataset?.values?.[frame.i] ?? '—';
      questions.push(makePracticeQuestion('variable', frames, index, index + 1,
        'total sau dòng lệnh này bằng bao nhiêu?', next.sum,
        null, {
          context: `Lượt i = ${frame.i} · a[${frame.i}] = ${value} · total trước bước này = ${frame.sum}.`,
          hint: `Cộng total hiện tại với a[${frame.i}].`,
          explanation: next.detail,
          retryLimit: 1,
          variableName: 'total',
          codeFrameIndex: index + 1,
        }));
    });
    return questions;
  }

  frames.forEach((frame, index) => {
    const next = frames[index + 1];
    if (!next) return;
    const before = traceVariableValues(frame);
    const after = traceVariableValues(next);
    const changes = [...after.entries()].filter(([name, item]) => !before.has(name) || before.get(name).value !== item.value);
    if (!changes.length) return;
    changes.sort((left, right) => Number(right[1].active) - Number(left[1].active));
    const [name, item] = changes[0];
    questions.push(makePracticeQuestion('variable', frames, index, index + 1,
      `Giá trị mới của ${name} sau dòng lệnh là bao nhiêu?`, item.value,
      null, {
        context: frame.detail || frame.summary || frame.label,
        hint: `Theo dõi ${name} ở bảng trạng thái và áp dụng dòng C++ đang chạy.`,
        explanation: next.detail,
        retryLimit: 1,
        variableName: name,
        codeFrameIndex: index + 1,
      }));
  });
  return questions;
}

function selectPredictionTransitions(frames, limit = 8) {
  const count = Math.max(0, frames.length - 1);
  if (count <= limit) return Array.from({ length: count }, (_, index) => index);
  const selected = new Set();
  for (let slot = 0; slot < limit; slot++) {
    selected.add(Math.round(slot * (count - 1) / (limit - 1)));
  }
  return [...selected].sort((a, b) => a - b);
}

function buildPredictionPracticeQuestions(frames) {
  const questions = [];
  for (const sourceIndex of selectPredictionTransitions(frames)) {
    const nextIndex = sourceIndex + 1;
    const answer = practiceFrameAnswer(frames[nextIndex]);
    const distractors = [];
    for (let distance = 2; distance < frames.length && distractors.length < 2; distance++) {
      const candidateIndex = (sourceIndex + distance) % frames.length;
      if (candidateIndex === nextIndex) continue;
      const candidate = practiceFrameLabel(frames[candidateIndex]);
      if (candidate !== answer && !distractors.includes(candidate)) distractors.push(candidate);
    }
    if (distractors.length < 2) {
      for (let index = 0; index < frames.length && distractors.length < 2; index++) {
        if (index === nextIndex || index === sourceIndex) continue;
        const candidate = String(frames[index]?.summary || frames[index]?.detail || '');
        if (candidate && candidate !== answer && !distractors.includes(candidate)) distractors.push(candidate);
      }
    }
    if (distractors.length < 2) continue;
    questions.push(makePracticeQuestion('prediction', frames, sourceIndex, nextIndex,
      'Bước kế tiếp sẽ làm gì?', answer, [answer, ...distractors], {
        hint: 'Nhìn trạng thái đang tô sáng và dòng C++ tương ứng trước khi chọn.',
        explanation: frames[nextIndex]?.detail,
      }));
  }
  return questions;
}

function buildStateReadingPracticeQuestions(frames) {
  const questions = [];
  frames.forEach((frame, index) => {
    const current = traceVariableValues(frame);
    const candidate = [...current.entries()].sort((left, right) => Number(right[1].active) - Number(left[1].active))[0];
    if (!candidate) return;
    const [name, item] = candidate;
    const alternatives = new Set();
    for (const otherFrame of frames) {
      const values = traceVariableValues(otherFrame);
      const sameVariable = values.get(name);
      if (sameVariable && sameVariable.value !== item.value) alternatives.add(String(sameVariable.value));
      for (const [otherName, otherItem] of values) {
        if (otherName !== name && otherItem.value !== item.value) alternatives.add(String(otherItem.value));
      }
    }
    const wrong = [...alternatives].slice(0, 2);
    if (!wrong.length) return;
    questions.push(makePracticeQuestion('state', frames, index, index,
      `${name} đang có giá trị nào ở trạng thái này?`, item.value,
      [String(item.value), ...wrong], {
        context: frame.detail || frame.summary || frame.label || 'Quan sát mô phỏng hiện tại.',
        hint: `Tìm ${name} trong dải biến hoặc nhãn của mô hình.`,
        explanation: `${name} = ${item.value}. ${frame.detail || frame.summary || ''}`,
      }));
  });
  return questions;
}

function buildSourceLinePracticeQuestions(lessonId, frames, dataset) {
  const lesson = lessonDetails[lessonId];
  if (!lesson) return [];
  const program = withPracticeState(lessonId, dataset, () => {
    const source = buildLessonProgram(lessonId, dataValues, stringInput);
    return {
      formatted: formatCppLines(source.lines),
      offset: source.offset || 0,
    };
  });
  const lines = program.formatted.lines;
  const sourceToDisplay = program.formatted.sourceToDisplay;
  const usableLines = lines
    .map((line, lineIndex) => ({ line: String(line).trim(), lineIndex }))
    .filter(item => item.line && !/^[{};,]+$/.test(item.line));
  const questions = [];

  for (const index of selectPredictionTransitions(frames, 8)) {
    const frame = frames[index];
    const next = frames[index + 1];
    if (!next) continue;
    let sourceModel = null;
    let correctIndex;
    if (lessonId === 'sorting-comparison') {
      sourceModel = frame.scene?.sortingComparison?.models?.find(model => model.state?.codeLines?.length);
      const sourceNumber = sourceModel?.state?.codeLines?.[0];
      if (!Number.isInteger(sourceNumber)) continue;
      const mapped = sourceToDisplay[sourceNumber - 1];
      if (!Number.isInteger(mapped)) continue;
      correctIndex = mapped + (sourceModel.state.codeLineOffsets?.[sourceNumber] || 0);
    } else {
      const sourceLine = frame.line === false
        ? -1
        : (frame.line ?? lesson.lineForStep?.[Math.min(index, (lesson.lineForStep?.length || 1) - 1)] ?? 0) + program.offset;
      if (sourceLine < 0) continue;
      const mappedIndex = Math.min(sourceLine, sourceToDisplay.length - 1);
      correctIndex = sourceToDisplay[mappedIndex] ?? mappedIndex;
    }
    if (correctIndex < 0 || correctIndex >= lines.length) continue;
    const correctLine = lines[correctIndex];
    if (correctLine === undefined) continue;
    const answer = `${correctIndex + 1}. ${String(correctLine).trim()}`;
    const distractors = usableLines
      .filter(item => item.lineIndex !== correctIndex && item.line !== String(correctLine).trim())
      .sort((left, right) => Math.abs(left.lineIndex - correctIndex) - Math.abs(right.lineIndex - correctIndex))
      .slice(0, 2)
      .map(item => `${item.lineIndex + 1}. ${item.line}`);
    if (distractors.length < 2) continue;
    const prompt = sourceModel
      ? `Trong mô hình ${sourceModel.name}, dòng C++ nào đang chạy?`
      : 'Dòng C++ nào tạo ra thay đổi sắp xảy ra?';
    const question = makePracticeQuestion('source-line', frames, index, index + 1,
      prompt, answer,
      [answer, ...distractors], {
        context: frame.detail || frame.summary || frame.label || 'So sánh trạng thái trước và sau bước kế tiếp.',
        hint: 'Đối chiếu thay đổi trong mô phỏng với ý nghĩa của từng dòng code.',
        explanation: `Dòng ${correctIndex + 1}: ${String(correctLine).trim()}. ${next.detail || next.summary || ''}`,
      });
    if (sourceModel) question.sourceModelId = sourceModel.id;
    questions.push(question);
  }
  return questions;
}

function findPracticeComparison(line) {
  const control = String(line).match(/^\s*(if|while|for)\s*\(/);
  if (!control) return null;
  const open = String(line).indexOf('(', control.index);
  let depth = 1;
  let close = -1;
  for (let index = open + 1; index < line.length; index++) {
    if (line[index] === '(') depth++;
    else if (line[index] === ')' && --depth === 0) {
      close = index;
      break;
    }
  }
  if (close < 0) return null;

  const sections = [];
  let start = open + 1;
  depth = 0;
  for (let index = start; index < close; index++) {
    if (line[index] === '(') depth++;
    else if (line[index] === ')') depth--;
    else if (line[index] === ';' && depth === 0) {
      sections.push({ start, end: index });
      start = index + 1;
    }
  }
  sections.push({ start, end: close });
  const condition = control[1] === 'for' ? sections[1] : sections[0];
  if (!condition) return null;

  for (let index = condition.start; index < condition.end; index++) {
    const operator = ['<=', '>=', '==', '!=', '<', '>'].find(token => line.startsWith(token, index));
    if (!operator) continue;
    const before = line[index - 1] || '';
    const after = line[index + operator.length] || '';
    if (/[<>!=]/.test(before) || /[<>!=]/.test(after)) continue;
    return { operator, start: index, end: index + operator.length };
  }
  return null;
}

function buildCodeRepairPracticeQuestions(sourceQuestions) {
  const replacements = {
    '<': ['>', '<='],
    '<=': ['>', '<'],
    '>': ['<', '>='],
    '>=': ['<', '>'],
    '==': ['!=', '<'],
    '!=': ['==', '>'],
  };
  const questions = [];
  for (const source of sourceQuestions) {
    const numberedLine = String(source.answer).match(/^(\d+)\.\s*(.*)$/);
    if (!numberedLine) continue;
    const correctLine = numberedLine[2];
    const comparison = findPracticeComparison(correctLine);
    if (!comparison) continue;
    const wrongLines = replacements[comparison.operator]
      .map(operator => `${correctLine.slice(0, comparison.start)}${operator}${correctLine.slice(comparison.end)}`);
    if (wrongLines.some(line => line === correctLine)) continue;
    questions.push({
      ...source,
      key: `code-repair:${source.key}`,
      type: 'code-repair',
      prompt: 'Dấu so sánh trong dòng này đã bị sửa. Chọn phiên bản đúng.',
      answer: correctLine,
      options: shufflePracticeOptions([correctLine, ...wrongLines]),
      context: 'Dòng đang hiện trong khung code có một dấu so sánh sai. Hãy đối chiếu với trạng thái mô phỏng.',
      hint: 'Tính thử hai vế của điều kiện rồi chọn dấu phù hợp với trace.',
      explanation: `Dòng đúng là: ${correctLine}. ${source.explanation}`,
      displayCodeLine: wrongLines[0],
      displayLineNumber: Number(numberedLine[1]),
    });
  }
  return questions;
}

function practiceQuestionProgress(question, frameCount) {
  return frameCount > 1 ? question.sourceIndex / (frameCount - 1) : 0;
}

function pickPracticeStageQuestion(pools, target, usedTransitions, frameCount) {
  const candidates = pools.flat().filter(Boolean);
  if (!candidates.length) return null;
  const isUnused = question => !usedTransitions.has(`${question.sourceIndex}:${question.nextIndex}`);
  const available = candidates.filter(isUnused);
  const choices = available.length ? available : candidates;
  choices.sort((left, right) =>
    Math.abs(practiceQuestionProgress(left, frameCount) - target)
      - Math.abs(practiceQuestionProgress(right, frameCount) - target)
  );
  const selected = choices[0];
  usedTransitions.add(`${selected.sourceIndex}:${selected.nextIndex}`);
  return selected;
}

function practiceDatasetDescription(dataset) {
  if (dataset?.stringInput) return `“${dataset.stringInput}”`;
  if (dataset?.stringPair?.length) return dataset.stringPair.join(' · ');
  if (dataset?.values?.length) return `[${dataset.values.join(', ')}]`;
  return 'dữ liệu hiện tại của bài';
}

function buildGuidedPracticeQuestions(lessonId, frames, dataset, challengeFrames = frames, challengeDataset = dataset) {
  const predictions = buildPredictionPracticeQuestions(frames);
  const challengePredictions = challengeFrames === frames
    ? predictions
    : buildPredictionPracticeQuestions(challengeFrames);
  const states = buildStateReadingPracticeQuestions(frames);
  const decisions = [
    ...buildCpuPracticeQuestions(lessonId, frames),
    ...buildPositionPracticeQuestions(frames),
  ];
  const variables = buildVariablePracticeQuestions(lessonId, frames, dataset);
  const codeLines = buildSourceLinePracticeQuestions(lessonId, frames, dataset);
  const codeRepairs = buildCodeRepairPracticeQuestions(codeLines);
  const usedTransitions = new Set();
  const usedChallengeTransitions = new Set();
  const challengeAvailable = JSON.stringify(dataset) !== JSON.stringify(challengeDataset);
  const stagePlan = [
    { id: 'read', target: 0.1, pools: [states, predictions] },
    { id: 'predict', target: 0.3, pools: [predictions] },
    { id: 'source', target: 0.5, pools: [codeLines, predictions] },
    { id: 'apply', target: 0.7, pools: [codeRepairs, variables, decisions, predictions] },
    { id: 'challenge', target: 0.75, pools: [challengePredictions, predictions] },
  ];
  const challengeCount = challengeFrames.length;
  return stagePlan.map((stage, index) => {
    const used = stage.id === 'challenge' ? usedChallengeTransitions : usedTransitions;
    const selected = pickPracticeStageQuestion(stage.pools, stage.target, used,
      stage.id === 'challenge' ? challengeCount : frames.length);
    if (!selected) return null;
    const question = { ...selected, options: selected.options ? [...selected.options] : null };
    question.stageId = stage.id;
    question.stageIndex = index;
    question.stageLabel = PRACTICE_STEP_LABELS[index];
    if (stage.id === 'challenge') {
      question.traceSource = challengeAvailable ? 'challenge' : 'main';
      question.prompt = challengeAvailable
        ? `Với dữ liệu mới ${practiceDatasetDescription(challengeDataset)}, bước kế tiếp sẽ làm gì?`
        : 'Ở tình huống cuối này, bước kế tiếp sẽ làm gì?';
      question.context = challengeAvailable
        ? 'Trace được dựng lại bằng một bộ dữ liệu hợp lệ khác của cùng bài.'
        : 'Bài này dùng dữ liệu cố định; hãy kiểm tra một bước khác trong trace.';
    }
    return question;
  }).filter(Boolean);
}
