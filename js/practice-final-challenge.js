const finalStep = (question, choices, correctIndex, explanation) => Object.freeze({
  question, choices: Object.freeze(choices), correctIndex, explanation,
});

const PRACTICE_FINAL_CHALLENGES = Object.freeze({
  'bidirectional-selection': {
    title: 'Bidirectional Selection Sort', inputLabel: 'Mảng mới', input: '[8, 3, 6, 1, 5]', result: '[1, 3, 5, 6, 8]',
    steps: [
      finalStep('Lượt đầu giữ min và max là cặp nào?', ['min 1 · max 8', 'min 3 · max 8', 'min 1 · max 6'], 0, 'Trong đoạn đầy đủ, 1 nhỏ nhất và 8 lớn nhất.'),
      finalStep('Đặt min đầu và max cuối, mảng trở thành gì?', ['[1, 3, 6, 8, 5]', '[1, 3, 6, 5, 8]', '[8, 3, 6, 1, 5]'], 1, 'Sau hai lần đổi chỗ, hai đầu đã được cố định.'),
      finalStep('Trong đoạn còn lại [3, 6, 5], cặp nào được chọn?', ['min 5 · max 6', 'min 3 · max 5', 'min 3 · max 6'], 2, 'Ở đoạn giữa, 3 là min và 6 là max.'),
      finalStep('Sau lượt kế tiếp, mảng đã xếp là gì?', ['[1, 3, 5, 6, 8]', '[1, 3, 6, 5, 8]', '[1, 5, 3, 6, 8]'], 0, 'Hai đầu của đoạn giữa cũng được đưa về đúng vị trí.'),
    ],
  },
  selection: {
    title: 'Selection Sort', inputLabel: 'Mảng mới', input: '[7, 4, 9, 2]', result: '[2, 4, 7, 9]',
    steps: [
      finalStep('Ở lượt đầu, giá trị nhỏ nhất của đoạn chưa xếp là?', ['4', '2', '7'], 1, 'Giá trị 2 nhỏ nhất nên sẽ được đưa về đầu.'),
      finalStep('Sau lần đổi chỗ đầu tiên, mảng là?', ['[2, 4, 9, 7]', '[2, 7, 9, 4]', '[7, 4, 9, 2]'], 0, 'Đổi 2 ở cuối mảng với 7 ở đầu mảng.'),
      finalStep('Trong đoạn còn lại [4, 9, 7], min tiếp theo là?', ['7', '9', '4'], 2, '4 đã ở đầu đoạn chưa xếp nên giữ nguyên.'),
      finalStep('Kết quả sau khi xếp tăng dần là?', ['[2, 7, 4, 9]', '[2, 4, 7, 9]', '[9, 7, 4, 2]'], 1, 'Các lượt chọn min tiếp theo hoàn tất thứ tự tăng dần.'),
    ],
  },
  bubble: {
    title: 'Bubble Sort', inputLabel: 'Mảng mới', input: '[5, 1, 4, 2]', result: '[1, 2, 4, 5]',
    steps: [
      finalStep('Sau khi so cặp đầu 5 và 1, mảng là?', ['[5, 1, 4, 2]', '[1, 5, 4, 2]', '[1, 4, 5, 2]'], 1, '5 lớn hơn 1 nên cặp kề nhau đổi chỗ.'),
      finalStep('Sau khi phần tử lớn nhất đi hết lượt đầu, mảng là?', ['[1, 4, 2, 5]', '[1, 2, 4, 5]', '[5, 1, 4, 2]'], 0, 'Hai so sánh còn lại đưa 5 về cuối dãy.'),
      finalStep('Ở lượt kế, đổi cặp nào để hoàn tất dãy?', ['1 và 4', '2 và 5', '4 và 2'], 2, '4 đứng trước 2 nên cặp này cần đổi chỗ.'),
      finalStep('Sau lượt đổi cuối, mảng tăng dần là?', ['[1, 2, 4, 5]', '[1, 4, 2, 5]', '[2, 1, 4, 5]'], 0, 'Đổi 4 với 2 cho kết quả tăng dần.'),
    ],
  },
  insertion: {
    title: 'Insertion Sort', inputLabel: 'Mảng mới', input: '[6, 3, 5, 1]', result: '[1, 3, 5, 6]',
    steps: [
      finalStep('Chèn key 3 vào đoạn đã xếp [6], ta được?', ['[6, 3, 5, 1]', '[3, 6, 5, 1]', '[6, 5, 3, 1]'], 1, '6 dịch sang phải để mở chỗ cho key 3.'),
      finalStep('Chèn key 5 vào đoạn [3, 6], ta được?', ['[5, 3, 6, 1]', '[3, 6, 5, 1]', '[3, 5, 6, 1]'], 2, 'Chỉ 6 lớn hơn key nên dịch sang phải.'),
      finalStep('Khi chèn key 1, những giá trị nào phải dịch phải?', ['Chỉ 6', '5 và 6', '3, 5 và 6'], 2, 'Cả đoạn [3, 5, 6] đều lớn hơn 1.'),
      finalStep('Sau khi chèn xong, mảng tăng dần là?', ['[1, 3, 5, 6]', '[3, 1, 5, 6]', '[1, 3, 6, 5]'], 0, 'Key 1 được đặt trước toàn bộ đoạn đã xếp.'),
    ],
  },
  binary: {
    title: 'Binary Search', inputLabel: 'Dãy tăng · target = 13', input: '[1, 4, 6, 9, 13, 18, 21]', result: '13 ở chỉ số 4',
    steps: [
      finalStep('mid=3 có giá trị 9; target 13 nằm ở phía nào?', ['Bỏ nửa trái · giữ chỉ số [4, 6]', 'Bỏ nửa phải · giữ chỉ số [0, 2]', 'Giữ đoạn [0, 6]'], 0, '13 lớn hơn 9 nên loại nửa trái.'),
      finalStep('Đoạn [4, 6] có mid=5, giá trị 18; giữ đoạn nào?', ['[4, 6]', '[4, 4]', '[5, 6]'], 1, '13 nhỏ hơn 18 nên chỉ giữ nửa trái [4, 4].'),
      finalStep('Ở chỉ số 4, giá trị 13 so với target thế nào?', ['Nhỏ hơn', 'Lớn hơn', 'Bằng target'], 2, 'Giá trị giữa bằng target nên tìm thấy.'),
      finalStep('Nếu chỉ số bắt đầu từ 0, kết quả trả về là?', ['3', '4', 'Không tìm thấy'], 1, 'Phần tử 13 nằm ở chỉ số 4.'),
    ],
  },
  'linear-search': {
    title: 'Linear Search', inputLabel: 'Mảng mới · target = 7', input: '[4, 9, 2, 7, 6]', result: 'tìm thấy ở chỉ số 3',
    steps: [
      finalStep('Tại i=0, giá trị 4 chưa bằng 7. Làm gì tiếp?', ['Dừng và trả về 0', 'Tăng i lên 1', 'Trả về -1'], 1, 'Chưa khớp nên tiếp tục quét sang phải.'),
      finalStep('Tại i=1, giá trị 9 chưa bằng 7. Trạng thái nào đúng?', ['Tiếp tục với i=2', 'Dừng ở i=1', 'Quay lại i=0'], 0, '9 không khớp; vòng lặp chuyển sang i=2.'),
      finalStep('Tại i=2, giá trị 2 chưa bằng 7. Sau đó xét vị trí nào?', ['i=4', 'i=3', 'Dừng tìm'], 1, 'Thuật toán tăng i từng đơn vị nên xét i=3.'),
      finalStep('Tại i=3, gặp 7. Thuật toán trả về gì?', ['3', '4', '-1'], 0, 'Giá trị đầu tiên bằng target nằm tại chỉ số 3.'),
    ],
  },
  'array-sum': {
    title: 'Array Sum', inputLabel: 'Mảng mới', input: '[7, -4, 3, 2]', result: 'sum = 8',
    steps: [
      finalStep('Sau khi đọc phần tử đầu 7, total bằng?', ['0', '7', '-7'], 1, 'Khởi tạo 0 rồi cộng 7 được 7.'),
      finalStep('Cộng tiếp -4, total mới là?', ['11', '3', '-4'], 1, '7 + (-4) = 3.'),
      finalStep('Cộng tiếp 3, total mới là?', ['6', '0', '3'], 0, '3 + 3 = 6.'),
      finalStep('Sau phần tử cuối 2, sum được in ra là?', ['8', '6', '12'], 0, '6 + 2 = 8; đó là tổng của cả mảng.'),
    ],
  },
  'reverse-array': {
    title: 'Reverse Array', inputLabel: 'Mảng mới', input: '[3, 8, 1, 6, 2]', result: '[2, 6, 1, 8, 3]',
    steps: [
      finalStep('Cặp đầu tiên hai con trỏ sẽ đổi là?', ['3 và 2', '3 và 8', '8 và 6'], 0, 'Hai đầu mảng là chỉ số 0 và 4: 3, 2.'),
      finalStep('Sau lần đổi hai đầu, mảng là?', ['[3, 8, 1, 6, 2]', '[2, 8, 1, 6, 3]', '[2, 6, 1, 8, 3]'], 1, 'Đổi giá trị 3 và 2 ở hai đầu.'),
      finalStep('Cặp kế tiếp ở chỉ số 1 và 3 là?', ['8 và 6', '2 và 3', '8 và 1'], 0, 'Hai con trỏ tiến vào trong và chọn 8 với 6.'),
      finalStep('Sau khi đổi cặp trong, mảng đảo là?', ['[2, 8, 1, 6, 3]', '[2, 6, 1, 8, 3]', '[3, 6, 1, 8, 2]'], 1, 'Hai cặp đối xứng đã đổi chỗ; phần tử giữa giữ nguyên.'),
    ],
  },
  frequency: {
    title: 'Frequency', inputLabel: 'Mảng mới · target = 2', input: '[2, 5, 2, 1, 2, 5]', result: 'count = 3',
    steps: [
      finalStep('Đọc giá trị đầu 2: count sau phép so sánh là?', ['0', '1', '2'], 1, 'Giá trị đầu bằng target nên count tăng lên 1.'),
      finalStep('Giá trị kế là 5, count giữ ở bao nhiêu?', ['1', '2', '0'], 0, '5 khác target nên count không đổi.'),
      finalStep('Giá trị tiếp theo là 2, count mới bằng?', ['1', '2', '3'], 1, 'Đây là lần khớp thứ hai.'),
      finalStep('Sau khi đọc tiếp giá trị 1, count bằng?', ['2', '1', '3'], 0, '1 không bằng target nên count vẫn là 2.'),
      finalStep('Quét hết phần còn lại, count cuối cùng là?', ['2', '4', '3'], 2, 'Chỉ có thêm một số 2; tổng cộng có ba lần khớp.'),
    ],
  },
  'char-frequency': {
    title: 'Character Frequency', inputLabel: 'Chuỗi mới · target = A', input: 'KAKAO', result: 'count = 2',
    steps: [
      finalStep('Ký tự K đầu tiên không khớp A. count là?', ['1', '0', '2'], 1, 'Không khớp nên count vẫn bằng 0.'),
      finalStep('Đọc ký tự A tiếp theo, count mới là?', ['0', '1', '2'], 1, 'A khớp target nên count tăng một.'),
      finalStep('Ký tự thứ ba là K. count giữ ở?', ['1', '2', '0'], 0, 'K không khớp A nên count giữ nguyên.'),
      finalStep('Ký tự thứ tư là A. count mới bằng?', ['1', '2', '3'], 1, 'Đây là ký tự A thứ hai.'),
      finalStep('Đọc O cuối chuỗi, kết quả count là?', ['3', '1', '2'], 2, 'O không khớp; có đúng hai ký tự A.'),
    ],
  },
  anagram: {
    title: 'Anagram', inputLabel: 'Hai chuỗi mới', input: 'LISTEN · SILENT', result: 'là hoán vị của nhau',
    steps: [
      finalStep('Sau khi cộng hai ký tự đầu LI, balance dương ở đâu?', ['L và I', 'L và S', 'Chỉ I'], 0, 'Mỗi ký tự của chuỗi đầu làm balance của nó tăng 1.'),
      finalStep('Quét hết LISTEN, có bao nhiêu ký tự đang dư 1?', ['4', '6', '2'], 1, 'Sáu ký tự phân biệt đều có balance +1.'),
      finalStep('Trừ tiếp hai ký tự đầu SI của chuỗi sau, ký tự nào về 0?', ['Chỉ S', 'S và I', 'L và I'], 1, 'S và I đã được bù bởi hai ký tự tương ứng.'),
      finalStep('Sau khi trừ hết SILENT, hai chuỗi được kết luận thế nào?', ['Không phải hoán vị', 'Chỉ gần giống', 'Là hoán vị'], 2, 'Mọi balance trở về 0 nên tần suất từng ký tự bằng nhau.'),
    ],
  },
  'substring-search': {
    title: 'Substring Search', inputLabel: 'Văn bản mới · mẫu = ABAD', input: 'ABACABADAB', result: 'lần đầu tại chỉ số 4',
    steps: [
      finalStep('Cửa sổ bắt đầu ở 0 là ABAC. Ký tự nào làm nó sai?', ['C so với D ở vị trí mẫu 3', 'B so với A ở vị trí 0', 'A so với B ở vị trí 1'], 0, 'ABA khớp; C khác D tại ký tự thứ tư của cửa sổ.'),
      finalStep('Cửa sổ bắt đầu ở 1 là BACA. Sai ngay tại đâu?', ['A so với A ở vị trí 0', 'B so với A ở vị trí 0', 'C so với B ở vị trí 1'], 1, 'Ký tự đầu B khác ký tự đầu mẫu A.'),
      finalStep('Cửa sổ bắt đầu ở 2 là ACAB. So sánh nào làm sai?', ['C so với B ở vị trí 1', 'A so với A ở vị trí 0', 'B so với D ở vị trí 3'], 0, 'Ký tự đầu A khớp; ký tự kế C khác B.'),
      finalStep('Cửa sổ bắt đầu ở 3 là CABA. Kết quả đầu tiên?', ['Khớp toàn bộ', 'Sai ngay: C khác A', 'Sai cuối: A khác D'], 1, 'C khác A ngay ở ký tự đầu.'),
      finalStep('Cửa sổ bắt đầu ở 4 là ABAD. Thuật toán trả về?', ['6', 'Không tìm thấy', '4'], 2, 'ABAD khớp đầy đủ lần đầu tại chỉ số 4.'),
    ],
  },
  'two-sum': {
    title: 'Two Sum', inputLabel: 'Dãy tăng · target = 12', input: '[1, 3, 4, 6, 8, 10]', result: 'cặp chỉ số (2, 4)',
    steps: [
      finalStep('Hai đầu cho tổng 1 + 10 = 11. Con trỏ nào di chuyển?', ['right lùi vì tổng nhỏ', 'left tiến vì tổng nhỏ', 'Dừng vì đã bằng 12'], 1, 'Tổng nhỏ hơn target nên cần tăng giá trị phía trái.'),
      finalStep('Giờ là 3 + 10 = 13. Con trỏ nào di chuyển?', ['left tiến', 'Dừng tìm', 'right lùi'], 2, 'Tổng lớn hơn target nên giảm giá trị phía phải.'),
      finalStep('Với 3 + 8 = 11, bước kế tiếp là?', ['left tiến', 'right lùi', 'Dừng tìm'], 0, 'Tổng còn nhỏ nên tăng giá trị phía trái lên 4.'),
      finalStep('4 + 8 = 12. Cặp chỉ số từ 0 là?', ['(1, 5)', '(2, 4)', '(0, 4)'], 1, '4 ở chỉ số 2 và 8 ở chỉ số 4 tạo đúng target.'),
    ],
  },
});

let activePracticeFinalChallenge = null;

function practiceFinalChallengeState(session) {
  const state = session.assessment.finalChallenge;
  if (!state || !Number.isInteger(state.stepIndex) || !Number.isInteger(state.attempts)) {
    session.assessment.finalChallenge = {
      stepIndex: 0, attempts: 0, stepAttempts: 0, selectedIndex: null, stepSolved: false, solved: false,
    };
  }
  return session.assessment.finalChallenge;
}

function renderPracticeFinalChallenge(lessonId, session, escape, renderSession, actionPrefix) {
  const challenge = PRACTICE_FINAL_CHALLENGES[lessonId];
  if (!challenge) throw new Error(`Missing final practice challenge: ${lessonId}`);
  activePracticeFinalChallenge = { lessonId, session, renderSession };
  const state = practiceFinalChallengeState(session);
  const step = challenge.steps[state.stepIndex];
  const completeSteps = state.stepIndex + (state.stepSolved ? 1 : 0);
  const progress = Math.round(completeSteps / challenge.steps.length * 100);
  const status = state.selectedIndex === null ? '' : state.stepSolved
    ? `<div class="practice-final-feedback is-good" role="status" aria-live="polite"><b>Checkpoint ${state.stepIndex + 1} đạt.</b><span>${escape(step.explanation)}</span></div>`
    : `<div class="practice-final-feedback is-error" role="status" aria-live="polite"><b>Chưa đúng · lượt ${state.stepAttempts}</b><span>Theo dõi lại trạng thái hiện tại rồi thử lựa chọn khác.</span></div>`;
  const nextAction = state.stepSolved && !state.solved
    ? '<button type="button" class="primary-button practice-final-next" data-practice-final-next>Bước tiếp theo →</button>' : '';
  return `<section class="bidir-step-five practice-final-challenge">
    <header class="practice-final-heading"><div><span class="section-kicker">THỬ THÁCH CHỐT · DỮ LIỆU MỚI</span><h4>${escape(step.question)}</h4></div><span class="practice-final-badge">Checkpoint ${state.stepIndex + 1}/${challenge.steps.length}</span></header>
    <div class="practice-final-progress" role="progressbar" aria-label="Tiến độ thử thách" aria-valuemin="0" aria-valuemax="${challenge.steps.length}" aria-valuenow="${completeSteps}"><span>${completeSteps}/${challenge.steps.length} checkpoint</span><div><i style="width:${progress}%"></i></div></div>
    <div class="practice-final-input"><small>${escape(challenge.inputLabel)}</small><code>${escape(challenge.input)}</code></div>
    <div class="practice-final-choices" role="group" aria-label="Chọn bước xử lý" data-practice-final-id="${escape(lessonId)}">${step.choices.map((choice, index) => {
      const selected = state.selectedIndex === index;
      const choiceState = selected && state.stepSolved ? 'is-correct' : selected && !state.stepSolved ? 'is-wrong' : '';
      return `<button type="button" class="practice-final-choice ${choiceState}" data-practice-final-choice data-practice-final-challenge="${escape(lessonId)}" data-practice-final-index="${index}" aria-pressed="${selected}" ${state.stepSolved ? 'disabled' : ''}><span>${String.fromCharCode(65 + index)}</span><b>${escape(choice)}</b></button>`;
    }).join('')}</div>
    ${status}${nextAction}
    <footer class="practice-final-footer"><span>${state.solved ? `Đã qua ${challenge.steps.length} checkpoint · ${state.attempts} lượt chọn.` : state.stepSolved ? `Checkpoint ${state.stepIndex + 1}/${challenge.steps.length} đã xác nhận.` : state.attempts ? `${state.stepAttempts} lượt ở checkpoint này · không trừ điểm.` : 'Mỗi bước đúng sẽ mở checkpoint tiếp theo.'}</span><button type="button" class="primary-button" data-${actionPrefix}-action="finish" ${state.solved ? '' : 'disabled'}>Hoàn thành →</button></footer>
  </section>`;
}

function renderPracticeFinalCompletion(session, lessonId, escape, actionPrefix) {
  const challenge = PRACTICE_FINAL_CHALLENGES[lessonId];
  const state = practiceFinalChallengeState(session);
  const tested = session.assessment.testResults instanceof Map ? [...session.assessment.testResults.values()] : [];
  const passed = tested.filter(result => result.pass).length;
  const resultLine = `${challenge.input} → ${challenge.result}`;
  return `<section class="bidir-completion practice-final-completion"><div class="bidir-completion-mark">✓</div><span class="section-kicker">THỬ THÁCH ĐÃ XÁC NHẬN</span><h3 tabindex="-1">${escape(challenge.title)} · xong!</h3><p>${escape(challenge.steps[challenge.steps.length - 1].explanation)}</p>
    <div class="practice-final-answer"><small>Đầu ra cuối · ${challenge.steps.length} checkpoint</small><b>${escape(resultLine)}</b></div>
    <div class="bidir-completion-stats"><span><small>Checkpoint</small><b>${challenge.steps.length}/${challenge.steps.length}</b></span><span><small>Lượt chọn</small><b>${state.attempts}</b></span><span><small>Ca đạt ở giai đoạn 4</small><b>${passed}/${tested.length}</b></span></div>
    <div class="bidir-action-row"><button class="primary-button" type="button" data-${actionPrefix}-action="restart">Chơi lại bài →</button><button class="small-button" type="button" data-${actionPrefix}-action="back-setup">Chọn bài khác</button></div>
  </section>`;
}

document.addEventListener('click', event => {
  const choiceButton = event.target.closest('[data-practice-final-choice]');
  const nextButton = event.target.closest('[data-practice-final-next]');
  if ((!choiceButton && !nextButton) || !activePracticeFinalChallenge) return;
  const active = activePracticeFinalChallenge;
  if (active.session.progress.stage !== 4 || active.session.progress.completed) return;
  const challenge = PRACTICE_FINAL_CHALLENGES[active.lessonId];
  const state = practiceFinalChallengeState(active.session);
  if (nextButton) {
    if (!state.stepSolved || state.solved || state.stepIndex >= challenge.steps.length - 1) return;
    state.stepIndex += 1;
    state.stepAttempts = 0;
    state.selectedIndex = null;
    state.stepSolved = false;
    event.preventDefault();
    active.renderSession();
    return;
  }
  if (choiceButton.dataset.practiceFinalChallenge !== active.lessonId || state.stepSolved) return;
  const step = challenge.steps[state.stepIndex];
  const index = Number(choiceButton.dataset.practiceFinalIndex);
  if (!Number.isInteger(index) || index < 0 || index >= step.choices.length) return;
  state.selectedIndex = index;
  state.attempts += 1;
  state.stepAttempts += 1;
  state.stepSolved = index === step.correctIndex;
  state.solved = state.stepSolved && state.stepIndex === challenge.steps.length - 1;
  event.preventDefault();
  active.renderSession();
});
