function prepareBidirBranchGame(session) {
  const frame = session.execution.trace.find(item => item.phase === 'outer-check' && item.left === 1);
  if (!frame) throw new Error('Không tìm thấy lượt quét để thực hành nhánh code.');
  session.interaction.branch = {
    frame, k: frame.left + 1, minIndex: frame.left, maxIndex: frame.left,
    solved: false, finished: false, mistakes: 0, feedback: null, lastAnswer: null,
  };
}

function bidirBranchAnswer(branch) {
  const { arr } = branch.frame;
  if (arr[branch.k] < arr[branch.minIndex]) return 'min';
  if (arr[branch.k] > arr[branch.maxIndex]) return 'max';
  return 'none';
}

function answerBidirBranch(choice) {
  const session = bidirectionalPracticeSession;
  const branch = session?.interaction.branch;
  if (!branch || session.progress.stage !== 1 || branch.solved || branch.finished) return;
  const answer = bidirBranchAnswer(branch);
  const value = branch.frame.arr[branch.k];
  if (choice !== answer) {
    branch.mistakes += 1;
    branch.feedback = { good: false, text: `Chưa đúng. So ${value} với min = ${branch.frame.arr[branch.minIndex]} và max = ${branch.frame.arr[branch.maxIndex]}, rồi chọn lại.` };
  } else {
    const oldMin = branch.frame.arr[branch.minIndex];
    const oldMax = branch.frame.arr[branch.maxIndex];
    if (answer === 'min') branch.minIndex = branch.k;
    if (answer === 'max') branch.maxIndex = branch.k;
    branch.solved = true;
    branch.lastAnswer = answer;
    branch.feedback = { good: true, text: answer === 'min'
      ? `${value} < ${oldMin}: minIndex chuyển đến a[${branch.k}].`
      : answer === 'max' ? `${value} > ${oldMax}: maxIndex chuyển đến a[${branch.k}].`
        : `${value} không nhỏ hơn ${oldMin} và không lớn hơn ${oldMax}; hai chỉ số giữ nguyên.` };
  }
  renderBidirectionalPractice();
}

function nextBidirBranch() {
  const branch = bidirectionalPracticeSession?.interaction.branch;
  if (!branch?.solved || branch.finished) return;
  if (branch.k === branch.frame.right) {
    branch.finished = true;
  } else {
    branch.k += 1;
    branch.solved = false;
    branch.mistakes = 0;
    branch.feedback = null;
    branch.lastAnswer = null;
  }
  renderBidirectionalPractice();
}
