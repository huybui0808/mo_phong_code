let bidirectionalPracticeSession = null;
const BIDIR_STAGE_NAMES = ['Ghép code', 'Chọn nhánh', 'Thao tác', 'Sửa & test', 'Thử thách'];
const BIDIR_STAGE_INTROS = [
  ['Giai đoạn 1 · Ghép chương trình', 'Ghép đủ 9 mảnh, kết quả hiện ngay.'],
  ['Giai đoạn 2 · Chọn đường đi của code', 'Xét từng phần tử, chọn nhánh C++ sẽ chạy rồi xem chỉ số thay đổi.'],
  ['Giai đoạn 3 · Tự thao tác trên mảng', 'Chạm để tìm min/max, dự đoán hai đầu rồi thực hiện từng swap trên chính checkpoint của trace.'],
  ['Giai đoạn 4 · Sửa lỗi và kiểm thử', 'Tìm hai dòng sai, sửa ngay trong code rồi dùng các ca kiểm thử để kiểm chứng.'],
  ['Giai đoạn 5 · Thử thách', 'Chạy dữ liệu mới qua từng checkpoint; sai được thử lại, chỉ hoàn tất sau bước cuối.'],
];

function bidirEscape(value) {
  return escapeHtml(String(value ?? ''));
}

function startBidirectionalPractice() {
  if (typeof stopBubblePractice === 'function') stopBubblePractice();
  if (typeof stopInsertionPractice === 'function') stopInsertionPractice();
  stopBidirectionalPractice();
  if (typeof stopSelectionPractice === 'function') stopSelectionPractice();
  if (typeof stopLinearSearchPractice === 'function') stopLinearSearchPractice();
  if (typeof stopArraySumPractice === 'function') stopArraySumPractice();
  if (typeof stopTwoSumPractice === 'function') stopTwoSumPractice();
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
      current: null,
      result: null,
      summary: null,
      interactiveEvents: [],
    },
    interaction: {
      selectedPiece: null,
      selectedSlot: null,
      pointerDrag: null,
      suppressPieceClick: false,
      fillChecked: false,
      fillFeedback: null,
      fillReviewVisible: false,
      checkpointIndex: null,
      pickedIndex: null,
      pickedSwap: [],
      substage: 'pick-min',
      prediction: { left: '', right: '' },
      feedback: null,
      actionHistory: [],
      branch: null,
    },
    assessment: {
      repairSource: null,
      repairLineIndices: [],
      repairLineValues: {},
      repairConfirmedLines: {},
      repairFeedback: null,
      repairError: null,
      selectedTestIds: new Set(BIDIR_TEST_CASES.map(test => test.id)),
      testResults: new Map(),
    },
    progress: {
      stage: 0,
      completedStages: Array(5).fill(false),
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
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function stopBidirectionalPractice() {
  clearBidirectionalPracticeDrag();
  bidirectionalPracticeSession = null;
  const panel = document.querySelector('#practice-bidirectional-session');
  if (panel) panel.hidden = true;
}


function completeBidirStage(stage) {
  const session = bidirectionalPracticeSession;
  if (!session) return;
  session.progress.completedStages[stage] = true;
}
