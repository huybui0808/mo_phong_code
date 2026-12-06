/* Lesson-specific control-flow and string scenes. */
function renderNewControlStringScene(id,frame){
  if(id==='do-while'){
    const s=frame.scene?.doWhileView;if(!s)return null;
    const controlToken=location=>s.flowLocation===location?'<span class="new-do-while-motion-token new-do-while-control-token" data-motion-id="control" aria-label="Luồng điều khiển">▶</span>':'';
    const valueToken=(location,value)=>s.valueLocation===location?'<span class="new-do-while-motion-token new-do-while-value-token" data-motion-id="current-value">'+escapeHtml(value)+'</span>':'';
    const bodyActive=['body-first','output-first','increment-first','output-second','increment-second'].includes(s.phase);
    const conditionClass=s.decision===null?'is-pending':s.decision?'is-true':'is-false';
    const lastTest=s.testCount===null?'Chưa kiểm tra':s.testCount+' < '+(s.threshold??3)+' → '+(s.decision?'ĐÚNG':'SAI')+(s.testCount!==s.count?' · lượt trước':'');
    const printed=s.valueLocation==='stdout'?s.outputValues.slice(0,-1):s.outputValues;
    const output=printed.map(value=>'<span class="new-do-while-output-value">'+escapeHtml(value)+'</span>').join('');
    const flyingOutput=valueToken('stdout',s.currentValue);
    const bodyValue=valueToken('body',s.currentValue);
    const outputLine=output+flyingOutput+(s.outputValues.length?'<small class="new-do-while-newline">\\\\n</small>':'');
    return '<div class="semantic-model-scene new-lesson-scene new-do-while-scene">'+
      '<header class="semantic-model-heading"><span>VÒNG LẶP · DO-WHILE</span><b>'+escapeHtml(frame.label)+'</b></header>'+
      '<div class="new-do-while-loop">'+
        '<section class="new-do-while-body '+(bodyActive?'is-active':'')+'"><div class="new-do-while-card-heading"><div><small>THÂN do</small><b>Lượt '+escapeHtml(s.iteration||'—')+'</b></div>'+controlToken('body')+'</div>'+
          '<div class="new-do-while-statement '+(s.activeStatement==='output'?'is-active':'')+'"><code>cout &lt;&lt; count</code><span>In giá trị hiện tại</span>'+bodyValue+'</div>'+
          '<div class="new-do-while-statement '+(s.activeStatement==='increment'?'is-active':'')+'"><code>++count</code><span>count = '+escapeHtml(s.count)+'</span></div>'+
        '</section>'+
        '<section class="new-do-while-condition '+conditionClass+' '+(s.activeStatement==='condition'?'is-active':'')+'"><div class="new-do-while-card-heading"><div><small>while · KIỂM TRA SAU THÂN</small><b>count &lt; '+escapeHtml(s.threshold??3)+'</b></div>'+controlToken('condition')+'</div><p>'+escapeHtml(lastTest)+'</p><small>'+ (s.decision===true?'Đúng · quay lại thân do':s.decision===false?'Sai · ra khỏi vòng lặp':'Chưa tới lượt kiểm tra')+'</small></section>'+
      '</div>'+
      '<div class="new-do-while-routes"><div class="'+(s.decision===true?'is-active':'')+'"><b>ĐÚNG</b><span>↶ quay lại thân do</span></div><div class="'+(s.decision===false?'is-active':'')+'"><b>SAI</b><span>→ đi tiếp sau vòng</span>'+controlToken('exit')+'</div></div>'+
      '<div class="new-do-while-output"><small>STDOUT</small><div>'+ (outputLine||'<span class="new-switch-output-empty">Chưa in</span>')+'</div></div>'+
    '</div>';
  }
  if(id!=='switch-case')return null;
  const s=frame.scene?.switchView;if(!s)return null;
  const flowToken=location=>s.flowLocation===location?'<span class="new-switch-motion-token new-switch-flow-token" data-motion-id="control" aria-label="Vị trí luồng điều khiển">▶</span>':'';
  const valueToken=(location,value)=>s.transferLocation===location?'<span class="new-switch-motion-token new-switch-value-token" data-motion-id="result">'+escapeHtml(value??s.result??s.choice)+'</span>':'';
  const cases=s.cases.map(item=>`<article class="new-switch-case is-${item.status}"><div class="new-switch-case-copy"><small>${item.value==='default'?'DEFAULT':`CASE ${item.value}`}</small><b>${escapeHtml(item.label)}</b><span>${escapeHtml(item.note)}</span></div>${flowToken(item.value===s.selectedCase?'case':'')}${item.value===s.selectedCase?valueToken('case',s.phase==='dispatch'?s.choice:s.result):''}</article>`).join('');
  const resultValue=s.result&&s.result!=='—'?s.transferLocation==='result'?valueToken('result',s.result):escapeHtml(s.result):s.phase==='initialize-result'?'""':s.phase==='initialize-choice'?'Chưa khai báo':'Chưa gán';
  const breakActive=s.phase==='break';
  const breakComplete=['output','done'].includes(s.phase);
  const outputValue=s.transferLocation==='stdout'?valueToken('stdout'):'<span class="new-switch-output-token">'+escapeHtml(s.output)+'</span>';
  const output=s.output&&s.output!=='—'?outputValue+'<small class="new-switch-newline">\\n</small>':'<span class="new-switch-output-empty">Chưa in</span>';
  const stdoutActive=s.phase==='output';
  const stdoutFlow=s.flowLocation==='stdout'?flowToken('stdout'):'<span class="new-switch-flow-space" aria-hidden="true"></span>';
  const returnActive=s.phase==='done';
  return '<div class="semantic-model-scene new-lesson-scene new-switch-scene">'+
    '<header class="semantic-model-heading"><span>ĐIỀU KIỆN · SWITCH</span><b>'+escapeHtml(frame.label)+'</b></header>'+
    '<section class="new-switch-selector '+(s.phase==='evaluate'?'is-active':'')+'"><div><small>GIÁ TRỊ ĐIỀU PHỐI</small><b>choice = '+s.choice+'</b></div>'+flowToken('selector')+'</section>'+
    '<div class="new-switch-case-list">'+cases+'</div>'+
    '<section class="new-switch-outcomes"><div class="new-switch-result"><small>BIẾN result</small><b>'+resultValue+'</b></div>'+
      '<div class="new-switch-break '+(breakActive?'is-active':'')+' '+(breakComplete?'is-complete':'')+'"><div><small>LUỒNG</small><b>break → ra khỏi switch</b><span>'+(breakActive||breakComplete?(s.selectedCase==='default'?'Đã thoát · nhánh default':'Đã thoát · các nhánh khác bị bỏ qua'):'Chưa tới lệnh break')+'</span></div>'+flowToken('break')+'</div></section>'+
    '<div class="new-switch-sinks"><div class="new-scene-output new-switch-stdout '+(stdoutActive?'is-active':'')+' '+(s.output&&s.output!=='—'?'':'is-empty')+'"><small>STDOUT</small><div>'+output+stdoutFlow+'</div></div>'+
      '<div class="new-switch-return '+(returnActive?'is-active':'')+'"><div><small>HÀM main</small><b>return 0</b><span>'+(returnActive?'Đã kết thúc':'Chưa tới')+'</span></div>'+flowToken('return')+'</div></div></div>';
}
