function showPracticeSetup() {
  cancelPracticeTimer();
  if (typeof stopBidirectionalPractice === 'function') stopBidirectionalPractice();
  if (typeof stopSelectionPractice === 'function') stopSelectionPractice();
  if (typeof stopBubblePractice === 'function') stopBubblePractice();
  if (typeof stopInsertionPractice === 'function') stopInsertionPractice();
  if (typeof stopBinaryPractice === 'function') stopBinaryPractice();
  if (typeof stopLinearSearchPractice === 'function') stopLinearSearchPractice();
  if (typeof stopArraySumPractice === 'function') stopArraySumPractice();
  if (typeof stopTwoSumPractice === 'function') stopTwoSumPractice();
  if (practiceStageScrollTimer) clearTimeout(practiceStageScrollTimer);
  practiceStageScrollTimer = null;
  document.body.classList.remove('is-bidir-practice');
  $('#view-practice').classList.remove('is-bidir-session');
  practiceSession = null;
  $('#practice-lab-feature').hidden = false;
  $('#practice-setup').hidden = false;
  $('#practice-session').hidden = true;
  $('#practice-result').hidden = true;
  updatePracticeSettings();
}

function startPracticeSession(lessonId, dataset = null, selectedQuestionKeys = null, reviewMode = false, challengeDataset = null) {
  cancelPracticeTimer();
  if (typeof stopSelectionPractice === 'function') stopSelectionPractice();
  if (typeof stopBubblePractice === 'function') stopBubblePractice();
  if (typeof stopInsertionPractice === 'function') stopInsertionPractice();
  if (typeof stopBinaryPractice === 'function') stopBinaryPractice();
  if (typeof stopLinearSearchPractice === 'function') stopLinearSearchPractice();
  if (typeof stopArraySumPractice === 'function') stopArraySumPractice();
  if (typeof stopTwoSumPractice === 'function') stopTwoSumPractice();
  document.body.classList.remove('is-bidir-practice');
  $('#view-practice').classList.remove('is-bidir-session');
  const activeDataset = dataset || generatePracticeDataset(lessonId);
  if (!activeDataset) {
    $('#practice-setup-note').textContent = 'Không tạo được dữ liệu cho bài này. Hãy chọn bài khác rồi thử lại.';
    $('#practice-setup-note').classList.add('error');
    return;
  }
  const challenge = challengeDataset || generateChallengePracticeDataset(lessonId, activeDataset);
  const trace = buildPracticeTrace(lessonId, activeDataset);
  const challengeTrace = practiceDatasetsMatch(activeDataset, challenge)
    ? trace
    : buildPracticeTrace(lessonId, challenge);
  let questions = buildGuidedPracticeQuestions(lessonId, trace, activeDataset, challengeTrace, challenge);
  if (selectedQuestionKeys) {
    const selected = new Set(selectedQuestionKeys);
    questions = questions.filter(question => selected.has(question.key));
  }
  if (questions.length < 5 && !selectedQuestionKeys) {
    $('#practice-setup-note').textContent = 'Trace của bài này chưa có đủ trạng thái cho đủ năm bước. Hãy thử tạo một lượt mới.';
    $('#practice-setup-note').classList.add('error');
    return;
  }
  if (!questions.length) {
    $('#practice-setup-note').textContent = 'Không còn bước sai hợp lệ để làm lại. Hãy bắt đầu một lượt mới.';
    return;
  }
  practiceSession = {
    lessonId,
    dataset: activeDataset,
    challengeDataset: challenge,
    trace,
    challengeTrace,
    questions,
    index: 0,
    score: createPracticeScore(),
    wrongQuestionKeys: new Set(),
    reviewMode,
    lastTraceIndex: 0,
    busy: false,
  };
  $('#practice-lab-feature').hidden = true;
  $('#practice-setup').hidden = true;
  $('#practice-result').hidden = true;
  $('#practice-session').hidden = false;
  showPracticeQuestion(0);
}

function startSavedPracticeReview() {
  const lessonId = $('#practice-lesson-select').value;
  const record = practiceSavedRecord(lessonId);
  const dataset = normalizeStoredPracticeDataset(lessonId, record?.wrong?.dataset);
  const challengeDataset = normalizeStoredPracticeDataset(lessonId, record?.wrong?.challengeDataset);
  const keys = record?.wrong?.questionKeys;
  if (!dataset || !Array.isArray(keys) || !keys.length) {
    $('#practice-setup-note').textContent = 'Không còn bước sai hợp lệ để làm lại. Hãy bắt đầu một lượt mới.';
    return;
  }
  startPracticeSession(lessonId, dataset, keys, true, challengeDataset);
}

function reviewCurrentWrongQuestions() {
  if (!practiceSession) return;
  const { lessonId, dataset, challengeDataset, wrongQuestionKeys } = practiceSession;
  const keys = [...wrongQuestionKeys];
  if (!keys.length) return;
  startPracticeSession(lessonId, dataset, keys, true, challengeDataset);
}

function replayPracticeWithNewData() {
  if (!practiceSession) return;
  startPracticeSession(practiceSession.lessonId);
}

function returnToPracticeLesson() {
  if (!practiceSession) return;
  cancelPracticeTimer();
  const { lessonId, lastTraceIndex } = practiceSession;
  const dataset = practiceSession.lastActiveDataset || practiceSession.dataset;
  const trace = practiceSession.lastActiveTrace || practiceSession.trace;
  currentLesson = lessonId;
  dataValues = [...(dataset.values || [])];
  if (dataset.stringInput !== null && dataset.stringInput !== undefined) stringInput = dataset.stringInput;
  if (dataset.stringPair) stringPairInput[lessonId] = [...dataset.stringPair];
  if (dataset.values?.length) savedNumberData[lessonId] = [...dataset.values];
  if (dataset.direction) setSortDirectionFor(lessonId, dataset.direction);
  stepIndex = Math.max(0, Math.min(trace.length - 1, lastTraceIndex));
  syncDatasetInput();
  renderSimulation({ animate: false });
  practiceSession = null;
  showView('simulation');
}

function showPracticeHint() {
  if (!practiceSession || practiceSession.busy || practiceSession.answered) return;
  practiceSession.score = recordPracticeHint(practiceSession.score);
  const box = $('#practice-hint-box');
  box.textContent = practiceSession.currentQuestion.hint;
  box.hidden = false;
  updatePracticeScoreStrip();
}

function continuePractice() {
  if (!practiceSession || practiceSession.busy) return;
  showPracticeQuestion(practiceSession.index + 1);
}

function initializePractice() {
  fillPracticeLessonOptions();
  updatePracticeSettings();
  $('#practice-lesson-select').addEventListener('change', () => {
    cancelPracticeTimer();
    practiceSession = null;
    $('#practice-lab-feature').hidden = false;
    $('#practice-setup').hidden = false;
    $('#practice-session').hidden = true;
    $('#practice-result').hidden = true;
    updatePracticeSettings();
  });
  $('#practice-start').addEventListener('click', () => startSampleStylePractice($('#practice-lesson-select').value));
  $('#practice-review-saved').addEventListener('click', startSavedPracticeReview);
  $('#practice-submit').addEventListener('click', submitPracticeAnswer);
  $('#practice-hint').addEventListener('click', showPracticeHint);
  $('#practice-continue').addEventListener('click', continuePractice);
  $('#practice-change').addEventListener('click', showPracticeSetup);
  $('#practice-exit').addEventListener('click', showPracticeSetup);
  $('#practice-stop-session').addEventListener('click', showPracticeSetup);
  $('#practice-replay').addEventListener('click', replayPracticeWithNewData);
  $('#practice-review-wrong').addEventListener('click', reviewCurrentWrongQuestions);
  $('#practice-back-simulation').addEventListener('click', returnToPracticeLesson);
  $('#practice-answer-area').addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target.matches('input')) {
      event.preventDefault();
      submitPracticeAnswer();
    }
  });
  document.addEventListener('click', event => {
    const navigation = event.target.closest('[data-view], [data-go]');
    if (!navigation) return;
    const destination = navigation.dataset.view || navigation.dataset.go;
    if (destination && destination !== 'practice' && (practiceSession || bidirectionalPracticeSession || linearPracticeSession)) showPracticeSetup();
  });
}
