function renderBidirArray(values, options = {}) {
  const {
    ids = [], left = null, right = null, minIndex = null, maxIndex = null,
    activeIndex = null, pickedSwap = [], clickable = false, selectableRange = null,
    selectedExtreme = null, hintIndex = null, fixedPositions = [],
  } = options;
  return `<div class="bidir-array" style="--bidir-count:${values.length}">${values.map((value, index) => {
    const classes = [
      'bidir-cell', fixedPositions.includes(index) ? 'is-fixed' : '',
      index === minIndex ? 'is-min' : '', index === maxIndex ? 'is-max' : '',
      index === activeIndex ? 'is-active' : '', index === hintIndex ? 'is-hint' : '', pickedSwap.includes(index) ? 'is-picked' : '',
      index === selectedExtreme ? 'is-selected' : '',
    ].filter(Boolean).join(' ');
    const inRange = Number.isInteger(left) && Number.isInteger(right) && index >= left && index <= right;
    const disabled = clickable && selectableRange && (index < selectableRange[0] || index > selectableRange[1]);
    const badges = index === minIndex && index === maxIndex
      ? '<i class="bidir-value-badge both">MIN · MAX</i>'
      : `${index === minIndex ? '<i class="bidir-value-badge min">MIN</i>' : ''}${index === maxIndex ? '<i class="bidir-value-badge max">MAX</i>' : ''}`;
    const body = `<b>${bidirEscape(value)}</b><small>a[${index}]</small>${badges}`;
    return clickable
      ? `<button type="button" class="${classes}" data-bidir-action="cell" data-index="${index}" data-item-id="${ids[index] ?? index}" aria-label="a[${index}] bằng ${value}${inRange ? ', trong đoạn chưa xếp' : ', đã cố định'}" ${disabled ? 'disabled' : ''}>${body}</button>`
      : `<div class="${classes}" data-item-id="${ids[index] ?? index}" aria-label="a[${index}] bằng ${value}">${body}</div>`;
  }).join('')}</div>`;
}

function renderBidirProgress(session) {
  const stage = session.progress.stage;
  const percent = session.progress.completed ? 100 : Math.round(stage * 20);
  $('#bidir-progress-label').textContent = session.progress.completed
    ? 'Đã hoàn thành 5/5 giai đoạn'
    : `Giai đoạn ${stage + 1}/5 · ${BIDIR_STAGE_NAMES[stage]}`;
  $('#bidir-progress-percent').textContent = `${percent}%`;
  $('#bidir-progress-fill').style.width = `${percent}%`;
  $('#bidir-stage-track').innerHTML = BIDIR_STAGE_NAMES.map((name, index) => {
    const done = session.progress.completedStages[index];
    const current = index === stage && !session.progress.completed;
    return `<li class="${done ? 'is-complete' : current ? 'is-active' : ''}" ${current ? 'aria-current="step"' : ''}><span>${done ? '✓' : index + 1}</span><small>${bidirEscape(name)}</small></li>`;
  }).join('');
  $('#bidir-stage-kicker').textContent = BIDIR_STAGE_INTROS[stage][0];
  $('#bidir-stage-description').textContent = BIDIR_STAGE_INTROS[stage][1];
}

function renderBidirectionalPractice() {
  const session = bidirectionalPracticeSession;
  if (!session) return;
  const title = $('#bidir-session-title');
  title.previousElementSibling.textContent = 'BÀI MẪU · 5 GIAI ĐOẠN LIÊN KẾT';
  title.textContent = 'Bidirectional Selection Sort';
  title.nextElementSibling.textContent = 'Ghép thuật toán, đọc trace, thao tác trên mảng, sửa lỗi và thử nhiều dữ liệu.';
  $('#practice-bidirectional-session').dataset.stage = String(session.progress.stage + 1);
  renderBidirProgress(session);
  const renderers = [renderBidirStageOne, renderBidirStageTwo, renderBidirStageThree, renderBidirStageFour, renderBidirStageFive];
  $('#bidir-stage-content').innerHTML = session.progress.completed
    ? renderBidirCompletion()
    : renderers[session.progress.stage]();
}

function renderBidirFillLine(line, slotStates) {
  return line.split(/(\{\{[\w-]+\}\})/g).map(part => {
    const match = part.match(/^\{\{([\w-]+)\}\}$/);
    if (!match) return highlightBidirCodeText(part);
    const slotId = match[1];
    const slotIndex = BIDIR_FILL_SLOTS.findIndex(item => item.id === slotId) + 1;
    const pieceId = bidirectionalPracticeSession.program.fill[slotId];
    const piece = BIDIR_FILL_BANK.find(item => item.id === pieceId);
    const state = slotStates[slotId];
    const resultClass = state ? state.correct ? 'is-correct' : 'is-wrong' : '';
    const slotLabel = piece ? `Vị trí ghép ${slotIndex}: ${bidirEscape(piece.text)}` : `Vị trí ghép ${slotIndex}, đang trống`;
    const slotButton = `<button type="button" class="bidir-code-slot ${piece ? 'is-filled' : 'is-empty'} ${resultClass} ${bidirectionalPracticeSession.interaction.selectedSlot === slotId ? 'is-selected' : ''}" data-bidir-action="fill-slot" data-slot="${slotId}" aria-label="${slotLabel}" title="Vị trí trống">${piece ? bidirEscape(piece.text) : '<span class="bidir-slot-placeholder" aria-hidden="true">＋</span>'}</button>`;
    const clearButton = piece ? `<button type="button" class="bidir-slot-clear" data-bidir-action="clear-slot" data-slot="${slotId}" aria-label="Xóa mảnh khỏi vị trí ghép ${slotIndex}">×</button>` : '';
    return `<span class="bidir-slot-wrap">${slotButton}${clearButton}</span>`;
  }).join('');
}

function highlightBidirCodeText(text) {
  const tokenPattern = /\b(?:for|if|int|void|return|sizeof)\b|\b(?:minIndex|maxIndex|left|right|k|n|a|i)\b|\b\d+\b|\+\+|--|==|<=|>=|[<>]=?|=/g;
  let output = '';
  let cursor = 0;
  for (const match of text.matchAll(tokenPattern)) {
    output += bidirEscape(text.slice(cursor, match.index));
    const token = match[0];
    const kind = /^(for|if|int|void|return|sizeof)$/.test(token) ? 'keyword'
      : /^(\d+)$/.test(token) ? 'number'
        : /^(\+\+|--|==|<=|>=|[<>]=?|=)$/.test(token) ? 'operator' : 'variable';
    output += `<span class="bidir-syntax-${kind}">${bidirEscape(token)}</span>`;
    cursor = match.index + token.length;
  }
  return output + bidirEscape(text.slice(cursor));
}

function renderBidirStageOne() {
  const session = bidirectionalPracticeSession;
  const source = buildBidirectionalTemplate(session.program.input);
  const fill = session.program.fill;
  const filled = Object.keys(fill).length;
  const slotStates = session.interaction.fillFeedback || {};
  const allCorrect = session.progress.completedStages[0];
  const wrongSlots = session.interaction.fillChecked ? BIDIR_FILL_SLOTS.filter(slot => !slotStates[slot.id]?.correct) : [];
  const reviewed = session.interaction.fillReviewVisible;
  const resultTitle = reviewed ? allCorrect ? 'Ghép đúng cả 9 mảnh!' : `${wrongSlots.length} vị trí cần ghép lại` : 'Kết quả sẽ hiện sau khi ghép đủ';
  const resultMessage = reviewed ? allCorrect ? 'Chương trình đã sẵn sàng. Hãy xem mảng thay đổi khi code chạy.' : 'Mảnh chưa đúng đã rời khỏi ô. Xem lại vị trí được đánh dấu đỏ trong code.' : 'Ghép các mảnh vào ô trống để tự kiểm tra chương trình.';
  const resultAction = reviewed ? `<button class="primary-button" type="button" data-bidir-action="${allCorrect ? 'next-stage' : 'retry-fill'}">${allCorrect ? 'Sang giai đoạn 2 →' : 'Ghép lại →'}</button>` : '';
  return `<section class="bidir-step-one">
    <div class="bidir-code-card bidir-code-card-primary">
      <div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>sort.cpp</b></span><span class="bidir-editor-mode">C++17 · toàn bộ chương trình</span><small>${filled}/${BIDIR_FILL_SLOTS.length} vị trí</small></div>
      <div class="bidir-fill-code" role="group" aria-label="Toàn bộ chương trình Bidirectional Selection Sort; các ô ghép chỉ nằm trong phần thuật toán">${source.map((line, index) => `<div class="bidir-code-line${line.includes('{{') ? ' is-fill-target' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${renderBidirFillLine(line, slotStates)}</code></div>`).join('')}</div>
    </div>
    <aside class="bidir-fill-bank-card ${reviewed ? 'is-flipped' : ''}">
      <div class="bidir-bank-inner"><div class="bidir-fill-front" ${reviewed ? 'inert' : ''}>
      <div class="bidir-card-heading"><span><b>Mảnh code</b></span><small>${BIDIR_FILL_BANK.length} mảnh · left ×2</small></div>
      <div class="bidir-fragment-bank" role="group" aria-label="Ngân hàng mảnh code">${BIDIR_FILL_BANK.map(piece => {
        const used = Object.values(fill).filter(id => id === piece.id).length;
        return `<button type="button" class="bidir-fragment ${piece.text.startsWith('swap(') ? 'is-wide' : ''} ${session.interaction.selectedPiece === piece.id ? 'is-selected' : ''} ${used ? 'is-used' : ''}" data-bidir-action="fill-piece" data-piece="${piece.id}" aria-label="${bidirEscape(piece.text)}${used ? `, đã dùng ${used}` : ''}" aria-pressed="${session.interaction.selectedPiece === piece.id}" title="Kéo mảnh này vào một ô trong code"><span class="bidir-drag-grip" aria-hidden="true">⠿</span><code>${bidirEscape(piece.text)}</code>${used ? '<small class="bidir-used-mark" aria-hidden="true">✓</small>' : ''}</button>`;
      }).join('')}</div>
      <div class="bidir-bank-status" role="status">${session.interaction.selectedPiece ? `Đã chọn “${bidirEscape(BIDIR_FILL_BANK.find(piece => piece.id === session.interaction.selectedPiece)?.text)}” · chọn ô.` : `${filled}/${BIDIR_FILL_SLOTS.length} mảnh · ghép đủ sẽ tự kiểm tra`}</div>
      </div><div class="bidir-fill-back ${reviewed ? (allCorrect ? 'is-success' : 'is-error') : ''}" ${reviewed ? 'role="status" aria-live="polite"' : 'inert aria-hidden="true"'}>
        <span class="bidir-result-symbol" aria-hidden="true">${reviewed ? allCorrect ? '✓' : '↻' : '·'}</span>
        <span class="section-kicker">${reviewed ? allCorrect ? 'HOÀN THÀNH' : 'THỬ LẠI' : 'CHỜ GHÉP'}</span>
        <h4>${resultTitle}</h4>
        <p>${resultMessage}</p>
        ${reviewed && wrongSlots.length ? `<ul>${wrongSlots.map(slot => `<li>${bidirEscape(slot.label)}</li>`).join('')}</ul>` : ''}
        ${resultAction}
      </div></div>
    </aside>
  </section>`;
}

function renderBidirVariableGrid(frame) {
  const variables = [
    ['left', frame.left], ['right', frame.right], ['k', frame.k],
    ['minIndex', frame.minIndex, frame.minValue], ['maxIndex', frame.maxIndex, frame.maxValue],
  ];
  return `<div class="bidir-variable-grid" aria-label="Biến tại trạng thái hiện tại">${variables.map(([name, value, dataValue]) => `<div><small>${name}</small><b>${value ?? '—'}</b>${dataValue !== undefined && dataValue !== null ? `<small>giá trị ${dataValue}</small>` : ''}</div>`).join('')}</div>`;
}

function renderBidirStageTwo() {
  const session = bidirectionalPracticeSession;
  const branch = session.interaction.branch;
  const frame = branch.frame;
  const value = frame.arr[branch.k];
  const min = frame.arr[branch.minIndex];
  const max = frame.arr[branch.maxIndex];
  const round = branch.k - frame.left;
  const total = frame.right - frame.left;
  const lines = session.execution.result.lineMap;
  const visibleLines = session.program.filledSource.slice(lines.minSeed, lines.maxUpdate + 1);
  const choices = [
    ['min', 'minIndex'], ['max', 'maxIndex'], ['none', 'Không đổi'],
  ];
  return `<section class="bidir-step-two bidir-branch-game">
    <div class="bidir-branch-progress"><span>LƯỢT QUÉT THỨ HAI · ĐOẠN [${frame.left}, ${frame.right}]</span><b>${round}/${total} quyết định</b><div role="progressbar" aria-label="Tiến độ chọn nhánh" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${round - 1 + (branch.solved ? 1 : 0)}"><i style="width:${(round - 1 + (branch.solved ? 1 : 0)) / total * 100}%"></i></div></div>
    <div class="bidir-branch-layout">
      <section class="bidir-branch-stage"><div class="bidir-card-heading"><span><i>01</i><b>Mảng đang xét</b></span><small>k = ${branch.k} · a[${branch.k}] = ${value}</small></div>
        <p class="bidir-branch-prompt">So <b>${value}</b> với min = <b>${min}</b> và max = <b>${max}</b>. Điều kiện nào làm chỉ số thay đổi?</p>
        ${renderBidirArray(frame.arr, { ids: frame.ids, left: frame.left, right: frame.right, minIndex: branch.minIndex, maxIndex: branch.maxIndex, activeIndex: branch.k, fixedPositions: frame.fixedPositions })}
        <div class="bidir-branch-variables"><span>k <b>${branch.k}</b></span><span>minIndex <b>${branch.minIndex}</b></span><span>maxIndex <b>${branch.maxIndex}</b></span></div>
        <h4>Kết quả của phép so sánh</h4><div class="bidir-branch-choices">${choices.map(([key, label]) => `<button type="button" data-bidir-action="branch-answer" data-choice="${key}" ${branch.solved ? 'disabled' : ''} class="${branch.solved && branch.lastAnswer === key ? 'is-correct' : ''}"><b>${label}</b></button>`).join('')}</div>
        ${branch.feedback ? `<div class="bidir-branch-feedback ${branch.feedback.good ? 'is-good' : 'is-error'}" role="status">${bidirEscape(branch.feedback.text)}</div>` : ''}
        <div class="bidir-branch-actions"><span>${branch.finished ? 'Đã hoàn thành lượt quét' : branch.mistakes && !branch.solved ? `Đã thử ${branch.mistakes} lần · chọn lại` : branch.solved ? 'Đã xác định đúng nhánh' : 'Chọn một đáp án để tiếp tục'}</span>${branch.finished ? '<button class="primary-button" type="button" data-bidir-action="next-stage">Sang thao tác →</button>' : `<button class="primary-button" type="button" data-bidir-action="branch-next" ${branch.solved ? '' : 'disabled'}>${round === total ? 'Xem kết quả →' : 'Tình huống tiếp →'}</button>`}</div>
      </section>
      <aside class="bidir-branch-source"><div class="bidir-card-heading"><span><i>02</i><b>Code vừa ghép</b></span><small>C++17</small></div>
        <div class="bidir-branch-code" aria-label="Code của lượt quét">${visibleLines.map((line, offset) => { const n = lines.minSeed + offset; const active = !branch.solved && [lines.minCondition, lines.maxCondition].includes(n); const executed = branch.solved && branch.lastAnswer !== 'none' && [lines[`${branch.lastAnswer}Condition`], lines[`${branch.lastAnswer}Update`]].includes(n); return `<div class="${active ? 'is-active' : executed ? 'is-executed' : ''}"><span>${String(n + 1).padStart(2, '0')}</span><code>${bidirEscape(line)}</code></div>`; }).join('')}</div>
        <p class="bidir-branch-code-note">${branch.feedback?.good ? bidirEscape(branch.feedback.text) : 'Hai điều kiện được xét với cùng a[k]. Chọn kết quả trước khi xem nhánh chạy.'}</p>
        <div class="bidir-branch-bridge"><b>Bước kế tiếp</b><span>Sau khi xác định min và max, bạn sẽ tự đưa chúng về hai đầu bằng hai swap.</span></div>
      </aside>
    </div>
  </section>`;
}

function renderBidirStageThree() {
  const session = bidirectionalPracticeSession;
  const state = session.execution.current;
  const action = session.interaction;
  const messages = {
    'pick-min': 'Chạm vào ô nhỏ nhất trong đoạn chưa xếp.',
    'pick-max': 'Chạm vào ô lớn nhất trong đoạn chưa xếp.',
    predict: `Dự đoán giá trị sẽ ở a[${state.left}] và a[${state.right}] sau hai swap.`,
    'select-min': `Chạm hai ô sẽ đổi để đưa min về a[${state.left}].`,
    'select-max': `Chạm hai ô sẽ đổi để đưa max về a[${state.right}].`,
    done: 'Hai đầu của đoạn đã được cố định bằng hai thao tác riêng.',
  };
  let controls = '';
  if (['pick-min', 'pick-max'].includes(action.substage)) {
    controls = `<button class="primary-button" type="button" data-bidir-action="confirm-extreme" ${action.pickedIndex === null ? 'disabled' : ''}>Xác nhận ${action.substage === 'pick-min' ? 'min' : 'max'}</button>`;
  } else if (action.substage === 'predict') {
    controls = `<div class="bidir-prediction"><label>a[${state.left}] nhận <input type="number" step="1" inputmode="numeric" data-bidir-prediction="left" value="${bidirEscape(action.prediction.left)}" aria-label="Dự đoán giá trị tại a[${state.left}]" placeholder="?" /></label><label>a[${state.right}] nhận <input type="number" step="1" inputmode="numeric" data-bidir-prediction="right" value="${bidirEscape(action.prediction.right)}" aria-label="Dự đoán giá trị tại a[${state.right}]" placeholder="?" /></label><button class="primary-button" type="button" data-bidir-action="check-prediction">Kiểm tra dự đoán</button></div>`;
  } else if (['select-min', 'select-max'].includes(action.substage)) {
    controls = `<button class="primary-button" type="button" data-bidir-action="perform-swap" ${action.pickedSwap.length < 2 ? 'disabled' : ''}>Thực hiện swap ${action.substage === 'select-min' ? 'thứ nhất' : 'thứ hai'}</button>`;
  } else if (action.substage === 'done') {
    controls = `<button class="primary-button" type="button" data-bidir-action="next-stage">Sang phần sửa lỗi →</button>`;
  }
  const lastEvent = session.interaction.actionHistory.at(-1);
  const activeLine = action.substage === 'pick-min' ? session.execution.result.lineMap.minCondition
    : action.substage === 'pick-max' ? session.execution.result.lineMap.maxCondition
      : action.substage === 'select-max' ? session.execution.result.lineMap.swapMax : session.execution.result.lineMap.swapMin;
  return `<section class="bidir-step-three">
    <div class="bidir-checkpoint"><div><span class="section-kicker">CHECKPOINT TỪ TRACE · LƯỢT 2</span><b>Trace ${action.checkpointIndex + 1} · đoạn [${state.left}, ${state.right}]</b></div><p>Chỉ số ngoài đoạn màu xanh đã được cố định trong lượt trước; chọn min/max chỉ trong vùng chưa xếp.</p></div>
    <div class="bidir-array-card bidir-action-array"><div class="bidir-card-heading"><span><i>01</i><b>Mảng đang thực thi</b></span><small>Chạm vào ô để thao tác</small></div>
      ${renderBidirArray(state.arr, { ids: state.ids, left: state.left, right: state.right, minIndex: state.minIndex, maxIndex: state.maxIndex,
        clickable: true, selectableRange: [state.left, state.right], selectedExtreme: action.pickedIndex, hintIndex: action.hintIndex, pickedSwap: action.pickedSwap,
        fixedPositions: state.fixedPositions })}
      <p class="bidir-action-instruction" role="status">${bidirEscape(messages[action.substage])}</p>${controls}
      ${action.feedback ? `<div class="bidir-feedback ${action.feedback.kind}" role="status"><b>${bidirEscape(action.feedback.title)}</b><span>${bidirEscape(action.feedback.message)}</span></div>` : ''}
    </div>
    <aside class="bidir-action-notes"><div class="bidir-card-heading"><span><i>02</i><b>Trạng thái và thao tác</b></span></div>
      ${renderBidirVariableGrid(state)}
      <p>Min đi về biên trái, max về biên phải. Nếu max đang ở left trước swap đầu, chỉ số max phải theo phần tử vừa chuyển.</p>
      ${lastEvent ? `<div class="bidir-swap-history"><small>Thao tác vừa làm</small><div>${lastEvent.before.join(' · ')}</div><b>→ ${lastEvent.after.join(' · ')}</b><span>${bidirEscape(lastEvent.explanation)}</span></div>` : ''}
      ${action.substage === 'done' ? `<div class="bidir-result-array"><span>Kết quả checkpoint</span><b>${state.arr.join(' · ')}</b></div>` : ''}
    </aside>
  </section>`;
}

function renderBidirStageFour() {
  const session = bidirectionalPracticeSession;
  const assessment = session.assessment;
  const results = [...assessment.testResults.values()];
  const passed = results.filter(item => item.pass).length;
  const allPassed = BIDIR_TEST_CASES.every(test => assessment.testResults.get(test.id)?.pass);
  const canRun = Boolean(assessment.repairValid) && assessment.selectedTestIds.size > 0;
  const code = assessment.repairSource.map((line, lineIndex) => {
    const taskIndex = assessment.repairLineIndices.indexOf(lineIndex);
    const number = `<span>${String(lineIndex + 1).padStart(2, '0')}</span>`;
    if (taskIndex === -1) return `<div class="bidir-repair-code-line">${number}<code>${bidirEscape(line || ' ')}</code></div>`;
    const label = taskIndex === 0 ? 'Sửa vòng quét' : 'Sửa câu lệnh cập nhật maxIndex';
    const indent = session.program.filledSource[lineIndex].match(/^ */)[0].length;
    return `<label class="bidir-repair-code-line is-editing ${assessment.repairConfirmedLines[lineIndex] ? 'is-confirmed' : ''}" style="--indent:${indent}">${number}<input type="text" data-bidir-repair-line="${lineIndex}" spellcheck="false" aria-label="${label}, dòng ${lineIndex + 1}" value="${bidirEscape(assessment.repairLineValues[lineIndex])}"></label>`;
  }).join('');
  return `<section class="bidir-step-four">
    <div class="bidir-repair-card ${Object.values(assessment.repairConfirmedLines).filter(Boolean).length === 2 ? 'is-confirmed' : ''}"><div class="bidir-card-heading"><span><b>Sửa 2 chỗ trong code</b></span><small>${Object.values(assessment.repairConfirmedLines).filter(Boolean).length === 2 ? 'Đúng 2/2 dòng' : assessment.repairValid ? `${Object.values(assessment.repairConfirmedLines).filter(Boolean).length}/2 dòng đúng` : 'Đang chờ sửa'}</small></div>
      <p>Vòng quét bỏ sót ô đầu tiên; nhánh max lại ghi nhầm chỉ số. Sửa hai dòng được đánh dấu rồi chạy thử.</p>
      <div class="bidir-repair-editor" role="group" aria-label="Chương trình C++ đầy đủ, hai dòng cần sửa">${code}</div>
      <div class="bidir-action-row"><span class="bidir-inline-status">Code sửa sẽ chạy trên các ca bên cạnh.</span><button class="primary-button" type="button" data-bidir-action="check-repair">Đọc 2 dòng sửa</button></div>
      ${assessment.repairFeedback ? `<div class="bidir-feedback ${assessment.repairError ? 'is-error' : 'is-good'}" role="status"><b>${assessment.repairError ? 'Còn dòng cần sửa' : 'Hai dòng đã đúng'}</b><span>${bidirEscape(assessment.repairFeedback)}</span></div>` : ''}
      <p class="bidir-bounded-note">Bộ diễn giải của bài mẫu chỉ đọc các dòng C++ trong phạm vi bài này.</p>
    </div>
    <div class="bidir-tests-card"><div class="bidir-card-heading"><span><i>02</i><b>Chọn dữ liệu kiểm thử</b></span><small>${passed}/${results.length} ca vừa đạt</small></div>
      <p>Chọn từng ca để chạy thử; cần chạy đủ bộ bắt buộc trước khi sang phần giải thích. Sửa code sẽ xóa kết quả cũ để tránh dùng trạng thái lỗi thời.</p>
      <div class="bidir-test-case-grid">${BIDIR_TEST_CASES.map(test => {
        const result = assessment.testResults.get(test.id);
        const checked = assessment.selectedTestIds.has(test.id);
        return `<label class="bidir-test-case ${result ? result.pass ? 'is-pass' : 'is-fail' : ''}" title="${bidirEscape(`${test.group} · ${test.values.join(', ')}`)}"><input type="checkbox" data-bidir-test="${test.id}" ${checked ? 'checked' : ''}><span><b>${bidirEscape(test.name)}</b><small>${test.values.join(', ')}</small></span>${result ? `<em>${result.pass ? 'ĐẠT' : 'LỖI'}</em>` : ''}</label>`;
      }).join('')}</div>
      <div class="bidir-action-row"><span class="bidir-inline-status">Đã chọn ${assessment.selectedTestIds.size}/${BIDIR_TEST_CASES.length} ca.</span><button class="primary-button" type="button" data-bidir-action="run-tests" ${canRun ? '' : 'disabled'}>Chạy ${assessment.selectedTestIds.size || ''} ca đã chọn</button></div>
      ${assessment.testMessage ? `<div class="bidir-feedback ${assessment.testError ? 'is-error' : 'is-good'}" role="status">${bidirEscape(assessment.testMessage)}</div>` : ''}
      ${results.length ? `<div class="bidir-test-results"><div class="bidir-card-heading"><span><i>03</i><b>Kết quả từ code vừa sửa</b></span><small>${allPassed ? 'Đủ bộ bắt buộc' : 'Còn ca cần chạy'}</small></div><div class="bidir-test-result-list">${results.map(result => `<details class="bidir-test-result ${result.pass ? 'is-pass' : 'is-fail'}"><summary><b>${bidirEscape(result.name)}</b><span>${result.pass ? '✓ Đạt' : '✕ Lỗi'}</span></summary><p>Đầu vào: [${result.input.join(', ')}] · nhận được [${result.output?.join(', ') || '—'}] · mong đợi [${result.expected?.join(', ') || '—'}]${result.error ? ` · ${bidirEscape(result.error)}` : ''}</p>${result.stats ? `<small>So sánh hai chiều/cơ bản: ${result.stats.bidirComparisons}/${result.stats.classicComparisons} · lệnh swap: ${result.stats.bidirSwapCalls}/${result.stats.classicSwapCalls} · đổi chỗ thật: ${result.stats.bidirExchanges}/${result.stats.classicExchanges} · cập nhật min/max theo code: ${result.stats.bidirMinUpdates}/${result.stats.bidirMaxUpdates}</small>` : ''}</details>`).join('')}</div></div>` : ''}
      ${allPassed ? `<div class="bidir-fill-success"><b>Đủ 9 ca đều đạt.</b><span>Kết quả được tạo từ dòng code đã sửa và bộ dữ liệu bạn vừa chạy.</span><button class="primary-button" type="button" data-bidir-action="next-stage">Sang thử thách →</button></div>` : ''}
    </div>
  </section>`;
}

function renderBidirStageFive() {
  return renderPracticeFinalChallenge('bidirectional-selection', bidirectionalPracticeSession, bidirEscape, renderBidirectionalPractice, 'bidir');
}

function renderBidirCompletion() {
  return renderPracticeFinalCompletion(bidirectionalPracticeSession, 'bidirectional-selection', bidirEscape, 'bidir');
}
