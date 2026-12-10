function prepareSubstringSearchRepair(session) {
  const source = buildSubstringSearchPracticeSessionSource(session);
  const parsed = parseSubstringSearchPracticeSource(source);
  source[parsed.lines.innerLoop] = source[parsed.lines.innerLoop].replace(' == pattern[j]', ' != pattern[j]');
  session.assessment.repairSource = source;
  session.assessment.repairLineIndex = parsed.lines.innerLoop;
  session.assessment.repairLineValue = source[parsed.lines.innerLoop].trim();
  session.assessment.repairConfirmed = false;
  session.assessment.repairValid = false;
  session.assessment.repairError = false;
  session.assessment.repairFeedback = '';
  session.assessment.testResults.clear();
  session.assessment.testMessage = '';
}

function buildSubstringSearchRepairCandidate(session, input = session.program) {
  const candidate = buildSubstringSearchPracticeSource(input, session.program.fill);
  const { repairLineIndex, repairLineValue } = session.assessment;
  if (repairLineIndex >= 0 && repairLineValue) {
    const indent = candidate[repairLineIndex].match(/^ */)[0];
    candidate[repairLineIndex] = `${indent}${repairLineValue.trim()}`;
  }
  return candidate;
}

function checkSubstringSearchPracticeRepair() {
  const session = substringSearchPracticeSession;
  if (!session) return;
  const assessment = session.assessment;
  assessment.testResults.clear();
  assessment.testMessage = '';
  try {
    const candidate = buildSubstringSearchRepairCandidate(session);
    const parsed = parseSubstringSearchPracticeSource(candidate);
    assessment.repairConfirmed = parsed.lines.innerLoop === assessment.repairLineIndex && parsed.comparison === '==';
    assessment.repairValid = isSubstringSearchPracticeRepairValid(parsed, assessment.repairConfirmed);
    assessment.repairError = !assessment.repairValid;
    assessment.repairFeedback = assessment.repairValid
      ? 'Điều kiện so sánh đã khớp ký tự tương ứng. Hãy chạy bộ test để kiểm tra cả khớp, không khớp và biên chuỗi.'
      : 'So sánh từng ký tự trong cùng vị trí: chỉ tăng j khi hai ký tự bằng nhau.';
  } catch (error) {
    assessment.repairConfirmed = false;
    assessment.repairValid = false;
    assessment.repairError = true;
    assessment.repairFeedback = error.message;
  }
  session.progress.completedStages[3] = false;
  renderSubstringSearchPractice();
}

function runSubstringSearchPracticeTests() {
  const session = substringSearchPracticeSession;
  if (!session?.assessment.repairValid) return;
  const assessment = session.assessment;
  assessment.testResults.clear();
  for (const test of SUBSTRING_SEARCH_PRACTICE_TEST_CASES) {
    try {
      const input = { text: test.text, pattern: test.pattern };
      const source = buildSubstringSearchRepairCandidate(session, input);
      const result = runSubstringSearchPracticeSource(input, source);
      assessment.testResults.set(test.id, {
        name: test.name, input: `${test.text} · ${test.pattern}`,
        actual: result.found, expected: test.expected, pass: result.found === test.expected,
      });
    } catch (error) {
      assessment.testResults.set(test.id, {
        name: test.name, input: `${test.text} · ${test.pattern}`,
        actual: null, expected: test.expected, pass: false, error: error.message,
      });
    }
  }
  const passed = [...assessment.testResults.values()].filter(result => result.pass).length;
  assessment.testError = passed !== SUBSTRING_SEARCH_PRACTICE_TEST_CASES.length;
  assessment.testMessage = `${passed}/${SUBSTRING_SEARCH_PRACTICE_TEST_CASES.length} ca đạt. ${assessment.testError
    ? 'Kiểm tra điều kiện so sánh và giới hạn cửa sổ cuối.'
    : 'Đã thử vị trí đầu, cuối, khớp chồng lấn, không có mẫu và mẫu dài hơn văn bản.'}`;
  renderSubstringSearchPractice();
}
