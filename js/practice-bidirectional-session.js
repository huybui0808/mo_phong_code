let bidirectionalPracticeSession = null;

const BIDIR_STAGE_NAMES = ['Dựng code', 'Theo dõi trace', 'Chọn và đổi', 'Sửa lỗi', 'Giải thích'];
const BIDIR_STAGE_INTROS = [
  ['Bước 1 · Hoàn thiện code', 'Ghép các mảnh điều kiện và cập nhật vào đúng chỗ trong chương trình. Bộ mảnh có phần gây nhiễu; không cần tự gõ cả bài.'],
  ['Bước 2 · Chạy và đọc trace', 'Theo dõi mảng, hai biên, min/max, dòng code và số phép toán. Bấm một dòng nhật ký để tới đúng trạng thái.'],
  ['Bước 3 · Tự chọn và đổi chỗ', 'Làm việc trực tiếp trên mảng ở đầu lượt thứ hai: chọn min/max, dự đoán hai đầu rồi tự thực hiện từng lần đổi.'],
  ['Bước 4 · Sửa bug và kiểm thử', 'Sửa nhầm lẫn giữa minIndex và maxIndex, sau đó chạy bộ ca gồm dữ liệu đã sắp xếp, đảo ngược, trùng, âm và các biên nhỏ.'],
  ['Bước 5 · Tự giải thích', 'Viết câu trả lời ngắn theo bốn tiêu chí. Rubric cho bạn tự đối chiếu; trang không dùng AI để chấm ý nghĩa câu trả lời.'],
];

function bidirEscape(value) {
  return escapeHtml(String(value ?? ''));
}

function startBidirectionalPractice() {
  stopBidirectionalPractice();
  cancelPracticeTimer();
  practiceSession = null;
  const values = [7, 3, 9, 2, 6, 1, 8];
  const run = runBidirectionalSort(values, true);
  const checkpoint = run.trace.find(frame => frame.phase === 'outer-check' && frame.left === 1);
  const checkpointArray = checkpoint ? [...checkpoint.arr] : [1, 3, 8, 2, 6, 7, 9];
  bidirectionalPracticeSession = {
    stage: 0,
    values,
    run,
    trace: run.trace,
    traceIndex: 0,
    traceTimer: null,
    speed: 650,
    visitedMilestones: new Set(),
    selectedPiece: null,
    selectedSlot: null,
    fill: {},
    fillChecked: false,
    stage3: {
      arr: checkpointArray,
      left: 1,
      right: 5,
      minIndex: null,
      maxIndex: null,
      pickedIndex: null,
      pickedSwap: [],
      substage: 'pick-min',
    },
    repairChoice: null,
    bugFixed: false,
    testResults: [],
    answers: ['', '', '', ''],
    rubricChecks: [false, false, false, false],
    rubricResults: null,
    completed: false,
  };
  $('#practice-setup').hidden = true;
  $('#practice-session').hidden = true;
  $('#practice-result').hidden = true;
  $('#practice-bidirectional-session').hidden = false;
  renderBidirectionalPractice();
}

function stopBidirectionalPractice() {
  if (bidirectionalPracticeSession?.traceTimer) clearInterval(bidirectionalPracticeSession.traceTimer);
  bidirectionalPracticeSession = null;
  const panel = document.querySelector('#practice-bidirectional-session');
  if (panel) panel.hidden = true;
}

function markBidirMilestone(frame) {
  const session = bidirectionalPracticeSession;
  if (!session || !frame) return;
  if (['start', 'bounds'].includes(frame.phase)) session.visitedMilestones.add('start');
  if (['compare-min', 'compare-max'].includes(frame.phase)) session.visitedMilestones.add('compare');
  if (['swap-min', 'swap-max'].includes(frame.phase)) session.visitedMilestones.add('swap');
  if (frame.phase === 'done-output') session.visitedMilestones.add('finish');
}
