function bidirTraceFrame(frame, index) {
  const current = index === bidirectionalPracticeSession.traceIndex;
  const phase = frame.phase;
  const badges = [];
  if (Number.isInteger(frame.minIndex)) badges.push(`<span class="bidir-mini-badge min">min ${frame.minIndex}</span>`);
  if (Number.isInteger(frame.maxIndex)) badges.push(`<span class="bidir-mini-badge max">max ${frame.maxIndex}</span>`);
  return `<button type="button" class="bidir-log-row ${current ? 'is-current' : ''} ${['swap-min', 'swap-max'].includes(phase) ? 'is-swap' : ''}"
    data-bidir-action="trace-jump" data-index="${index}" aria-current="${current ? 'step' : 'false'}">
    <span class="bidir-log-number">${String(index + 1).padStart(2, '0')}</span>
    <span class="bidir-log-main"><b>${bidirEscape(frame.label)}</b><small>${bidirEscape(frame.detail)}</small></span>
    <span class="bidir-log-tags">${badges.join('')}<i>dòng ${frame.line + 1}</i></span>
  </button>`;
}

function renderBidirArray(values, options = {}) {
  const {
    left = null, right = null, minIndex = null, maxIndex = null,
    activeIndex = null, pickedSwap = [], clickable = false, selectableRange = null,
    selectedExtreme = null, sortedLeft = 0, sortedRight = values.length - 1,
  } = options;
  return `<div class="bidir-array" style="--bidir-count:${values.length}">${values.map((value, index) => {
    const classes = [
      'bidir-cell', index === minIndex ? 'is-min' : '', index === maxIndex ? 'is-max' : '',
      index === activeIndex ? 'is-active' : '', pickedSwap.includes(index) ? 'is-picked' : '',
      index < sortedLeft || index > sortedRight ? 'is-fixed' : '',
      index === selectedExtreme ? 'is-selected' : '',
    ].filter(Boolean).join(' ');
    const disabled = clickable && selectableRange && (index < selectableRange[0] || index > selectableRange[1]);
    const body = `<b>${bidirEscape(value)}</b><small>a[${index}]</small>${index === minIndex ? '<i class="bidir-value-badge min">MIN</i>' : ''}${index === maxIndex ? '<i class="bidir-value-badge max">MAX</i>' : ''}`;
    return clickable
      ? `<button type="button" class="${classes}" data-bidir-action="cell" data-index="${index}" aria-label="a[${index}] bằng ${value}" ${disabled ? 'disabled' : ''}>${body}</button>`
      : `<div class="${classes}" aria-label="a[${index}] bằng ${value}">${body}</div>`;
  }).join('')}</div>`;
}

function renderBidirectionalPractice() {
  const session = bidirectionalPracticeSession;
  if (!session) return;
  const percent = session.completed ? 100 : session.stage * 20;
  $('#bidir-progress-label').textContent = session.completed ? 'Đã hoàn thành 5/5 bước' : `Bước ${session.stage + 1}/5 · ${BIDIR_STAGE_NAMES[session.stage]}`;
  $('#bidir-progress-percent').textContent = `${percent}%`;
  $('#bidir-progress-fill').style.width = `${percent}%`;
  $('#bidir-stage-track').innerHTML = BIDIR_STAGE_NAMES.map((name, index) => {
    const state = index < session.stage || session.completed ? 'is-complete' : index === session.stage ? 'is-active' : '';
    return `<li class="${state}" ${index === session.stage && !session.completed ? 'aria-current="step"' : ''}><span>${index < session.stage || session.completed ? '✓' : index + 1}</span><small>${bidirEscape(name)}</small></li>`;
  }).join('');
  $('#bidir-stage-kicker').textContent = BIDIR_STAGE_INTROS[Math.min(session.stage, 4)][0];
  $('#bidir-stage-description').textContent = BIDIR_STAGE_INTROS[Math.min(session.stage, 4)][1];
  $('#bidir-stage-content').innerHTML = session.completed
    ? renderBidirCompletion()
    : [renderBidirStageOne, renderBidirStageTwo, renderBidirStageThree, renderBidirStageFour, renderBidirStageFive][session.stage]();
}

function renderBidirFillLine(line) {
  const replacements = {
    '{{outer}}': 'outer',
    '{{min}}': 'min',
    '{{max}}': 'max',
    '{{adjust-condition}}': 'adjust-condition',
    '{{adjust}}': 'adjust',
  };
  return line.replace(/\{\{([\w-]+)\}\}/g, (token, id) => {
    const fillId = replacements[token];
    const selectedId = bidirectionalPracticeSession.fill[fillId];
    const piece = BIDIR_FILL_BANK.find(item => item.id === selectedId);
    const slot = BIDIR_FILL_SLOTS.find(item => item.id === fillId);
    const checked = bidirectionalPracticeSession.fillChecked;
    const correct = selectedId && piece?.slot === fillId;
    const state = checked ? correct ? 'is-correct' : 'is-wrong' : '';
    return `<button type="button" class="bidir-code-slot ${state} ${bidirectionalPracticeSession.selectedSlot === fillId ? 'is-selected' : ''}"
      data-bidir-action="fill-slot" data-slot="${fillId}" aria-label="${bidirEscape(slot.label)}">${piece ? bidirEscape(piece.text) : 'chọn mảnh'}</button>`;
  });
}

function renderBidirStageOne() {
  const session = bidirectionalPracticeSession;
  const template = buildBidirectionalSource(session.values).map((line, index) => ({ line, index }));
  template[5].line = '    for (int left = 0, right = n - 1; {{outer}}; ++left, --right) {';
  template[9].line = '            if ({{min}}) minIndex = k;';
  template[10].line = '            if ({{max}}) maxIndex = k;';
  template[13].line = '        if ({{adjust-condition}}) {{adjust}}';
  const filled = Object.keys(session.fill).length;
  return `<section class="bidir-step-one">
    <div class="bidir-code-card">
      <div class="bidir-card-heading"><span><i>01</i><b>Chương trình liên tục</b></span><small>C++17 · ${filled}/${BIDIR_FILL_SLOTS.length} vị trí</small></div>
      <div class="bidir-fill-code" role="group" aria-label="Code có vị trí cần điền">${template.map(({ line, index }) =>
        `<div class="bidir-code-line"><span>${String(index + 1).padStart(2, '0')}</span><code>${renderBidirFillLine(bidirEscape(line))}</code></div>`).join('')}</div>
    </div>
    <div class="bidir-fill-bank-card">
      <div class="bidir-card-heading"><span><i>02</i><b>Ngân hàng mảnh code</b></span><small>Có mảnh gây nhiễu</small></div>
      <p>Chọn một mảnh rồi chọn vị trí trong chương trình. Bạn có thể thay lựa chọn trước khi kiểm tra.</p>
      <div class="bidir-fragment-bank" role="group" aria-label="Mảnh code có thể dùng">${BIDIR_FILL_BANK.map(piece => {
        const used = Object.values(session.fill).includes(piece.id);
        return `<button type="button" class="bidir-fragment ${session.selectedPiece === piece.id ? 'is-selected' : ''} ${used ? 'is-used' : ''}"
          data-bidir-action="fill-piece" data-piece="${piece.id}" aria-pressed="${session.selectedPiece === piece.id}" ${used && session.fill[session.selectedSlot] !== piece.id ? 'disabled' : ''}>${bidirEscape(piece.text)}</button>`;
      }).join('')}</div>
      <div class="bidir-action-row"><span class="bidir-inline-status" role="status">${session.selectedSlot ? `Đang điền: ${bidirEscape(BIDIR_FILL_SLOTS.find(slot => slot.id === session.selectedSlot)?.label)}` : 'Chọn mảnh code, sau đó chọn ô trống.'}</span>
        <button class="primary-button" type="button" data-bidir-action="check-fill" ${filled < BIDIR_FILL_SLOTS.length ? 'disabled' : ''}>Kiểm tra phần ghép</button></div>
      ${session.fillChecked ? `<div class="bidir-feedback ${BIDIR_FILL_SLOTS.every(slot => BIDIR_FILL_BANK.find(piece => piece.id === session.fill[slot.id])?.slot === slot.id) ? 'is-good' : 'is-error'}" role="status">${BIDIR_FILL_SLOTS.map(slot => {
        const piece = BIDIR_FILL_BANK.find(item => item.id === session.fill[slot.id]);
        const ok = piece?.slot === slot.id;
        return `<span><b>${ok ? '✓' : '↻'} ${bidirEscape(slot.label)}</b> · ${ok ? 'đúng vị trí' : `đáp án là “${bidirEscape(slot.answer)}”`}</span>`;
      }).join('')}</div>` : ''}
    </div>
  </section>`;
}

function renderBidirCodePanel(activeLine) {
  const lines = buildBidirectionalSource(bidirectionalPracticeSession.values);
  return `<section class="bidir-code-rail"><div class="bidir-card-heading"><span><i>CODE</i><b>Mã đang chạy</b></span><small>C++17</small></div>
    <div class="bidir-code-list">${lines.map((line, index) => `<div class="bidir-code-rail-line ${index === activeLine ? 'is-active' : ''}" data-code-line="${index}"><span>${String(index + 1).padStart(2, '0')}</span><code>${bidirEscape(line || ' ')}</code></div>`).join('')}</div>
  </section>`;
}

function renderBidirStageTwo() {
  const session = bidirectionalPracticeSession;
  const frame = session.trace[session.traceIndex];
  markBidirMilestone(frame);
  const milestones = [
    ['start', 'Điểm bắt đầu'], ['compare', 'Lượt so sánh'], ['swap', 'Có đổi chỗ'], ['finish', 'Kết thúc'],
  ];
  const canContinue = milestones.every(([key]) => session.visitedMilestones.has(key));
  return `<section class="bidir-step-two">
    <div class="bidir-trace-workspace">
      <div class="bidir-trace-main">
        <section class="bidir-array-card">
          <div class="bidir-card-heading"><span><i>01</i><b>${bidirEscape(frame.label)}</b></span><small>Trace ${session.traceIndex + 1} / ${session.trace.length}</small></div>
          ${renderBidirArray(frame.arr, {
            left: frame.left, right: frame.right, minIndex: frame.minIndex, maxIndex: frame.maxIndex,
            sortedLeft: frame.phase === 'done' ? frame.arr.length : frame.phase === 'round-complete' ? frame.left + 1 : frame.left ?? 0,
            sortedRight: frame.phase === 'done' ? -1 : frame.phase === 'round-complete' ? frame.right - 1 : frame.right ?? frame.arr.length - 1,
          })}
          <div class="bidir-variable-grid">${[
            ['left', frame.left], ['right', frame.right], ['minIndex', frame.minIndex], ['maxIndex', frame.maxIndex], ['k', frame.k],
          ].map(([name, value]) => `<div><small>${name}</small><b>${value ?? '—'}</b></div>`).join('')}</div>
          <div class="bidir-counter-row"><span>So sánh <b>${frame.comparisons}</b></span><span>Lệnh swap <b>${frame.swapCalls}</b></span><span>Đổi vị trí <b>${frame.exchanges}</b></span><span>Vòng <b>${frame.rounds}</b></span></div>
          <div class="bidir-trace-detail"><b>${bidirEscape(frame.label)}</b><p>${bidirEscape(frame.detail)}</p></div>
          <div class="bidir-player">
            <div class="bidir-player-buttons"><button type="button" data-bidir-action="trace-prev" aria-label="Lùi một bước" ${session.traceIndex === 0 ? 'disabled' : ''}>←</button>
              <button type="button" class="is-play" data-bidir-action="trace-play">${session.traceTimer ? 'Tạm dừng' : 'Chạy trace'}</button>
              <button type="button" data-bidir-action="trace-next" aria-label="Tiến một bước" ${session.traceIndex >= session.trace.length - 1 ? 'disabled' : ''}>→</button>
              <button type="button" data-bidir-action="trace-reset">Tua đầu</button></div>
            <label>Tốc độ <select data-bidir-action="trace-speed" aria-label="Tốc độ chạy trace"><option value="1050" ${session.speed === 1050 ? 'selected' : ''}>Chậm</option><option value="650" ${session.speed === 650 ? 'selected' : ''}>Vừa</option><option value="300" ${session.speed === 300 ? 'selected' : ''}>Nhanh</option></select></label>
          </div>
        </section>
        <section class="bidir-log-card"><div class="bidir-card-heading"><span><i>02</i><b>Nhật ký trace</b></span><small>Bấm dòng để nhảy tới trạng thái</small></div>
          <div class="bidir-log-list" role="list" aria-label="Các bước trong nhật ký">${session.trace.map(bidirTraceFrame).join('')}</div>
        </section>
      </div>
      <aside class="bidir-trace-side">${renderBidirCodePanel(frame.line)}
        <section class="bidir-milestone-card"><div class="bidir-card-heading"><span><i>✓</i><b>Đã quan sát</b></span></div>${milestones.map(([key, label]) => `<div class="bidir-milestone ${session.visitedMilestones.has(key) ? 'is-done' : ''}"><span>${session.visitedMilestones.has(key) ? '✓' : '·'}</span>${label}</div>`).join('')}
          <button type="button" class="primary-button" data-bidir-action="next-stage" ${canContinue ? '' : 'disabled'}>Sang thao tác mảng →</button>
        </section>
      </aside>
    </div>
  </section>`;
}

function getBidirExtremes(arr, left, right) {
  let minIndex = left;
  let maxIndex = left;
  for (let index = left + 1; index <= right; index += 1) {
    if (arr[index] < arr[minIndex]) minIndex = index;
    if (arr[index] > arr[maxIndex]) maxIndex = index;
  }
  return { minIndex, maxIndex };
}

function renderBidirStageThree() {
  const state = bidirectionalPracticeSession.stage3;
  const phaseText = {
    'pick-min': 'Chạm ô có giá trị nhỏ nhất trong đoạn chưa xếp.',
    'pick-max': 'Chạm ô có giá trị lớn nhất trong đoạn chưa xếp.',
    predict: 'Dự đoán hai đầu sẽ nhận giá trị nào sau hai lần đổi.',
    'select-min': `Chọn hai ô a[${state.left}] và a[${state.minIndex}] để thực hiện swap thứ nhất.`,
    'select-max': `Chọn hai ô a[${state.right}] và a[${state.maxIndex}] để thực hiện swap thứ hai.`,
    done: 'Đầu trái và đầu phải đã được cố định cho lượt này.',
  }[state.substage];
  let action = '';
  if (state.substage === 'pick-min' || state.substage === 'pick-max') {
    action = `<button class="primary-button" type="button" data-bidir-action="confirm-extreme" ${state.pickedIndex === null ? 'disabled' : ''}>Xác nhận ${state.substage === 'pick-min' ? 'min' : 'max'}</button>`;
  } else if (state.substage === 'predict') {
    const values = [...new Set(state.arr)].sort((a, b) => a - b);
    action = `<div class="bidir-prediction"><label>Sau hai swap, a[${state.left}] là <select data-bidir-action="predict-left"><option value="">Chọn số</option>${values.map(value => `<option value="${value}">${value}</option>`).join('')}</select></label>
      <label>a[${state.right}] là <select data-bidir-action="predict-right"><option value="">Chọn số</option>${values.map(value => `<option value="${value}">${value}</option>`).join('')}</select></label>
      <button class="primary-button" type="button" data-bidir-action="check-prediction">Kiểm tra dự đoán</button></div>`;
  } else if (state.substage === 'select-min' || state.substage === 'select-max') {
    action = `<button class="primary-button" type="button" data-bidir-action="perform-swap" ${state.pickedSwap.length < 2 ? 'disabled' : ''}>Thực hiện swap ${state.substage === 'select-min' ? 'thứ nhất' : 'thứ hai'}</button>`;
  } else if (state.substage === 'done') {
    action = `<button class="primary-button" type="button" data-bidir-action="next-stage">Tiếp tục sửa lỗi →</button>`;
  }
  return `<section class="bidir-step-three">
    <div class="bidir-checkpoint"><span class="section-kicker">CHECKPOINT · LƯỢT 2</span><div><b>left = 1</b><b>right = 5</b></div><p>Dãy ngoài đoạn chưa xếp đã cố định: chỉ số 0 và 6. Chỉ được chọn trong a[1]…a[5].</p></div>
    <div class="bidir-array-card bidir-action-array"><div class="bidir-card-heading"><span><i>01</i><b>Mảng thao tác trực tiếp</b></span><small>Chạm một ô để chọn</small></div>
      ${renderBidirArray(state.arr, { left: state.left, right: state.right, minIndex: state.minIndex, maxIndex: state.maxIndex, clickable: true, selectableRange: [state.left, state.right], selectedExtreme: state.pickedIndex, pickedSwap: state.pickedSwap, sortedLeft: state.left, sortedRight: state.right })}
      <p class="bidir-action-instruction" role="status">${bidirEscape(phaseText)}</p>${action}
      ${state.feedback ? `<div class="bidir-feedback ${state.feedbackKind || ''}" role="status">${bidirEscape(state.feedback)}</div>` : ''}
    </div>
    <aside class="bidir-action-notes"><div class="bidir-card-heading"><span><i>02</i><b>Trạng thái lượt này</b></span></div>
      <div class="bidir-variable-grid"><div><small>minIndex</small><b>${state.minIndex ?? '—'}</b></div><div><small>maxIndex</small><b>${state.maxIndex ?? '—'}</b></div><div><small>Đoạn đang xét</small><b>[${state.left}, ${state.right}]</b></div></div>
      <p>Min đi về đầu trái. Max đi về đầu phải. Nếu max đang ở vị trí left trước swap đầu, chỉ số max phải dời theo phần tử vừa chuyển.</p>
      ${state.substage === 'done' ? `<div class="bidir-result-array"><span>Kết quả checkpoint</span><b>${state.arr.join(' · ')}</b></div>` : ''}
    </aside>
  </section>`;
}

function renderBidirStageFour() {
  const session = bidirectionalPracticeSession;
  const cases = session.testResults;
  const baselineBi = runBidirectionalSort(session.values);
  const baselineClassic = runClassicSelectionSort(session.values);
  const replacementOptions = ['maxIndex = k;', 'minIndex = k;', 'right = k;', 'maxIndex++;'];
  return `<section class="bidir-step-four">
    <div class="bidir-stage-four-left">
      <div class="bidir-repair-card"><div class="bidir-card-heading"><span><i>01</i><b>Tìm và sửa bug</b></span><small>${session.bugFixed ? 'Đã sửa' : 'Còn một lỗi'}</small></div>
        <p>Điều kiện đang kiểm tra ứng viên lớn hơn max hiện tại. Chỉ cần cập nhật đúng chỉ số của cực đại.</p>
        <pre class="bidir-bug-line"><code>if (a[k] &gt; a[maxIndex]) { <select data-bidir-action="repair-choice" aria-label="Chọn dòng lệnh thay thế"><option value="">Chọn câu lệnh</option>${replacementOptions.map(line => `<option value="${bidirEscape(line)}" ${session.repairChoice === line ? 'selected' : ''}>${bidirEscape(line)}</option>`).join('')}</select> }</code></pre>
        <div class="bidir-action-row"><span class="bidir-inline-status">${session.bugFixed ? 'Đúng: biến giữ vị trí của phần tử lớn nhất.' : 'Thử sửa rồi kiểm tra.'}</span><button class="primary-button" type="button" data-bidir-action="apply-repair">Áp dụng sửa lỗi</button></div>
        ${session.repairFeedback ? `<div class="bidir-feedback ${session.repairFeedbackKind || ''}" role="status">${bidirEscape(session.repairFeedback)}</div>` : ''}
      </div>
      <div class="bidir-comparison-card"><div><span class="section-kicker">CÙNG DỮ LIỆU MẪU</span><b>So sánh hai phiên bản</b></div><p>Selection cơ bản chỉ tìm min mỗi lượt; biến thể này tìm cả min và max để cố định hai đầu.</p>
        <div class="bidir-compare-stats"><span><small>So sánh · hai chiều</small><b>${baselineBi.comparisons}</b></span><span><small>So sánh · cơ bản</small><b>${baselineClassic.comparisons}</b></span><span><small>Đổi vị trí · hai chiều</small><b>${baselineBi.exchanges}</b></span><span><small>Đổi vị trí · cơ bản</small><b>${baselineClassic.exchanges}</b></span></div>
        <small>Số liệu được chạy trên cùng dãy ${session.values.join(', ')}; hai chiều giảm số vòng bao ngoài nhưng mỗi ứng viên được so sánh với cả min lẫn max.</small>
      </div>
    </div>
    <div class="bidir-tests-card"><div class="bidir-card-heading"><span><i>02</i><b>Bộ kiểm thử hành vi</b></span><small>${cases.length ? `${cases.filter(item => item.pass).length}/${cases.length} đạt` : '8 bộ dữ liệu'}</small></div>
      <p>Đây là mô phỏng hành vi thuật toán trong trang; trình duyệt không biên dịch C++. Mỗi hàng so kết quả thật của biến thể hai chiều với thứ tự tăng dần chuẩn.</p>
      <button class="primary-button" type="button" data-bidir-action="run-tests" ${session.bugFixed ? '' : 'disabled'}>Chạy toàn bộ ca kiểm thử</button>
      ${cases.length ? `<div class="bidir-test-table-wrap"><table class="bidir-test-table"><thead><tr><th>Ca</th><th>Đầu vào</th><th>Kết quả</th><th>So sánh</th><th>Đổi chỗ</th></tr></thead><tbody>${cases.map(item => `<tr class="${item.pass ? 'is-pass' : 'is-fail'}"><th>${bidirEscape(item.name)}</th><td>${item.input.join(', ')}</td><td>${item.output.join(', ')} ${item.pass ? '✓' : '✕'}</td><td>${item.bidirComparisons} / ${item.classicComparisons}</td><td>${item.bidirExchanges} / ${item.classicExchanges}</td></tr>`).join('')}</tbody></table><p class="bidir-table-key">Cột đếm ghi <b>hai chiều / Selection Sort cơ bản</b>, lấy từ lần chạy từng mảng.</p></div>` : ''}
    </div>
    <button class="primary-button" type="button" data-bidir-action="next-stage" ${cases.length === BIDIR_TEST_CASES.length && cases.every(item => item.pass) ? '' : 'disabled'}>Sang phần giải thích →</button>
  </section>`;
}

function renderBidirStageFive() {
  const session = bidirectionalPracticeSession;
  const prompts = [
    ['Mục tiêu hai đầu', 'Vì sao mỗi lượt tìm cả min lẫn max, và chúng được đưa về đâu?'],
    ['Điều chỉnh maxIndex', 'Vì sao cần kiểm tra maxIndex == left sau swap đầu?'],
    ['Vùng đã xử lý', 'Sau một lượt, phần nào đã được cố định và phần nào còn cần xét?'],
    ['Ca biên', 'Nêu một vài trường hợp biên cần kiểm tra và kết quả mong đợi.'],
  ];
  return `<section class="bidir-step-five">
    <div class="bidir-reflection-intro"><span class="section-kicker">VIẾT BẰNG LỜI CỦA BẠN</span><p>Trả lời ngắn theo từng ý. Mỗi ô rubric là một tiêu chí tự đối chiếu; đánh dấu khi câu trả lời của bạn đã nêu được ý đó.</p></div>
    <div class="bidir-reflection-grid">${prompts.map(([title, prompt], index) => `<label class="bidir-reflection-card"><span><i>0${index + 1}</i><b>${title}</b></span><small>${prompt}</small><textarea data-bidir-answer="${index}" rows="3" placeholder="Viết câu trả lời…">${bidirEscape(session.answers[index])}</textarea><span class="bidir-rubric-check"><input type="checkbox" data-bidir-rubric="${index}" ${session.rubricChecks[index] ? 'checked' : ''}><span>Tôi đã nêu rõ ý này trong câu trả lời</span><b>2 điểm tự đối chiếu</b></span></label>`).join('')}</div>
    <div class="bidir-action-row"><span class="bidir-inline-status">Không có chấm ngữ nghĩa tự động; rubric giúp bạn tự rà câu trả lời.</span><button class="primary-button" type="button" data-bidir-action="check-reflection">Đối chiếu rubric</button></div>
    ${session.rubricResults ? `<div class="bidir-rubric-results"><div><b>Rubric tự đối chiếu: ${session.rubricResults.score}/8</b><small>Điểm dựa trên việc bạn viết nội dung và tự đánh dấu từng tiêu chí.</small></div><ul>${session.rubricResults.items.map(item => `<li class="${item.met ? 'is-met' : ''}"><span>${item.met ? '✓' : '○'}</span><b>${bidirEscape(item.title)}</b><small>${item.met ? 'Đã tự xác nhận' : item.written ? 'Có viết, hãy kiểm tra lại ý này' : 'Chưa có câu trả lời'}</small></li>`).join('')}</ul>
      <p>${session.rubricResults.score === 8 ? 'Bạn đã rà đủ bốn ý. Hãy đọc lại câu trả lời một lượt trước khi kết thúc.' : 'Xem các tiêu chí còn trống, bổ sung ý rồi đối chiếu lại nếu muốn.'}</p>
      <button class="primary-button" type="button" data-bidir-action="finish">Hoàn thành lượt thực hành</button></div>` : ''}
  </section>`;
}

function renderBidirCompletion() {
  const session = bidirectionalPracticeSession;
  const result = session.rubricResults || { score: 0, items: [] };
  return `<section class="bidir-completion"><div class="bidir-completion-mark">✓</div><span class="section-kicker">HOÀN THÀNH LƯỢT THỰC HÀNH</span><h3>Đã đi hết năm giai đoạn</h3><p>Mảng cuối: <b>${session.run.values.join(' · ')}</b></p><div class="bidir-completion-stats"><span><small>Điểm rubric tự đối chiếu</small><b>${result.score}/8</b></span><span><small>So sánh thực tế</small><b>${session.run.comparisons}</b></span><span><small>Đổi vị trí thực tế</small><b>${session.run.exchanges}</b></span></div><ul class="bidir-completion-rubric">${result.items.map(item => `<li class="${item.met ? 'is-met' : ''}"><span>${item.met ? '✓' : '○'}</span><b>${bidirEscape(item.title)}</b><small>${item.met ? 'Đã tự xác nhận' : 'Có thể ôn lại ý này'}</small></li>`).join('')}</ul><div class="bidir-action-row"><button class="primary-button" type="button" data-bidir-action="restart">Thực hành lại</button><button class="small-button" type="button" data-bidir-action="back-setup">Chọn bài khác</button></div></section>`;
}
