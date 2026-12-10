function prepareArraySumRepair(session) {
  const source = buildArraySumPracticeSource(session.program.values);
  const parsed = parseArraySumPracticeSource(source);
  source[parsed.lines.total] = source[parsed.lines.total].replace('total = 0;', 'total = 1;');
  source[parsed.lines.loop] = source[parsed.lines.loop].replace('i < n;', 'i < n - 1;');
  const faulted = parseArraySumPracticeSource(source);
  session.assessment.repairSource = source;
  session.assessment.repairLineIndices = [faulted.lines.total, faulted.lines.loop];
  session.assessment.repairLineValues = Object.fromEntries(session.assessment.repairLineIndices.map(index => [index, source[index].trim()]));
  session.assessment.repairConfirmedLines = {};
  session.assessment.repairValid = false;
  session.assessment.repairError = false;
  session.assessment.repairFeedback = '';
  session.assessment.testResults.clear();
  session.assessment.testMessage = '';
}

function buildArraySumRepairCandidate(session, values = session.program.values) {
  const candidate = buildArraySumPracticeSource(values);
  for (const index of session.assessment.repairLineIndices) {
    const indent = candidate[index].match(/^ */)[0];
    candidate[index] = `${indent}${(session.assessment.repairLineValues[index] || '').trim()}`;
  }
  return candidate;
}

function checkArraySumPracticeRepair() {
  const session = arraySumPracticeSession;
  if (!session) return;
  const assessment = session.assessment;
  const candidate = buildArraySumRepairCandidate(session);
  const correct = buildArraySumPracticeSource(session.program.values);
  assessment.testResults.clear();
  assessment.testMessage = '';
  try {
    const parsed = parseArraySumPracticeSource(candidate);
    assessment.repairConfirmedLines = Object.fromEntries(assessment.repairLineIndices.map(index => [index, candidate[index].trim() === correct[index].trim()]));
    assessment.repairValid = parsed.initialTotal === 0 && parsed.loopStart === 0 && parsed.loopLimitMinus === 0 && parsed.addOffset === 0;
    assessment.repairError = !assessment.repairValid;
    const fixed = Object.values(assessment.repairConfirmedLines).filter(Boolean).length;
    assessment.repairFeedback = assessment.repairValid
      ? 'Hai dòng đúng. Hãy chạy các ca có số âm, mảng một phần tử và giá trị cuối khác 0.'
      : `${fixed}/2 dòng đúng. Tổng phải bắt đầu bằng 0 và vòng lặp không được bỏ ô cuối.`;
  } catch (error) {
    assessment.repairConfirmedLines = {};
    assessment.repairValid = false;
    assessment.repairError = true;
    assessment.repairFeedback = error.message;
  }
  renderArraySumPractice();
}

function runArraySumPracticeTests() {
  const session = arraySumPracticeSession;
  if (!session?.assessment.repairValid) return;
  const assessment = session.assessment;
  assessment.testResults.clear();
  for (const test of ARRAY_SUM_PRACTICE_TEST_CASES) {
    try {
      const source = buildArraySumRepairCandidate(session, test.values);
      const result = runArraySumPracticeSource(test.values, source);
      assessment.testResults.set(test.id, { name: test.name, input: [...test.values], total: result.total, expected: test.expected, pass: result.total === test.expected });
    } catch (error) {
      assessment.testResults.set(test.id, { name: test.name, input: [...test.values], total: null, expected: test.expected, pass: false, error: error.message });
    }
  }
  const passed = [...assessment.testResults.values()].filter(result => result.pass).length;
  assessment.testError = passed !== ARRAY_SUM_PRACTICE_TEST_CASES.length;
  assessment.testMessage = `${passed}/${ARRAY_SUM_PRACTICE_TEST_CASES.length} ca đạt. ${assessment.testError ? 'Kiểm tra lại khởi tạo total và cận vòng lặp.' : 'Đã đối chiếu mảng âm, số 0, một phần tử và giá trị cuối.'}`;
  renderArraySumPractice();
}
