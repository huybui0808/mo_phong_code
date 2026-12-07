function scheduleWrongPracticeProgress(question) {
  practiceSession.busy = true;
  schedulePractice(() => {
    if (!practiceSession) return;
    const expected = question.answer;
    revealPracticeStep(question,
      `Chưa đúng. Đáp án theo trace là “${expected}”. ${question.explanation}`,
      'wrong');
  }, 350);
}

function submitPracticeAnswer() {
  const session = practiceSession;
  if (!session || session.busy || session.answered) return;
  const question = session.currentQuestion;
  const submitted = practiceAnswerValue(question);
  if (!submitted.ok) {
    setPracticeFeedback(submitted.message, 'neutral');
    $('#practice-number-answer')?.focus({ preventScroll: true });
    return;
  }
  session.busy = true;
  $('#practice-submit').disabled = true;
  const expected = String(question.answer);
  const correct = submitted.value === expected;
  const firstAttempt = session.attempts === 0;
  session.attempts += 1;
  if (correct) {
    if (firstAttempt) session.score = recordPracticeAnswer(session.score, true);
    const recoveryNote = session.questionWrongCounted
      ? ' Đã sửa được sau một lần thử lại; câu vẫn được ghi nhận sai ở lần đầu.'
      : '';
    if (question.type !== 'variable') markPracticeChoices(question, submitted.value, expected);
    revealPracticeStep(question,
      `Đúng. ${question.explanation}${recoveryNote}`,
      'correct');
    return;
  }
  if (!session.questionWrongCounted) {
    session.score = recordPracticeAnswer(session.score, false);
    session.questionWrongCounted = true;
    session.wrongQuestionKeys.add(question.key);
  }
  if (question.type !== 'variable') markPracticeChoices(question, submitted.value, expected);
  if (question.retryLimit > 0 && session.attempts <= question.retryLimit) {
    setPracticeFeedback(`Chưa đúng lần này. ${question.hint} Bạn còn một lượt thử lại.`, 'wrong');
    $('#practice-submit').disabled = true;
    $('#practice-submit').textContent = 'Thử lại';
    updatePracticeScoreStrip();
    schedulePractice(() => {
      if (!practiceSession || practiceSession !== session) return;
      session.busy = false;
      $('#practice-submit').disabled = false;
      $('#practice-number-answer')?.focus({ preventScroll: true });
    }, 320);
    return;
  }
  updatePracticeScoreStrip();
  scheduleWrongPracticeProgress(question);
}

function savePracticeProgress(session, metrics) {
  const store = practiceStorageRead();
  const key = practiceRecordKey(session.lessonId);
  const previous = store[key] && typeof store[key] === 'object' ? store[key] : {};
  const wrongKeys = [...session.wrongQuestionKeys];
  store[key] = {
    bestPoints: Math.max(Number(previous.bestPoints) || 0, metrics.points),
    stars: Math.max(Number(previous.stars) || 0, metrics.stars),
    wrong: wrongKeys.length ? {
      dataset: session.dataset,
      challengeDataset: session.challengeDataset,
      questionKeys: wrongKeys,
    } : null,
  };
  practiceStorageWrite(store);
}

function finishPracticeSession() {
  if (!practiceSession) return;
  cancelPracticeTimer();
  practiceSession.index = practiceSession.questions.length;
  const session = practiceSession;
  const metrics = calculatePracticeScore(session.score);
  savePracticeProgress(session, metrics);
  $('#practice-session').hidden = true;
  $('#practice-result').hidden = false;
  $('#practice-result-right').textContent = `${session.score.right}/${metrics.total}`;
  $('#practice-result-accuracy').textContent = `Độ chính xác ${Math.round(metrics.accuracy * 100)}%`;
  $('#practice-result-points').textContent = metrics.points;
  $('#practice-result-best').textContent = session.score.best;
  $('#practice-result-hints').textContent = session.score.hints;
  $('#practice-result-summary').textContent = `${lessonDetails[session.lessonId].title} · hoàn thành 5 bước thực hành`;
  $('#practice-result-stars').innerHTML = Array.from({ length: 3 }, (_, index) =>
    `<span class="${index < metrics.stars ? '' : 'star-muted'}" aria-hidden="true">★</span>`
  ).join('');
  $('#practice-result-stars').setAttribute('aria-label', `${metrics.stars} trên 3 sao`);
  $('#practice-review-wrong').disabled = !session.wrongQuestionKeys.size;
  $('#practice-review-wrong').textContent = session.wrongQuestionKeys.size
    ? `Làm lại ${session.wrongQuestionKeys.size} bước sai`
    : 'Làm lại các bước sai';
  updatePracticeSettings();
}
