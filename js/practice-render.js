function renderPracticeModelFrame(frameIndex, codeFrameIndex = frameIndex) {
  if (!practiceSession) return;
  const activeTrace = practiceSession.activeTrace || practiceSession.trace;
  const activeDataset = practiceSession.activeDataset || practiceSession.dataset;
  const frame = activeTrace[frameIndex];
  const codeFrame = activeTrace[codeFrameIndex] || frame;
  if (!frame) return;
  const lessonId = practiceSession.lessonId;
  const lesson = lessonDetails[lessonId];
  $('#practice-model-caption').textContent = lesson.caption || lesson.title;
  $('#practice-model-step').textContent = `Trace ${frameIndex + 1}/${activeTrace.length}`;
  const explanation = $('#practice-frame-explanation');
  explanation.replaceChildren();
  const label = document.createElement('b');
  label.textContent = frame.label || 'Trạng thái mô phỏng';
  const detail = document.createElement('span');
  detail.textContent = frame.detail || frame.summary || '';
  explanation.append(label, detail);

  const question = practiceSession.currentQuestion;
  const hideSourceAnswer = ['source-line', 'code-repair'].includes(question?.type) && !practiceSession.answered;
  withPracticeState(lessonId, activeDataset, () => {
    renderStage(frame, { animate: false, target: $('#practice-model-stage'), complete: false });
    const program = buildLessonProgram(lessonId, dataValues, stringInput);
    const formatted = formatCppLines(program.lines);
    let activeLine;
    if (lessonId === 'sorting-comparison') {
      const models = codeFrame.scene?.sortingComparison?.models || [];
      const sourceModel = models.find(model => model.id === practiceSession.currentQuestion?.sourceModelId)
        || models.find(model => model.state?.codeLines?.length);
      const sourceNumber = sourceModel?.state?.codeLines?.[0];
      const mappedLine = Number.isInteger(sourceNumber)
        ? formatted.sourceToDisplay[sourceNumber - 1]
        : undefined;
      activeLine = Number.isInteger(mappedLine)
        ? mappedLine + (sourceModel.state.codeLineOffsets?.[sourceNumber] || 0)
        : -1;
    } else {
      const relativeLine = codeFrame.line === false
        ? -1
        : (codeFrame.line ?? lesson.lineForStep?.[Math.min(codeFrameIndex, (lesson.lineForStep?.length || 1) - 1)] ?? 0) + program.offset;
      activeLine = relativeLine < 0
        ? -1
        : formatted.sourceToDisplay[Math.min(relativeLine, formatted.sourceToDisplay.length - 1)] ?? relativeLine;
    }
    const codeWindow = $('#practice-code-window');
    codeWindow.innerHTML = formatted.lines.map((line, index) =>
      `<span class="code-line ${index === activeLine && !hideSourceAnswer ? 'active' : ''}"><span class="line-number">${String(index + 1).padStart(2, '0')}</span>${escapeHtml(line)}</span>`
    ).join('');
    const active = $('#practice-code-active');
    if (question?.type === 'code-repair' && !practiceSession.answered) {
      active.innerHTML = `<span class="line-number">${String(question.displayLineNumber).padStart(2, '0')}</span>${escapeHtml(question.displayCodeLine)}`;
      active.classList.add('is-code-error');
    } else {
      active.classList.remove('is-code-error');
      active.innerHTML = hideSourceAnswer
      ? 'Hãy xác định dòng code trước khi xem đáp án.'
      : activeLine >= 0 && formatted.lines[activeLine] !== undefined
      ? `<span class="line-number">${String(activeLine + 1).padStart(2, '0')}</span>${escapeHtml(formatted.lines[activeLine])}`
      : 'Pha này không gắn với một dòng C++ riêng.';
    }
  });
  practiceSession.lastTraceIndex = frameIndex;
  practiceSession.lastActiveTrace = activeTrace;
  practiceSession.lastActiveDataset = activeDataset;
}

function clearPracticeAnswerArea() {
  $('#practice-answer-area').replaceChildren();
  $('#practice-hint-box').hidden = true;
  $('#practice-hint-box').textContent = '';
  const feedback = $('#practice-feedback');
  feedback.className = 'practice-feedback';
  feedback.textContent = '';
  $('#practice-continue').hidden = true;
  $('#practice-submit').hidden = false;
  $('#practice-submit').disabled = false;
  $('#practice-submit').textContent = 'Kiểm tra';
  $('#practice-hint').disabled = false;
  practiceSession.selectedAnswer = null;
  practiceSession.attempts = 0;
  practiceSession.questionWrongCounted = false;
  practiceSession.answered = false;
  practiceSession.busy = false;
}

function renderPracticeAnswer(question) {
  const area = $('#practice-answer-area');
  area.replaceChildren();
  if (question.type === 'variable') {
    const label = document.createElement('label');
    label.className = 'practice-number-label';
    label.htmlFor = 'practice-number-answer';
    label.textContent = `Giá trị mới của ${question.variableName || 'biến'} (số nguyên)`;
    const input = document.createElement('input');
    input.id = 'practice-number-answer';
    input.className = 'practice-number-input';
    input.type = 'text';
    input.inputMode = 'numeric';
    input.autocomplete = 'off';
    input.placeholder = 'Nhập giá trị rồi nhấn Enter';
    input.setAttribute('aria-label', label.textContent);
    area.append(label, input);
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        submitPracticeAnswer();
      }
    });
    return;
  }
  const options = document.createElement('div');
  options.className = question.type === 'position' ? 'practice-slot-row' : 'practice-answer-options';
  if (question.type === 'code-repair') options.classList.add('is-code-options');
  options.setAttribute('role', 'group');
  options.setAttribute('aria-label', 'Các phương án trả lời');
  question.options.forEach((answer, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = question.type === 'position' ? 'practice-slot-option' : 'practice-answer-option';
    button.dataset.answerIndex = String(index);
    button.setAttribute('aria-pressed', 'false');
    button.textContent = answer;
    button.addEventListener('click', () => {
      if (practiceSession?.busy || practiceSession?.answered) return;
      practiceSession.selectedAnswer = answer;
      options.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      $('#practice-feedback').textContent = 'Đã chọn đáp án. Bấm “Kiểm tra” để xem bước tiếp theo.';
      $('#practice-feedback').className = 'practice-feedback is-neutral';
    });
    options.append(button);
  });
  area.append(options);
}

function updatePracticeScoreStrip() {
  if (!practiceSession) return;
  const score = practiceSession.score;
  const total = practiceSession.questions.length;
  const done = practiceSession.index + Number(practiceSession.answered);
  const percent = total ? Math.round(done / total * 100) : 0;
  const question = practiceSession.currentQuestion;
  const stepIndex = question?.stageIndex ?? practiceSession.index;
  const stepLabel = question?.stageLabel || PRACTICE_STEP_LABELS[stepIndex] || 'Thực hành';
  $('#practice-progress-label').textContent = `${practiceSession.reviewMode ? 'Làm lại · ' : ''}Bước ${stepIndex + 1}/5 · ${stepLabel}`;
  $('#practice-progress-percent').textContent = `${percent}%`;
  $('#practice-progress-fill').style.width = `${percent}%`;
  $('#practice-points').textContent = calculatePracticeScore(score).points;
  $('#practice-streak').textContent = score.streak;
  $('#practice-step-track').innerHTML = PRACTICE_STEP_LABELS.map((label, index) => {
    const status = index < stepIndex || (index === stepIndex && practiceSession.answered)
      ? 'is-complete'
      : index === stepIndex ? 'is-active' : '';
    return `<li class="${status}" ${index === stepIndex ? 'aria-current="step"' : ''}><span>${index + 1}</span><small>${escapeHtml(label)}</small></li>`;
  }).join('');
}

function showPracticeQuestion(index) {
  if (!practiceSession) return;
  cancelPracticeTimer();
  if (index >= practiceSession.questions.length) {
    finishPracticeSession();
    return;
  }
  practiceSession.index = index;
  const question = practiceSession.questions[index];
  practiceSession.currentQuestion = question;
  const challenge = question.traceSource === 'challenge';
  practiceSession.activeTrace = challenge ? practiceSession.challengeTrace : practiceSession.trace;
  practiceSession.activeDataset = challenge ? practiceSession.challengeDataset : practiceSession.dataset;
  clearPracticeAnswerArea();
  updatePracticeScoreStrip();
  $('#practice-session-kicker').textContent = practiceSession.reviewMode ? 'LÀM LẠI BƯỚC SAI' : 'THỰC HÀNH CÙNG MÔ PHỎNG';
  $('#practice-session-title').textContent = lessonDetails[practiceSession.lessonId].title;
  $('#practice-question-type').textContent = `BƯỚC ${question.stageIndex + 1}/5 · ${question.stageLabel}`.toLocaleUpperCase('vi');
  $('#practice-question-title').textContent = question.prompt;
  $('#practice-question-context').textContent = question.context;
  $('#practice-code-details').open = false;
  $('#practice-code-details').hidden = question.type === 'code-repair';
  renderPracticeAnswer(question);
  renderPracticeModelFrame(question.sourceIndex, question.codeFrameIndex);
  if (question.type === 'variable') $('#practice-number-answer')?.focus({ preventScroll: true });
}

function practiceAnswerValue(question) {
  if (question.type === 'variable') {
    const raw = $('#practice-number-answer')?.value.trim() || '';
    if (!raw) return { ok: false, message: 'Nhập một số nguyên trước khi kiểm tra.' };
    if (!/^[-+]?\d+$/.test(raw)) return { ok: false, message: 'Chỉ nhập số nguyên; có thể dùng dấu âm và khoảng trắng ở đầu/cuối.' };
    const value = Number(raw);
    if (!Number.isSafeInteger(value)) return { ok: false, message: 'Số này vượt giới hạn an toàn. Hãy nhập một số nguyên nhỏ hơn.' };
    return { ok: true, value: String(value) };
  }
  if (practiceSession.selectedAnswer === null) return { ok: false, message: 'Chọn một phương án trước khi kiểm tra.' };
  return { ok: true, value: String(practiceSession.selectedAnswer) };
}

function markPracticeChoices(question, selected, correct) {
  $('#practice-answer-area').querySelectorAll('button[data-answer-index]').forEach(button => {
    const answer = question.options[Number(button.dataset.answerIndex)];
    if (answer === correct) button.classList.add('is-correct');
    if (answer === selected && selected !== correct) button.classList.add('is-wrong');
    button.disabled = true;
  });
}

function setPracticeFeedback(message, kind) {
  const feedback = $('#practice-feedback');
  feedback.className = `practice-feedback${kind ? ` is-${kind}` : ''}`;
  feedback.textContent = message;
}

function revealPracticeStep(question, message, kind) {
  practiceSession.answered = true;
  $('#practice-code-details').hidden = false;
  renderPracticeModelFrame(question.nextIndex, question.nextIndex);
  setPracticeFeedback(message, kind);
  $('#practice-submit').hidden = true;
  $('#practice-continue').hidden = false;
  practiceSession.busy = false;
  $('#practice-hint').disabled = true;
  updatePracticeScoreStrip();
}
