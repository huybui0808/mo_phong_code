function syncTimelineControl(steps=getLessonSteps(),requestedIndex=stepIndex){
  const control=$('#timeline-seek'),readout=$('#timeline-readout');if(!control||!readout)return;
  const last=Math.max(0,steps.length-1),index=Math.max(0,Math.min(last,Math.trunc(Number(requestedIndex)||0)));
  control.max=String(last);control.value=String(index);
  control.style.setProperty('--timeline-progress',`${last?index/last*100:0}%`);
  readout.textContent=`${index+1} / ${steps.length}`;
  control.setAttribute('aria-valuetext',`Bước ${index+1} trên ${steps.length}${steps[index]?.label?`: ${steps[index].label}`:''}`);
}

function renderSimulation({animate=true}={}){
  const lesson=lessonDetails[currentLesson],frames=getLessonSteps();stepIndex=Math.min(stepIndex,frames.length-1);const frame=frames[stepIndex];
  syncDatasetScenarioPicker();
  const descending=sortDirectionFor(currentLesson)==='desc',sortSummaries={
    bubble:`So sánh hai ô liền kề; đổi chỗ để ${descending?'số nhỏ':'số lớn'} dần nổi về cuối.`,
    selection:`Mỗi lượt tìm phần tử ${descending?'lớn nhất':'nhỏ nhất'} trong đoạn chưa xếp rồi đưa về đầu.`,
    insertion:`Lấy từng key rồi chèn vào đúng vị trí để dãy ${descending?'giảm':'tăng'} dần.`,
    'merge-sort':`Chia dãy thành các đoạn nhỏ rồi trộn lại theo thứ tự ${descending?'giảm':'tăng'} dần.`,
    'quick-sort':`Chọn pivot, đưa phần tử phù hợp sang trái và sắp xếp hai phía theo thứ tự ${descending?'giảm':'tăng'} dần.`,
    'sorting-comparison':`Theo dõi Bubble, Selection và Insertion trên cùng dãy theo thứ tự ${descending?'giảm':'tăng'} dần.`
  };
  const inputConfig=getDatasetConfig(lesson),type=inputConfig.type;
  const isString=type==='string',isStringPair=type==='string-pair'||type==='string-target',isSingle=type==='scalar',isPair=type==='pair',isTargetSequence=type==='array-target'||type==='sorted-target',isKnapsack=type==='knapsack',isCoinChange=type==='coin-change';
  const isCondition=lesson.kind==='condition',hasDataset=type!=='none';
  $('.data-editor').hidden=!hasDataset;
  $('#dataset-label').textContent=isString?'Dãy chữ và số đang kiểm tra':inputConfig.label||((isSingle||isPair||isTargetSequence||isKnapsack||isCoinChange)?'Dữ liệu đầu vào':'Dãy số đang dùng');
  $('#expected-type').textContent=isString?'Nhập 1–12 ký tự chữ hoặc số (A–Z, 0–9)':isStringPair?(inputConfig.description||'Nhập 2 chuỗi chữ/số, dài 1–6 ký tự, cách nhau bằng ;'):isCoinChange?'Nhập số tiền 0–12; rồi 1–5 mệnh giá riêng biệt từ 1–12':inputConfig.description|| (isSingle?`Nhập đúng một số nguyên từ ${inputConfig.min??0} đến ${inputConfig.max??999}`:isPair&&isCondition?'Nhập điểm và ngưỡng đạt · mỗi số từ 0 đến 100':isPair?`Nhập đúng hai số nguyên, mỗi số từ ${inputConfig.min??0} đến ${inputConfig.max??999}`:isTargetSequence?`Nhập dãy số, dấu ; rồi một mục tiêu${type==='sorted-target'?' · dãy phải tăng dần':''}`:isKnapsack?'Nhập sức chứa; các món theo khối lượng:giá trị · 1–5 món, sức chứa 1–8 kg':isCondition?'Nhập một số nguyên từ 0 đến 100':`Nhập từ 1 đến ${MAX_SEQUENCE_ITEMS} số nguyên, cách nhau bằng dấu phẩy`);
  $('#dataset-input').placeholder=inputConfig.placeholder||(isString?'Ví dụ: level2024':isSingle?'Ví dụ: 29':isPair?'Ví dụ: 3, 4':'Ví dụ: 2, 5, 1, 4');
  $('.dataset-actions').hidden=!(isSequenceDatasetType(type)||isString||type==='string-pair'||isCoinChange);
  $('#add-value').placeholder=isString||isStringPair?'Ví dụ: 7':isCoinChange?'Ví dụ: 5':'Ví dụ: 8';$('.dataset-actions > label').textContent=isString?'Thêm một ký tự':isStringPair?'Thêm ký tự vào chuỗi A':isCoinChange?'Thêm mệnh giá':'Thêm một số';
  $('#add-value-button').textContent=isString||isStringPair?'+ Thêm ký tự':isCoinChange?'+ Thêm mệnh giá':'+ Thêm ô';$('#remove-value-button').textContent=isString||isStringPair?'− Bỏ ký tự cuối':isCoinChange?'− Bỏ mệnh giá cuối':'− Bỏ ô cuối';
  if(hasDataset){
    const feedback=isString?`Đã nạp chuỗi “${stringInput}”. Có thể dùng chữ và số.`:isStringPair?`Đã nạp “${(stringPairInput[currentLesson]||[])[0]}” và “${(stringPairInput[currentLesson]||[])[1]}”.`:isSingle&&currentLesson==='hanoi'?`Đã nạp ${dataValues[0]} đĩa. Có thể chọn từ 1 đến 8 đĩa; ${2**dataValues[0]-1} lần chuyển tối thiểu.`:isSingle&&currentLesson==='queens'?`Đã nạp bàn cờ ${dataValues[0]} × ${dataValues[0]}.`:isPair&&isCondition?`Đã nạp score = ${dataValues[0]} · ngưỡng đạt = ${dataValues[1]}.`:isSingle&&isCondition?`Đã nạp score = ${dataValues[0]}. Điểm hợp lệ từ 0 đến 100.`:isSingle?`Đã nạp n = ${dataValues[0]}. Số nguyên hợp lệ.`:isPair?`Đã nạp ${dataValues[0]}, ${dataValues[1]}. Cả hai số hợp lệ.`:isTargetSequence?`Đã nạp ${Math.max(0,dataValues.length-1)} số và mục tiêu ${dataValues.at(-1)}.`:isKnapsack?`Đã nạp sức chứa ${dataValues[0]} kg và ${(dataValues.length-1)/2} món.`:isCoinChange?`Đã nạp số tiền ${dataValues[0]} và ${dataValues.length-1} mệnh giá.`:`Đã nạp ${dataValues.length} số nguyên. Dữ liệu hợp lệ.`;
    setDatasetMessage(feedback);
  }
  $('#lesson-title').textContent=lesson.title;$('#lesson-category').textContent=lesson.category;$('#lesson-summary').textContent=sortSummaries[currentLesson]||lesson.summary;$('#model-caption').textContent=lesson.kind==='pattern'?lesson.title:lesson.kind==='selection'?`Tìm ${descending?'max':'min'} → đưa về đầu đoạn`:lesson.caption;$('#model-caption').classList.toggle('is-pattern-title',lesson.kind==='pattern');$('#lesson-picker').value=currentLesson;
  $$('.lesson-tab').forEach(button=>{const selected=button.dataset.lessonTab===currentLesson;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));});
  $('.level-pill').textContent=lesson.level;$('#step-chip').textContent=`BƯỚC ${stepIndex+1}`;$('#step-title').textContent=frame.label;$('#step-description').textContent=frame.detail;
  $('#model-legend').innerHTML=getLegendMarkup(lesson.kind);renderStage(frame,{animate});renderVariables(frame);renderCode(frame);updatePrediction(frame);syncTimelineControl(frames,stepIndex);
}

function stopPlayback(){if(timer){clearInterval(timer);clearTimeout(timer);timer=null;}$('#play-icon').textContent='▶';$('#play-label').textContent='Phát';}
function advance(){const end=getLessonSteps().length-1;if(stepIndex<end){stepIndex++;renderSimulation();}else stopPlayback();}
function setLesson(id){if(!lessonDetails[id])return;stopPlayback();currentLesson=id;if(lessonDetails[id].kind!=='palindrome')dataValues=[...(savedNumberData[id]||initialValues)];syncDatasetInput();stepIndex=0;renderSimulation({animate:false});}
