$$('.nav-link').forEach(button=>button.addEventListener('click',()=>showView(button.dataset.view)));
$$('[data-go]').forEach(button=>button.addEventListener('click',event=>{event.preventDefault();showView(button.dataset.go);}));
$('#language-cpp').addEventListener('click',()=>setCodeLanguage('cpp'));
$('#language-python').addEventListener('click',()=>setCodeLanguage('python'));
$('#lesson-picker').addEventListener('change',event=>setLesson(event.target.value));
$('#dataset-scenario').addEventListener('change',event=>{
  const presets=getDatasetScenarioPresets(),preset=presets[Number(event.target.value)];
  if(!preset)return;
  $('#dataset-input').value=preset.input;
  setDatasetMessage(`Đã nạp tình huống “${preset.label}” vào ô nháp. Nhấn “Kiểm tra & áp dụng” để chạy.`);
});
$('#dataset-direction').addEventListener('change',event=>{
  setSortDirectionFor(currentLesson,event.target.value);
  stopPlayback();stepIndex=0;renderSimulation({animate:false});
  setDatasetMessage(`Thứ tự đã chọn: sắp xếp ${event.target.value==='desc'?'giảm':'tăng'} dần.`);
});

function setCodeLanguage(language){
  codeLanguage=language==='python'?'python':'cpp';
  const python=codeLanguage==='python';
  $('#language-cpp').classList.toggle('active',!python);
  $('#language-python').classList.toggle('active',python);
  $('#language-cpp').setAttribute('aria-pressed',String(!python));
  $('#language-python').setAttribute('aria-pressed',String(python));
  renderSimulation({animate:false});
}

function scheduleHanoiPlayback(){
  const frames=getLessonSteps(),last=frames.length-1;
  if(stepIndex>=last){stopPlayback();return;}
  const phase=frames[stepIndex]?.scene?.phase;
  const delay=['base-move','parent-move'].includes(phase)
    ?Math.max(1900,Math.min(3100,(Number(playbackDelay)||1250)*1.6))+160
    :Math.max(380,Math.min(920,(Number(playbackDelay)||1250)*.48));
  timer=setTimeout(()=>{
    timer=null;
    if(stepIndex>=getLessonSteps().length-1){stopPlayback();return;}
    advance();
    if(stepIndex>=getLessonSteps().length-1){stopPlayback();return;}
    scheduleHanoiPlayback();
  },delay);
}
$('#play-button').addEventListener('click',()=>{
  if(timer){stopPlayback();return;}
  if(stepIndex>=getLessonSteps().length-1){stepIndex=0;renderSimulation();}
  $('#play-icon').textContent='Ⅱ';$('#play-label').textContent='Tạm dừng';
  const kind=lessonDetails[currentLesson].kind;
  if(kind==='hanoi'){
    advance();
    if(stepIndex>=getLessonSteps().length-1){stopPlayback();return;}
    scheduleHanoiPlayback();
    return;
  }
  const insertionFlight=Math.max(620,Math.min(1120,playbackDelay*.82));
  const interval=kind==='insertion'?Math.max(playbackDelay,insertionFlight+140):kind==='numberLab'?Math.max(playbackDelay,2800):['bubble','selection'].includes(kind)?Math.max(playbackDelay,1220):Math.max(playbackDelay,760);
  advance();
  if(stepIndex>=getLessonSteps().length-1){stopPlayback();return;}
  timer=setInterval(()=>{if(stepIndex>=getLessonSteps().length-1)stopPlayback();else advance();},interval);
});
$('#next-button').addEventListener('click',()=>{stopPlayback();advance();});
$('#back-button').addEventListener('click',()=>{stopPlayback();if(stepIndex>0){stepIndex--;renderSimulation();}});
$('#reset-button').addEventListener('click',()=>{stopPlayback();if(stepIndex!==0){stepIndex=0;renderSimulation();}});
$('#timeline-seek').addEventListener('input',event=>syncTimelineControl(getLessonSteps(),Number(event.currentTarget.value)));
$('#timeline-seek').addEventListener('change',event=>{
  stopPlayback();const target=Math.max(0,Math.min(getLessonSteps().length-1,Number(event.currentTarget.value)||0));
  if(target===stepIndex){syncTimelineControl();return;}
  stepIndex=target;renderSimulation({animate:false});
});
$('#speed-select').addEventListener('change',event=>{playbackDelay=Number(event.target.value)*1000;if(timer){stopPlayback();$('#play-button').click();}});

$('#apply-dataset').addEventListener('click',()=>{
  stopPlayback();const config=getDatasetConfig();
  const result=validateConfiguredNumbers($('#dataset-input').value,config);
  if(!result.ok){setDatasetMessage(result.message,true);return;}
  if(config.type==='string'){
    stringInput=result.values[0];stepIndex=0;setDatasetMessage(result.message);renderSimulation({animate:false});$('.data-editor').open=false;return;
  }
  if(currentLesson==='gcd-euclid'&&result.values.every(value=>value===0)){setDatasetMessage('Hai số không thể cùng bằng 0; hãy nhập ít nhất một số khác 0.',true);return;}
  if(config.type==='string-pair'||config.type==='string-target'){
    stringPairInput[currentLesson]=[...result.values];stepIndex=0;setDatasetMessage(result.message);renderSimulation({animate:false});$('.data-editor').open=false;return;
  }
  dataValues=result.values;savedNumberData[currentLesson]=[...result.values];stepIndex=0;setDatasetMessage(result.message);renderSimulation({animate:false});$('.data-editor').open=false;
});

$('#add-value-button').addEventListener('click',()=>{
  const value=$('#add-value').value.trim(),config=getDatasetConfig();
  if(config.type==='string'){
    const raw=$('#dataset-input').value.trim();
    if(!/^[A-Za-z0-9]{1,12}$/.test(raw)){setDatasetMessage('Trước hết nhập chuỗi có 1–12 ký tự chữ hoặc số.',true);return;}
    if(!/^[A-Za-z0-9]$/.test(value)){setDatasetMessage('Hãy thêm một ký tự chữ hoặc số, ví dụ: a hoặc 7.',true);return;}
    if(Array.from(raw).length>=12){setDatasetMessage('Demo chuỗi hỗ trợ tối đa 12 ký tự.',true);return;}
    $('#dataset-input').value=raw+value;$('#add-value').value='';setDatasetMessage(`Đã thêm ký tự “${value}”. Nhấn “Kiểm tra & áp dụng” để nạp chuỗi mới.`);return;
  }
  if(config.type==='string-pair'){
    const draft=validateStringPair($('#dataset-input').value);if(!draft.ok){setDatasetMessage(draft.message,true);return;}
    if(!/^[A-Za-z0-9]$/.test(value)){setDatasetMessage('Hãy thêm một ký tự chữ hoặc số vào chuỗi A.',true);return;}
    if(draft.values[0].length>=6){setDatasetMessage('Mỗi chuỗi hỗ trợ tối đa 6 ký tự trong bảng mô phỏng.',true);return;}
    $('#dataset-input').value=`${draft.values[0]}${value}; ${draft.values[1]}`;$('#add-value').value='';setDatasetMessage(`Đã thêm “${value}” vào chuỗi A. Nhấn “Kiểm tra & áp dụng” để tính lại bảng.`);return;
  }
  if(config.type==='coin-change'){
    const draft=validateConfiguredNumbers($('#dataset-input').value,config);if(!draft.ok){setDatasetMessage(draft.message,true);return;}
    if(!/^[-+]?\d+$/.test(value)){setDatasetMessage('Mệnh giá mới cần là số nguyên từ 1 đến 12.',true);return;}
    const coin=Number(value),coins=draft.values.slice(1);
    if(coin<1||coin>12){setDatasetMessage('Mỗi mệnh giá phải từ 1 đến 12.',true);return;}
    if(coins.includes(coin)){setDatasetMessage('Mệnh giá này đã có trong danh sách.',true);return;}
    if(coins.length>=5){setDatasetMessage('Bảng mô phỏng hỗ trợ tối đa 5 mệnh giá.',true);return;}
    $('#dataset-input').value=`${draft.values[0]}; ${[...coins,coin].join(', ')}`;$('#add-value').value='';setDatasetMessage(`Đã thêm mệnh giá ${coin}. Nhấn “Kiểm tra & áp dụng” để tính lại bảng.`);return;
  }
  if(!isSequenceDatasetType(config.type)){setDatasetMessage('Bài này nhận đầu vào cố định theo số lượng trường; hãy sửa trực tiếp ô dữ liệu.',true);return;}
  const draft=validateConfiguredNumbers($('#dataset-input').value,config);if(!draft.ok){setDatasetMessage(draft.message,true);return;}
  if(!/^[-+]?\d+$/.test(value)){setDatasetMessage('Ô mới cần là một số nguyên. Ví dụ: 8',true);return;}
  const hasTarget=config.type==='array-target'||config.type==='sorted-target',array=hasTarget?draft.values.slice(0,-1):draft.values,target=hasTarget?draft.values.at(-1):null;
  if(array.length>=MAX_SEQUENCE_ITEMS){setDatasetMessage(`Demo hỗ trợ tối đa ${MAX_SEQUENCE_ITEMS} ô trong một lần mô phỏng.`,true);return;}
  const next=Number(value),min=config.min??-1000000,max=config.max??1000000;if(next<min||next>max){setDatasetMessage(`Giá trị mới phải nằm trong khoảng ${min} đến ${max}.`,true);return;}if(config.type==='sorted-target'&&next<array.at(-1)){setDatasetMessage('Dãy phải tiếp tục theo thứ tự tăng dần. Hãy thêm số bằng hoặc lớn hơn ô cuối.',true);return;}
  const expanded=[...array,next];$('#dataset-input').value=hasTarget?`${expanded.join(', ')}; ${target}`:expanded.join(', ');$('#add-value').value='';setDatasetMessage(`Đã thêm ${value} vào dãy nháp. Nhấn “Kiểm tra & áp dụng” để nạp dãy mới.`);
});

$('#remove-value-button').addEventListener('click',()=>{
  const config=getDatasetConfig();
  if(config.type==='string'){
    const raw=$('#dataset-input').value.trim(),chars=Array.from(raw);
    if(!/^[A-Za-z0-9]{1,12}$/.test(raw)){setDatasetMessage('Nhập chuỗi có 1–12 ký tự chữ hoặc số trước khi sửa.',true);return;}
    if(chars.length<=1){setDatasetMessage('Cần giữ lại ít nhất một ký tự.',true);return;}
    const removed=chars.pop();$('#dataset-input').value=chars.join('');setDatasetMessage(`Đã bỏ ký tự cuối (${removed}). Nhấn “Kiểm tra & áp dụng” để nạp chuỗi mới.`);return;
  }
  if(config.type==='string-pair'){
    const draft=validateStringPair($('#dataset-input').value);if(!draft.ok){setDatasetMessage(draft.message,true);return;}
    if(draft.values[0].length<=1){setDatasetMessage('Chuỗi A cần giữ lại ít nhất một ký tự.',true);return;}
    const removed=draft.values[0].at(-1);$('#dataset-input').value=`${draft.values[0].slice(0,-1)}; ${draft.values[1]}`;setDatasetMessage(`Đã bỏ “${removed}” khỏi chuỗi A. Nhấn “Kiểm tra & áp dụng” để tính lại bảng.`);return;
  }
  if(config.type==='coin-change'){
    const draft=validateConfiguredNumbers($('#dataset-input').value,config);if(!draft.ok){setDatasetMessage(draft.message,true);return;}
    const coins=draft.values.slice(1);if(coins.length<=1){setDatasetMessage('Cần giữ ít nhất một mệnh giá.',true);return;}
    const removed=coins.pop();$('#dataset-input').value=`${draft.values[0]}; ${coins.join(', ')}`;setDatasetMessage(`Đã bỏ mệnh giá ${removed}. Nhấn “Kiểm tra & áp dụng” để tính lại bảng.`);return;
  }
  if(!isSequenceDatasetType(config.type)){setDatasetMessage('Bài này cần giữ đủ các giá trị đầu vào.',true);return;}
  const draft=validateConfiguredNumbers($('#dataset-input').value,config);if(!draft.ok){setDatasetMessage(draft.message,true);return;}
  const hasTarget=config.type==='array-target'||config.type==='sorted-target',array=hasTarget?draft.values.slice(0,-1):draft.values,target=hasTarget?draft.values.at(-1):null,minimum=Math.max(config.minItems||1,config.type==='sorted-target'?2:1);
  if(array.length<=minimum){setDatasetMessage(`Cần giữ lại ít nhất ${minimum} số trong dãy.`,true);return;}
  const removed=array.pop();$('#dataset-input').value=hasTarget?`${array.join(', ')}; ${target}`:array.join(', ');setDatasetMessage(`Đã bỏ ô cuối (${removed}) khỏi dữ liệu nháp. Nhấn “Kiểm tra & áp dụng” để nạp dãy mới.`);
});

$('#search-lessons').addEventListener('input',renderCatalog);$('#category-filter').addEventListener('change',renderCatalog);$('#status-filter').addEventListener('change',renderCatalog);
$('#hint-toggle').addEventListener('click',()=>{const hint=$('#hint-text');hint.hidden=!hint.hidden;$('#hint-toggle').innerHTML=hint.hidden?'Gợi ý từng bước <span>⌄</span>':'Ẩn gợi ý <span>⌃</span>';});
$('#answer-options').addEventListener('click',event=>{
  const option=event.target.closest('[data-answer]');
  if(!option)return;
  selectedAnswer=option.dataset.answer;
  $$('#answer-options [data-answer]').forEach(button=>button.setAttribute('aria-pressed',String(button===option)));
  $('#answer-feedback').textContent='Đã chọn đáp án. Bấm “Kiểm tra” để xem kết quả.';
});
initializePractice();
$('#compare-method-options').addEventListener('change',event=>{
  if(!event.target.matches('input[type="checkbox"]'))return;
  const selected=$$('#compare-method-options input:checked').map(input=>input.value);
  if(selected.length<2){event.target.checked=true;$('#compare-selection-status').textContent='Cần chọn ít nhất 2 thuật toán để có nội dung đối chiếu.';return;}
  compareSelected=selected;compareState=buildCompareState(compareValues,compareSelected);renderCompare();
});
$('#apply-compare').addEventListener('click',()=>{
  const input=$('#compare-data'),result=validateDataset(input.value);
  if(!result.ok){input.setCustomValidity(result.message);input.reportValidity();return;}
  if(result.values.length<2){input.setCustomValidity('Cần ít nhất 2 số để việc so sánh có ý nghĩa.');input.reportValidity();return;}
  input.setCustomValidity('');compareValues=result.values;compareState=buildCompareState(compareValues,compareSelected);renderCompare();
});
$('#compare-next').addEventListener('click',()=>{renderCompare();const maxSteps=Math.max(...compareSelected.map(id=>compareState.traces[id].length));compareState.index=Math.min(compareState.index+1,maxSteps-1);renderCompare();});
$('#compare-back').addEventListener('click',()=>{renderCompare();compareState.index=Math.max(0,compareState.index-1);renderCompare();});
$('#compare-reset').addEventListener('click',()=>{compareState=buildCompareState(compareValues,compareSelected);renderCompare();});
document.addEventListener('keydown',event=>{if(event.target.matches('input,textarea,select'))return;if(event.key==='ArrowRight'){stopPlayback();advance();}if(event.key==='ArrowLeft'){stopPlayback();stepIndex=Math.max(0,stepIndex-1);renderSimulation();}if(event.code==='Space'&&$('#view-simulation').classList.contains('active')){event.preventDefault();$('#play-button').click();}});

buildLessonTabs();
const requestedView=location.hash.match(/^#view-(simulation|library|practice|compare)$/)?.[1]||'home';
showView(requestedView);

/* Navbar lesson menu: open, choose a simulation, and close. */
(()=>{
  const wrapper=document.querySelector('.lesson-menu'),toggle=document.getElementById('lesson-menu-toggle'),panel=document.getElementById('lesson-menu-panel');if(!wrapper||!toggle||!panel)return;
  const close=()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false');};
  const position=()=>{
    if(panel.hidden)return;
    const rect=toggle.getBoundingClientRect(),headerBottom=document.querySelector('.topbar')?.getBoundingClientRect().bottom||0;
    const width=Math.min(440,window.innerWidth-24),gap=8,padding=12;
    const panelCap=Math.min(460,Math.max(220,Math.floor(window.innerHeight*.62)));
    const left=Math.max(padding,Math.min(rect.left,window.innerWidth-width-padding));
    const belowTop=Math.max(rect.bottom+gap,headerBottom+gap);
    const belowSpace=window.innerHeight-belowTop-padding,aboveSpace=rect.top-gap-headerBottom;
    const openBelow=belowSpace>=Math.min(280,panel.scrollHeight)||belowSpace>=aboveSpace;
    panel.style.width=`${width}px`;panel.style.left=`${left}px`;
    panel.dataset.placement=openBelow?'below':'above';
    if(openBelow){panel.style.top=`${belowTop}px`;panel.style.bottom='auto';panel.style.maxHeight=`${Math.max(160,Math.min(belowSpace,panelCap))}px`;}
    else{panel.style.top='auto';panel.style.bottom=`${Math.max(padding,window.innerHeight-rect.top+gap)}px`;panel.style.maxHeight=`${Math.max(160,Math.min(aboveSpace,panelCap))}px`;}
  };
  toggle.addEventListener('click',event=>{event.stopPropagation();const opening=panel.hidden;panel.hidden=!opening;toggle.setAttribute('aria-expanded',String(opening));if(opening)position();});
  panel.addEventListener('click',event=>{if(event.target.closest('[data-lesson-tab]'))close();});document.addEventListener('click',event=>{if(!wrapper.contains(event.target))close();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden){close();toggle.focus();}});window.addEventListener('resize',position);window.addEventListener('scroll',()=>{if(!panel.hidden)position();},{passive:true});
})();
