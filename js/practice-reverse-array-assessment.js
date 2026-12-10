function prepareReverseArrayRepair(session) {
  const source = buildReverseArrayPracticeSource(session.program.values);
  const parsed = parseReverseArrayPracticeSource(source);
  source[parsed.lines.indices] = source[parsed.lines.indices].replace('right = n - 1;', 'right = n - 2;');
  source[parsed.lines.swap] = source[parsed.lines.swap].replace('a[right]);', 'a[right - 1]);');
  const faulted = parseReverseArrayPracticeSource(source);
  session.assessment.repairSource = source;
  session.assessment.repairLineIndices = [faulted.lines.indices, faulted.lines.swap];
  session.assessment.repairLineValues = Object.fromEntries(session.assessment.repairLineIndices.map(index => [index, source[index].trim()]));
  session.assessment.repairConfirmedLines = {};
  session.assessment.repairValid = false;
  session.assessment.repairError = false;
  session.assessment.repairFeedback = '';
  session.assessment.testResults.clear();
  session.assessment.testMessage = '';
}

function buildReverseArrayRepairCandidate(session, values = session.program.values) {
  const candidate = buildReverseArrayPracticeSource(values);
  for (const index of session.assessment.repairLineIndices) {
    const indent = candidate[index].match(/^ */)[0];
    candidate[index] = `${indent}${(session.assessment.repairLineValues[index] || '').trim()}`;
  }
  return candidate;
}

function checkReverseArrayPracticeRepair() {
  const session = reverseArrayPracticeSession;
  if (!session) return;
  const assessment = session.assessment;
  const candidate = buildReverseArrayRepairCandidate(session);
  const correct = buildReverseArrayPracticeSource(session.program.values);
  assessment.testResults.clear();
  assessment.testMessage = '';
  try {
    const parsed = parseReverseArrayPracticeSource(candidate);
    assessment.repairConfirmedLines = Object.fromEntries(assessment.repairLineIndices.map(index => [index, candidate[index].trim() === correct[index].trim()]));
    assessment.repairValid = parsed.leftStart === 0 && parsed.rightOffset === 1 && parsed.condition === '<'
      && parsed.leftSwapOffset === 0 && parsed.rightSwapOffset === 0 && parsed.leftDelta === 1 && parsed.rightDelta === -1;
    assessment.repairError = !assessment.repairValid;
    const fixed = Object.values(assessment.repairConfirmedLines).filter(Boolean).length;
    assessment.repairFeedback = assessment.repairValid
      ? 'Hai dòng đã khôi phục đúng cặp đầu mút. Chạy bộ test để thử mảng lẻ, mảng chẵn và biên nhỏ.'
      : `${fixed}/2 dòng đã đúng. Hãy kiểm tra cận right và phần tử được đưa vào swap.`;
  } catch (error) {
    assessment.repairConfirmedLines = {};
    assessment.repairValid = false;
    assessment.repairError = true;
    assessment.repairFeedback = error.message;
  }
  reverseArrayPracticeSession.progress.completedStages[3] = false;
  renderReverseArrayPractice();
}

function runReverseArrayPracticeTests() {
  const session = reverseArrayPracticeSession;
  if (!session?.assessment.repairValid) return;
  const assessment = session.assessment;
  assessment.testResults.clear();
  for (const test of REVERSE_ARRAY_PRACTICE_TEST_CASES) {
    try {
      const source = buildReverseArrayRepairCandidate(session, test.values);
      const result = runReverseArrayPracticeSource(test.values, source);
      assessment.testResults.set(test.id, { name: test.name, input: [...test.values], actual: result.result, expected: [...test.expected], pass: result.result.join(',') === test.expected.join(',') });
    } catch (error) {
      assessment.testResults.set(test.id, { name: test.name, input: [...test.values], actual: null, expected: [...test.expected], pass: false, error: error.message });
    }
  }
  const passed = [...assessment.testResults.values()].filter(result => result.pass).length;
  assessment.testError = passed !== REVERSE_ARRAY_PRACTICE_TEST_CASES.length;
  assessment.testMessage = `${passed}/${REVERSE_ARRAY_PRACTICE_TEST_CASES.length} ca đạt. ${assessment.testError
    ? 'Kiểm tra lại hai chỉ số đầu mút và vị trí đưa vào swap.'
    : 'Đã kiểm tra mảng lẻ, chẵn, một phần tử, số âm và dữ liệu trùng.'}`;
  renderReverseArrayPractice();
}
