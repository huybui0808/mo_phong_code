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
    const badges = `${index === minIndex ? '<i class="bidir-value-badge min">MIN</i>' : ''}${index === maxIndex ? '<i class="bidir-value-badge max">MAX</i>' : ''}`;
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
    const slot = BIDIR_FILL_SLOTS.find(item => item.id === slotId);
    const pieceId = bidirectionalPracticeSession.program.fill[slotId];
    const piece = BIDIR_FILL_BANK.find(item => item.id === pieceId);
    const state = slotStates[slotId];
    const resultClass = state ? state.correct ? 'is-correct' : 'is-wrong' : '';
    const slotButton = `<button type="button" class="bidir-code-slot ${piece ? 'is-filled' : 'is-empty'} ${resultClass} ${bidirectionalPracticeSession.interaction.selectedSlot === slotId ? 'is-selected' : ''}" data-bidir-action="fill-slot" data-slot="${slotId}" aria-label="${bidirEscape(slot.label)}${piece ? `: ${bidirEscape(piece.text)}` : ', ô thả mảnh code'}" title="Thả mảnh code vào đây hoặc chọn bằng bàn phím">${piece ? bidirEscape(piece.text) : '＋ mảnh'}</button>`;
    const clearButton = piece ? `<button type="button" class="bidir-slot-clear" data-bidir-action="clear-slot" data-slot="${slotId}" aria-label="Xóa mảnh tại ${bidirEscape(slot.label)}">×</button>` : '';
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
  const feedback = session.interaction.fillChecked ? `<div class="bidir-fill-feedback-list" role="status">${BIDIR_FILL_SLOTS.map(slot => {
    const state = slotStates[slot.id];
    return `<div class="${state?.correct ? 'is-good' : 'is-error'}"><b>${state?.correct ? '✓' : '↻'} ${bidirEscape(slot.label)}</b><span>${bidirEscape(state?.message || slot.why)}</span></div>`;
  }).join('')}</div>` : '';
  const allCorrect = session.progress.completedStages[0];
  return `<section class="bidir-step-one">
    <div class="bidir-code-card bidir-code-card-primary">
      <div class="bidir-editor-toolbar"><span class="bidir-editor-file"><i aria-hidden="true">‹›</i><b>sort.cpp</b></span><span class="bidir-editor-mode">C++17 · main() đã có sẵn</span><small>${filled}/${BIDIR_FILL_SLOTS.length} vị trí</small></div>
      <div class="bidir-fill-code" role="group" aria-label="Phần hàm sắp xếp với 9 vị trí cần hoàn thiện">${source.slice(4, 21).map((line, offset) => `<div class="bidir-code-line"><span>${String(offset + 5).padStart(2, '0')}</span><code>${renderBidirFillLine(line, slotStates)}</code></div>`).join('')}</div>
    </div>
    <aside class="bidir-fill-bank-card">
      <div class="bidir-card-heading"><span><i>02</i><b>Mảnh code</b></span><small>${BIDIR_FILL_BANK.length} mảnh</small></div>
      <p class="bidir-bank-tip"><span aria-hidden="true">↳</span> Mảnh <code>left</code> dùng được hai lần.</p>
      <div class="bidir-fragment-bank" role="group" aria-label="Ngân hàng mảnh code">${BIDIR_FILL_BANK.map(piece => {
        const used = Object.values(fill).filter(id => id === piece.id).length;
        return `<button type="button" class="bidir-fragment ${session.interaction.selectedPiece === piece.id ? 'is-selected' : ''} ${used ? 'is-used' : ''}" data-bidir-action="fill-piece" data-piece="${piece.id}" aria-pressed="${session.interaction.selectedPiece === piece.id}" title="Kéo mảnh này vào một ô trong code"><span class="bidir-drag-grip" aria-hidden="true">⠿</span><code>${bidirEscape(piece.text)}</code>${used ? `<small>Đã dùng ${used}</small>` : ''}</button>`;
      }).join('')}</div>
      <div class="bidir-action-row"><span class="bidir-inline-status" role="status">${session.interaction.selectedPiece ? `Đã chọn “${bidirEscape(BIDIR_FILL_BANK.find(piece => piece.id === session.interaction.selectedPiece)?.text)}” · chọn ô.` : session.interaction.selectedSlot ? `Đang chọn: ${bidirEscape(BIDIR_FILL_SLOTS.find(slot => slot.id === session.interaction.selectedSlot)?.label)}` : 'Chọn mảnh để ghép.'}</span>
        <button class="primary-button" type="button" data-bidir-action="check-fill">Kiểm tra</button></div>
      ${feedback}
      ${allCorrect ? `<div class="bidir-fill-success"><b>Chương trình đã hoàn thiện.</b><span>${BIDIR_FILL_SLOTS.length} vị trí hợp lệ; code này sẽ được dùng để tạo trace kế tiếp.</span><button class="primary-button" type="button" data-bidir-action="next-stage">Chạy chương trình →</button></div>` : ''}
    </aside>
  </section>`;
}

function renderBidirCodePanel(activeLine, source = null) {
  const lines = source || bidirectionalPracticeSession.program.filledSource || buildBidirectionalSource(bidirectionalPracticeSession.program.input);
  return `<section class="bidir-code-rail"><div class="bidir-card-heading"><span><i>CODE</i><b>Mã của lượt này</b></span><small>C++17 · dòng ${Number.isInteger(activeLine) ? activeLine + 1 : '—'}</small></div>
    <div class="bidir-code-list" aria-label="Chương trình đã ghép">${lines.map((line, index) => `<div class="bidir-code-rail-line ${index === activeLine ? 'is-active' : ''}" data-code-line="${index}"><span>${String(index + 1).padStart(2, '0')}</span><code>${bidirEscape(line || ' ')}</code></div>`).join('')}</div>
  </section>`;
}

function renderBidirVariableGrid(frame) {
  const variables = [
    ['left', frame.left], ['right', frame.right], ['k', frame.k],
    ['minIndex', frame.minIndex, frame.minValue], ['maxIndex', frame.maxIndex, frame.maxValue],
  ];
  return `<div class="bidir-variable-grid" aria-label="Biến tại trạng thái hiện tại">${variables.map(([name, value, dataValue]) => `<div><small>${name}</small><b>${value ?? '—'}</b>${dataValue !== undefined && dataValue !== null ? `<small>giá trị ${dataValue}</small>` : ''}</div>`).join('')}</div>`;
}

function renderBidirSummary(session) {
  const summary = session.execution.summary;
  return `<section class="bidir-run-summary" aria-label="Tổng kết lần chạy">
    <div class="bidir-summary-heading"><div><span class="section-kicker">TỔNG KẾT LẦN CHẠY</span><h4>Trace đã đi đến kết quả</h4></div><span class="bidir-run-result">${summary.initial.join(' · ')} <i>→</i> ${summary.values.join(' · ')}</span></div>
    <div class="bidir-summary-stats">${[
      ['So sánh', summary.comparisons], ['Cập nhật min', summary.minUpdates], ['Cập nhật max', summary.maxUpdates],
      ['Lệnh swap', summary.swapCalls], ['Đổi vị trí thật', summary.exchanges], ['Lượt lặp', summary.rounds],
    ].map(([label, value]) => `<span><small>${label}</small><b>${value}</b></span>`).join('')}</div>
    <div class="bidir-summary-bottom"><div><small>Vị trí đã cố định</small><b>${summary.fixedPositions.length ? summary.fixedPositions.map(index => `a[${index}] = ${summary.values[index]}`).join(' · ') : 'Không có lượt swap'}</b></div>
      <div><small>Thao tác đáng chú ý · bấm để xem lại</small><div class="bidir-summary-events">${summary.notable.map(item => {
        const index = session.execution.trace.indexOf(item);
        return `<button type="button" data-bidir-action="trace-jump" data-index="${index}">${bidirEscape(item.label)} · ${bidirEscape(item.detail)}</button>`;
      }).join('')}</div></div></div>
  </section>`;
}

function renderBidirStageTwo() {
  const session = bidirectionalPracticeSession;
  const { trace, traceIndex } = session.execution;
  const frame = trace[traceIndex];
  markBidirMilestone(frame);
  const milestones = [
    ['start', 'Bắt đầu'], ['compare', 'So sánh'], ['swap', 'Đổi chỗ'], ['finish', 'Kết quả'],
  ];
  const canContinue = milestones.every(([key]) => session.progress.traceMilestones.has(key));
  const atEnd = traceIndex === trace.length - 1;
  return `<section class="bidir-step-two">
    <div class="bidir-trace-workspace">
      <div class="bidir-trace-main">
        <section class="bidir-array-card">
          <div class="bidir-card-heading"><span><i>01</i><b>${bidirEscape(frame.label)}</b></span><small>Trace ${traceIndex + 1} / ${trace.length}</small></div>
          ${renderBidirArray(frame.arr, { ids: frame.ids, left: frame.left, right: frame.right, minIndex: frame.minIndex, maxIndex: frame.maxIndex,
            activeIndex: frame.k, fixedPositions: frame.fixedPositions })}
          ${renderBidirVariableGrid(frame)}
          <div class="bidir-counter-row"><span>So sánh <b>${frame.comparisons}</b></span><span>Cập nhật min <b>${frame.minUpdates}</b></span><span>Cập nhật max <b>${frame.maxUpdates}</b></span><span>Swap / đổi thật <b>${frame.swapCalls} / ${frame.exchanges}</b></span></div>
          <div class="bidir-trace-detail"><b>${bidirEscape(frame.label)}</b><p>${bidirEscape(frame.detail)}</p></div>
          <div class="bidir-player"><div class="bidir-player-buttons">
            <button type="button" data-bidir-action="trace-prev" aria-label="Lùi một trạng thái" ${traceIndex === 0 ? 'disabled' : ''}>← Lùi</button>
            <button type="button" class="is-play" data-bidir-action="trace-play">${session.execution.playbackTimer ? 'Tạm dừng' : 'Chạy trace'}</button>
            <button type="button" data-bidir-action="trace-next" aria-label="Tiến một trạng thái" ${atEnd ? 'disabled' : ''}>Tiếp →</button>
            <button type="button" data-bidir-action="trace-reset">Về đầu</button></div>
            <label>Tốc độ <select data-bidir-action="trace-speed" aria-label="Tốc độ trace"><option value="1050" ${session.execution.playbackSpeed === 1050 ? 'selected' : ''}>Chậm</option><option value="650" ${session.execution.playbackSpeed === 650 ? 'selected' : ''}>Vừa</option><option value="300" ${session.execution.playbackSpeed === 300 ? 'selected' : ''}>Nhanh</option></select></label>
          </div>
        </section>
        ${atEnd ? renderBidirSummary(session) : ''}
        <section class="bidir-log-card"><div class="bidir-card-heading"><span><i>02</i><b>Nhật ký thực thi</b></span><small>Bấm một thao tác để xem đúng trạng thái</small></div>
          <div class="bidir-log-list" role="list" aria-label="Nhật ký các trạng thái">${trace.map((frameItem, index) => `<button type="button" class="bidir-log-row ${index === traceIndex ? 'is-current' : ''} ${frameItem.phase.startsWith('swap') ? 'is-swap' : ''}" data-bidir-action="trace-jump" data-index="${index}" aria-current="${index === traceIndex ? 'step' : 'false'}"><span class="bidir-log-number">${String(index + 1).padStart(2, '0')}</span><span class="bidir-log-main"><b>${bidirEscape(frameItem.label)}</b><small>${bidirEscape(frameItem.detail)}</small></span><span class="bidir-log-tags"><i>dòng ${frameItem.line + 1}</i></span></button>`).join('')}</div>
        </section>
      </div>
      <aside class="bidir-trace-side">${renderBidirCodePanel(frame.line, session.program.filledSource)}
        <section class="bidir-milestone-card"><div class="bidir-card-heading"><span><i>✓</i><b>Đã quan sát</b></span></div>${milestones.map(([key, label]) => `<div class="bidir-milestone ${session.progress.traceMilestones.has(key) ? 'is-done' : ''}"><span>${session.progress.traceMilestones.has(key) ? '✓' : '·'}</span>${label}</div>`).join('')}
          <p>Đã hoàn thành ${session.progress.traceMilestones.size}/4 mốc. Kết quả và số đếm xuất hiện khi trace tới cuối.</p>
          <button type="button" class="primary-button" data-bidir-action="next-stage" ${canContinue ? '' : 'disabled'}>Tự thao tác trên mảng →</button>
        </section>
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
  const editedLines = [...assessment.repairSource];
  editedLines[assessment.repairLineIndex] = assessment.repairLineValue;
  const results = [...assessment.testResults.values()];
  const passed = results.filter(item => item.pass).length;
  const allPassed = BIDIR_TEST_CASES.every(test => assessment.testResults.get(test.id)?.pass);
  const canRun = Boolean(assessment.repairValid) && assessment.selectedTestIds.size > 0;
  const code = editedLines.map((line, index) => index === assessment.repairLineIndex
    ? `<div class="bidir-repair-code-line is-editing"><span>${String(index + 1).padStart(2, '0')}</span><code>                </code><textarea data-bidir-repair-line rows="1" spellcheck="false" aria-label="Sửa câu lệnh cập nhật maxIndex">${bidirEscape(assessment.repairLineValue)}</textarea></div>`
    : `<div class="bidir-repair-code-line ${index === assessment.repairLineIndex ? 'is-bug' : ''}"><span>${String(index + 1).padStart(2, '0')}</span><code>${bidirEscape(line || ' ')}</code></div>`).join('');
  return `<section class="bidir-step-four">
    <div class="bidir-repair-card"><div class="bidir-card-heading"><span><i>01</i><b>Sửa trực tiếp trong code</b></span><small>${assessment.repairValid ? 'Dòng đã đọc được' : 'Chưa kiểm tra dòng'}</small></div>
      <p>Nhánh dưới đã so sánh ứng viên với max, nhưng đang gán nhầm biến. Sửa câu lệnh được tô màu rồi yêu cầu bộ diễn giải kiểm tra cú pháp.</p>
      <div class="bidir-repair-editor" role="group" aria-label="Chương trình có dòng lỗi cần sửa">${code}</div>
      <div class="bidir-action-row"><span class="bidir-inline-status">Dòng này là một phần của chương trình đã ghép ở giai đoạn 1.</span><button class="primary-button" type="button" data-bidir-action="check-repair">Kiểm tra dòng sửa</button></div>
      ${assessment.repairFeedback ? `<div class="bidir-feedback ${assessment.repairError ? 'is-error' : 'is-good'}" role="status"><b>${assessment.repairError ? 'Chưa thể diễn giải dòng này' : 'Cú pháp trong phạm vi bài mẫu hợp lệ'}</b><span>${bidirEscape(assessment.repairFeedback)}</span></div>` : ''}
      <p class="bidir-bounded-note"><b>Giới hạn:</b> trình duyệt không biên dịch C++. Bộ mô phỏng chỉ đọc cú pháp giới hạn của chương trình mẫu và chạy logic đã phân tích; nó không chạy C++ tùy ý.</p>
    </div>
    <div class="bidir-tests-card"><div class="bidir-card-heading"><span><i>02</i><b>Chọn dữ liệu kiểm thử</b></span><small>${passed}/${results.length} ca vừa đạt</small></div>
      <p>Chọn từng ca để chạy thử; cần chạy đủ bộ bắt buộc trước khi sang phần giải thích. Sửa code sẽ xóa kết quả cũ để tránh dùng trạng thái lỗi thời.</p>
      <div class="bidir-test-case-grid">${BIDIR_TEST_CASES.map(test => {
        const result = assessment.testResults.get(test.id);
        const checked = assessment.selectedTestIds.has(test.id);
        return `<label class="bidir-test-case ${result ? result.pass ? 'is-pass' : 'is-fail' : ''}"><input type="checkbox" data-bidir-test="${test.id}" ${checked ? 'checked' : ''}><span><b>${bidirEscape(test.name)}</b><small>${bidirEscape(test.group)} · ${test.values.join(', ')}</small></span>${result ? `<em>${result.pass ? 'ĐẠT' : 'LỖI'}</em>` : ''}</label>`;
      }).join('')}</div>
      <div class="bidir-action-row"><span class="bidir-inline-status">Đã chọn ${assessment.selectedTestIds.size}/${BIDIR_TEST_CASES.length} ca.</span><button class="primary-button" type="button" data-bidir-action="run-tests" ${canRun ? '' : 'disabled'}>Chạy ${assessment.selectedTestIds.size || ''} ca đã chọn</button></div>
      ${assessment.testMessage ? `<div class="bidir-feedback ${assessment.testError ? 'is-error' : 'is-good'}" role="status">${bidirEscape(assessment.testMessage)}</div>` : ''}
      ${results.length ? `<div class="bidir-test-results"><div class="bidir-card-heading"><span><i>03</i><b>Kết quả từ code vừa sửa</b></span><small>${allPassed ? 'Đủ bộ bắt buộc' : 'Còn ca cần chạy'}</small></div><div class="bidir-test-result-list">${results.map(result => `<article class="bidir-test-result ${result.pass ? 'is-pass' : 'is-fail'}"><header><b>${bidirEscape(result.name)}</b><span>${result.pass ? '✓ Đạt' : '✕ Lỗi'}</span></header><p>Đầu vào: [${result.input.join(', ')}] · nhận được [${result.output?.join(', ') || '—'}] · mong đợi [${result.expected?.join(', ') || '—'}]${result.error ? ` · ${bidirEscape(result.error)}` : ''}</p>${result.stats ? `<small>So sánh hai chiều/cơ bản: ${result.stats.bidirComparisons}/${result.stats.classicComparisons} · lệnh swap: ${result.stats.bidirSwapCalls}/${result.stats.classicSwapCalls} · đổi chỗ thật: ${result.stats.bidirExchanges}/${result.stats.classicExchanges} · cập nhật min/max theo code: ${result.stats.bidirMinUpdates}/${result.stats.bidirMaxUpdates}</small>` : ''}</article>`).join('')}</div></div>` : ''}
      ${allPassed ? `<div class="bidir-fill-success"><b>Đủ 9 ca đều đạt.</b><span>Kết quả được tạo từ dòng code đã sửa và bộ dữ liệu bạn vừa chạy.</span><button class="primary-button" type="button" data-bidir-action="next-stage">Sang phần giải thích →</button></div>` : ''}
    </div>
  </section>`;
}

function renderBidirStageFive() {
  const session = bidirectionalPracticeSession;
  const assessment = session.assessment;
  const prompts = [
    ['Mục đích tìm min', 'Vì sao phải tìm min trong đoạn chưa xếp, và giá trị đó đi về đâu?', 'minIndex và phép swap thứ nhất'],
    ['Mục đích tìm max', 'Vì sao cùng lượt cần tìm max và đưa giá trị đó về đâu?', 'maxIndex và phép swap thứ hai'],
    ['Hai lần swap', 'Hai thao tác thay đổi những ô nào? Điều gì xảy ra nếu max nằm ở left trước swap đầu?', 'checkpoint, lịch sử swap và dòng điều chỉnh maxIndex'],
    ['Vùng đã và chưa xếp', 'Sau mỗi lượt, hai biên thay đổi ra sao và vì sao có thể bỏ qua chúng?', 'mảng sau lượt đầu và các chỉ số cố định'],
    ['Trường hợp đặc biệt', 'Ca kiểm thử nào giúp phát hiện lỗi? Kết quả và số đếm cho bạn biết điều gì?', '9 ca test và số liệu chạy thực tế'],
  ];
  const ratings = [
    ['Đủ ý', 2], ['Một phần', 1], ['Chưa đúng', 0],
  ];
  return `<section class="bidir-step-five">
    <div class="bidir-reflection-evidence"><div><span class="section-kicker">BẰNG CHỨNG TỪ LƯỢT NÀY</span><b>${session.execution.result.values.join(' · ')}</b></div><span>${session.interaction.actionHistory.length} thao tác mảng</span><span>${assessment.testResults.size}/${BIDIR_TEST_CASES.length} ca kiểm thử đạt</span><span>${session.execution.summary.comparisons} phép so sánh · ${session.execution.summary.exchanges} lần đổi thật</span></div>
    <div class="bidir-reflection-intro"><span class="section-kicker">VIẾT VÀ TỰ ĐỐI CHIẾU</span><p>Không có AI chấm ngữ nghĩa. Cách diễn đạt khác đáp án gợi ý vẫn được chấp nhận nếu đúng bản chất; hãy chọn mức theo rubric sau khi viết.</p></div>
    <div class="bidir-reflection-grid">${prompts.map(([title, prompt, evidence], index) => `<article class="bidir-reflection-card"><header><i>0${index + 1}</i><b>${title}</b><small>tối đa 2 điểm</small></header><p>${prompt}</p><details><summary>Bằng chứng để xem lại</summary><span>${evidence}</span></details><textarea data-bidir-answer="${index}" rows="4" aria-label="Trả lời: ${title}" placeholder="Giải thích bằng lời của bạn…">${bidirEscape(assessment.answers[index])}</textarea><div class="bidir-rubric-choice" role="group" aria-label="Tự đánh giá: ${title}">${ratings.map(([label, score]) => `<button type="button" class="${assessment.rubricRatings[index] === score ? 'is-selected' : ''}" data-bidir-action="rubric-rating" data-index="${index}" data-rating="${score}" aria-pressed="${assessment.rubricRatings[index] === score}">${label}<b>${score}</b></button>`).join('')}</div><small class="bidir-reflection-status">${assessment.answers[index].trim() ? assessment.rubricRatings[index] === null ? 'Đã viết · chưa tự đánh giá' : `${assessment.rubricRatings[index]}/2 · ${ratings.find(item => item[1] === assessment.rubricRatings[index])[0]}` : 'Chưa có câu trả lời · chưa đủ thông tin để đánh giá'}</small></article>`).join('')}</div>
    <div class="bidir-action-row"><span class="bidir-inline-status">Rubric gồm 5 tiêu chí × 2 điểm; nội dung câu trả lời chỉ giữ trong lượt hiện tại.</span><button class="primary-button" type="button" data-bidir-action="check-reflection">Tổng hợp rubric</button></div>
    ${assessment.rubricResult ? `<section class="bidir-rubric-results"><div><b>Tự đối chiếu: ${assessment.rubricResult.score}/10</b><small>Điểm dựa trên mức bạn tự chọn; ô trống được ghi là “chưa đủ thông tin”.</small></div><ul>${assessment.rubricResult.items.map(item => `<li class="${item.rating === 2 ? 'is-met' : ''}"><span>${item.rating === 2 ? '✓' : item.rating === 1 ? '◐' : item.rating === 0 ? '×' : '—'}</span><b>${bidirEscape(item.title)}</b><small>${bidirEscape(item.status)}</small></li>`).join('')}</ul><button class="primary-button" type="button" data-bidir-action="finish">Hoàn thành lượt thực hành</button></section>` : ''}
  </section>`;
}

function renderBidirCompletion() {
  const session = bidirectionalPracticeSession;
  const result = session.assessment.rubricResult;
  return `<section class="bidir-completion"><div class="bidir-completion-mark">✓</div><span class="section-kicker">HOÀN THÀNH PHÒNG THỰC HÀNH</span><h3>Code, trace và kiểm thử đã nối thành một lượt</h3><p>Mảng kết quả: <b>${session.execution.result.values.join(' · ')}</b></p><div class="bidir-completion-stats"><span><small>Rubric tự đối chiếu</small><b>${result.score}/10</b></span><span><small>So sánh hai chiều</small><b>${session.execution.summary.comparisons}</b></span><span><small>Đổi vị trí thật</small><b>${session.execution.summary.exchanges}</b></span></div><ul class="bidir-completion-rubric">${result.items.map(item => `<li class="${item.rating === 2 ? 'is-met' : ''}"><span>${item.rating === 2 ? '✓' : item.rating === 1 ? '◐' : item.rating === 0 ? '×' : '—'}</span><b>${bidirEscape(item.title)}</b><small>${bidirEscape(item.status)}</small></li>`).join('')}</ul><div class="bidir-action-row"><button class="primary-button" type="button" data-bidir-action="restart">Bắt đầu lượt mới</button><button class="small-button" type="button" data-bidir-action="back-setup">Về mục Thực hành</button></div></section>`;
}
