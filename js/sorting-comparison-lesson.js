/* Isolated, step-by-step comparison of three sorting algorithms. */
function buildSortingComparisonLesson(inputValues=dataValues,direction=sortDirectionFor('sorting-comparison')) {
  const input = Array.isArray(inputValues)?[...inputValues]:[5,2,8,1,6],descending=direction==='desc',orderWord=descending?'giảm dần':'tăng dần',extremeName=descending?'max':'min',extremeTitle=descending?'Max':'Min';

  function snapshot(state) {
    return {
      ...state,
      values: state.values.slice(),
      active: (state.active || []).slice(),
      sorted: (state.sorted || []).slice(),
      codeLines: (state.codeLines || []).slice(),
      codeLineOffsets: { ...(state.codeLineOffsets || {}) },
      swapFrom: state.swapFrom ?? null,
    };
  }

  function buildBubbleTrace() {
    const values = input.slice();
    const trace = [];
    const state = { values, i: null, j: null, active: [], sorted: [], codeLines: [7], comparisons: 0, writes: 0, action: 'Sẵn sàng', note: `Cùng bắt đầu với dãy [${input.join(', ')}].`, code: 'Chờ phép so sánh', done: false };
    trace.push(snapshot(state));
    for (let i = 0; i < values.length - 1; i += 1) {
      for (let j = 0; j < values.length - i - 1; j += 1) {
        const left = values[j];
        const right = values[j + 1];
        const swapped = descending?left<right:left>right,operator=descending?'<':'>';
        state.comparisons += 1;
        state.i = i;
        state.j = j;
        state.active = [j, j + 1];
        state.action = swapped ? 'So sánh rồi đổi chỗ' : 'So sánh, giữ nguyên';
        state.note = `${left} ${operator} ${right}${swapped ? ` nên đổi hai ô a[${j}] và a[${j + 1}].` : ' nên giữ nguyên thứ tự.'}`;
        state.code = swapped ? `if (a[j] ${operator} a[j + 1]) swap(a[j], a[j + 1]);` : `Điều kiện a[j] ${operator} a[j + 1] là sai.`;
        state.codeLines = [8];
        state.codeLineOffsets = swapped ? {} : {8:-1};
        if (swapped) {
          values[j] = right;
          values[j + 1] = left;
          state.writes += 2;
        }
        if (j === values.length - i - 2) {
          state.sorted = Array.from({ length: i + 1 }, (_, k) => values.length - 1 - k);
        }
        trace.push(snapshot(state));
      }
    }
    state.sorted = values.map((_, i) => i);
    state.active = [];
    state.i = null;
    state.j = null;
    state.action = 'Hoàn tất';
    state.note = `Sau mỗi lượt, phần tử ${descending?'nhỏ':'lớn'} nhất còn lại đã nổi về cuối đoạn chưa xếp.`;
    state.code = `Mảng đã ${orderWord}`;
    state.codeLines = [36];
    state.codeLineOffsets = {};
    state.done = true;
    trace.push(snapshot(state));
    return trace;
  }

  function buildSelectionTrace() {
    const values = input.slice();
    const trace = [];
    const state = { values, i: null, j: null, minIndex: null, active: [], sorted: [], codeLines: [14], comparisons: 0, writes: 0, action: 'Sẵn sàng', note: `Mỗi lượt tìm phần tử ${descending?'lớn nhất':'nhỏ nhất'} trong đoạn chưa xếp.`, code: 'Chờ lượt chọn đầu tiên', done: false };
    trace.push(snapshot(state));
    for (let i = 0; i < values.length - 1; i += 1) {
      let minIndex = i;
      for (let j = i + 1; j < values.length; j += 1) {
      const previousMin = minIndex;
        const isNewMin = descending?values[j]>values[minIndex]:values[j]<values[minIndex],operator=descending?'>':'<',indexName=`${extremeName}Index`;
        state.comparisons += 1;
        state.i = i;
        state.j = j;
        state.minIndex = isNewMin ? j : minIndex;
        state.active = [j];
        state.action = isNewMin ? `Tìm thấy ${extremeName} mới` : 'Kiểm tra ứng viên';
        state.note = `${values[j]} ${operator} ${extremeName} ${values[previousMin]}${isNewMin ? ` nên ${extremeName} chuyển sang a[${j}].` : `; ${extremeName} vẫn ở a[${minIndex}].`}`;
        state.code = isNewMin ? `if (a[j] ${operator} a[${indexName}]) ${indexName} = j;` : `Điều kiện a[j] ${operator} a[${indexName}] là sai.`;
        state.codeLines = [17];
        state.codeLineOffsets = isNewMin ? {} : {17:-1};
        if (isNewMin) minIndex = j;
        state.minIndex = minIndex;
        trace.push(snapshot(state));
      }
      const oldIndex = i;
      const newIndex = minIndex;
      if (minIndex !== i) {
        [values[i], values[minIndex]] = [values[minIndex], values[i]];
        state.writes += 2;
      }
      state.i = i;
      state.j = null;
      state.minIndex = i;
      state.swapFrom = minIndex !== i ? newIndex : null;
      state.active = minIndex !== i ? [oldIndex, newIndex] : [i];
      state.sorted = Array.from({ length: i + 1 }, (_, k) => k);
      state.action = minIndex !== i ? `Đưa ${extremeName} về đầu đoạn` : `${extremeTitle} đã ở đúng chỗ`;
      state.note = minIndex !== i
        ? `Đổi a[${oldIndex}] với a[${newIndex}]; đoạn đầu đã được xếp.`
        : `a[${i}] đã là ${descending?'lớn nhất':'nhỏ nhất'}; không cần ghi/đổi chỗ.`;
      state.code = minIndex !== i ? `swap(a[i], a[${extremeName}Index]);` : `Không cần swap vì ${extremeName}Index == i.`;
      state.codeLines = [19];
      state.codeLineOffsets = minIndex !== i ? {} : {19:-1};
      trace.push(snapshot(state));
    }
    state.sorted = values.map((_, i) => i);
    state.active = [];
    state.i = null;
    state.j = null;
    state.minIndex = null;
    state.action = 'Hoàn tất';
    state.note = `Mỗi lượt cố định đúng một phần tử ${descending?'lớn nhất':'nhỏ nhất'} vào đầu đoạn chưa xếp.`;
    state.code = `Mảng đã ${orderWord}`;
    state.codeLines = [37];
    state.codeLineOffsets = {};
    state.done = true;
    trace.push(snapshot(state));
    return trace;
  }

  function buildInsertionTrace() {
    const values = input.slice();
    const trace = [];
    const state = { values, i: null, j: null, active: [], sorted: [0], key: null, keyOrigin: null, hole: null, codeLines: [24], comparisons: 0, writes: 0, action: 'Sẵn sàng', note: 'Đoạn đầu một phần tử đã có thứ tự.', code: 'Chờ lấy key', done: false };
    trace.push(snapshot(state));
    for (let i = 1; i < values.length; i += 1) {
      const key = values[i];
      values[i] = null;
      let hole = i;
      state.i = i;
      state.j = i - 1;
      state.key = key;
      state.keyOrigin = i;
      state.hole = hole;
      state.active = [i];
      state.action = 'Nhấc key';
      state.note = `Tạm giữ ${key} làm key; dành a[${i}] để đặt lại key sau khi dời các giá trị đứng sau key theo thứ tự ${orderWord}.`;
      state.code = 'int key = a[i];';
      state.codeLines = [25];
      trace.push(snapshot(state));

      let j = i - 1;
      while (true) {
        state.i = i;
        state.j = j;
        state.active = j >= 0 ? [j] : [];
        state.codeLines = [26];
        if (j < 0) {
          state.action = 'Dừng dịch';
          state.note = `j = ${j} nên vế j >= 0 là sai; vòng while kết thúc trước khi đọc a[j].`;
          state.code = 'j >= 0 là sai; thoát while.';
          trace.push(snapshot(state));
          break;
        }
        // Count comparisons between array values only. The failed j >= 0
        // boundary guard is control flow, not a key/value comparison.
        state.comparisons += 1;
        if (descending?values[j]<key:values[j]>key) {
          const shifted = values[j];
          values[j + 1] = shifted;
          values[j] = null;
          hole = j;
          state.writes += 1;
          state.hole = hole;
          state.action = 'Dời phần tử, mở chỗ cho key';
          state.note = `${shifted} ${descending?'<':'>'} ${key}, dời ${shifted} sang phải; chỗ trống lùi về a[${j}].`;
          state.code = 'a[j + 1] = a[j];  --j;';
          state.codeLines = [27, 28];
          trace.push(snapshot(state));
          j -= 1;
        } else {
          state.action = 'Dừng dịch';
          state.note = `${values[j]} ${descending?'≥':'≤'} ${key}; đã tìm đúng vị trí để đặt key.`;
          state.code = `a[j] ${descending?'<':'>'} key là sai; thoát while.`;
          state.codeLines = [26];
          trace.push(snapshot(state));
          break;
        }
      }
      values[hole] = key;
      state.writes += 1;
      state.hole = null;
      state.key = null;
      state.keyOrigin = null;
      state.j = null;
      state.sorted = Array.from({ length: i + 1 }, (_, k) => k);
      state.active = [hole];
      state.action = 'Hạ key vào ô trống';
      state.note = `Đặt key ${key} vào a[${hole}]; đoạn từ a[0] đến a[${i}] đã có thứ tự.`;
      state.code = 'a[j + 1] = key;';
      state.codeLines = [30];
      trace.push(snapshot(state));
    }
    state.sorted = values.map((_, i) => i);
    state.active = [];
    state.i = null;
    state.j = null;
    state.action = 'Hoàn tất';
    state.note = `Mảng đã ${orderWord}; mỗi key được chèn vào đoạn đã xếp.`;
    state.code = `Mảng đã ${orderWord}`;
    state.codeLines = [38];
    state.codeLineOffsets = {};
    state.done = true;
    trace.push(snapshot(state));
    return trace;
  }

  const models = [
    { id: 'bubble', name: 'Nổi bọt', complexity: 'O(n²)', memory: 'O(1) · ổn định', trace: buildBubbleTrace() },
    { id: 'selection', name: 'Chọn trực tiếp', complexity: 'O(n²)', memory: 'O(1) · tối đa n−1 lần đổi', trace: buildSelectionTrace() },
    { id: 'insertion', name: 'Chèn vào đoạn đã xếp', complexity: 'O(n²) xấu nhất', memory: 'O(1) · O(n) khi gần xếp', trace: buildInsertionTrace() },
  ];
  const lastStep = Math.max(...models.map(model => model.trace.length - 1));
  return Array.from({ length: lastStep + 1 }, (_, step) => {
    const currentModels = models.map(model => ({
      id: model.id,
      name: model.name,
      complexity: model.complexity,
      memory: model.memory,
      totalSteps: model.trace.length - 1,
      step: Math.min(step, model.trace.length - 1),
      state: model.trace[Math.min(step, model.trace.length - 1)],
    }));
    const complete = step === lastStep;
    const note=complete
      ? 'Bộ đếm tính trên đúng dãy mẫu này: swap ghi hai ô; insertion tính mỗi lần dời và lần đặt key là một lần ghi mảng.'
      : 'Màu vàng/cam là vị trí đang xét; xanh lá là phần đã xếp; ô nét đứt là vị trí tạm dành cho key.';
    return {
      label: complete ? 'Cùng kết quả, lượng thao tác khác nhau' : `Ba cách xử lý · lượt ${step}/${lastStep}`,
      detail: 'Mỗi lần Tiếp, từng thuật toán thực hiện tối đa một thao tác trên cùng dãy. Thuật toán nào xong trước sẽ giữ nguyên kết quả.',
      summary: complete ? `Ba thuật toán cùng cho ra [${models[0].trace.at(-1).values.join(', ')}]; bộ đếm ghi lại công việc trên dãy mẫu.` : 'Đối chiếu thao tác, thứ tự phần tử và bộ đếm giữa ba thuật toán.',
      line: false,
      vars: [['lượt mô phỏng', `${step} / ${lastStep}`, 'Tiến cùng nhịp; mô hình xong sẽ đứng yên', true]],
      scene: {
        heading: `Một dãy đầu vào · sắp xếp ${orderWord}`,
        sortingComparison: { step, lastStep, models: currentModels, complete, input, direction, heading:`Một dãy đầu vào · sắp xếp ${orderWord}`, note },
        note,
        done: complete,
      },
    };
  });
}

function sortComparisonEscape(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function renderSortingComparisonScene(scene) {
  const models = scene.models || [],extremeName=scene.direction==='desc'?'max':'min';
  const tokenMarkup = model => {
    const state = model.state;
    const markers = index => {
      const labels = [];
      if (model.id === 'bubble') {
        if (state.j === index) labels.push('<span class="compare-marker marker-j">j</span>');
        if (state.j !== null && state.j + 1 === index) labels.push('<span class="compare-marker marker-j-next">j+1</span>');
      } else {
        if (state.i === index) labels.push('<span class="compare-marker marker-i">i</span>');
        if (state.j === index) labels.push('<span class="compare-marker marker-j">j</span>');
      }
      if (state.minIndex === index) labels.push(`<span class="compare-marker marker-min">${extremeName}</span>`);
      if (state.active?.includes(index) && state.i !== index && state.j !== index && state.minIndex !== index && !(model.id === 'bubble' && state.j + 1 === index)) labels.push('<span class="compare-marker marker-check">xét</span>');
      return labels.join('');
    };
    return `<div class="sort-compare-array" style="--compare-count:${state.values.length}">${state.values.map((value, index) => {
    const motion = model.id === 'bubble' && state.action === 'So sánh rồi đổi chỗ'
      ? (index === state.j ? 'is-motion-from-right' : index === state.j + 1 ? 'is-motion-from-left' : '')
      : model.id === 'selection' && state.action === `Đưa ${extremeName} về đầu đoạn`
        ? (index === state.i ? 'is-motion-from-right' : index === state.swapFrom ? 'is-motion-from-left' : '')
        : model.id === 'insertion' && state.action === 'Dời phần tử, mở chỗ cho key' && index === state.hole + 1
          ? 'is-motion-from-left'
          : model.id === 'insertion' && state.action === 'Hạ key vào ô trống' && state.active?.includes(index)
            ? 'is-motion-from-below'
            : '';
    const classes = [
        'sort-compare-cell',
        state.sorted?.includes(index) ? 'is-sorted' : '',
        state.active?.includes(index) ? 'is-active' : '',
        state.minIndex === index ? 'is-extreme' : '',
        state.hole === index ? 'is-hole' : '',
        motion,
      ].filter(Boolean).join(' ');
      return `<div class="${classes}" data-index="${index}"><div class="compare-marker-row">${markers(index)}</div><div class="compare-cell-body">${value === null ? '<span class="compare-hole-label">chờ key</span>' : `<b>${sortComparisonEscape(value)}</b>`}</div><small>a[${index}]</small></div>`;
    }).join('')}</div>`;
  };
  return `<div class="concept-lab-scene sort-compare-scene">
    <div class="sort-compare-intro"><span class="sort-compare-kicker">CÙNG DỮ LIỆU · CÙNG THỨ TỰ ${scene.direction==='desc'?'GIẢM':'TĂNG'} DẦN</span><h3 class="concept-heading">${sortComparisonEscape(scene.heading || 'Một dãy đầu vào · ba quy trình sắp xếp')}</h3><p>Dãy vào: <b>[${(scene.input||[]).join(', ')}]</b> · <b>Tiếp</b> để tiến từng thao tác. Ghi mảng: swap = 2 ô; chèn = mỗi lần dời/đặt key ghi 1 ô.</p></div>
    <div class="sort-compare-cards">${models.map(model => {
      const state = model.state;
      const progress = model.totalSteps ? Math.round(model.step / model.totalSteps * 100) : 100;
      const pointerText = model.id === 'bubble'
        ? `i = ${state.i ?? '—'}${state.j !== null ? ` · j = ${state.j}` : ''}`
        : model.id === 'selection'
          ? `i = ${state.i ?? '—'}${state.j !== null ? ` · j = ${state.j}` : ''}${state.minIndex !== null ? ` · ${extremeName} = a[${state.minIndex}]` : ''}`
          : `i = ${state.i ?? '—'}${state.j !== null ? ` · j = ${state.j}` : ''}${state.key !== null ? ` · key = ${state.key}` : ''}`;
      return `<article class="sort-compare-card algorithm-${model.id} ${state.done ? 'is-complete' : ''}" aria-label="${sortComparisonEscape(model.name)}">
        <header class="sort-compare-card-head"><div><span class="sort-compare-number">${model.id === 'bubble' ? '01' : model.id === 'selection' ? '02' : '03'}</span><h4>${sortComparisonEscape(model.name)}</h4></div><span class="sort-compare-big-o">${sortComparisonEscape(model.complexity)}</span></header>
        <div class="sort-compare-pointer-row"><span>${sortComparisonEscape(pointerText)}</span><span class="sort-compare-memory">${sortComparisonEscape(model.memory)}</span></div>
        ${tokenMarkup(model)}
        ${Number.isFinite(state.key) ? `<div class="sort-compare-held-key"><span>KEY ĐANG GIỮ</span><b>${sortComparisonEscape(state.key)}</b></div>` : ''}
        <div class="sort-compare-action"><b>${sortComparisonEscape(state.action)}</b><span>${sortComparisonEscape(state.note)}</span><code>${sortComparisonEscape(state.code)}</code></div>
        <div class="sort-compare-metrics"><span>So sánh <b>${state.comparisons}</b></span><span>Ghi vào mảng <b>${state.writes}</b></span><span>${state.done ? 'Đã xếp' : `Thao tác ${model.step}/${model.totalSteps}`}</span></div>
        <div class="sort-compare-progress" role="progressbar" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100"><i style="width:${progress}%"></i></div>
      </article>`;
    }).join('')}</div>
    <div class="sort-compare-footer"><b>${scene.complete ? 'CÙNG ĐẦU RA · KHÁC LƯỢNG CÔNG VIỆC' : 'CÁCH ĐỌC MÔ PHỎNG'}</b><span>${sortComparisonEscape(scene.note || '')}</span></div>
  </div>`;
}
