function renderConceptTable(table){
  if(!table)return '';
  const active=table.active;
  return `<div class="concept-table-wrap"><table class="concept-dp-table"><thead><tr><th>${escapeHtml(table.caption||'DP')}</th>${table.columns.map(column=>`<th>${escapeHtml(column)}</th>`).join('')}</tr></thead><tbody>${table.rows.map((row,r)=>`<tr><th>${escapeHtml(row.label)}</th>${row.values.map((value,c)=>`<td class="${active?.row===r&&active?.col===c?'dp-cell-active':''}">${escapeHtml(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function renderComplexityGraph(graph={}){
  const curves=[
    {id:'constant',label:'O(1)',color:'#187c70',value:()=>1},
    {id:'logarithmic',label:'O(log n)',color:'#8067b3',value:n=>n<=1?n:Math.log2(n)},
    {id:'linear',label:'O(n)',color:'#d18a16',value:n=>n},
    {id:'linearithmic',label:'O(n log n)',color:'#2676a6',value:n=>n<=1?0:n*Math.log2(n)},
    {id:'quadratic',label:'O(n²)',color:'#c35f4f',value:n=>n*n},
  ];
  const selected=curves.some(curve=>curve.id===graph.active)?graph.active:null;
  const domainN=Math.max(4,Math.min(64,Math.trunc(Number(graph.domainN)||Number(graph.focusN)||8)));
  const focusN=Math.max(1,Math.min(domainN,Math.trunc(Number(graph.focusN)||8)));
  const completed=new Set(graph.completed||[]),traveling=curves.some(curve=>curve.id===graph.traveling)?graph.traveling:null;
  const compact=typeof matchMedia==='function'&&matchMedia('(max-width: 560px)').matches;
  const [viewWidth,viewHeight,x0,x1,y0,y1]=compact?[400,270,48,350,230,48]:[760,420,70,700,370,54];
  const xAt=n=>x0+(x1-x0)*n/domainN;
  const maxY=Math.max(1,...curves.map(curve=>curve.value(domainN)))*1.08;
  const yAt=value=>y0-(y0-y1)*Math.max(0,Math.min(maxY,value))/maxY,activeX=xAt(focusN),sampleCount=Math.max(16,Math.min(48,domainN));
  const curvePath=new Map(curves.map(curve=>{
    const samples=Array.from({length:sampleCount+1},(_,index)=>{const n=domainN*index/sampleCount;return{n,x:xAt(n),y:yAt(curve.value(n))};});
    const d=samples.map((point,index)=>`${index===0?'M':'L'} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ');
    const measured=[...samples.filter(point=>point.n<focusN-1e-8),{n:focusN,x:xAt(focusN),y:yAt(curve.value(focusN))}];
    const prefix=measured.map((point,index)=>`${index===0?'M':'L'} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ');
    return [curve.id,{d,prefix}];
  }));
  const paths=curves.map(curve=>`<path class="complexity-curve ${curve.id===selected?'is-active':''}" data-curve-id="${curve.id}" d="${curvePath.get(curve.id).d}" stroke="${curve.color}"/>`).join('');
  const progress=curves.filter(curve=>completed.has(curve.id)||traveling===curve.id).map(curve=>`<path class="complexity-progress ${completed.has(curve.id)?'is-complete':'is-traveling'}" data-complexity-progress="${curve.id}" d="${curvePath.get(curve.id).prefix}" stroke="${curve.color}"/>`).join('');
  const markers=curves.filter(curve=>completed.has(curve.id)||traveling===curve.id).map(curve=>{
    const inFlight=traveling===curve.id,n=inFlight?0:focusN;
    return `<circle class="complexity-point ${curve.id===selected?'is-active':''} ${completed.has(curve.id)?'is-complete':''} ${inFlight?'is-traveling':''}" data-curve-id="${curve.id}" cx="${xAt(n).toFixed(1)}" cy="${yAt(curve.value(n)).toFixed(1)}" r="${curve.id===selected?7:5}" fill="${curve.color}"/>`;
  }).join('');
  const grid=Array.from({length:5},(_,index)=>{const value=maxY*index/4,y=yAt(value);return `<line class="complexity-gridline" x1="${x0}" x2="${x1}" y1="${y}" y2="${y}"/><text class="complexity-tick" x="${x0-11}" y="${y+4}" text-anchor="end">${Number(value.toPrecision(2))}</text>`;}).join('');
  const xTicks=[...new Set([0,Math.round(domainN/4),Math.round(domainN/2),Math.round(domainN*3/4),domainN])].map(value=>`<line class="complexity-tick-mark" x1="${xAt(value)}" x2="${xAt(value)}" y1="${y0}" y2="${y0+5}"/><text class="complexity-tick" x="${xAt(value)}" y="${y0+20}" text-anchor="middle">${value}</text>`).join('');
  const guide=graph.focusVisible?`<line class="complexity-focus-guide" x1="${activeX}" x2="${activeX}" y1="${y1}" y2="${y0}"/>`:'';
  return `<div class="complexity-graph" role="group" aria-label="Đồ thị Big-O trên miền n từ 0 đến ${domainN}${graph.focusVisible?`; kích thước đang xét n bằng ${focusN}`:''}"><svg class="complexity-plot ${compact?'is-compact':''}" viewBox="0 0 ${viewWidth} ${viewHeight}" role="img" aria-labelledby="complexity-plot-title complexity-plot-desc"><title id="complexity-plot-title">Đồ thị tăng trưởng Big-O</title><desc id="complexity-plot-desc">So sánh O(1), O(log n), O(n), O(n log n) và O(n²). ${traveling?`Điểm ${curves.find(curve=>curve.id===traveling).label} đang chạy theo đường cong; các dấu còn lại là mô hình đã đo.`:completed.size?`${completed.size} mô hình đã có điểm đo ở n = ${focusN}.`:graph.focusVisible?`Đường dọc đánh dấu n = ${focusN}.`:''}</desc><text class="complexity-axis-title" x="${x0}" y="${compact?25:22}">SỐ PHÉP TOÁN · THANG QUY MÔ MINH HỌA</text>${grid}<line class="complexity-axis" x1="${x0}" x2="${x0}" y1="${y1}" y2="${y0}"/><line class="complexity-axis" x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}"/>${xTicks}${guide}${paths}${progress}${markers}<text class="complexity-x-title" x="${x1+12}" y="${y0+4}">n</text></svg></div>`;
}

function renderTypedMemoryScene(frame){
  const scene=frame.scene||{},stored=new Set(scene.stored||[]),focus=scene.focus,slots=scene.slots||[];
  const token=slot=>`<span class="typed-memory-token type-${escapeHtml(slot.type)}" data-memory-id="${escapeHtml(slot.id)}"><b>${escapeHtml(slot.value)}</b></span>`;
  const lanes=slots.map(slot=>{
    const isStored=stored.has(slot.id),isCurrent=focus===slot.id;
    const destination=slot.type==='bool'
      ?`<div class="typed-memory-bool-track"><span class="typed-bool-option">false</span><span class="typed-bool-option ${isStored?'is-selected':''}">${isStored?token(slot):'<span class="typed-memory-empty">true</span>'}</span></div>`
      :`<div class="typed-memory-well type-${escapeHtml(slot.type)}">${isStored?token(slot):'<span class="typed-memory-empty">chưa khởi tạo</span>'}</div>`;
    return `<section class="typed-memory-lane type-${escapeHtml(slot.type)} ${isCurrent?'is-current':''} ${isStored?'is-stored':'is-pending'}" data-memory-slot="${escapeHtml(slot.id)}"><div class="typed-memory-source"><small>MÃ NGUỒN</small><div class="typed-memory-source-port">${isStored?'<span class="typed-memory-written">đã ghi</span>':token(slot)}</div></div><div class="typed-memory-track" aria-hidden="true"><span class="typed-memory-track-line"></span><b>↓</b></div><div class="typed-memory-cell"><header><b>${escapeHtml(slot.name)}</b><span>${escapeHtml(slot.typeLabel)}</span></header>${destination}<small class="typed-memory-cell-state">${isStored?'đã khởi tạo':'chưa khai báo'}</small></div></section>`;
  }).join('');
  const output=scene.output?scene.output.split(' ').map((value,index)=>`<span class="typed-output-token new-lesson-motion-token" data-motion-id="stdout-${index}" data-output-index="${index}">${escapeHtml(value)}</span>`).join('<span class="typed-output-space" aria-hidden="true"> </span>'):'<span class="typed-output-empty">chưa có kết quả</span>';
  return `<div class="typed-memory-scene"><div class="scene-label">BẢNG Ô NHỚ CÓ KIỂU · KHÔNG TỈ LỆ BYTE</div><div class="typed-memory-board">${lanes}</div><div class="typed-memory-operation"><span>ĐANG CHẠY</span><b>${escapeHtml(scene.expression||'main()')}</b></div><div class="typed-output-panel"><span>STDOUT</span><div class="typed-output-row" aria-live="polite">${output}</div></div><div class="typed-memory-complete ${scene.done?'is-done':''}">${scene.done?'return 0 · chương trình kết thúc':''}</div></div>`;
}

function renderIoPipelineScene(frame){
  const scene=frame.scene||{},phase=scene.phase||'declaring';
  const valueToken='<span class="io-value-token new-lesson-motion-token" data-motion-id="io-age-value"><b>'+escapeHtml(scene.inputValue||'16')+'</b></span>';
  const inputBody=scene.inputConsumed?'<span class="io-port-consumed">đã đọc</span>':valueToken;
  const ageBody=!scene.ageValue?'<span class="io-value-empty">chưa gán</span>':phase==='reading'?valueToken:'<b class="io-value-plain">'+escapeHtml(scene.ageValue)+'</b>';
  const outputBody=scene.outputValue?'<span class="io-output-prefix">'+escapeHtml(scene.outputPrefix||'Tuổi: ')+'</span>'+valueToken:'<span class="io-value-empty">trống</span>';
  const inputTone=phase==='reading'?'is-source-active':scene.inputConsumed?'is-stored':'is-pending';
  const ageTone=phase==='declaring'?'is-current':phase==='reading'?'is-receiver-active':scene.ageValue?'is-stored':'is-pending';
  const outputTone=phase==='printing'?'is-current':scene.outputValue?'is-stored':'is-pending';
  const inputRoute=phase==='reading'?'is-active':scene.inputConsumed?'is-processed':'';
  const outputRoute=phase==='printing'?'is-active':phase==='done'?'is-processed':'';
  const station=(kind,heading,eyebrow,body,status,tone)=>'<section class="io-station io-station-'+kind+' '+tone+'" role="group" aria-label="'+escapeHtml(heading+'; '+status)+'"><header><small>'+escapeHtml(eyebrow)+'</small><b>'+escapeHtml(heading)+'</b></header><div class="io-station-value">'+body+'</div><footer>'+escapeHtml(status)+'</footer></section>';
  const route=(label,state)=>'<div class="io-route '+state+'"><small>'+escapeHtml(label)+'</small><span class="io-route-arrow" aria-hidden="true">→</span></div>';
  return '<div class="io-pipeline-scene"><div class="scene-label">LUỒNG DỮ LIỆU · STDIN → AGE → STDOUT</div><div class="io-pipeline-board" role="group" aria-label="Luồng nhập dữ liệu vào age rồi xuất ra màn hình">'
    +station('input','stdin','NGUỒN ĐẦU VÀO',inputBody,scene.inputConsumed?'16 đã đọc':'16 đang chờ',inputTone)
    +route('cin',inputRoute)
    +station('memory','age · int','Ô NHỚ',ageBody,scene.ageValue?(phase==='reading'?'đang nhận 16':'giữ nguyên 16'):'chưa khởi tạo',ageTone)
    +route('cout',outputRoute)
    +station('output','stdout','MÀN HÌNH KẾT QUẢ',outputBody,scene.outputValue?(phase==='printing'?'đang in':'đã in'):'chưa in',outputTone)
    +'</div><div class="io-operation"><span>ĐANG CHẠY</span><b>'+escapeHtml(scene.expression||'main()')+'</b></div><div class="io-program-end '+(scene.done?'is-done':'')+'">'+(scene.done?'✓ Chương trình đã kết thúc':'Chương trình còn tiếp tục')+'</div></div>';
}

function renderOperatorBenchScene(frame){
  const scene=frame.scene||{},operands=scene.operands||{a:0,b:1};
  const symbolByPhase={sum:'+',quotient:'÷',remainder:'%',ratio:'÷',input:'·',output:'»',done:'✓'};
  const symbol=symbolByPhase[scene.activeRegister||scene.phase]||'·';
  const originText=scene.transferKey?'':scene.phase==='input'?'—':scene.phase==='output'?'···':scene.phase==='done'?'✓':'—';
  const registers=(scene.registers||[]).map(register=>{
    const active=register.id===scene.activeRegister,stored=register.stored;
    const value=register.id===scene.transferKey
      ?`<span class="operator-transfer-token new-lesson-motion-token" data-motion-id="operator-${escapeHtml(register.id)}"><b>${escapeHtml(register.value)}</b></span>`
      :stored?`<b class="operator-stored-value">${escapeHtml(register.value)}</b>`:'<span class="operator-register-empty">chưa tính</span>';
    return `<section class="operator-register ${active?'is-current':''} ${stored?'is-stored':'is-pending'}" data-operator-register="${escapeHtml(register.id)}" aria-label="${escapeHtml(register.id+'; '+(stored?register.value:'chưa tính'))}"><small>Ô KẾT QUẢ</small><b class="operator-register-name">${escapeHtml(register.id)}</b><div class="operator-register-value">${value}</div></section>`;
  }).join('');
  const output=scene.output
    ?scene.output.map((value,index)=>`<span class="operator-output-token new-lesson-motion-token" data-motion-id="operator-stdout-${index}" data-output-index="${index}">${escapeHtml(value)}</span>`).join('<i aria-hidden="true">,</i>')
    :'<span class="operator-output-empty">Chưa có dữ liệu được in</span>';
  const equation=scene.expression||'Chờ lệnh';
  const helper=scene.helper||'Hai toán hạng đã sẵn sàng';
  return `<div class="operator-bench-scene"><div class="scene-label">BÀN TÍNH · GIỮ NGUYÊN HAI TOÁN HẠNG</div><div class="operator-equation-area"><div class="operator-equation" role="group" aria-label="${escapeHtml(`a bằng ${operands.a}; phép ${equation}; b bằng ${operands.b}`)}"><div class="operator-operand" data-operator-operand="a"><small>TOÁN HẠNG</small><b>${escapeHtml(operands.a)}</b><span>a</span></div><span class="operator-symbol" aria-hidden="true">${symbol}</span><div class="operator-operand" data-operator-operand="b"><small>TOÁN HẠNG</small><b>${escapeHtml(operands.b)}</b><span>b</span></div><span class="operator-equals" aria-hidden="true">→</span><span class="operator-result-origin" aria-hidden="true">${originText}</span></div><div class="operator-expression">${escapeHtml(equation)}</div><div class="operator-helper">${escapeHtml(helper)}</div></div><div class="operator-registers" role="group" aria-label="Bốn ô nhớ kết quả">${registers}</div><section class="operator-stdout" aria-label="Kết quả chuẩn stdout"><header><small>STDOUT</small><b>${scene.output?'ĐÃ IN':'CHƯA IN'}</b></header><div class="operator-output-row" aria-live="polite">${output}</div></section><div class="operator-program-state ${scene.done?'is-done':''}" aria-live="polite">${scene.done?'✓ Chương trình đã kết thúc':'Chương trình đang chạy'}</div></div>`;
}

function renderCastWorkbenchScene(frame){
  const scene=frame.scene||{},a=scene.a??7,b=scene.b??2,whole=scene.whole??'3',exact=scene.exact??'3.5',pi=scene.pi??'3.14159',aAsDouble=Number(a).toFixed(1),bAsDouble=Number(b).toFixed(1),promoted=!['integer-ready','integer-result','whole-stored'].includes(scene.phase);
  const token=(id,value,type='int')=>`<span class="cast-token type-${type}" data-motion-id="${escapeHtml(id)}" aria-label="${escapeHtml(`${value}, ${type}`)}"><b>${escapeHtml(value)}</b><small>${escapeHtml(type)}</small></span>`;
  const placeholder=label=>`<span class="cast-port-placeholder">${escapeHtml(label)}</span>`;
  const wholeOrigin=scene.phase==='integer-result'?token('whole-value',whole,'int'):placeholder(scene.wholeStored?'✓':'chờ');
  const exactOrigin=scene.phase==='exact-result'?token('exact-value',exact,'double'):placeholder(scene.exactStored?'✓':'chờ');
  const conversionSource=promoted?`<span class="cast-conversion-static">${escapeHtml(b)} <small>int</small></span>`:token('promoted-two',String(b),'int');
  const conversionTarget=promoted?token('promoted-two',bAsDouble,'double'):placeholder('chờ');
  const piSource=scene.phase==='pi-source'?token('const-pi',pi,'double'):`<span class="cast-literal-static">${escapeHtml(pi)}</span>`;
  const piValue=scene.piStored?token('const-pi',pi,'double'):placeholder('—');
  const plainValues={whole:String(whole),exact:String(exact),pi:String(pi)};
  const slot=(id,name,type,value,stored,locked=false)=>`<section class="cast-slot ${stored?'is-stored':''} ${locked?'is-locked':''}" data-cast-slot="${id}" aria-label="${escapeHtml(`${name}; ${stored?plainValues[id]:'chưa khởi tạo'}${locked?'; const':''}`)}"><small>${type}${locked?' · CHỈ ĐỌC':''}</small><b>${name}</b><div class="cast-slot-value">${stored?value:placeholder('—')}</div></section>`;
  const wholeValue=scene.wholeStored?token('whole-value',String(whole),'int'):'';
  const exactValue=scene.exactStored?token('exact-value',String(exact),'double'):'';
  const outputs=[['whole',String(whole)],['exact',String(exact)],['pi',String(pi)]].map(([name,value],index)=>{
    const visible=index<scene.outputCount,content=visible?`<span class="cast-output-token" data-motion-id="stdout-${name}" data-source-slot="${name}"><b>${escapeHtml(value)}</b></span>`:'';
    return `<div class="cast-output-cell"><small>${name}</small><div>${content}</div></div>`;
  }).join('');
  return `<div class="cast-workbench-scene"><div class="scene-label">KIỂU DỮ LIỆU · BIỂU THỨC · Ô NHỚ</div><div class="cast-workbench-lanes"><section class="cast-lane cast-int-lane ${frame.line===0?'is-current':''}" aria-label="Phép chia số nguyên"><header><small>01 · HAI TOÁN HẠNG int</small><b>whole</b></header><div class="cast-equation"><span class="cast-value-box"><b>${escapeHtml(a)}</b><small>int</small></span><i>÷</i><span class="cast-value-box"><b>${escapeHtml(b)}</b><small>int</small></span><i>→</i><div class="cast-result-port">${wholeOrigin}</div></div><div class="cast-lane-note">${escapeHtml(a)} / ${escapeHtml(b)} lưu phần nguyên ${escapeHtml(whole)}</div></section><section class="cast-lane cast-double-lane ${frame.line===1?'is-current':''}" aria-label="Phép chia số thực"><header><small>02 · NÂNG TOÁN HẠNG SANG double</small><b>exact</b></header><div class="cast-equation"><span class="cast-value-box is-double"><b>${escapeHtml(aAsDouble)}</b><small>double</small></span><i>÷</i><span class="cast-value-box ${promoted?'is-double':''}"><b>${promoted?escapeHtml(bAsDouble):escapeHtml(b)}</b><small>${promoted?'double':'int'}</small></span><i>→</i><div class="cast-result-port">${exactOrigin}</div></div><div class="cast-promotion-rail"><small>${escapeHtml(b)} int → ${escapeHtml(bAsDouble)} double</small><div class="cast-promotion-track"><div>${conversionSource}</div><i>→</i><div>${conversionTarget}</div></div></div></section></div><div class="cast-constant-source"><small>CONST SOURCE</small><code>const double pi =</code><div>${piSource}</div><span>ghi một lần · sau đó chỉ đọc</span></div><div class="cast-memory-bank" role="group" aria-label="Ô nhớ sau khi khởi tạo">${slot('whole','whole','int',wholeValue,scene.wholeStored)}${slot('exact','exact','double',exactValue,scene.exactStored)}${slot('pi','pi','const double',piValue,scene.piStored,true)}</div><section class="cast-stdout-panel" aria-label="Kết quả chuẩn stdout"><header><small>STDOUT</small><b>${scene.outputCount?'ĐANG IN':'TRỐNG'}</b></header><div class="cast-output-row">${outputs}<span class="cast-newline ${scene.outputCount===3?'is-visible':''}" aria-label="xuống dòng">↵</span></div></section><div class="cast-program-state ${scene.done?'is-done':''}" aria-live="polite">${scene.done?'✓ Chương trình kết thúc':'Đang thực hiện dòng đã tô sáng'}</div></div>`;
}

function precedenceMotionToken(id,value,hidden=false,sourceRegister='',outputIndex=null){
  return `<span class="precedence-motion-token ${hidden?'is-hidden':''}" data-motion-id="${escapeHtml(id)}" ${sourceRegister?`data-source-register="${sourceRegister}"`:''} ${outputIndex===null?'':`data-output-index="${outputIndex}"`} aria-label="${escapeHtml(value)}" ${hidden?'aria-hidden="true"':''}><b>${escapeHtml(value)}</b></span>`;
}

function precedenceTreeNode(label,value,kind,x,y,active=false){
  return `<span class="precedence-tree-node ${kind} ${active?'is-active':''}" style="left:${x}%;top:${y}%" aria-label="${escapeHtml(label+(value?`; ${value}`:''))}"><b>${escapeHtml(label)}</b>${value?`<small>${escapeHtml(value)}</small>`:''}</span>`;
}

function renderPrecedenceTreeScene(frame){
  const s=frame.scene||{},productVisible=['product-x','store-x','add-y','store-y','output','done'].includes(s.phase),sumVisible=['add-y','store-y','output','done'].includes(s.phase);
  const xResult=s.xStored?`<span class="precedence-result-static">${s.x}</span>`:precedenceMotionToken('x-result',String(s.x),true);
  const yResult=s.yStored?`<span class="precedence-result-static">${s.y}</span>`:precedenceMotionToken('y-result',String(s.y),true);
  const xRegister=s.xStored?precedenceMotionToken('x-result',String(s.x)):'<span class="precedence-register-empty">chưa gán</span>';
  const yRegister=s.yStored?precedenceMotionToken('y-result',String(s.y)):'<span class="precedence-register-empty">chưa gán</span>';
  const output=s.stdout
    ?`<span class="precedence-output-value">${precedenceMotionToken('stdout-x',String(s.x),false,'x',0)}</span><span class="precedence-output-space" aria-hidden="true"> </span><span class="precedence-output-value">${precedenceMotionToken('stdout-y',String(s.y),false,'y',1)}</span><span class="precedence-newline" aria-label="xuống dòng">↵</span>`
    :'<span class="precedence-output-empty">Chưa in</span>';
  const xTree=`<section class="precedence-tree-card precedence-x-tree" aria-label="Cây cú pháp x bằng a cộng b nhân c"><header><div><small>KHÔNG CÓ NGOẶC</small><b>x = a + b * c</b></div><span>× trước +</span></header><div class="precedence-tree-visual" role="img" aria-label="Nút cộng có nhánh trái a và nhánh phải là cây nhân b với c"><svg viewBox="0 0 320 120" preserveAspectRatio="none" aria-hidden="true"><path d="M160 28 L48 53 M160 28 L244 53 M244 71 L205 85 M244 71 L280 85"/></svg>${precedenceTreeNode('a','2','precedence-operand',15,52)}${precedenceTreeNode('*','','precedence-operator precedence-multiply',76,52,s.focus==='x-product')}${precedenceTreeNode('b','3','precedence-operand',64,84)}${precedenceTreeNode('c','4','precedence-operand',87,84)}${precedenceTreeNode('+','','precedence-operator precedence-root',50,20,s.focus==='x-root')}<span class="precedence-tree-result precedence-product-result ${productVisible?'is-visible':''}" ${productVisible?'':'aria-hidden="true"'}>${precedenceMotionToken('x-product-result',String(s.product),!productVisible)}</span><span class="precedence-tree-result precedence-root-result ${s.xStored?'is-visible':''}" ${s.xStored?'':'aria-hidden="true"'}>${xResult}</span></div></section>`;
  const yTree=`<section class="precedence-tree-card precedence-y-tree" aria-label="Cây cú pháp y bằng ngoặc a cộng b rồi nhân c"><header><div><small>CÓ NGOẶC</small><b>y = (a + b) * c</b></div><span>(a + b) trước</span></header><div class="precedence-tree-visual" role="img" aria-label="Nút nhân có nhánh trái là nhóm cộng a với b, nhánh phải c"><svg viewBox="0 0 320 120" preserveAspectRatio="none" aria-hidden="true"><path d="M160 28 L120 53 M160 28 L275 53 M120 71 L83 85 M120 71 L157 85"/></svg><span class="precedence-group-frame" aria-hidden="true"><small>( )</small></span>${precedenceTreeNode('+','','precedence-operator precedence-group-add',38,52,s.focus==='y-add')}${precedenceTreeNode('c','4','precedence-operand',86,52)}${precedenceTreeNode('a','2','precedence-operand',26,84)}${precedenceTreeNode('b','3','precedence-operand',50,84)}${precedenceTreeNode('*','','precedence-operator precedence-root',50,20,s.focus==='y-root')}<span class="precedence-tree-result precedence-group-result ${sumVisible?'is-visible':''}" ${sumVisible?'':'aria-hidden="true"'}>${precedenceMotionToken('y-inside-sum',String(s.insideSum),!sumVisible)}</span><span class="precedence-tree-result precedence-root-result ${s.yStored?'is-visible':''}" ${s.yStored?'':'aria-hidden="true"'}>${yResult}</span></div></section>`;
  return `<div class="precedence-tree-scene"><div class="scene-label">CÂY CÚ PHÁP · THỨ TỰ TÍNH ĐƯỢC THỂ HIỆN BẰNG ĐỘ SÂU</div><div class="precedence-tree-pair">${xTree}${yTree}</div><div class="precedence-register-bank" role="group" aria-label="Hai biến kết quả"><section class="precedence-register ${s.xStored?'is-stored':''}" data-register-id="x"><small>BIẾN</small><b>x</b><div>${xRegister}</div></section><section class="precedence-register ${s.yStored?'is-stored':''}" data-register-id="y"><small>BIẾN</small><b>y</b><div>${yRegister}</div></section></div><section class="precedence-stdout" aria-label="Kết quả chuẩn stdout"><header><small>STDOUT</small><b>${s.stdout?'ĐÃ IN':'CHƯA IN'}</b></header><div class="precedence-output-row" aria-live="polite">${output}</div></section><div class="precedence-program-state ${s.done?'is-done':''}">${s.done?'✓ return 0 · chương trình kết thúc':'Đang tính đúng cụm được tô'}</div></div>`;
}

function summaryMotionToken(id,value,variant=''){
  return `<span class="summary-motion-token ${variant}" data-motion-id="${escapeHtml(id)}" aria-hidden="true">${escapeHtml(value)}</span>`;
}

function renderBaseSummaryScene(frame){
  const s=frame.scene||{},price=s.price??12,count=s.count??3,total=s.total??price*count,sourceValues=s.operandsAt==='source',calculatorValues=s.operandsAt==='calculator';
  const priceValue=sourceValues?summaryMotionToken('price-read',String(price),'summary-token-source'):`<b>${escapeHtml(price)}</b>`;
  const countValue=sourceValues?summaryMotionToken('count-read',String(count),'summary-token-source'):s.countStored?`<b>${escapeHtml(count)}</b>`:'<span class="summary-value-empty">—</span>';
  const pricePort=calculatorValues?summaryMotionToken('price-read',String(price),'summary-token-operand'):'<span class="summary-port-empty">chưa đọc</span>';
  const countPort=calculatorValues?summaryMotionToken('count-read',String(count),'summary-token-operand'):'<span class="summary-port-empty">chưa đọc</span>';
  const resultTokenStyle=s.done||s.resultAt==='calculator'?'summary-token-result':'summary-token-transfer';
  const calculatorResult=s.resultAt==='calculator'
    ?summaryMotionToken('total-result',String(total),resultTokenStyle)
    :s.calculated?`<b>${escapeHtml(total)}</b>`:'<span class="summary-value-empty">—</span>';
  const totalValue=s.resultAt==='total'
    ?summaryMotionToken('total-result',String(total),resultTokenStyle)
    :s.totalStored?`<b>${escapeHtml(total)}</b>`:'<span class="summary-value-empty">—</span>';
  const receiptValue=s.resultAt==='receipt'
    ?summaryMotionToken('total-result',String(total),resultTokenStyle)
    :s.outputPrinted?`<b>${escapeHtml(total)}</b>`:'<span class="summary-value-empty">—</span>';
  const sourceActive=s.phase==='price',quantityActive=s.phase==='count',calculatorActive=s.phase==='evaluate',totalActive=s.phase==='store',receiptActive=s.phase==='print';
  const priceDone=Boolean(s.countStored),countDone=Boolean(s.calculated),calculationDone=['store','print','done'].includes(s.phase),totalDone=['print','done'].includes(s.phase),receiptDone=s.phase==='done';
  const state=s.done?'✓ return 0 · chương trình đã kết thúc':s.phase==='price'?'ĐANG GÁN ĐƠN GIÁ':s.phase==='count'?'ĐANG GÁN SỐ LƯỢNG':s.phase==='evaluate'?`ĐANG NHÂN ${price} × ${count}`:s.phase==='store'?`ĐANG LƯU total = ${total}`:'ĐANG IN stdout';
  return `<div class="base-summary-scene" role="group" aria-label="Mô hình phiếu tính tiền: đơn giá, số lượng, thành tiền và đầu ra">
    <div class="summary-scene-label">PHIẾU TÍNH TIỀN · ĐƠN GIÁ × SỐ LƯỢNG</div>
    <div class="summary-source-row">
      <section class="summary-source-card summary-price-tag ${sourceActive?'is-active':''} ${priceDone?'is-done':''}" aria-label="Ô nhớ price, đơn giá ${escapeHtml(price)}, kiểu int">
        <small>Ô NHỚ · price · int</small><div class="summary-source-value">${priceValue}</div><span class="summary-source-caption">đơn giá</span><i class="summary-tag-hole" aria-hidden="true"></i>
      </section>
      <div class="summary-source-times" aria-hidden="true">×</div>
      <section class="summary-source-card summary-quantity-basket ${quantityActive?'is-active':''} ${countDone?'is-done':''}" aria-label="Ô nhớ count, số lượng ${s.countStored?escapeHtml(count):'chưa gán'}, kiểu int">
        <small>Ô NHỚ · count · int</small><div class="summary-source-value">${countValue}</div><span class="summary-source-caption">số lượng</span>
        <span class="summary-basket-units" aria-hidden="true">${s.countStored?Array.from({length:Math.min(5,Number(count))},()=>'<i></i>').join(''):'<i class="is-empty"></i><i class="is-empty"></i><i class="is-empty"></i>'}</span>
      </section>
    </div>
    <section class="summary-calculator ${calculatorActive?'is-active':''} ${calculationDone?'is-done':''}" aria-label="Máy nhân price nhân count">
      <header><small>MÁY NHÂN</small><b>price × count</b><span>${calculationDone?'đã tính':'chờ hai toán hạng'}</span></header>
      <div class="summary-calculation-track">
        <div class="summary-operand-port" aria-label="Giá trị price">${pricePort}</div><b class="summary-track-times" aria-hidden="true">×</b>
        <div class="summary-operand-port" aria-label="Giá trị count">${countPort}</div><b class="summary-track-equals" aria-hidden="true">=</b>
        <div class="summary-calculator-output" aria-label="Kết quả tạm ${s.calculated?escapeHtml(total):'chưa có'}"><small>KẾT QUẢ</small>${calculatorResult}</div>
      </div>
    </section>
    <div class="summary-destination-row">
      <section class="summary-total-register ${totalActive?'is-active':''} ${totalDone?'is-done':''}" aria-label="Biến total, thành tiền ${s.totalStored?escapeHtml(total):'chưa tính'}">
        <small>BIẾN ĐÍCH · total · int</small><div class="summary-total-value">${totalValue}</div><span>thành tiền</span>
      </section>
      <div class="summary-print-route ${receiptActive?'is-active':''}" aria-hidden="true">→</div>
      <section class="summary-receipt ${receiptActive?'is-active':''} ${receiptDone?'is-done':''}" aria-label="Phiếu stdout, ${s.outputPrinted?`đã in ${escapeHtml(total)}`:'chưa in'}">
        <header><small>STDOUT</small><b>PHIẾU IN</b></header><div class="summary-receipt-value">${receiptValue}</div><span>cout &lt;&lt; total</span>
      </section>
    </div>
    <div class="summary-program-state ${s.done?'is-done':''}" aria-live="polite">${escapeHtml(state)}</div>
  </div>`;
}

function renderExpansionStage(kind,frame){
  const s=frame.scene||{};
  if(kind==='scopeLifetime')return renderScopeLifetimeScene(frame);
  if(kind==='typedMemory')return renderTypedMemoryScene(frame);
  if(kind==='ioPipeline')return renderIoPipelineScene(frame);
  if(kind==='operatorBench')return renderOperatorBenchScene(frame);
  if(kind==='castWorkbench')return renderCastWorkbenchScene(frame);
  if(kind==='precedenceTree')return renderPrecedenceTreeScene(frame);
  if(kind==='summaryReceipt')return renderBaseSummaryScene(frame);
  if(kind==='conceptLab'){
    const active=s.active||[],confirmed=s.confirmed||[],warning=s.warning||[];
    if(typeof renderSemanticModel==='function'){
      const semanticScene=renderSemanticModel(currentLesson,frame);
      if(semanticScene)return semanticScene;
    }
    if(s.sortingComparison&&typeof renderSortingComparisonScene==='function')return renderSortingComparisonScene(s.sortingComparison);
    if(s.complexityGraph){
      return `<div class="concept-lab-scene complexity-concept-scene"><h3 class="concept-heading">${escapeHtml(s.heading||lessonDetails[currentLesson].caption)}</h3>${renderComplexityGraph(s.complexityGraph)}</div>`;
    }
    return `<div class="concept-lab-scene"><h3 class="concept-heading">${escapeHtml(s.heading||lessonDetails[currentLesson].caption)}</h3><div class="concept-lanes">${(s.lanes||[]).map(l=>`<section class="concept-lane"><h4>${escapeHtml(l.title)}</h4><div class="concept-items">${l.items.map((item,i)=>`<div class="concept-card ${active.includes(item.id)?'concept-active':''} ${confirmed.includes(item.id)?'concept-confirmed':''} ${warning.includes(item.id)?'concept-warning':''}" data-concept-id="${escapeHtml(item.id)}"><small>${escapeHtml(item.label||'')}</small><b>${escapeHtml(item.value)}</b></div>${i<l.items.length-1?'<span class="concept-separator">·</span>':''}`).join('')}</div></section>`).join('')}</div>${renderConceptTable(s.table)}<div class="concept-note"><span class="concept-note-mark">${s.done?'✓':'→'}</span><span>${escapeHtml(s.note||frame.summary)}</span></div></div>`;
  }
  if(kind==='valueFlow')return `<div class="value-flow-scene"><div class="scene-label">${escapeHtml(lessonDetails[currentLesson].title.toLocaleUpperCase('vi'))}</div><div class="value-flow-slots">${(s.slots||[]).map(([name,value,desc,state])=>`<div class="flow-slot ${state||''} ${s.focus===name?'flow-focus':''}" data-flow-name="${escapeHtml(name)}"><small>${escapeHtml(desc||'BIẾN')}</small><b>${escapeHtml(value)}</b><span>${escapeHtml(name)}</span></div>`).join('')}</div><div class="flow-expression"><span>THAO TÁC</span><b>${escapeHtml(s.expression||'Chờ lệnh')}</b></div>${s.result!==undefined&&s.result!==null?`<div class="flow-result"><small>KẾT QUẢ</small><b>${escapeHtml(s.result)}</b></div>`:''}</div>`;
  if(kind==='arrayLab'){
    const values=s.values||[],ids=s.ids||values.map((_,i)=>i),checked=s.checked||[];
    const result=s.result??(s.total!==undefined?`total = ${s.total}`:s.count!==undefined?`count = ${s.count}`:s.minIndex!==undefined&&s.maxIndex!==undefined?`min = ${values[s.minIndex]} · max = ${values[s.maxIndex]}`:s.found!==undefined?`index = ${s.found??-1}`:s.done?'Đã xử lý hết':'Đang cập nhật');
    return `<div class="array-lab-scene${currentLesson==='sum-n'?' sum-n-scene':currentLesson==='break-continue'?' break-continue-scene':''}"><div class="scene-label">${escapeHtml(lessonDetails[currentLesson].title.toLocaleUpperCase('vi'))}</div><div class="lab-array" style="--lab-count:${values.length}"><div class="lab-cells">${values.map((value,i)=>`<div class="array-lab-cell ${i===s.active?'lab-current':''} ${i===s.secondary?'lab-secondary':''} ${checked.includes(i)?'lab-checked':''} ${i===s.minIndex?'lab-min':''} ${i===s.maxIndex?'lab-max':''} ${i===s.targetIndex?'lab-target':''} ${i===s.skipped?'lab-skipped':''}" data-index="${i}" data-token-id="${ids[i]}">${i===s.minIndex?'<span class="array-extreme-badge min-badge">MIN</span>':''}${i===s.maxIndex?'<span class="array-extreme-badge max-badge">MAX</span>':''}<b>${escapeHtml(value)}</b><small>a[${i}]</small></div>`).join('')}</div></div><div class="lab-operation">${escapeHtml(s.operation||frame.summary||s.note||'Duyệt dữ liệu')}</div><div class="lab-output"><b>${escapeHtml(result)}</b>${(s.output||[]).map(value=>`<i>${escapeHtml(value)}</i>`).join('')}</div>${s.done?'<div class="lab-complete">✓ Đã xử lý xong</div>':''}</div>`;
  }
  if(kind==='pattern'){
    const rows=s.rows||[],cells=rows.map(row=>Array.from(Array.isArray(row)?row:String(row??''),value=>value===null||value===undefined?null:String(value))),cols=Math.max(1,...cells.map(row=>row.length));
    const gridCells=Array.from({length:cells.length},(_,r)=>Array.from({length:cols},(_,c)=>{const value=cells[r]?.[c],visited=value!==null&&value!==undefined,printed=visited&&value.trim()!=='',active=s.active?.[0]===r&&s.active?.[1]===c;return `<span class="pattern-cell ${active?'pattern-current':''} ${printed?'pattern-filled':''} ${value==='.'?'pattern-alt':''} ${visited&&!printed?'pattern-space':''}" data-pattern-cell="${r}-${c}" style="grid-row:${r+1};grid-column:${c+1}">${escapeHtml(printed?value:visited?'':'·')}</span>`}).join('')).join('');
    const patternSceneClass=currentLesson==='multiplication-table'?' multiplication-table-pattern-scene':currentLesson==='nested-loops'?' nested-loops-pattern-scene':currentLesson==='pattern-rectangle'?' rectangle-pattern-scene':currentLesson==='pattern-inverted-triangle'?' inverted-triangle-pattern-scene':currentLesson==='pattern-pyramid'?' pyramid-pattern-scene':currentLesson==='pattern-diamond'?' diamond-pattern-scene':currentLesson==='pattern-hollow-square'?' hollow-square-pattern-scene':currentLesson==='pattern-x'?' x-pattern-scene':currentLesson==='pattern-right-triangle'?' right-triangle-pattern-scene':currentLesson==='pattern-inverted-pyramid'?' inverted-pyramid-pattern-scene':currentLesson==='pattern-hollow-pyramid'?' hollow-pyramid-pattern-scene':currentLesson==='pattern-hollow-diamond'?' hollow-diamond-pattern-scene':currentLesson==='pattern-butterfly'?' butterfly-pattern-scene':currentLesson==='pattern-checkerboard'?' checkerboard-pattern-scene':currentLesson==='pattern-floyd-triangle'?' floyd-pattern-scene':currentLesson==='pattern-number-triangle'?' number-triangle-pattern-scene':'';
    return `<div class="pattern-scene${patternSceneClass}"><div class="scene-label">VÒNG NGOÀI row · VÒNG TRONG col</div><div class="pattern-grid" style="--pattern-rows:${cells.length};--pattern-cols:${cols}">${gridCells}</div><div class="pattern-caption">${escapeHtml(s.done?'✓ Đã in đủ các hàng':s.active?`row = ${s.active[0]+1} · col = ${s.active[1]+1}`:'Chuẩn bị vòng lặp')}</div></div>`;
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
    return `<div class="number-lab-scene${currentLesson==='prime-check'?' prime-check-scene':''}" data-phase="${phase}"><div class="scene-label">THỬ ƯỚC THEO VÒNG LẶP · d × d ≤ n</div><div class="number-candidate"><small>SỐ ĐANG KIỂM TRA · n</small><b>${s.n}</b><span>${s.done?(s.prime?'đã thử hết các ước cần thiết':'đã tìm thấy ước'):phase==='input'?'Số đầu vào đã được nhận':phase==='initialize'?`prime = ${s.prime?'true':'false'} · chuẩn bị vòng lặp`:conditionPhase?'đang kiểm tra điều kiện d × d ≤ n':['assign','break'].includes(phase)?`đã tìm thấy ước ${s.factor}`:'mỗi lượt thử n chia cho d'}</span></div><div class="prime-trial-heading"><span>${heading}</span><b>${headingDetail}</b></div><div class="divisor-window">${cards||'<div class="divisor-empty">Chưa có ước cần thử</div>'}</div><div class="prime-equation-panel ${resultTone}"><div class="prime-equation-label">${equationLabel}</div>${equationMarkup}<div class="prime-equation-explain">${escapeHtml(equationText)}</div></div><div class="prime-condition"><span>${conditionCaption}</span><b>${conditionSummary}</b><small>${conditionOutcome}</small></div><div class="divisor-progress"><span>Đã thử <b>${s.testedCount||0}</b> / ${total} ước</span><span>${total?`Tiến độ tới √n = ${s.limit}`:'Không cần thử ước'}</span><div class="divisor-progress-bar" role="progressbar" aria-label="Tiến độ thử ước" aria-valuenow="${Math.round(progress)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${progress}%"></i></div></div><div class="number-result-slot">${s.done?`<div class="number-result ${s.prime?'is-prime':'is-composite'}">${s.prime?'✓ Số nguyên tố':'× Hợp số'}</div>`:'<span class="number-result-placeholder" aria-hidden="true"></span>'}</div></div>`;
  }
  if(kind==='matrixLab'){
    const matrix=s.matrix||[],visited=(s.visited||[]).map(([r,c])=>`${r}-${c}`),rows=s.outputRows||[],currentOutput=s.currentOutput||[],total=matrix.length*(matrix[0]?.length||0),outputText=[...rows.map(row=>row.join(' ')),...(currentOutput.length?[currentOutput.join(' ')]:[])].join(' / '),conditionText=s.condition===true?' · đúng':s.condition===false?' · sai':'';
    const caption=s.phase==='initialize'?'Ma trận đã nạp; vòng lặp chưa chạy.':s.phase==='read'?`Vừa in a[${s.row}][${s.col}] = ${matrix[s.row]?.[s.col]}.`:s.phase==='inner-increment'?`Đã tăng col lên ${s.col}; tiếp theo kiểm tra điều kiện.`:s.phase==='inner-condition'&&!s.condition?`Đã hết cột của hàng ${s.row}; vòng trong dừng.`:s.phase==='outer-condition'&&!s.condition?'row không còn nhỏ hơn số hàng; vòng ngoài dừng.':s.phase==='newline'?`Đã in xong hàng ${s.row}; xuống dòng trong đầu ra.`:s.phase==='outer-increment'?`Tăng chỉ số hàng tới ${s.row}.`:s.done?'✓ Đã duyệt đủ hàng và cột.':`Đã đọc ${s.readCount??visited.length} / ${total} ô.`;
    return `<div class="matrix-lab-scene" data-phase="${escapeHtml(s.phase||'')}"><div class="scene-label">${escapeHtml(lessonDetails[currentLesson].title.toLocaleUpperCase('vi'))}</div><div class="matrix-grid" style="--matrix-cols:${matrix[0]?.length||1}">${matrix.flatMap((row,r)=>row.map((value,c)=>`<div class="matrix-cell ${s.active?.[0]===r&&s.active?.[1]===c?'matrix-current':''} ${visited.includes(`${r}-${c}`)?'matrix-visited':''}" data-cell="${r}-${c}"><b>${escapeHtml(value)}</b><small>a[${r}][${c}]</small></div>`)).join('')}</div><div class="matrix-index">row = ${s.row??'—'} <span>·</span> col = ${s.col??'—'}${conditionText?`<b>${escapeHtml(conditionText)}</b>`:''}</div><div class="matrix-output"><small>ĐẦU RA · cout</small><code>${escapeHtml(outputText||'Chưa in ô nào')}</code></div><div class="matrix-caption">${escapeHtml(caption)}</div></div>`;
  }
  return '';
}
