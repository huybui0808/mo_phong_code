function renderConceptTable(table){
  if(!table)return '';
  const active=table.active;
  return `<div class="concept-table-wrap"><table class="concept-dp-table"><thead><tr><th>${escapeHtml(table.caption||'DP')}</th>${table.columns.map(column=>`<th>${escapeHtml(column)}</th>`).join('')}</tr></thead><tbody>${table.rows.map((row,r)=>`<tr><th>${escapeHtml(row.label)}</th>${row.values.map((value,c)=>`<td class="${active?.row===r&&active?.col===c?'dp-cell-active':''}">${escapeHtml(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function renderComplexityGraph(focus='linear',focusN=8,requestedDomain=focusN){
  const curves=[
    {id:'constant',label:'O(1)',color:'#187c70',value:()=>1},
    {id:'logarithmic',label:'O(log n)',color:'#8067b3',value:n=>n<=1?n:Math.log2(n)},
    {id:'linear',label:'O(n)',color:'#d18a16',value:n=>n},
    {id:'linearithmic',label:'O(n log n)',color:'#2676a6',value:n=>n<=1?0:n*Math.log2(n)},
    {id:'quadratic',label:'O(n²)',color:'#c35f4f',value:n=>n*n},
  ];
  const selected=curves.some(curve=>curve.id===focus)?focus:'linear';
  const domainN=Math.max(4,Math.min(64,Math.trunc(Number(requestedDomain)||Number(focusN)||8)));
  focusN=Math.max(1,Math.min(domainN,Math.trunc(Number(focusN)||8)));
  const x0=70,x1=700,y0=370,y1=54,xAt=n=>x0+(x1-x0)*n/domainN;
  const maxY=Math.max(1,...curves.map(curve=>curve.value(domainN)))*1.08;
  const yAt=value=>y0-(y0-y1)*Math.max(0,Math.min(maxY,value))/maxY,activeX=xAt(focusN),sampleCount=Math.max(16,Math.min(48,domainN));
  const lines=curves.map(curve=>{
    const points=Array.from({length:sampleCount+1},(_,index)=>{const n=domainN*index/sampleCount;return `${index===0?'M':'L'} ${xAt(n).toFixed(1)} ${yAt(curve.value(n)).toFixed(1)}`;}).join(' ');
    const marker=`<circle class="complexity-point ${curve.id===selected?'is-active':''}" cx="${activeX.toFixed(1)}" cy="${yAt(curve.value(focusN)).toFixed(1)}" r="${curve.id===selected?6:3}" fill="${curve.color}"/>`;
    return `<path class="complexity-curve ${curve.id===selected?'is-active':''}" d="${points}" stroke="${curve.color}"/>${marker}`;
  }).join('');
  const grid=Array.from({length:5},(_,index)=>{const value=maxY*index/4,y=yAt(value);return `<line class="complexity-gridline" x1="${x0}" x2="${x1}" y1="${y}" y2="${y}"/><text class="complexity-tick" x="${x0-11}" y="${y+4}" text-anchor="end">${Number(value.toPrecision(2))}</text>`;}).join('');
  const xTicks=[...new Set([0,Math.round(domainN/4),Math.round(domainN/2),Math.round(domainN*3/4),domainN])].map(value=>`<line class="complexity-tick-mark" x1="${xAt(value)}" x2="${xAt(value)}" y1="${y0}" y2="${y0+5}"/><text class="complexity-tick" x="${xAt(value)}" y="${y0+20}" text-anchor="middle">${value}</text>`).join('');
  return `<div class="complexity-graph" role="group" aria-label="Đồ thị tăng trưởng các độ phức tạp Big-O tại n bằng ${focusN}"><svg class="complexity-plot" viewBox="0 0 760 420" role="img" aria-labelledby="complexity-plot-title complexity-plot-desc"><title id="complexity-plot-title">Đồ thị tăng trưởng Big-O</title><desc id="complexity-plot-desc">So sánh năm dạng tăng trưởng trên cùng trục n từ 0 đến ${domainN}; đường đang học được nhấn tại n bằng ${focusN}.</desc><text class="complexity-axis-title" x="${x0}" y="22">SỐ PHÉP TOÁN · THANG QUY MÔ MINH HỌA</text>${grid}<line class="complexity-axis" x1="${x0}" x2="${x0}" y1="${y1}" y2="${y0}"/><line class="complexity-axis" x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}"/>${xTicks}<line class="complexity-focus-guide" x1="${activeX}" x2="${activeX}" y1="${y1}" y2="${y0}"/>${lines}<text class="complexity-x-title" x="${x1+12}" y="${y0+4}">n</text></svg></div>`;
}

function renderExpansionStage(kind,frame){
  const s=frame.scene||{};
  if(kind==='conceptLab'){
    const active=s.active||[],confirmed=s.confirmed||[],warning=s.warning||[];
    if(typeof renderSemanticModel==='function'){
      const semanticScene=renderSemanticModel(currentLesson,frame);
      if(semanticScene)return semanticScene;
    }
    if(s.sortingComparison&&typeof renderSortingComparisonScene==='function')return renderSortingComparisonScene(s.sortingComparison);
    if(s.complexityGraph){
      return `<div class="concept-lab-scene complexity-concept-scene"><h3 class="concept-heading">${escapeHtml(s.heading||lessonDetails[currentLesson].caption)}</h3>${renderComplexityGraph(s.complexityGraph.active,s.complexityGraph.focusN,s.complexityGraph.domainN)}</div>`;
    }
    return `<div class="concept-lab-scene"><h3 class="concept-heading">${escapeHtml(s.heading||lessonDetails[currentLesson].caption)}</h3><div class="concept-lanes">${(s.lanes||[]).map(l=>`<section class="concept-lane"><h4>${escapeHtml(l.title)}</h4><div class="concept-items">${l.items.map((item,i)=>`<div class="concept-card ${active.includes(item.id)?'concept-active':''} ${confirmed.includes(item.id)?'concept-confirmed':''} ${warning.includes(item.id)?'concept-warning':''}" data-concept-id="${escapeHtml(item.id)}"><small>${escapeHtml(item.label||'')}</small><b>${escapeHtml(item.value)}</b></div>${i<l.items.length-1?'<span class="concept-separator">·</span>':''}`).join('')}</div></section>`).join('')}</div>${renderConceptTable(s.table)}<div class="concept-note"><span class="concept-note-mark">${s.done?'✓':'→'}</span><span>${escapeHtml(s.note||frame.summary)}</span></div></div>`;
  }
  if(kind==='valueFlow')return `<div class="value-flow-scene"><div class="scene-label">${escapeHtml(lessonDetails[currentLesson].title.toLocaleUpperCase('vi'))}</div><div class="value-flow-slots">${(s.slots||[]).map(([name,value,desc,state])=>`<div class="flow-slot ${state||''} ${s.focus===name?'flow-focus':''}" data-flow-name="${escapeHtml(name)}"><small>${escapeHtml(desc||'BIẾN')}</small><b>${escapeHtml(value)}</b><span>${escapeHtml(name)}</span></div>`).join('')}</div><div class="flow-expression"><span>THAO TÁC</span><b>${escapeHtml(s.expression||'Chờ lệnh')}</b></div>${s.result!==undefined&&s.result!==null?`<div class="flow-result"><small>KẾT QUẢ</small><b>${escapeHtml(s.result)}</b></div>`:''}</div>`;
  if(kind==='arrayLab'){
    const values=s.values||[],ids=s.ids||values.map((_,i)=>i),checked=s.checked||[];
    const result=s.result??(s.total!==undefined?`total = ${s.total}`:s.count!==undefined?`count = ${s.count}`:s.minIndex!==undefined&&s.maxIndex!==undefined?`min = ${values[s.minIndex]} · max = ${values[s.maxIndex]}`:s.found!==undefined?`index = ${s.found??-1}`:s.done?'Đã xử lý hết':'Đang cập nhật');
    return `<div class="array-lab-scene"><div class="scene-label">${escapeHtml(lessonDetails[currentLesson].title.toLocaleUpperCase('vi'))}</div><div class="lab-array" style="--lab-count:${values.length}"><div class="lab-cells">${values.map((value,i)=>`<div class="array-lab-cell ${i===s.active?'lab-current':''} ${i===s.secondary?'lab-secondary':''} ${checked.includes(i)?'lab-checked':''} ${i===s.minIndex?'lab-min':''} ${i===s.maxIndex?'lab-max':''} ${i===s.targetIndex?'lab-target':''} ${i===s.skipped?'lab-skipped':''}" data-index="${i}" data-token-id="${ids[i]}">${i===s.minIndex?'<span class="array-extreme-badge min-badge">MIN</span>':''}${i===s.maxIndex?'<span class="array-extreme-badge max-badge">MAX</span>':''}<b>${escapeHtml(value)}</b><small>a[${i}]</small></div>`).join('')}</div></div><div class="lab-operation">${escapeHtml(s.operation||frame.summary||s.note||'Duyệt dữ liệu')}</div><div class="lab-output"><b>${escapeHtml(result)}</b>${(s.output||[]).map(value=>`<i>${escapeHtml(value)}</i>`).join('')}</div>${s.done?'<div class="lab-complete">✓ Đã xử lý xong</div>':''}</div>`;
  }
  if(kind==='pattern'){
    const rows=s.rows||[],cells=rows.map(row=>Array.from(Array.isArray(row)?row:String(row??''),value=>value===null||value===undefined?null:String(value))),cols=Math.max(1,...cells.map(row=>row.length));
    const gridCells=Array.from({length:cells.length},(_,r)=>Array.from({length:cols},(_,c)=>{const value=cells[r]?.[c],visited=value!==null&&value!==undefined,printed=visited&&value.trim()!=='',active=s.active?.[0]===r&&s.active?.[1]===c;return `<span class="pattern-cell ${active?'pattern-current':''} ${printed?'pattern-filled':''} ${value==='.'?'pattern-alt':''} ${visited&&!printed?'pattern-space':''}" data-pattern-cell="${r}-${c}" style="grid-row:${r+1};grid-column:${c+1}">${escapeHtml(printed?value:visited?'':'·')}</span>`}).join('')).join('');
    return `<div class="pattern-scene"><div class="scene-label">VÒNG NGOÀI row · VÒNG TRONG col</div><div class="pattern-grid" style="--pattern-rows:${cells.length};--pattern-cols:${cols}">${gridCells}</div><div class="pattern-caption">${escapeHtml(s.done?'✓ Đã in đủ các hàng':s.active?`row = ${s.active[0]+1} · col = ${s.active[1]+1}`:'Chuẩn bị vòng lặp')}</div></div>`;
  }
  if(kind==='numberLab'){
    const divisors=s.divisors||[],tested=s.tested||[],total=Math.max(0,(s.limit||0)-1),progress=total?Math.min(100,(s.testedCount||0)/total*100):100,first=divisors[0],last=divisors.at(-1),active=s.active,phase=s.phase||'input';
    const hasRemainder=['trial','assign','break','done','exit'].includes(phase);
    const resultDivisor=phase==='trial'||phase==='assign'?active:hasRemainder?(s.resultDivisor??s.factor??null):null;
    const remainder=hasRemainder?(s.remainder??s.resultRemainder??(Number.isInteger(resultDivisor)?s.n%resultDivisor:null)):null;
    const conditionPhase=phase==='condition';
    const conditionValue=Number.isInteger(s.conditionD)?s.conditionD:Number.isInteger(s.d)?s.d:null;
    const equationText=phase==='input'?`Đã nhận n = ${s.n}; bước kế tiếp khởi tạo biến prime.`:
      phase==='initialize'?`n ${s.n>=2?'≥':'<'} 2 nên prime được khởi tạo bằng ${s.prime?'true':'false'}.`:
      conditionPhase?`${conditionValue} × ${conditionValue} = ${conditionValue*conditionValue} ${s.condition?'≤':'>'} ${s.n}; ${s.condition?'được vào thân vòng lặp.':'điều kiện sai, thoát vòng lặp.'}`:
      phase==='trial'?(remainder===0?`Dư 0 · ${active} chia hết cho ${s.n}; sắp thực hiện nhánh if.`:`Dư ${remainder} · ${active} không phải ước; prime giữ nguyên rồi vòng for tăng d.`):
      phase==='assign'?`Dư 0 · gán prime = false vì ${s.factor} là ước của ${s.n}.`:
      phase==='break'?`Đã tìm thấy ước ${s.factor}; break dừng các lượt thử tiếp theo.`:
      s.done?(s.factor?`Lượt tìm thấy: ${s.n} % ${s.factor} = 0; d này là ước của n.`:s.n<2?`${s.n} nhỏ hơn 2 nên không phải số nguyên tố.`:resultDivisor!==null?`Lượt cuối: ${s.n} % ${resultDivisor} = ${remainder}; không có ước tới √n.`:'Không cần thử ước vì √n nhỏ hơn 2.'):
      phase==='initialize'?`Khởi tạo prime = (n >= 2) = ${s.prime?'true':'false'}; chưa chạy vòng lặp.`:'Vòng lặp sẽ thử lần lượt các ước từ 2.';
    const loopCheck=phase==='input'?`n = ${s.n}`:phase==='initialize'?`prime = (n >= 2) = ${s.prime?'true':'false'}`:
      conditionPhase?`${conditionValue} × ${conditionValue} = ${conditionValue*conditionValue} ${s.condition?'≤':'>'} ${s.n}`:
      s.done?(s.factor?`${s.factor} là ước của ${s.n}`:Number.isInteger(s.conditionD)?`${s.conditionD} × ${s.conditionD} = ${s.conditionD*s.conditionD} > ${s.n}`:'Không cần thử d'):
      ['assign','break'].includes(phase)?`${s.n} % ${s.factor} = 0`:`d × d ≤ ${s.n}`;
    const cards=divisors.map(d=>{
      const checked=tested.includes(d),hit=checked&&s.n%d===0,current=(phase==='trial'||phase==='assign')&&d===active,upcoming=conditionPhase&&d===s.nextDivisor,completed=checked&&!current;
      const label=current?(phase==='trial'?'ĐANG THỬ':'ƯỚC TÌM THẤY'):upcoming?'SẮP THỬ':completed?`d = ${d}`:'ƯỚC d';
      const value=completed?(hit?'×':'✓'):d;
      const status=checked?(hit?'dư 0 · chia hết':`dư ${s.n%d} · không chia`):upcoming?'chờ điều kiện vòng lặp':'chưa thử';
      return `<div class="divisor-card ${current?'divisor-current':''} ${upcoming?'divisor-upcoming':''} ${hit?'divisor-hit':''} ${completed?'divisor-tested':''}" data-divisor="${d}"><small>${label}</small><b>${value}</b><span>${status}</span></div>`;
    }).join('');
    const heading=s.done?'KẾT QUẢ ƯỚC':conditionPhase?'ĐIỀU KIỆN VÒNG LẶP':phase==='trial'?'ƯỚC ĐANG THỬ · d':['assign','break'].includes(phase)?'ƯỚC ĐÃ TÌM THẤY':phase==='initialize'?'KHỞI TẠO BIẾN':'CHUẨN BỊ KIỂM TRA';
    const headingDetail=s.done?(s.factor?`d = ${s.factor}`:resultDivisor!==null?`đã thử tới d = ${resultDivisor}`:'Không cần thử'):
      conditionPhase?`d = ${conditionValue}`:phase==='trial'?`d = ${active}`:['assign','break'].includes(phase)?`d = ${s.factor}`:phase==='initialize'?'prime = n >= 2':phase==='input'?`n = ${s.n}`:first===undefined?'Chưa có ước cần thử':`d = ${s.nextDivisor??first}${last!==first?` đến ${last}`:''}`;
    const outcome=s.done?(s.factor?'Tìm thấy ước; thuật toán dừng sớm.':s.n<2?'n phải lớn hơn hoặc bằng 2.':'Mọi ước tới √n đều cho số dư khác 0.'):
      conditionPhase?(s.condition?'Điều kiện đúng; chuyển vào lệnh if.':'Điều kiện sai; bỏ qua thân vòng lặp.'):
      phase==='input'?'Bước kế tiếp khởi tạo biến prime.':['assign','break'].includes(phase)?'Đã xác định đây là hợp số.':phase==='initialize'?'Bước kế tiếp khởi tạo d = 2 rồi kiểm tra điều kiện for.':'Chỉ thử d khi d × d ≤ n.';
    const resultTone=s.factor?'has-factor':remainder!==null?'has-remainder':'';
    const conditionCaption=['input','initialize'].includes(phase)?'BƯỚC KẾ TIẾP':s.done?'Lý do kết luận':conditionPhase?'Kết quả điều kiện for':phase==='assign'?'Kết quả nhánh if':phase==='break'?'Lệnh break':phase==='trial'?'Kết quả điều kiện if':'Điều kiện tiếp tục vòng lặp';
    const conditionSummary=phase==='input'?'Khởi tạo biến prime':phase==='initialize'?'Khởi tạo d = 2':phase==='break'?`break · dừng sau khi tìm thấy ước ${s.factor}`:loopCheck;
    const conditionOutcome=phase==='input'?'Chưa vào vòng lặp.':phase==='initialize'?'Tiếp theo kiểm tra d × d ≤ n.':phase==='assign'?'Nhánh if đúng; prime vừa được gán false.':phase==='break'?'Thoát vòng lặp; các giá trị d tiếp theo không được thử.':phase==='trial'?(remainder===0?'Điều kiện if đúng; tiếp theo gán prime = false.':'Điều kiện if sai; tiếp theo vòng for tăng d.'):outcome;
    const equationLabel=phase==='input'?'ĐẦU VÀO CỦA CHƯƠNG TRÌNH':phase==='initialize'?'KHỞI TẠO BIẾN PRIME':conditionPhase?'ĐIỀU KIỆN FOR · d × d ≤ n':'MỖI LƯỢT TÍNH n % d = SỐ DƯ';
    const equationLeft=conditionPhase?conditionValue:s.n,equationSymbol=conditionPhase?'×':'%',equationRight=conditionPhase?conditionValue:(resultDivisor??'?'),equationResult=conditionPhase?conditionValue*conditionValue:(remainder??'?');
    const equationMarkup=phase==='input'?`<div class="prime-equation"><span class="division-value">n</span><span class="division-equals">=</span><span class="division-remainder">${s.n}</span></div>`:
      phase==='initialize'?`<div class="prime-equation"><span class="division-value">prime</span><span class="division-equals">=</span><span class="division-divisor">n ≥ 2</span><span class="division-equals">=</span><span class="division-remainder ${s.prime?'remainder-positive':'remainder-zero'}">${s.prime?'true':'false'}</span></div>`:
      `<div class="prime-equation"><span class="division-value" data-number-value>${equationLeft}</span><span class="division-symbol">${equationSymbol}</span><span class="division-divisor" data-divisor-target>${equationRight}</span><span class="division-equals">=</span><span class="division-remainder ${conditionPhase?(s.condition?'remainder-positive':'remainder-zero'):remainder===0?'remainder-zero':remainder!==null?'remainder-positive':''}">${equationResult}</span></div>`;
    return `<div class="number-lab-scene" data-phase="${phase}"><div class="scene-label">THỬ ƯỚC THEO VÒNG LẶP · d × d ≤ n</div><div class="number-candidate"><small>SỐ ĐANG KIỂM TRA · n</small><b>${s.n}</b><span>${s.done?(s.prime?'đã thử hết các ước cần thiết':'đã tìm thấy ước'):phase==='input'?'Số đầu vào đã được nhận':phase==='initialize'?`prime = ${s.prime?'true':'false'} · chuẩn bị vòng lặp`:conditionPhase?'đang kiểm tra điều kiện d × d ≤ n':['assign','break'].includes(phase)?`đã tìm thấy ước ${s.factor}`:'mỗi lượt thử n chia cho d'}</span></div><div class="prime-trial-heading"><span>${heading}</span><b>${headingDetail}</b></div><div class="divisor-window">${cards||'<div class="divisor-empty">Chưa có ước cần thử</div>'}</div><div class="prime-equation-panel ${resultTone}"><div class="prime-equation-label">${equationLabel}</div>${equationMarkup}<div class="prime-equation-explain">${escapeHtml(equationText)}</div></div><div class="prime-condition"><span>${conditionCaption}</span><b>${conditionSummary}</b><small>${conditionOutcome}</small></div><div class="divisor-progress"><span>Đã thử <b>${s.testedCount||0}</b> / ${total} ước</span><span>${total?`Tiến độ tới √n = ${s.limit}`:'Không cần thử ước'}</span><div class="divisor-progress-bar" role="progressbar" aria-label="Tiến độ thử ước" aria-valuenow="${Math.round(progress)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${progress}%"></i></div></div><div class="number-result-slot">${s.done?`<div class="number-result ${s.prime?'is-prime':'is-composite'}">${s.prime?'✓ Số nguyên tố':'× Hợp số'}</div>`:'<span class="number-result-placeholder" aria-hidden="true"></span>'}</div></div>`;
  }
  if(kind==='matrixLab'){
    const matrix=s.matrix||[],visited=(s.visited||[]).map(([r,c])=>`${r}-${c}`),rows=s.outputRows||[],currentOutput=s.currentOutput||[],total=matrix.length*(matrix[0]?.length||0),outputText=[...rows.map(row=>row.join(' ')),...(currentOutput.length?[currentOutput.join(' ')]:[])].join(' / '),conditionText=s.condition===true?' · đúng':s.condition===false?' · sai':'';
    const caption=s.phase==='initialize'?'Ma trận đã nạp; vòng lặp chưa chạy.':s.phase==='read'?`Vừa in a[${s.row}][${s.col}] = ${matrix[s.row]?.[s.col]}.`:s.phase==='inner-increment'?`Đã tăng col lên ${s.col}; tiếp theo kiểm tra điều kiện.`:s.phase==='inner-condition'&&!s.condition?`Đã hết cột của hàng ${s.row}; vòng trong dừng.`:s.phase==='outer-condition'&&!s.condition?'row không còn nhỏ hơn số hàng; vòng ngoài dừng.':s.phase==='newline'?`Đã in xong hàng ${s.row}; xuống dòng trong đầu ra.`:s.phase==='outer-increment'?`Tăng chỉ số hàng tới ${s.row}.`:s.done?'✓ Đã duyệt đủ hàng và cột.':`Đã đọc ${s.readCount??visited.length} / ${total} ô.`;
    return `<div class="matrix-lab-scene" data-phase="${escapeHtml(s.phase||'')}"><div class="scene-label">${escapeHtml(lessonDetails[currentLesson].title.toLocaleUpperCase('vi'))}</div><div class="matrix-grid" style="--matrix-cols:${matrix[0]?.length||1}">${matrix.flatMap((row,r)=>row.map((value,c)=>`<div class="matrix-cell ${s.active?.[0]===r&&s.active?.[1]===c?'matrix-current':''} ${visited.includes(`${r}-${c}`)?'matrix-visited':''}" data-cell="${r}-${c}"><b>${escapeHtml(value)}</b><small>a[${r}][${c}]</small></div>`)).join('')}</div><div class="matrix-index">row = ${s.row??'—'} <span>·</span> col = ${s.col??'—'}${conditionText?`<b>${escapeHtml(conditionText)}</b>`:''}</div><div class="matrix-output"><small>ĐẦU RA · cout</small><code>${escapeHtml(outputText||'Chưa in ô nào')}</code></div><div class="matrix-caption">${escapeHtml(caption)}</div></div>`;
  }
  return '';
}
