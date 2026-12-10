const TWO_SUM_PRACTICE_STAGE_NAMES = ['Ghép code', 'Chọn nhánh', 'Dịch con trỏ', 'Sửa & test', 'Thử thách'];
const TWO_SUM_PRACTICE_STAGE_INTROS = [
  ['Giai đoạn 1 · Ghép chương trình', 'Ghép các mảnh code vào vị trí còn trống để hoàn thiện chương trình.'],
  ['Giai đoạn 2 · Chọn nhánh thật', 'Theo ba quyết định lấy từ trace của dãy mẫu.'],
  ['Giai đoạn 3 · Tự dịch hai con trỏ', 'Chọn hai đầu, dự đoán tổng rồi tự chọn hướng dịch.'],
  ['Giai đoạn 4 · Sửa lỗi và kiểm thử', 'Sửa hai dòng trong chương trình đầy đủ rồi chạy tám ca.'],
  ['Giai đoạn 5 · Thử thách', 'Chạy dữ liệu mới qua từng checkpoint; sai được thử lại, chỉ hoàn tất sau bước cuối.'],
];

function twoSumPracticeEscape(value) { return escapeHtml(String(value ?? '')); }

function renderTwoSumTemplateLine(line, feedback) {
  return line.split(/(\{\{[\w-]+\}\})/g).map(part => {
    const match = part.match(/^\{\{([\w-]+)\}\}$/);
    if (!match) return highlightBidirCodeText(part);
    const id = match[1];
    const slotIndex = TWO_SUM_PRACTICE_FILL_SLOTS.findIndex(slot => slot.id === id) + 1;
    const pieceId = twoSumPracticeSession.program.fill[id];
    const piece = TWO_SUM_PRACTICE_FILL_BANK.find(item => item.id === pieceId);
    const state = feedback[id] === true ? 'is-correct' : feedback[id] === false ? 'is-wrong' : '';
    const label = piece ? `Vị trí ghép ${slotIndex}: ${twoSumPracticeEscape(piece.text)}` : `Vị trí ghép ${slotIndex}, đang trống`;
    return `<button type="button" class="bidir-code-slot ${piece ? 'is-filled' : 'is-empty'} ${state}" data-two-sum-action="slot" data-slot="${id}" aria-label="${label}" title="Vị trí trống">${piece ? twoSumPracticeEscape(piece.text) : '<span class="bidir-slot-placeholder" aria-hidden="true">＋</span>'}${piece ? `<span class="bidir-slot-clear" data-two-sum-action="clear-slot" data-slot="${id}" aria-label="Xóa mảnh khỏi vị trí ghép ${slotIndex}">×</span>` : ''}</button>`;
  }).join('');
}

function renderTwoSumStageOne() {
  const session = twoSumPracticeSession;
  const reviewed = session.interaction.fillReviewVisible;
  const resultTitle = reviewed ? session.interaction.fillError ? 'Cần ghép lại' : 'Đã ghép đúng chương trình' : 'Kết quả sẽ hiện sau khi ghép đủ';
  const resultMessage = reviewed ? session.interaction.fillMessage : 'Ghép các mảnh vào ô trống để tự kiểm tra chương trình.';
  const resultAction = reviewed ? `<button class="${session.progress.completedStages[0] ? 'primary-button' : 'small-button'}" type="button" data-two-sum-action="${session.progress.completedStages[0] ? 'next-stage' : 'retry-fill'}">${session.progress.completedStages[0] ? 'Sang giai đoạn 2 →' : 'Đặt lại mảnh sai'}</button>` : '';
  const source = buildTwoSumPracticeTemplate(session.program.values, session.program.target);
  return `<section class="bidir-step-one practice-two-sum-step-one"><div class="bidir-code-card bidir-code-card-primary"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>two-sum.cpp</b></span><span class="bidir-editor-mode">C++17 · toàn bộ chương trình</span><small>${Object.keys(session.program.fill).length}/${TWO_SUM_PRACTICE_FILL_SLOTS.length} mảnh</small></div><div class="bidir-fill-code" role="group" aria-label="Toàn bộ chương trình Two Sum; các ô ghép chỉ nằm trong phần hai con trỏ">${source.map((line, index) => `<div class="bidir-code-line${line.includes('{{') ? ' is-fill-target' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${renderTwoSumTemplateLine(line, session.interaction.fillFeedback)}</code></div>`).join('')}</div></div>
    <aside class="bidir-fill-bank-card ${reviewed ? 'is-flipped' : ''}"><div class="bidir-bank-inner"><div class="bidir-fill-front" ${reviewed ? 'inert' : ''}><div class="bidir-card-heading"><span><b>Mảnh code</b></span><small>${TWO_SUM_PRACTICE_FILL_BANK.length} lựa chọn</small></div><div class="bidir-fragment-bank" role="group" aria-label="Ngân hàng mảnh code">${TWO_SUM_PRACTICE_FILL_BANK.map(piece => { const used = Object.values(session.program.fill).includes(piece.id); return `<button type="button" class="bidir-fragment ${session.interaction.selectedPiece === piece.id ? 'is-selected' : ''} ${used ? 'is-used' : ''}" data-two-sum-action="piece" data-piece="${piece.id}" aria-label="${twoSumPracticeEscape(piece.text)}" ${used ? 'disabled' : ''}><span class="bidir-drag-grip" aria-hidden="true">⠿</span><code>${twoSumPracticeEscape(piece.text)}</code></button>`; }).join('')}</div><div class="bidir-action-row"><span class="bidir-inline-status">Kéo mảnh vào code hoặc chọn mảnh rồi chọn ô.</span><span>${Object.keys(session.program.fill).length}/${TWO_SUM_PRACTICE_FILL_SLOTS.length} mảnh đã đặt</span></div></div><div class="bidir-fill-back ${reviewed ? session.interaction.fillError ? 'is-error' : 'is-success' : ''}" ${reviewed ? 'role="status" aria-live="polite"' : 'inert aria-hidden="true"'}><span class="bidir-result-symbol">${reviewed ? session.interaction.fillError ? '↺' : '✓' : '·'}</span><b>${twoSumPracticeEscape(resultTitle)}</b><p>${twoSumPracticeEscape(resultMessage)}</p>${resultAction}</div></div></aside></section>`;
}

function renderTwoSumArray(values, { left = -1, right = -1, selectedLeft = -1, selectedRight = -1, eliminated = [], result = [], interactive = false } = {}) {
  const removed = new Set(eliminated), found = new Set(result);
  return `<div class="bidir-array practice-two-sum-array" style="--bidir-count:${values.length}">${values.map((value, index) => {
    const classes = ['bidir-cell', index === left ? 'is-left' : '', index === right ? 'is-right' : '', index === selectedLeft || index === selectedRight ? 'is-picked' : '', removed.has(index) ? 'is-outside' : '', found.has(index) ? 'is-found' : ''].filter(Boolean).join(' ');
    const position = [index === left ? 'left' : '', index === right ? 'right' : ''].filter(Boolean).join(' và ');
    const label = `${position ? `${position}, ` : ''}a[${index}] bằng ${value}`;
    return interactive
      ? `<button type="button" class="${classes}" data-two-sum-action="array-cell" data-index="${index}" aria-label="${twoSumPracticeEscape(label)}"><b>${value}</b><small>a[${index}]</small></button>`
      : `<div class="${classes}" aria-label="${twoSumPracticeEscape(label)}"><b>${value}</b><small>a[${index}]</small></div>`;
  }).join('')}</div>`;
}

function renderTwoSumCodeRail(source, activeLine, label, status) {
  return `<aside class="bidir-code-rail"><div class="bidir-card-heading"><span><i>02</i><b>${label}</b></span><small>${status}</small></div><div class="bidir-code-list">${source.map((line, index) => `<div class="bidir-code-rail-line ${index === activeLine ? 'is-active' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`).join('')}</div></aside>`;
}

function renderTwoSumStageTwo() {
  const session = twoSumPracticeSession, state = session.interaction;
  const event = session.execution.result.comparisons[state.branchIndex];
  const choices = [['left', 'Tăng left →'], ['right', '← Giảm right'], ['found', 'Lưu cặp và dừng']];
  return `<section class="bidir-trace-workspace practice-two-sum-step-two"><div class="bidir-trace-main"><article class="bidir-checkpoint practice-two-sum-question"><div class="bidir-card-heading"><span><i>01</i><b>Quyết định ${state.branchIndex + 1}/${session.execution.result.comparisons.length}</b></span><small>target = ${event.target}</small></div>${renderTwoSumArray(session.program.values, { left: event.left, right: event.right })}<div class="two-sum-equation"><b>${event.sum}</b><span>so với</span><b>target ${event.target}</b></div><p>Chọn nhánh sẽ chạy sau khi so sánh hai đầu dãy.</p><div class="bidir-choice-grid">${choices.map(([value, label]) => `<button type="button" class="small-button" data-two-sum-action="branch" data-choice="${value}" ${state.branchSolved ? 'disabled' : ''}>${label}</button>`).join('')}</div>${state.branchResult ? `<div class="bidir-feedback ${state.branchResult.good ? 'is-good' : 'is-error'}" role="status"><b>${state.branchResult.good ? 'Đúng nhánh' : 'Thử lại'}</b><span>${twoSumPracticeEscape(state.branchResult.message)}</span></div>` : ''}${state.branchSolved ? `<button type="button" class="primary-button" data-two-sum-action="branch-next">${state.branchIndex === session.execution.result.comparisons.length - 1 ? 'Tự thao tác trên dãy mới →' : 'Quyết định tiếp →'}</button>` : ''}</article></div>${renderTwoSumCodeRail(session.execution.result.source, event.line, 'Dòng C++ tương ứng', event.choice === 'found' ? 'đã tìm thấy' : 'đang chọn hướng')}</section>`;
}

function renderTwoSumStageThree() {
  const session = twoSumPracticeSession, action = session.interaction.action;
  const expected = session.execution.challenge.comparisons[action.comparisonIndex];
  const activeLine = action.done ? session.execution.challenge.parsed.lines.notFound
    : action.step === 'predict' ? session.execution.challenge.parsed.lines.sum
      : action.step === 'branch' ? expected?.line ?? session.execution.challenge.parsed.lines.less
        : session.execution.challenge.parsed.lines.loop;
  const prompt = action.done ? `Đã tìm cặp (${action.resultIndices[0]}, ${action.resultIndices[1]}) · (${action.values[action.resultIndices[0]]}, ${action.values[action.resultIndices[1]]}).`
    : action.step === 'select' ? `Chọn hai đầu đang được trỏ: a[${action.left}] và a[${action.right}].`
      : action.step === 'predict' ? `Bạn đã chọn hai đầu. Dự đoán tổng rồi kiểm tra trước khi dịch con trỏ.`
        : `Tổng ${action.sum} ${action.sum < action.target ? '<' : action.sum > action.target ? '>' : '='} target ${action.target}. Chọn thao tác tiếp theo.`;
  return `<section class="bidir-step-three practice-two-sum-step-three"><div class="bidir-action-array"><div class="bidir-card-heading"><span><i>01</i><b>Thử thách mới</b></span><small>${action.done ? 'đã tìm thấy' : `lượt ${action.comparisonIndex + 1}/${session.execution.challenge.comparisons.length}`}</small></div><div class="two-sum-direct-target"><span>MỤC TIÊU</span><b>${action.target}</b><span>left = ${action.left} · right = ${action.right}</span></div>${renderTwoSumArray(action.values, { left: action.left, right: action.right, selectedLeft: action.selectedLeft, selectedRight: action.selectedRight, eliminated: action.eliminated, result: action.resultIndices || [], interactive: !action.done && action.step === 'select' })}<p class="bidir-action-instruction">${twoSumPracticeEscape(prompt)}</p>
    ${action.step === 'predict' ? `<div class="two-sum-prediction"><label for="two-sum-prediction">Tổng dự đoán</label><input id="two-sum-prediction" type="number" inputmode="numeric" data-two-sum-prediction value="${twoSumPracticeEscape(action.prediction)}" placeholder="Nhập tổng hai số"><button type="button" class="primary-button" data-two-sum-action="check-prediction">Kiểm tra tổng</button></div>` : ''}
    ${action.step === 'branch' ? `<div class="bidir-choice-grid two-sum-direct-choices"><button type="button" class="small-button" data-two-sum-action="direct-branch" data-choice="left">Tăng left →</button><button type="button" class="small-button" data-two-sum-action="direct-branch" data-choice="right">← Giảm right</button><button type="button" class="small-button" data-two-sum-action="direct-branch" data-choice="found">Lưu cặp</button></div>` : ''}
    ${action.feedback ? `<div class="bidir-feedback ${action.feedback.good ? 'is-good' : 'is-error'}" role="status"><b>${twoSumPracticeEscape(action.feedback.title)}</b><span>${twoSumPracticeEscape(action.feedback.message)}</span></div>` : ''}${action.done ? '<button type="button" class="primary-button" data-two-sum-action="next-stage">Sang giai đoạn 4 →</button>' : ''}</div>${renderTwoSumCodeRail(session.execution.challenge.source, activeLine, 'Dòng đang thực hiện', action.done ? 'đã lưu kết quả' : 'đang xét hai đầu')}</section>`;
}

function renderTwoSumStageFour() {
  const assessment = twoSumPracticeSession.assessment, editable = new Set(assessment.repairLineIndices);
  const passed = [...assessment.testResults.values()].filter(result => result.pass).length;
  return `<section class="bidir-step-four practice-two-sum-step-four"><div class="bidir-repair-card"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>two-sum.cpp</b></span><span class="bidir-editor-mode">Toàn bộ chương trình · 2 dòng cần sửa</span><small>${Object.values(assessment.repairConfirmedLines).filter(Boolean).length}/2 đúng</small></div><div class="bidir-repair-editor" role="group" aria-label="Chương trình Two Sum đầy đủ">${assessment.repairSource.map((line, index) => { if (!editable.has(index)) return `<div class="bidir-repair-code-line"><span>${String(index + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`; const confirmed = assessment.repairConfirmedLines[index] === true, indent = line.match(/^ */)[0].length; return `<div class="bidir-repair-code-line is-editing ${confirmed ? 'is-confirmed' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code><span class="two-sum-code-indent" style="width:${indent}ch" aria-hidden="true"></span><input type="text" spellcheck="false" data-two-sum-repair-line="${index}" value="${twoSumPracticeEscape(assessment.repairLineValues[index] ?? line.trim())}" aria-label="Sửa dòng ${index + 1}" /></code></div>`; }).join('')}</div>${assessment.repairFeedback ? `<div class="bidir-feedback ${assessment.repairError ? 'is-error' : 'is-good'}" role="status"><b>${Object.values(assessment.repairConfirmedLines).filter(Boolean).length}/2 dòng đúng</b><span>${twoSumPracticeEscape(assessment.repairFeedback)}</span></div>` : ''}<div class="bidir-action-row"><span class="bidir-inline-status">Đưa left và right về đúng hai đầu của dãy đã sắp.</span><button type="button" class="primary-button" data-two-sum-action="check-repair">Kiểm tra hai dòng</button></div></div>
    <aside class="bidir-test-card"><div class="bidir-card-heading"><span><i>02</i><b>Chạy bộ kiểm thử</b></span><small>${assessment.testResults.size}/${TWO_SUM_PRACTICE_TEST_CASES.length} ca đã chạy</small></div><p>Thử cặp đầu/cuối, số âm, giá trị trùng và dãy không có nghiệm.</p><div class="bidir-test-result-list">${TWO_SUM_PRACTICE_TEST_CASES.map(test => { const result = assessment.testResults.get(test.id); return `<article class="bidir-test-result ${result && !result.pass ? 'is-fail' : ''}"><b>${twoSumPracticeEscape(test.name)}</b><span>${result ? result.pass ? 'Đạt' : 'Chưa đạt' : 'Chưa chạy'}</span><p>[${test.values.join(', ')}] · target ${test.target}</p>${result ? `<small>${twoSumPracticeEscape(result.output.join(' · '))}</small>` : ''}</article>`; }).join('')}</div>${assessment.testMessage ? `<div class="bidir-feedback ${assessment.testError ? 'is-error' : 'is-good'}" role="status"><b>${passed}/${TWO_SUM_PRACTICE_TEST_CASES.length} ca đạt</b><span>${twoSumPracticeEscape(assessment.testMessage)}</span></div>` : ''}<div class="bidir-action-row"><button type="button" class="primary-button" data-two-sum-action="run-tests" ${assessment.repairValid ? '' : 'disabled'}>Chạy ${TWO_SUM_PRACTICE_TEST_CASES.length} ca test</button>${assessment.testResults.size === TWO_SUM_PRACTICE_TEST_CASES.length && passed === TWO_SUM_PRACTICE_TEST_CASES.length ? '<button type="button" class="primary-button" data-two-sum-action="next-stage">Sang thử thách →</button>' : ''}</div></aside></section>`;
}

function renderTwoSumStageFive() {
  return renderPracticeFinalChallenge('two-sum', twoSumPracticeSession, twoSumPracticeEscape, renderTwoSumPractice, 'two-sum');
}

function renderTwoSumCompletion() {
  return renderPracticeFinalCompletion(twoSumPracticeSession, 'two-sum', twoSumPracticeEscape, 'two-sum');
}

function renderTwoSumPractice() {
  const session = twoSumPracticeSession;
  if (!session) return;
  const stage = session.progress.stage, completed = session.progress.completed;
  $('#bidir-session-title').textContent = 'Hai con trỏ · Two Sum';
  $('#bidir-session-title').previousElementSibling.textContent = 'BÀI THỰC HÀNH THEO MẪU · HAI CON TRỎ';
  $('#bidir-session-title').nextElementSibling.textContent = 'Ghép chương trình, chọn hướng dịch, thao tác trên dãy và kiểm thử.';
  $('#bidir-stage-kicker').textContent = completed ? 'ĐÃ HOÀN THÀNH' : TWO_SUM_PRACTICE_STAGE_INTROS[stage][0];
  $('#bidir-stage-description').textContent = completed ? 'Năm giai đoạn đã hoàn tất.' : TWO_SUM_PRACTICE_STAGE_INTROS[stage][1];
  $('#bidir-progress-label').textContent = completed ? 'Đã hoàn thành 5/5 giai đoạn' : `Giai đoạn ${stage + 1}/5 · ${TWO_SUM_PRACTICE_STAGE_NAMES[stage]}`;
  const percent = completed ? 100 : Math.max(stage * 20, session.progress.completedStages.filter(Boolean).length * 20);
  $('#bidir-progress-percent').textContent = `${percent}%`;
  $('#bidir-progress-fill').style.width = `${percent}%`;
  $('#bidir-stage-track').innerHTML = TWO_SUM_PRACTICE_STAGE_NAMES.map((name, index) => { const done = session.progress.completedStages[index], current = index === stage && !completed; return `<li class="${done ? 'is-complete' : current ? 'is-active' : ''}" ${current ? 'aria-current="step"' : ''}><span>${done ? '✓' : index + 1}</span><small>${twoSumPracticeEscape(name)}</small></li>`; }).join('');
  const values = stage === 2 ? TWO_SUM_PRACTICE_CHALLENGE_VALUES : session.program.values;
  const target = stage === 2 ? TWO_SUM_PRACTICE_CHALLENGE_TARGET : session.program.target;
  const pill = document.querySelector('.practice-two-sum-session .bidir-data-pill');
  if (pill) pill.textContent = `DÃY · ${values.join(', ')} · target ${target}`;
  const renderers = [renderTwoSumStageOne, renderTwoSumStageTwo, renderTwoSumStageThree, renderTwoSumStageFour, renderTwoSumStageFive];
  $('#bidir-stage-content').innerHTML = completed ? renderTwoSumCompletion() : renderers[stage]();
}
