function prepareBinaryRepair(session) {
  const source = buildBinaryPracticeSource(session.program.values, session.program.target);
  const parsed = parseBinaryPracticeSource(source);
  source[parsed.lines.loop] = source[parsed.lines.loop].replace('left <= right', 'left < right');
  source[parsed.lines.found] = source[parsed.lines.found].replace('result = mid;', 'result = mid + 1;');
  const faulted = parseBinaryPracticeSource(source);
  session.assessment.repairSource = source;
  session.assessment.repairLineIndices = [faulted.lines.loop, faulted.lines.found];
  session.assessment.repairLineValues = Object.fromEntries(session.assessment.repairLineIndices.map(index => [index, source[index].trim()]));
  session.assessment.repairConfirmedLines = {};
  session.assessment.repairValid = false;
  session.assessment.repairFeedback = '';
  session.assessment.testResults.clear();
  session.assessment.testMessage = '';
}

function binaryRepairCandidate(session, values = session.program.values, target = session.program.target) {
  const candidate = buildBinaryPracticeSource(values, target);
  for (const index of session.assessment.repairLineIndices) {
    const indent = candidate[index].match(/^ */)[0];
    candidate[index] = `${indent}${(session.assessment.repairLineValues[index] || '').trim()}`;
  }
  return candidate;
}

function checkBinaryPracticeRepair() {
  const session = binaryPracticeSession;
  if (!session) return;
  const assessment = session.assessment;
  const candidate = binaryRepairCandidate(session);
  const correct = buildBinaryPracticeSource(session.program.values, session.program.target);
  assessment.testResults.clear();
  assessment.testMessage = '';
  try {
    const parsed = parseBinaryPracticeSource(candidate);
    assessment.repairConfirmedLines = Object.fromEntries(assessment.repairLineIndices.map(index => [index, candidate[index].trim() === correct[index].trim()]));
    assessment.repairValid = parsed.loopOperator === '<=' && parsed.foundOffset === 0 && parsed.equalOperator === '==' && parsed.lessOperator === '<' && parsed.lowerOffset === 1 && parsed.upperOffset === 1;
    assessment.repairError = !assessment.repairValid;
    const fixed = Object.values(assessment.repairConfirmedLines).filter(Boolean).length;
    assessment.repairFeedback = assessment.repairValid
      ? 'Hai dòng đã đúng. Ca một phần tử và ca tìm thấy giúp kiểm tra hai lỗi biên/định vị.'
      : `${fixed}/2 dòng đúng. Xét cả khi left = right và giữ kết quả là chỉ số bắt đầu từ 0.`;
  } catch (error) {
    assessment.repairConfirmedLines = {};
    assessment.repairValid = false;
    assessment.repairError = true;
    assessment.repairFeedback = error.message;
  }
  renderBinaryPractice();
}

function binaryPracticeTestPass(test, index) {
  if (test.values.includes(test.target)) return Number.isInteger(index) && index >= 0 && test.values[index] === test.target;
  return index === -1;
}

function runBinaryPracticeTests() {
  const session = binaryPracticeSession;
  if (!session || !session.assessment.repairValid) return;
  const assessment = session.assessment;
  assessment.testResults.clear();
  for (const test of BINARY_PRACTICE_TEST_CASES) {
    try {
      const source = binaryRepairCandidate(session, test.values, test.target);
      const result = runBinaryPracticeSource(test.values, test.target, source);
      const pass = binaryPracticeTestPass(test, result.index);
      assessment.testResults.set(test.id, { name: test.name, input: [...test.values], target: test.target, index: result.index, expected: test.values.includes(test.target) ? 'một chỉ số có target' : '-1', pass });
    } catch (error) {
      assessment.testResults.set(test.id, { name: test.name, input: [...test.values], target: test.target, index: null, expected: test.values.includes(test.target) ? 'một chỉ số có target' : '-1', pass: false, error: error.message });
    }
  }
  const passed = [...assessment.testResults.values()].filter(result => result.pass).length;
  assessment.testError = passed !== BINARY_PRACTICE_TEST_CASES.length;
  assessment.testMessage = `${passed}/${BINARY_PRACTICE_TEST_CASES.length} ca đạt. ${assessment.testError ? 'Xem chỉ số trả về và biên tìm kiếm.' : 'Đã kiểm tra có/không có, hai đầu dãy, một phần tử và giá trị trùng.'}`;
  renderBinaryPractice();
}

