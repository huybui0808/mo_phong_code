const REVERSE_ARRAY_PRACTICE_STAGE_NAMES = Object.freeze(['Ghép code', 'Chọn nhánh', 'Tự đổi cặp', 'Sửa & test', 'Thử thách']);
const REVERSE_ARRAY_PRACTICE_STAGE_INTROS = [
  ['Giai đoạn 1 · Ghép chương trình', 'Ghép các mảnh code vào vị trí còn trống để hoàn thiện chương trình.'],
  ['Giai đoạn 2 · Chọn nhánh', 'Theo trace, quyết định vòng while sẽ đổi cặp đầu mút hay dừng.'],
  ['Giai đoạn 3 · Tự đổi cặp', 'Dùng hai con trỏ để đảo một mảng mới bằng thao tác trực tiếp.'],
  ['Giai đoạn 4 · Sửa lỗi và kiểm thử', 'Sửa hai dòng trong toàn bộ chương trình rồi chạy tám ca dữ liệu.'],
  ['Giai đoạn 5 · Thử thách', 'Chạy dữ liệu mới qua từng checkpoint; sai được thử lại, chỉ hoàn tất sau bước cuối.'],
];

function reverseArrayPracticeEscape(value) { return escapeHtml(String(value ?? '')); }

function renderReverseArrayTemplateLine(line, feedback) {
  return line.split(/(\{\{[\w-]+\}\})/g).map(part => {
    const match = part.match(/^\{\{([\w-]+)\}\}$/);
    if (!match) return highlightBidirCodeText(part);
    const id = match[1];
    const position = REVERSE_ARRAY_PRACTICE_FILL_SLOTS.findIndex(slot => slot.id === id) + 1;
    const piece = REVERSE_ARRAY_PRACTICE_FILL_BANK.find(item => item.id === reverseArrayPracticeSession.program.fill[id]);
    const state = feedback[id] === true ? 'is-correct' : feedback[id] === false ? 'is-wrong' : '';
    const label = piece ? `Vị trí ghép ${position}: ${reverseArrayPracticeEscape(piece.text)}` : `Vị trí ghép ${position}, đang trống`;
    return `<button type="button" class="bidir-code-slot ${piece ? 'is-filled' : 'is-empty'} ${state}" data-reverse-array-action="slot" data-slot="${id}" aria-label="${label}" title="Vị trí trống">${piece ? reverseArrayPracticeEscape(piece.text) : '<span class="bidir-slot-placeholder" aria-hidden="true">＋</span>'}${piece ? `<span class="bidir-slot-clear" data-reverse-array-action="clear-slot" data-slot="${id}" aria-label="Xóa mảnh khỏi vị trí ghép ${position}">×</span>` : ''}</button>`;
  }).join('');
}

function renderReverseArrayStageOne() {
  const session = reverseArrayPracticeSession;
  const state = session.interaction, feedback = state.fillFeedback;
  const source = buildReverseArrayPracticeTemplate(session.program.values);
  const total = Object.keys(session.program.fill).length, isDone = session.progress.completedStages[0];
  const title = state.fillReviewVisible ? state.fillError ? 'Cần ghép lại' : 'Chương trình đã nối' : 'Kết quả sẽ hiện sau khi ghép đủ';
  const message = state.fillReviewVisible ? state.fillMessage : 'Hoàn thiện các vị trí trống trong phần xử lý mảng.';
  const action = state.fillReviewVisible ? `<button class="${isDone ? 'primary-button' : 'small-button'}" type="button" data-reverse-array-action="${isDone ? 'next-stage' : 'retry-fill'}">${isDone ? 'Sang giai đoạn 2 →' : 'Đặt lại mảnh sai'}</button>` : '';
  return `<section class="bidir-step-one practice-reverse-array-step-one">
    <div class="bidir-code-card bidir-code-card-primary"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>reverse-array.cpp</b></span><span class="bidir-editor-mode">C++17 · toàn bộ chương trình</span><small>${total}/${REVERSE_ARRAY_PRACTICE_FILL_SLOTS.length} mảnh</small></div>
      <div class="bidir-fill-code" role="group" tabindex="0" aria-label="Toàn bộ chương trình đảo mảng; vị trí ghép chỉ nằm trong phần xử lý hai đầu mảng">${source.map((line, index) => `<div class="bidir-code-line${line.includes('{{') ? ' is-fill-target' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${renderReverseArrayTemplateLine(line, feedback)}</code></div>`).join('')}</div>
    </div>
    <aside class="bidir-fill-bank-card ${state.fillReviewVisible ? 'is-flipped' : ''}"><div class="bidir-bank-inner">
      <div class="bidir-fill-front" ${state.fillReviewVisible ? 'inert' : ''}><div class="bidir-card-heading"><span><b>Mảnh code</b></span><small>${REVERSE_ARRAY_PRACTICE_FILL_BANK.length} lựa chọn</small></div>
        <div class="bidir-fragment-bank" role="group" aria-label="Ngân hàng mảnh code">${REVERSE_ARRAY_PRACTICE_FILL_BANK.map(piece => {
          const used = Object.values(session.program.fill).includes(piece.id);
          return `<button type="button" class="bidir-fragment ${state.selectedPiece === piece.id ? 'is-selected' : ''} ${used ? 'is-used' : ''}" data-reverse-array-action="piece" data-piece="${piece.id}" aria-label="${reverseArrayPracticeEscape(piece.text)}" ${used ? 'disabled' : ''}><span class="bidir-drag-grip" aria-hidden="true">⠿</span><code>${reverseArrayPracticeEscape(piece.text)}</code></button>`;
        }).join('')}</div>
        <div class="bidir-action-row"><span class="bidir-inline-status">Kéo mảnh vào code hoặc chọn mảnh rồi chọn ô.</span><span>${total}/${REVERSE_ARRAY_PRACTICE_FILL_SLOTS.length} mảnh đã đặt</span></div>
      </div><div class="bidir-fill-back ${state.fillReviewVisible ? (state.fillError ? 'is-error' : 'is-success') : ''}" ${state.fillReviewVisible ? 'role="status" aria-live="polite"' : 'inert aria-hidden="true"'}><span class="bidir-result-symbol">${state.fillReviewVisible ? state.fillError ? '!' : '✓' : '·'}</span><b>${title}</b><p>${reverseArrayPracticeEscape(message)}</p>${action}</div>
    </div></aside>
  </section>`;
}

function renderReverseArrayValues(values, { left = -1, right = -1, selected = [], done = false } = {}) {
  return `<div class="bidir-array practice-reverse-array-values" style="--bidir-count:${values.length}">${values.map((value, index) => {
    const classes = ['bidir-cell', index === left ? 'is-left' : '', index === right ? 'is-right' : '', selected.includes(index) ? 'is-picked' : ''].filter(Boolean).join(' ');
    const marker = index === left ? 'L' : index === right ? 'R' : '';
    const label = `${marker ? `con trỏ ${marker}, ` : ''}a[${index}] bằng ${value}`;
    return `<button type="button" class="${classes}" data-reverse-array-action="cell" data-index="${index}" aria-label="${reverseArrayPracticeEscape(label)}" ${done ? 'disabled' : ''}><b>${value}</b><small>a[${index}]${marker ? `<i>${marker}</i>` : ''}</small></button>`;
  }).join('')}</div>`;
}

function renderReverseArrayCodeRail(source, activeLine, label, status) {
  return `<aside class="bidir-code-rail"><div class="bidir-card-heading"><span><i>02</i><b>${label}</b></span><small>${status}</small></div><div class="bidir-code-list">${source.map((line, index) => `<div class="bidir-code-rail-line ${index === activeLine ? 'is-active' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`).join('')}</div></aside>`;
}

function renderReverseArrayStageTwo() {
  const session = reverseArrayPracticeSession, state = session.interaction;
  const frame = session.execution.conditionEvents[state.branchIndex];
  const correctAction = frame.condition ? 'swap' : 'stop';
  const options = [['swap', 'Đổi cặp đầu mút'], ['stop', 'Dừng vòng lặp']];
  return `<section class="bidir-trace-workspace practice-reverse-array-step-two"><div class="bidir-trace-main"><article class="bidir-checkpoint practice-reverse-array-question"><div class="bidir-card-heading"><span><i>01</i><b>Kiểm tra while ${state.branchIndex + 1}/${session.execution.conditionEvents.length}</b></span><small>left = ${frame.left} · right = ${frame.right}</small></div>
    ${renderReverseArrayValues(frame.values, { left: frame.left, right: frame.right })}<h4>while (left &lt; right)</h4><p>Với hai chỉ số đang đứng ở đâu, nhánh kế tiếp sẽ làm gì?</p>
    <div class="bidir-choice-grid">${options.map(([value, label]) => `<button type="button" class="small-button" data-reverse-array-action="branch" data-choice="${value}" ${state.branchSolved ? 'disabled' : ''}>${label}</button>`).join('')}</div>
    ${state.branchResult ? `<div class="bidir-feedback ${state.branchResult.good ? 'is-good' : 'is-error'}" role="status"><b>${state.branchResult.good ? 'Nhánh đúng' : 'Thử lại'}</b><span>${reverseArrayPracticeEscape(state.branchResult.message)}</span></div>` : ''}
    ${state.branchSolved ? `<button type="button" class="primary-button" data-reverse-array-action="branch-next">${state.branchIndex === session.execution.conditionEvents.length - 1 ? 'Tự thao tác trên mảng mới →' : 'Xem lần kiểm tra tiếp →'}</button>` : ''}
    <p class="reverse-array-practice-note">Trace lấy từ chương trình vừa ghép với mảng [${session.program.values.join(', ')}].</p></article></div>
    ${renderReverseArrayCodeRail(session.execution.result.source, frame.line, 'Dòng C++ tương ứng', correctAction === 'swap' ? 'đang xét điều kiện' : 'điều kiện sai')}</section>`;
}

function renderReverseArrayStageThree() {
  const session = reverseArrayPracticeSession, action = session.interaction.action;
  const selected = action.selectedIndices;
  const activeLine = action.done ? session.execution.challenge.parsed.lines.output : session.execution.challenge.parsed.lines.swap;
  const prompt = action.done ? `Mảng đã được đảo thành [${action.values.join(', ')}].` : `Chọn ô L (a[${action.left}]) và ô R (a[${action.right}]), rồi đổi hai ô.`;
  return `<section class="bidir-step-three practice-reverse-array-step-three"><div class="bidir-action-array"><div class="bidir-card-heading"><span><i>01</i><b>Tự đảo mảng mới</b></span><small>${action.done ? 'hoàn tất' : `lượt đổi ${action.swaps + 1}`}</small></div>
    <div class="reverse-array-pointer-state"><span>left <b>${action.done ? 'xong' : action.left}</b></span><span>right <b>${action.done ? 'xong' : action.right}</b></span><span>đã đổi <b>${action.swaps}</b></span></div>
    ${renderReverseArrayValues(action.values, { left: action.done ? -1 : action.left, right: action.done ? -1 : action.right, selected, done: action.done })}
    <p class="bidir-action-instruction">${reverseArrayPracticeEscape(prompt)}</p>
    ${!action.done ? `<button type="button" class="primary-button" data-reverse-array-action="swap-selected" ${selected.length === 2 ? '' : 'disabled'}>${selected.length === 2 ? 'Đổi hai ô đã chọn' : 'Chọn hai ô đầu mút'}</button>` : ''}
    ${action.feedback ? `<div class="bidir-feedback ${action.feedback.good ? 'is-good' : 'is-error'}" role="status"><b>${reverseArrayPracticeEscape(action.feedback.title)}</b><span>${reverseArrayPracticeEscape(action.feedback.message)}</span></div>` : ''}
    ${action.done ? '<button type="button" class="primary-button" data-reverse-array-action="next-stage">Sang giai đoạn 4 →</button>' : ''}
  </div>${renderReverseArrayCodeRail(session.execution.challenge.source, activeLine, 'Dòng đang thực hiện', action.done ? 'đã đảo xong' : 'đổi hai ô')}</section>`;
}

function renderReverseArrayStageFour() {
  const session = reverseArrayPracticeSession, assessment = session.assessment;
  const editable = new Set(assessment.repairLineIndices);
  const passed = [...assessment.testResults.values()].filter(result => result.pass).length;
  return `<section class="bidir-step-four practice-reverse-array-step-four"><div class="bidir-repair-card"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>reverse-array.cpp</b></span><span class="bidir-editor-mode">Toàn bộ chương trình · 2 dòng cần sửa</span><small>${Object.values(assessment.repairConfirmedLines).filter(Boolean).length}/2 đúng</small></div>
    <p class="practice-reverse-array-scroll-hint">↔ Trên màn nhỏ, vuốt ngang để xem hết dòng code.</p>
    <div class="bidir-repair-editor" role="group" tabindex="0" aria-label="Chương trình đảo mảng đầy đủ; cuộn ngang để xem hết dòng dài">${assessment.repairSource.map((line, index) => {
      if (!editable.has(index)) return `<div class="bidir-repair-code-line"><span>${String(index + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`;
      const confirmed = assessment.repairConfirmedLines[index] === true;
      const wrong = assessment.repairConfirmedLines[index] === false;
      const indent = line.match(/^ */)[0].length;
      return `<div class="bidir-repair-code-line is-editing ${confirmed ? 'is-confirmed' : ''} ${wrong ? 'is-wrong' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code><span class="practice-reverse-array-code-indent" style="width:${indent}ch" aria-hidden="true"></span><input type="text" spellcheck="false" data-reverse-array-repair-line="${index}" value="${reverseArrayPracticeEscape(assessment.repairLineValues[index] ?? line.trim())}" aria-label="Sửa dòng ${index + 1}" /></code></div>`;
    }).join('')}</div>
    ${assessment.repairFeedback ? `<div class="bidir-feedback ${assessment.repairError ? 'is-error' : 'is-good'}" role="status"><b>${Object.values(assessment.repairConfirmedLines).filter(Boolean).length}/2 dòng đúng</b><span>${reverseArrayPracticeEscape(assessment.repairFeedback)}</span></div>` : ''}
    <div class="bidir-action-row"><span class="bidir-inline-status">Khôi phục đúng hai chỉ số và cặp được đưa vào swap.</span><button type="button" class="primary-button" data-reverse-array-action="check-repair">Kiểm tra hai dòng</button></div>
  </div><aside class="bidir-test-card"><div class="bidir-card-heading"><span><i>02</i><b>Chạy bộ kiểm thử</b></span><small>${assessment.testResults.size}/${REVERSE_ARRAY_PRACTICE_TEST_CASES.length} ca đã chạy</small></div><p>Thử mảng lẻ, chẵn, một phần tử, số âm và giá trị trùng.</p>
    <div class="bidir-test-result-list">${REVERSE_ARRAY_PRACTICE_TEST_CASES.map(test => { const result = assessment.testResults.get(test.id); return `<article class="bidir-test-result ${result && !result.pass ? 'is-fail' : ''}"><b>${reverseArrayPracticeEscape(test.name)}</b><span>${result ? result.pass ? 'Đạt' : 'Chưa đạt' : 'Chưa chạy'}</span><p>[${test.values.join(', ')}]</p>${result ? `<small>${result.actual ? `[${result.actual.join(', ')}]` : result.error} · cần [${test.expected.join(', ')}]</small>` : ''}</article>`; }).join('')}</div>
    ${assessment.testMessage ? `<div class="bidir-feedback ${assessment.testError ? 'is-error' : 'is-good'}" role="status"><b>${passed}/${REVERSE_ARRAY_PRACTICE_TEST_CASES.length} ca đạt</b><span>${reverseArrayPracticeEscape(assessment.testMessage)}</span></div>` : ''}
    <div class="bidir-action-row"><button type="button" class="primary-button" data-reverse-array-action="run-tests" ${assessment.repairValid ? '' : 'disabled'}>Chạy ${REVERSE_ARRAY_PRACTICE_TEST_CASES.length} ca test</button>${assessment.testResults.size === REVERSE_ARRAY_PRACTICE_TEST_CASES.length && passed === REVERSE_ARRAY_PRACTICE_TEST_CASES.length ? '<button type="button" class="primary-button" data-reverse-array-action="next-stage">Sang thử thách →</button>' : ''}</div>
  </aside></section>`;
}

function renderReverseArrayStageFive() {
  return renderPracticeFinalChallenge('reverse-array', reverseArrayPracticeSession, reverseArrayPracticeEscape, renderReverseArrayPractice, 'reverse-array');
}

function renderReverseArrayCompletion() {
  return renderPracticeFinalCompletion(reverseArrayPracticeSession, 'reverse-array', reverseArrayPracticeEscape, 'reverse-array');
}

function renderReverseArrayPractice() {
  const session = reverseArrayPracticeSession;
  if (!session) return;
  const stage = session.progress.stage, completed = session.progress.completed;
  $('#bidir-session-title').textContent = 'Đảo ngược mảng';
  $('#bidir-session-title').previousElementSibling.textContent = 'BÀI THỰC HÀNH THEO MẪU · MẢNG';
  $('#bidir-session-title').nextElementSibling.textContent = 'Ghép chương trình, xử lý hai đầu và kiểm thử dữ liệu.';
  $('#bidir-stage-kicker').textContent = completed ? 'ĐÃ HOÀN THÀNH' : REVERSE_ARRAY_PRACTICE_STAGE_INTROS[stage][0];
  $('#bidir-stage-description').textContent = completed ? 'Năm giai đoạn đã hoàn tất.' : REVERSE_ARRAY_PRACTICE_STAGE_INTROS[stage][1];
  $('#bidir-progress-label').textContent = completed ? 'Đã hoàn thành 5/5 giai đoạn' : `Giai đoạn ${stage + 1}/5 · ${REVERSE_ARRAY_PRACTICE_STAGE_NAMES[stage]}`;
  const percent = completed ? 100 : Math.max(stage * 20, session.progress.completedStages.filter(Boolean).length * 20);
  $('#bidir-progress-percent').textContent = `${percent}%`;
  $('#bidir-progress-fill').style.width = `${percent}%`;
  $('#bidir-stage-track').innerHTML = REVERSE_ARRAY_PRACTICE_STAGE_NAMES.map((name, index) => {
    const done = session.progress.completedStages[index], current = index === stage && !completed;
    return `<li class="${done ? 'is-complete' : current ? 'is-active' : ''}" ${current ? 'aria-current="step"' : ''}><span>${done ? '✓' : index + 1}</span><small>${reverseArrayPracticeEscape(name)}</small></li>`;
  }).join('');
  const pill = document.querySelector('.practice-reverse-array-session .bidir-data-pill');
  const values = stage === 2 ? REVERSE_ARRAY_PRACTICE_CHALLENGE_VALUES : session.program.values;
  if (pill) pill.textContent = `MẢNG · ${values.join(', ')}${stage === 2 ? ' · thử thách' : ''}`;
  const renderers = [renderReverseArrayStageOne, renderReverseArrayStageTwo, renderReverseArrayStageThree, renderReverseArrayStageFour, renderReverseArrayStageFive];
  $('#bidir-stage-content').innerHTML = completed ? renderReverseArrayCompletion() : renderers[stage]();
}
