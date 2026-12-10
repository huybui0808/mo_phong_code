function prepareLinearPracticeRepair(session) {
  const source = buildLinearPracticeSource(session.program.values, session.program.target);
  const parsed = parseLinearPracticeSource(source);
  source[parsed.lines.loop] = source[parsed.lines.loop].replace('i < n;', 'i < n - 1;');
  source[parsed.lines.result] = source[parsed.lines.result].replace('result = -1;', 'result = 0;');
  const faulted = parseLinearPracticeSource(source);
  session.assessment.repairSource = source;
  session.assessment.repairLineIndices = [faulted.lines.loop, faulted.lines.result];
  session.assessment.repairLineValues = Object.fromEntries(session.assessment.repairLineIndices.map(index => [index, source[index].trim()]));
  session.assessment.repairConfirmedLines = {};
  session.assessment.repairValid = false;
  session.assessment.repairError = false;
  session.assessment.repairFeedback = '';
  session.assessment.testResults.clear();
  session.assessment.testMessage = '';
}

function buildLinearRepairCandidate(session, values = session.program.values, target = session.program.target) {
  const candidate = buildLinearPracticeSource(values, target);
  for (const index of session.assessment.repairLineIndices) {
    const indent = candidate[index].match(/^ */)[0];
    candidate[index] = `${indent}${(session.assessment.repairLineValues[index] || '').trim()}`;
  }
  return candidate;
}

function checkLinearPracticeRepair() {
  const session = linearPracticeSession;
  if (!session) return;
  const assessment = session.assessment;
  const candidate = buildLinearRepairCandidate(session);
  const correct = buildLinearPracticeSource(session.program.values, session.program.target);
  assessment.testResults.clear();
  assessment.testMessage = '';
  try {
    const parsed = parseLinearPracticeSource(candidate);
    assessment.repairConfirmedLines = Object.fromEntries(assessment.repairLineIndices.map(index => [index, candidate[index].trim() === correct[index].trim()]));
    assessment.repairValid = parsed.loopLimitMinus === 0 && parsed.initialResult === -1 && parsed.matchOperator === '==' && parsed.resultOffset === 0;
    assessment.repairError = !assessment.repairValid;
    const fixed = Object.values(assessment.repairConfirmedLines).filter(Boolean).length;
    assessment.repairFeedback = assessment.repairValid
      ? 'Hai dòng đã đúng. Hãy chạy cả ca đầu, cuối, không có và một phần tử.'
      : `${fixed}/2 dòng đúng. Cần quét đến i = n - 1 và giữ -1 khi chưa tìm thấy.`;
  } catch (error) {
    assessment.repairConfirmedLines = {};
    assessment.repairValid = false;
    assessment.repairError = true;
    assessment.repairFeedback = error.message;
  }
  renderLinearPractice();
}

function runLinearPracticeTests() {
  const session = linearPracticeSession;
  if (!session?.assessment.repairValid) return;
  const assessment = session.assessment;
  assessment.testResults.clear();
  for (const test of LINEAR_PRACTICE_TEST_CASES) {
    try {
      const source = buildLinearRepairCandidate(session, test.values, test.target);
      const result = runLinearPracticeSource(test.values, test.target, source);
      assessment.testResults.set(test.id, {
        name: test.name, input: [...test.values], target: test.target,
        index: result.index, expected: String(test.expected), pass: result.index === test.expected,
      });
    } catch (error) {
      assessment.testResults.set(test.id, { name: test.name, input: [...test.values], target: test.target, index: null, expected: String(test.expected), pass: false, error: error.message });
    }
  }
  const passed = [...assessment.testResults.values()].filter(result => result.pass).length;
  assessment.testError = passed !== LINEAR_PRACTICE_TEST_CASES.length;
  assessment.testMessage = `${passed}/${LINEAR_PRACTICE_TEST_CASES.length} ca đạt. ${assessment.testError ? 'Xem lại biên duyệt và giá trị mặc định khi không tìm thấy.' : 'Đã đối chiếu đầu, cuối, số âm, giá trị trùng và ca không tìm thấy.'}`;
  renderLinearPractice();
}

if (typeof module !== 'undefined' && module.exports) module.exports = {
  prepareLinearPracticeRepair, buildLinearRepairCandidate,
};
