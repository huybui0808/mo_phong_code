let bidirectionalPracticeSession = null;
const BIDIR_STAGE_NAMES = ['Ghép code', 'Đọc trace', 'Thao tác', 'Sửa & test', 'Giải thích'];
const BIDIR_STAGE_INTROS = [
  ['Giai đoạn 1 · Ghép chương trình', 'Kéo 9 mảnh vào các vị trí còn trống.'],
  ['Giai đoạn 2 · Chạy và phân tích', 'Code vừa ghép tạo trace này. Theo dõi biến, nhật ký và số liệu; chọn một thao tác để quay lại đúng trạng thái.'],
  ['Giai đoạn 3 · Tự thao tác trên mảng', 'Chạm để tìm min/max, dự đoán hai đầu rồi thực hiện từng swap trên chính checkpoint của trace.'],
  ['Giai đoạn 4 · Sửa lỗi và kiểm thử', 'Sửa dòng code trong editor rồi chạy các ca đã chọn bằng bộ diễn giải C++ giới hạn của bài mẫu.'],
  ['Giai đoạn 5 · Giải thích bằng lời', 'Dùng lượt chạy, các thao tác và ca kiểm thử vừa làm làm bằng chứng để tự đối chiếu rubric.'],
];

function bidirEscape(value) {
  return escapeHtml(String(value ?? ''));
}

function startBidirectionalPractice() {
  stopBidirectionalPractice();
  cancelPracticeTimer();
  practiceSession = null;
  const input = [...BIDIR_DEFAULT_VALUES];
  bidirectionalPracticeSession = {
    program: {
      input,
      sourceLines: buildBidirectionalTemplate(input),
      filledSource: null,
      fill: {},
    },
    execution: {
      trace: [],
      traceIndex: 0,
      current: null,
      result: null,
      summary: null,
      playbackTimer: null,
      playbackSpeed: 650,
      interactiveEvents: [],
    },
    interaction: {
      selectedPiece: null,
      selectedSlot: null,
      pointerDrag: null,
      suppressPieceClick: false,
      fillChecked: false,
      fillFeedback: null,
      checkpointIndex: null,
      pickedIndex: null,
      pickedSwap: [],
      substage: 'pick-min',
      prediction: { left: '', right: '' },
      feedback: null,
      actionHistory: [],
    },
    assessment: {
      repairSource: null,
      repairLineValue: '',
      repairFeedback: null,
      repairError: null,
      selectedTestIds: new Set(BIDIR_TEST_CASES.map(test => test.id)),
      testResults: new Map(),
      answers: Array(5).fill(''),
      rubricRatings: Array(5).fill(null),
      rubricResult: null,
    },
    progress: {
      stage: 0,
      completedStages: Array(5).fill(false),
      traceMilestones: new Set(),
      completed: false,
    },
  };
  document.body.classList.add('is-bidir-practice');
  $('#view-practice').classList.add('is-bidir-session');
  $('#practice-lab-feature').hidden = true;
  $('#practice-setup').hidden = true;
  $('#practice-session').hidden = true;
  $('#practice-result').hidden = true;
  $('#practice-bidirectional-session').hidden = false;
  renderBidirectionalPractice();
}

function stopBidirectionalPractice() {
  const session = bidirectionalPracticeSession;
  if (session?.execution.playbackTimer) clearInterval(session.execution.playbackTimer);
  if (session?.execution) session.execution.playbackTimer = null;
  bidirectionalPracticeSession = null;
  const panel = document.querySelector('#practice-bidirectional-session');
  if (panel) panel.hidden = true;
}

function markBidirMilestone(frame) {
  const session = bidirectionalPracticeSession;
  if (!session || !frame) return;
  if (['start', 'bounds'].includes(frame.phase)) session.progress.traceMilestones.add('start');
  if (['compare-min', 'compare-max'].includes(frame.phase)) session.progress.traceMilestones.add('compare');
  if (['swap-min', 'swap-max'].includes(frame.phase)) session.progress.traceMilestones.add('swap');
  if (frame.phase === 'done-output') session.progress.traceMilestones.add('finish');
}

function completeBidirStage(stage) {
  const session = bidirectionalPracticeSession;
  if (!session) return;
  session.progress.completedStages[stage] = true;
}
