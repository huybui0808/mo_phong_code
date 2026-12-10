function prepareAnagramRepair(session) {
  const source = buildAnagramPracticeSessionSource(session);
  const parsed = parseAnagramPracticeSource(source);
  source[parsed.lines.secondLoop] = source[parsed.lines.secondLoop].replace('--balance', '++balance');
  const faulted = parseAnagramPracticeSource(source);
  session.assessment.repairSource = source;
  session.assessment.repairLineIndex = faulted.lines.secondLoop;
  session.assessment.repairLineValue = source[faulted.lines.secondLoop].trim();
  session.assessment.repairConfirmed = false;
  session.assessment.repairValid = false;
  session.assessment.repairError = false;
  session.assessment.repairFeedback = '';
  session.assessment.testResults.clear();
  session.assessment.testMessage = '';
}

function buildAnagramRepairCandidate(session, input = session.program) {
  const candidate = buildAnagramPracticeSource(input, session.program.fill);
  const index = session.assessment.repairLineIndex;
  if (index >= 0 && session.assessment.repairLineValue) {
    const indent = candidate[index].match(/^ */)[0];
    candidate[index] = `${indent}${session.assessment.repairLineValue.trim()}`;
  }
  return candidate;
}

function checkAnagramPracticeRepair() {
  const session = anagramPracticeSession;
  if (!session) return;
  const assessment = session.assessment;
  assessment.testResults.clear();
  assessment.testMessage = '';
  try {
    const candidate = buildAnagramRepairCandidate(session);
    const parsed = parseAnagramPracticeSource(candidate);
    assessment.repairConfirmed = parsed.lines.secondLoop === assessment.repairLineIndex
      && parsed.secondDelta === -1;
    assessment.repairValid = isAnagramPracticeRepairValid(parsed, assessment.repairConfirmed);
    assessment.repairError = !assessment.repairValid;
    assessment.repairFeedback = assessment.repairValid
      ? 'Dòng chuỗi thứ hai đã trừ đúng từng ký tự. Chạy tám cặp chuỗi để kiểm chứng.'
      : `${assessment.repairConfirmed ? 'Dòng sửa đã đúng.' : 'Dòng chuỗi thứ hai vẫn chưa trừ balance.'} Đối chiếu dấu và điều kiện kiểm tra toàn bộ số dư.`;
  } catch (error) {
    assessment.repairConfirmed = false;
    assessment.repairValid = false;
    assessment.repairError = true;
    assessment.repairFeedback = error.message;
  }
  session.progress.completedStages[3] = false;
  renderAnagramPractice();
}

function runAnagramPracticeTests() {
  const session = anagramPracticeSession;
  if (!session?.assessment.repairValid) return;
  const assessment = session.assessment;
  assessment.testResults.clear();
  for (const test of ANAGRAM_PRACTICE_TEST_CASES) {
    try {
      const input = { first: test.first, second: test.second };
      const source = buildAnagramRepairCandidate(session, input);
      const result = runAnagramPracticeSource(input, source);
      assessment.testResults.set(test.id, {
        name: test.name, input: `${test.first} · ${test.second}`,
        actual: result.same, expected: test.expected, pass: result.same === test.expected,
      });
    } catch (error) {
      assessment.testResults.set(test.id, {
        name: test.name, input: `${test.first} · ${test.second}`,
        actual: null, expected: test.expected, pass: false, error: error.message,
      });
    }
  }
  const passed = [...assessment.testResults.values()].filter(result => result.pass).length;
  assessment.testError = passed !== ANAGRAM_PRACTICE_TEST_CASES.length;
  assessment.testMessage = `${passed}/${ANAGRAM_PRACTICE_TEST_CASES.length} ca đạt. ${assessment.testError
    ? 'Kiểm tra dấu cộng/trừ và phép so sánh mọi ô balance.'
    : 'Đã kiểm tra chuỗi đảo thứ tự, ký tự lặp, số lượng khác nhau và độ dài khác nhau.'}`;
  renderAnagramPractice();
}
