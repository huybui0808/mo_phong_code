function prepareFrequencyRepair(session) {
  const characterMode = isCharacterFrequencyPractice(session);
  const source = buildFrequencyPracticeSessionSource(session);
  const parse = characterMode ? parseCharFrequencyPracticeSource : parseFrequencyPracticeSource;
  const parsed = parse(source);
  source[parsed.lines.condition] = source[parsed.lines.condition].replace('==', '!=');
  if (!characterMode) source[parsed.lines.increment] = source[parsed.lines.increment].replace('++count;', 'count += 2;');
  const faulted = parse(source);
  session.assessment.repairSource = source;
  session.assessment.repairLineIndices = characterMode
    ? [faulted.lines.condition]
    : [faulted.lines.condition, faulted.lines.increment];
  session.assessment.repairLineValues = Object.fromEntries(session.assessment.repairLineIndices.map(index => [index, source[index].trim()]));
  session.assessment.repairConfirmedLines = {};
  session.assessment.repairValid = false;
  session.assessment.repairError = false;
  session.assessment.repairFeedback = '';
  session.assessment.testResults.clear();
  session.assessment.testMessage = '';
}

function buildFrequencyRepairCandidate(session, input = session.program) {
  const candidate = buildFrequencyPracticeSessionSource(session, input);
  for (const index of session.assessment.repairLineIndices) {
    const indent = candidate[index].match(/^ */)[0];
    candidate[index] = `${indent}${(session.assessment.repairLineValues[index] || '').trim()}`;
  }
  return candidate;
}

function checkFrequencyPracticeRepair() {
  const session = frequencyPracticeSession;
  if (!session) return;
  const assessment = session.assessment;
  const candidate = buildFrequencyRepairCandidate(session);
  assessment.testResults.clear();
  assessment.testMessage = '';
  try {
    const characterMode = isCharacterFrequencyPractice(session);
    const parsed = characterMode ? parseCharFrequencyPracticeSource(candidate) : parseFrequencyPracticeSource(candidate);
    assessment.repairConfirmedLines = Object.fromEntries(assessment.repairLineIndices.map(index => {
      const correct = characterMode
        ? index === parsed.lines.condition && parsed.comparison === '==' && parsed.compareTo === 'target' && parsed.countDelta === 1
        : index === parsed.lines.condition ? parsed.comparison === '==' : parsed.countDelta === 1;
      return [index, correct];
    }));
    assessment.repairValid = parsed.countInitial === 0 && parsed.comparison === '==' && parsed.countDelta === 1
      && parsed.loopStart === 0 && parsed.loopOperator === '<'
      && (!characterMode || (parsed.compareTo === 'target' && parsed.loopSubtract === 0));
    assessment.repairError = !assessment.repairValid;
    const fixed = Object.values(assessment.repairConfirmedLines).filter(Boolean).length;
    assessment.repairFeedback = assessment.repairValid
      ? characterMode
        ? 'Dòng điều kiện đã đếm đúng ký tự trùng target. Chạy test với chuỗi khác nhau.'
        : 'Hai dòng đã khôi phục điều kiện so sánh và tăng count một đơn vị. Chạy bộ test với nhiều dạng dãy.'
      : `${fixed}/${assessment.repairLineIndices.length} dòng đã đúng. Kiểm tra lại ký tự so với target và mức tăng của count.`;
  } catch (error) {
    assessment.repairConfirmedLines = {};
    assessment.repairValid = false;
    assessment.repairError = true;
    assessment.repairFeedback = error.message;
  }
  session.progress.completedStages[3] = false;
  renderFrequencyPractice();
}

function runFrequencyPracticeTests() {
  const session = frequencyPracticeSession;
  if (!session?.assessment.repairValid) return;
  const assessment = session.assessment;
  const tests = frequencyPracticeTests(session);
  assessment.testResults.clear();
  for (const test of tests) {
    try {
      const input = isCharacterFrequencyPractice(session)
        ? { text: test.text, target: test.target }
        : { values: test.values, target: test.target };
      const source = buildFrequencyRepairCandidate(session, input);
      const result = runFrequencyPracticeSessionSource(session, input, source);
      assessment.testResults.set(test.id, {
        name: test.name, input: isCharacterFrequencyPractice(session) ? test.text : [...test.values], target: test.target, actual: result.count,
        expected: test.expected, pass: result.count === test.expected,
      });
    } catch (error) {
      assessment.testResults.set(test.id, {
        name: test.name, input: isCharacterFrequencyPractice(session) ? test.text : [...test.values], target: test.target, actual: null,
        expected: test.expected, pass: false, error: error.message,
      });
    }
  }
  const passed = [...assessment.testResults.values()].filter(result => result.pass).length;
  assessment.testError = passed !== tests.length;
  assessment.testMessage = `${passed}/${tests.length} ca đạt. ${assessment.testError
    ? 'Kiểm tra lại ký tự so sánh và mức tăng của count.'
    : isCharacterFrequencyPractice(session)
      ? 'Đã thử ký tự vắng mặt, lặp xen kẽ, chuỗi đơn ký tự và giới hạn 12 ký tự.'
      : 'Đã thử trường hợp target vắng mặt, lặp lại, số âm và dữ liệu biên.'}`;
  renderFrequencyPractice();
}
