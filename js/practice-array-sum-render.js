const ARRAY_SUM_PRACTICE_STAGE_NAMES = ['Ghép code', 'Dự đoán tổng', 'Tự cộng', 'Sửa & test', 'Thử thách'];
const ARRAY_SUM_PRACTICE_STAGE_INTROS = [
  ['Giai đoạn 1 · Ghép chương trình', 'Ghép các mảnh code vào vị trí còn trống để hoàn thiện chương trình.'],
  ['Giai đoạn 2 · Dự đoán tổng', 'Đọc trace từng lượt và chọn giá trị total sau phép cộng.'],
  ['Giai đoạn 3 · Tự cộng từng ô', 'Tự quét mảng mới, chọn ô hiện tại rồi cập nhật total.'],
  ['Giai đoạn 4 · Sửa lỗi và kiểm thử', 'Sửa hai dòng trong chương trình đầy đủ rồi chạy tám ca dữ liệu.'],
  ['Giai đoạn 5 · Thử thách', 'Chạy dữ liệu mới qua từng checkpoint; sai được thử lại, chỉ hoàn tất sau bước cuối.'],
];

function arraySumPracticeEscape(value) { return escapeHtml(String(value ?? '')); }

function renderArraySumTemplateLine(line, feedback) {
  return line.split(/(\{\{[\w-]+\}\})/g).map(part => {
    const match = part.match(/^\{\{([\w-]+)\}\}$/);
    if (!match) return highlightBidirCodeText(part);
    const id = match[1];
    const slotIndex = ARRAY_SUM_PRACTICE_FILL_SLOTS.findIndex(item => item.id === id) + 1;
    const piece = ARRAY_SUM_PRACTICE_FILL_BANK.find(item => item.id === arraySumPracticeSession.program.fill[id]);
    const state = feedback[id] === true ? 'is-correct' : feedback[id] === false ? 'is-wrong' : '';
    const slotLabel = piece ? `Vị trí ghép ${slotIndex}: ${arraySumPracticeEscape(piece.text)}` : `Vị trí ghép ${slotIndex}, đang trống`;
    return `<button type="button" class="bidir-code-slot ${piece ? 'is-filled' : 'is-empty'} ${state}" data-array-sum-action="slot" data-slot="${id}" aria-label="${slotLabel}" title="Vị trí trống">${piece ? arraySumPracticeEscape(piece.text) : '<span class="bidir-slot-placeholder" aria-hidden="true">＋</span>'}${piece ? `<span class="bidir-slot-clear" data-array-sum-action="clear-slot" data-slot="${id}" aria-label="Xóa mảnh khỏi vị trí ghép ${slotIndex}">×</span>` : ''}</button>`;
  }).join('');
}

function renderArraySumStageOne() {
  const session = arraySumPracticeSession;
  const feedback = session.interaction.fillFeedback;
  const reviewed = session.interaction.fillReviewVisible;
  const source = buildArraySumPracticeTemplate(session.program.values);
  const isComplete = session.progress.completedStages[0];
  const resultTitle = reviewed ? session.interaction.fillError ? 'Cần ghép lại' : 'Chương trình đã nối' : 'Kết quả sẽ hiện sau khi ghép đủ';
  const resultMessage = reviewed ? session.interaction.fillMessage : 'Ghép các mảnh vào ô trống để tự kiểm tra chương trình.';
  const resultAction = reviewed ? `<button class="${isComplete ? 'primary-button' : 'small-button'}" type="button" data-array-sum-action="${isComplete ? 'next-stage' : 'retry-fill'}">${isComplete ? 'Sang giai đoạn 2 →' : 'Đặt lại mảnh sai'}</button>` : '';
  return `<section class="bidir-step-one practice-array-sum-step-one">
    <div class="bidir-code-card bidir-code-card-primary"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>array-sum.cpp</b></span><span class="bidir-editor-mode">C++17 · toàn bộ chương trình</span><small>${Object.keys(session.program.fill).length}/${ARRAY_SUM_PRACTICE_FILL_SLOTS.length} mảnh</small></div>
      <div class="bidir-fill-code" role="group" aria-label="Toàn bộ chương trình Array Sum; các ô ghép chỉ nằm trong phần tính tổng">${source.map((line, index) => `<div class="bidir-code-line${line.includes('{{') ? ' is-fill-target' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${renderArraySumTemplateLine(line, feedback)}</code></div>`).join('')}</div>
    </div>
    <aside class="bidir-fill-bank-card ${reviewed ? 'is-flipped' : ''}"><div class="bidir-bank-inner">
      <div class="bidir-fill-front" ${reviewed ? 'inert' : ''}><div class="bidir-card-heading"><span><b>Mảnh code</b></span><small>${ARRAY_SUM_PRACTICE_FILL_BANK.length} lựa chọn</small></div>
        <div class="bidir-fragment-bank" role="group" aria-label="Ngân hàng mảnh code">${ARRAY_SUM_PRACTICE_FILL_BANK.map(piece => {
          const used = Object.values(session.program.fill).includes(piece.id);
          return `<button type="button" class="bidir-fragment ${session.interaction.selectedPiece === piece.id ? 'is-selected' : ''} ${used ? 'is-used' : ''}" data-array-sum-action="piece" data-piece="${piece.id}" aria-label="${arraySumPracticeEscape(piece.text)}" ${used ? 'disabled' : ''}><span class="bidir-drag-grip" aria-hidden="true">⠿</span><code>${arraySumPracticeEscape(piece.text)}</code></button>`;
        }).join('')}</div>
        <div class="bidir-action-row"><span class="bidir-inline-status">Kéo mảnh vào code hoặc chọn mảnh rồi chọn ô.</span><span>${Object.keys(session.program.fill).length}/${ARRAY_SUM_PRACTICE_FILL_SLOTS.length} mảnh đã đặt</span></div>
      </div><div class="bidir-fill-back ${reviewed ? (session.interaction.fillError ? 'is-error' : 'is-success') : ''}" ${reviewed ? 'role="status" aria-live="polite"' : 'inert aria-hidden="true"'}><span class="bidir-result-symbol">${reviewed ? session.interaction.fillError ? '!' : '✓' : '·'}</span><b>${resultTitle}</b><p>${arraySumPracticeEscape(resultMessage)}</p>${resultAction}</div>
    </div></aside>
  </section>`;
}

function renderArraySumValues(values, { current = -1, selected = -1, done = false } = {}) {
  return `<div class="bidir-array practice-array-sum-values" style="--bidir-count:${values.length}">${values.map((value, index) => {
    const classes = ['bidir-cell', index === current ? 'is-mid' : '', index === selected ? 'is-picked' : ''].filter(Boolean).join(' ');
    const label = `${index === current ? 'đang cộng, ' : ''}a[${index}] bằng ${value}`;
    return `<button type="button" class="${classes}" data-array-sum-action="array-cell" data-index="${index}" aria-label="${arraySumPracticeEscape(label)}" ${done ? 'disabled' : ''}><b>${value}</b><small>a[${index}]</small></button>`;
  }).join('')}</div>`;
}

function renderArraySumCodeRail(source, activeLine, label, status) {
  return `<aside class="bidir-code-rail"><div class="bidir-card-heading"><span><i>02</i><b>${label}</b></span><small>${status}</small></div><div class="bidir-code-list">${source.map((line, index) => `<div class="bidir-code-rail-line ${index === activeLine ? 'is-active' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`).join('')}</div></aside>`;
}

function renderArraySumStageTwo() {
  const session = arraySumPracticeSession;
  const state = session.interaction;
  const frame = session.execution.addEvents[state.branchIndex];
  const choices = [...new Set([frame.total, frame.before, frame.before + frame.value * 2, frame.before - frame.value])];
  return `<section class="bidir-trace-workspace practice-array-sum-step-two"><div class="bidir-trace-main"><article class="bidir-checkpoint practice-array-sum-question"><div class="bidir-card-heading"><span><i>01</i><b>Lượt cộng ${state.branchIndex + 1}/${session.execution.addEvents.length}</b></span><small>i = ${frame.index}</small></div>
    ${renderArraySumValues(frame.values, { current: frame.readIndex })}<h4>total = ${frame.before} · a[${frame.readIndex}] = ${frame.value}</h4><p>Sau dòng <code>total += a[i]</code>, total sẽ bằng bao nhiêu?</p>
    <div class="bidir-choice-grid">${choices.map(value => `<button type="button" class="small-button" data-array-sum-action="branch" data-choice="${value}" ${state.branchSolved ? 'disabled' : ''}>${value}</button>`).join('')}</div>
    ${state.branchResult ? `<div class="bidir-feedback ${state.branchResult.good ? 'is-good' : 'is-error'}" role="status"><b>${state.branchResult.good ? 'Đúng phép cộng' : 'Thử lại'}</b><span>${arraySumPracticeEscape(state.branchResult.message)}</span></div>` : ''}
    ${state.branchSolved ? `<button type="button" class="primary-button" data-array-sum-action="branch-next">${state.branchIndex === session.execution.addEvents.length - 1 ? 'Tự cộng mảng mới →' : 'Lượt cộng tiếp →'}</button>` : ''}
    <p class="array-sum-practice-note">Trace lấy từ chương trình vừa ghép với mảng [${session.program.values.join(', ')}].</p></article></div>
    ${renderArraySumCodeRail(session.execution.result.source, frame.line, 'Dòng C++ tương ứng', 'đang cộng')}</section>`;
}

function renderArraySumStageThree() {
  const session = arraySumPracticeSession;
  const action = session.interaction.action;
  const current = action.done ? -1 : action.index;
  const activeLine = action.lastLine ?? session.execution.challengeSource.findIndex(line => line.includes('total += a[i]'));
  return `<section class="bidir-step-three practice-array-sum-step-three"><div class="bidir-action-array"><div class="bidir-card-heading"><span><i>01</i><b>Tự cộng mảng mới</b></span><small>${action.done ? 'hoàn tất' : `ô ${action.index + 1}/${action.values.length}`}</small></div>
    <div class="array-sum-total"><span>total</span><b>${action.total}</b></div>
    ${renderArraySumValues(action.values, { current, selected: action.selectedIndex ?? -1, done: action.done })}
    <p class="bidir-action-instruction">${action.done ? arraySumPracticeEscape(action.message) : `Chọn a[${action.index}] = ${action.values[action.index]} rồi cộng giá trị đó vào total.`}</p>
    ${!action.done ? `<button type="button" class="primary-button" data-array-sum-action="add" ${action.selectedIndex === null ? 'disabled' : ''}>${action.selectedIndex === action.index ? `Cộng a[${action.index}] vào total` : action.selectedIndex === null ? 'Chọn ô hiện tại để cộng' : 'Cộng ô đã chọn'}</button>` : ''}
    ${action.feedback ? `<div class="bidir-feedback ${action.feedback.good ? 'is-good' : 'is-error'}" role="status"><b>${arraySumPracticeEscape(action.feedback.title)}</b><span>${arraySumPracticeEscape(action.feedback.message)}</span></div>` : ''}
    ${action.done ? '<button type="button" class="primary-button" data-array-sum-action="next-stage">Sang giai đoạn 4 →</button>' : ''}
  </div>${renderArraySumCodeRail(session.execution.challengeSource, activeLine, 'Dòng đang thực hiện', action.done ? 'đã cộng đủ' : 'đang quét')}</section>`;
}

function renderArraySumStageFour() {
  const session = arraySumPracticeSession;
  const assessment = session.assessment;
  const editable = new Set(assessment.repairLineIndices);
  const passed = [...assessment.testResults.values()].filter(result => result.pass).length;
  return `<section class="bidir-step-four practice-array-sum-step-four"><div class="bidir-repair-card"><div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>array-sum.cpp</b></span><span class="bidir-editor-mode">Toàn bộ chương trình · 2 dòng cần sửa</span><small>${Object.values(assessment.repairConfirmedLines).filter(Boolean).length}/2 đúng</small></div>
    <div class="bidir-repair-editor" role="group" aria-label="Chương trình Array Sum đầy đủ">${assessment.repairSource.map((line, index) => {
      if (!editable.has(index)) return `<div class="bidir-repair-code-line"><span>${String(index + 1).padStart(2, '0')}</span><code>${highlightBidirCodeText(line)}</code></div>`;
      const confirmed = assessment.repairConfirmedLines[index] === true;
      const indent = line.match(/^ */)[0].length;
      return `<div class="bidir-repair-code-line is-editing ${confirmed ? 'is-confirmed' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code><span class="practice-array-sum-code-indent" style="width:${indent}ch" aria-hidden="true"></span><input type="text" spellcheck="false" data-array-sum-repair-line="${index}" value="${arraySumPracticeEscape(assessment.repairLineValues[index] ?? line.trim())}" aria-label="Sửa dòng ${index + 1}" /></code></div>`;
    }).join('')}</div>
    ${assessment.repairFeedback ? `<div class="bidir-feedback ${assessment.repairError ? 'is-error' : 'is-good'}" role="status"><b>${Object.values(assessment.repairConfirmedLines).filter(Boolean).length}/2 dòng đúng</b><span>${arraySumPracticeEscape(assessment.repairFeedback)}</span></div>` : ''}
    <div class="bidir-action-row"><span class="bidir-inline-status">Sửa total ban đầu và cận vòng lặp để không bỏ sót ô cuối.</span><button type="button" class="primary-button" data-array-sum-action="check-repair">Kiểm tra hai dòng</button></div>
  </div><aside class="bidir-test-card"><div class="bidir-card-heading"><span><i>02</i><b>Chạy bộ kiểm thử</b></span><small>${assessment.testResults.size}/${ARRAY_SUM_PRACTICE_TEST_CASES.length} ca đã chạy</small></div><p>Thử số âm, tổng bằng 0, một phần tử và giá trị nằm ở cuối mảng.</p>
    <div class="bidir-test-result-list">${ARRAY_SUM_PRACTICE_TEST_CASES.map(test => { const result = assessment.testResults.get(test.id); return `<article class="bidir-test-result ${result && !result.pass ? 'is-fail' : ''}"><b>${arraySumPracticeEscape(test.name)}</b><span>${result ? result.pass ? 'Đạt' : 'Chưa đạt' : 'Chưa chạy'}</span><p>[${test.values.join(', ')}]</p>${result ? `<small>Tổng ${result.total ?? '—'} · cần ${result.expected}</small>` : ''}</article>`; }).join('')}</div>
    ${assessment.testMessage ? `<div class="bidir-feedback ${assessment.testError ? 'is-error' : 'is-good'}" role="status"><b>${passed}/${ARRAY_SUM_PRACTICE_TEST_CASES.length} ca đạt</b><span>${arraySumPracticeEscape(assessment.testMessage)}</span></div>` : ''}
    <div class="bidir-action-row"><button type="button" class="primary-button" data-array-sum-action="run-tests" ${assessment.repairValid ? '' : 'disabled'}>Chạy ${ARRAY_SUM_PRACTICE_TEST_CASES.length} ca test</button>${assessment.testResults.size === ARRAY_SUM_PRACTICE_TEST_CASES.length && passed === ARRAY_SUM_PRACTICE_TEST_CASES.length ? '<button type="button" class="primary-button" data-array-sum-action="next-stage">Sang thử thách →</button>' : ''}</div>
  </aside></section>`;
}

function renderArraySumStageFive() {
  return renderPracticeFinalChallenge('array-sum', arraySumPracticeSession, arraySumPracticeEscape, renderArraySumPractice, 'array-sum');
}

function renderArraySumCompletion() {
  return renderPracticeFinalCompletion(arraySumPracticeSession, 'array-sum', arraySumPracticeEscape, 'array-sum');
}

function renderArraySumPractice() {
  const session = arraySumPracticeSession;
  if (!session) return;
  const stage = session.progress.stage;
  const completed = session.progress.completed;
  $('#bidir-session-title').textContent = 'Tính tổng mảng';
  $('#bidir-session-title').previousElementSibling.textContent = 'BÀI THỰC HÀNH THEO MẪU · MẢNG';
  $('#bidir-session-title').nextElementSibling.textContent = 'Ghép code, cộng từng phần tử, sửa lỗi và thử dữ liệu biên.';
  $('#bidir-stage-kicker').textContent = completed ? 'ĐÃ HOÀN THÀNH' : ARRAY_SUM_PRACTICE_STAGE_INTROS[stage][0];
  $('#bidir-stage-description').textContent = completed ? 'Năm giai đoạn đã hoàn tất.' : ARRAY_SUM_PRACTICE_STAGE_INTROS[stage][1];
  $('#bidir-progress-label').textContent = completed ? 'Đã hoàn thành 5/5 giai đoạn' : `Giai đoạn ${stage + 1}/5 · ${ARRAY_SUM_PRACTICE_STAGE_NAMES[stage]}`;
  const percent = completed ? 100 : Math.max(stage * 20, session.progress.completedStages.filter(Boolean).length * 20);
  $('#bidir-progress-percent').textContent = `${percent}%`;
  $('#bidir-progress-fill').style.width = `${percent}%`;
  $('#bidir-stage-track').innerHTML = ARRAY_SUM_PRACTICE_STAGE_NAMES.map((name, index) => {
    const done = session.progress.completedStages[index];
    const current = index === stage && !completed;
    return `<li class="${done ? 'is-complete' : current ? 'is-active' : ''}" ${current ? 'aria-current="step"' : ''}><span>${done ? '✓' : index + 1}</span><small>${arraySumPracticeEscape(name)}</small></li>`;
  }).join('');
  const pill = document.querySelector('.practice-array-sum-session .bidir-data-pill');
  const values = stage === 2 ? ARRAY_SUM_PRACTICE_CHALLENGE_VALUES : session.program.values;
  if (pill) pill.textContent = `MẢNG · ${values.join(', ')}${stage === 2 ? ' · thử thách' : ''}`;
  const renderers = [renderArraySumStageOne, renderArraySumStageTwo, renderArraySumStageThree, renderArraySumStageFour, renderArraySumStageFive];
  $('#bidir-stage-content').innerHTML = completed ? renderArraySumCompletion() : renderers[stage]();
}
