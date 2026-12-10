function prepareTwoSumPracticeRepair(session) {
  const source = buildTwoSumPracticeSource(session.program.values, session.program.target);
  const parsed = parseTwoSumPracticeSource(source);
  source[parsed.lines.left] = source[parsed.lines.left].replace('left = 0;', 'left = 1;');
  source[parsed.lines.right] = source[parsed.lines.right].replace('right = n - 1;', 'right = n - 2;');
  const faulted = parseTwoSumPracticeSource(source);
  session.assessment.repairSource = source;
  session.assessment.repairLineIndices = [faulted.lines.left, faulted.lines.right];
  session.assessment.repairLineValues = Object.fromEntries(session.assessment.repairLineIndices.map(index => [index, source[index].trim()]));
  session.assessment.repairConfirmedLines = {};
  session.assessment.repairValid = false;
  session.assessment.repairError = false;
  session.assessment.repairFeedback = '';
  session.assessment.testResults.clear();
  session.assessment.testMessage = '';
  session.assessment.testError = false;
}

function buildTwoSumRepairCandidate(session, values = session.program.values, target = session.program.target) {
  const candidate = buildTwoSumPracticeSource(values, target);
  for (const index of session.assessment.repairLineIndices) {
    const indent = candidate[index].match(/^ */)[0];
    candidate[index] = `${indent}${(session.assessment.repairLineValues[index] || '').trim()}`;
  }
  return candidate;
}

function checkTwoSumPracticeRepair() {
  const session = twoSumPracticeSession;
  if (!session) return;
  const assessment = session.assessment;
  const candidate = buildTwoSumRepairCandidate(session);
  const correct = buildTwoSumPracticeSource(session.program.values, session.program.target);
  assessment.testResults.clear();
  assessment.testMessage = '';
  try {
    const parsed = parseTwoSumPracticeSource(candidate);
    assessment.repairConfirmedLines = Object.fromEntries(assessment.repairLineIndices.map(index => [index, candidate[index].trim() === correct[index].trim()]));
    assessment.repairValid = parsed.leftStart === 0 && parsed.rightOffset === 1 && !parsed.loopInclusive;
    assessment.repairError = !assessment.repairValid;
    const fixed = Object.values(assessment.repairConfirmedLines).filter(Boolean).length;
    assessment.repairFeedback = assessment.repairValid
      ? 'Hai con trỏ bắt đầu ở đúng hai đầu mảng. Chạy các ca ở đầu, cuối và không có cặp.'
      : `${fixed}/2 dòng đúng. left phải bắt đầu ở 0 và right ở n - 1.`;
  } catch (error) {
    assessment.repairConfirmedLines = {};
    assessment.repairValid = false;
    assessment.repairError = true;
    assessment.repairFeedback = error.message;
  }
  renderTwoSumPractice();
}

function twoSumResultMatches(result, test) {
  const pair = result.resultIndices;
  if (!test.expected) return pair === null;
  return Array.isArray(pair) && pair.length === 2 && pair[0] !== pair[1]
    && pair.every(index => Number.isInteger(index) && index >= 0 && index < test.values.length)
    && test.values[pair[0]] + test.values[pair[1]] === test.target;
}

function runTwoSumPracticeTests() {
  const session = twoSumPracticeSession;
  if (!session?.assessment.repairValid) return;
  const assessment = session.assessment;
  assessment.testResults.clear();
  for (const test of TWO_SUM_PRACTICE_TEST_CASES) {
    try {
      const source = buildTwoSumRepairCandidate(session, test.values, test.target);
      const result = runTwoSumPracticeSource(test.values, test.target, source);
      assessment.testResults.set(test.id, {
        name: test.name, values: [...test.values], target: test.target,
        result: result.resultIndices ? [...result.resultIndices] : null,
        output: [...result.output], pass: twoSumResultMatches(result, test),
      });
    } catch (error) {
      assessment.testResults.set(test.id, { name: test.name, values: [...test.values], target: test.target, result: null, output: [], pass: false, error: error.message });
    }
  }
  const passed = [...assessment.testResults.values()].filter(result => result.pass).length;
  assessment.testError = passed !== TWO_SUM_PRACTICE_TEST_CASES.length;
  assessment.testMessage = `${passed}/${TWO_SUM_PRACTICE_TEST_CASES.length} ca đạt. ${assessment.testError ? 'Kiểm tra lại vị trí khởi đầu của hai con trỏ.' : 'Đã thử cặp ở hai đầu, giá trị trùng, số âm và trường hợp không có nghiệm.'}`;
  renderTwoSumPractice();
}
