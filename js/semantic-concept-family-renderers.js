/* Reusable models for the remaining concept lessons. These render from each
   lesson's own trace lanes/variables so the scene follows the active step. */
function semanticFamilyLane(scene, pattern){
  return (scene?.lanes||[]).find(lane=>pattern.test(lane.title))||null;
}
function semanticFamilyItem(scene,id){
  return (scene?.lanes||[]).flatMap(lane=>lane.items||[]).find(item=>item.id===id)||null;
}
function semanticFamilyState(scene,id){
  return semanticStateClass(id,scene?.active||[],scene?.confirmed||[],scene?.warning||[]);
}
function semanticFamilyCards(items,scene){
  return (items||[]).map(item=>`<div class="family-card ${semanticFamilyState(scene,item.id)}" data-concept-id="${escapeHtml(item.id)}"><small>${escapeHtml(item.label||'')}</small><b>${escapeHtml(item.value)}</b></div>`).join('');
}
function semanticFamilyHeading(title,subtitle,body){
  // Frame detail is already visible in the adjacent step explanation. Repeating it here
  // consumed stage height that should belong to the model.
  return `<div class="semantic-model-scene semantic-family-scene"><header class="semantic-model-heading"><span>${escapeHtml(title)}</span><b>${escapeHtml(subtitle)}</b></header>${body}</div>`;
}
function renderSemanticMemoryFamily(id,frame){
  const scene=frame.scene||{},lanes=scene.lanes||[],get=pattern=>semanticFamilyLane(scene,pattern),label=(lane,index)=>lane?.items?.[index]?.label||lane?.items?.[index]?.id||'',value=(lane,index)=>lane?.items?.[index]?.value??'—';
  let body='';
  if(id==='pointer-deref'){
    const memory=get(/^Ô NHỚ/),pointer=get(/^CON TRỎ/),read=get(/^ĐỌC/),address=String(value(pointer,0)),isLinked=!/chưa gán|null|—/i.test(address);
    body=`<div class="memory-diagram pointer-read-diagram"><div class="pointer-memory-row"><section class="memory-unit ${semanticFamilyState(scene,'score-cell')}"><small>Ô NHỚ · ${escapeHtml(label(memory,0))}</small><b>${escapeHtml(value(memory,0))}</b><span>địa chỉ 0x100</span></section><div class="memory-connector ${isLinked?'is-linked':'is-empty'}"><span>${isLinked?'p giữ địa chỉ':'chưa có địa chỉ'}</span><i>${isLinked?'→':'· · ·'}</i></div><section class="memory-pointer ${semanticFamilyState(scene,'pointer-p')}"><small>BIẾN CON TRỎ · p</small><b>${escapeHtml(address)}</b><span>p chứa địa chỉ, không chứa score</span></section></div><section class="memory-readout ${semanticFamilyState(scene,'dereference')}"><small>ĐỌC QUA *p</small><b>${escapeHtml(value(read,0))}</b><span>${isLinked?'*p đọc giá trị trong ô score':'chưa thể đọc qua p vì p chưa được gán'}</span></section></div>`;
  }else if(id==='reference-function'){
    const origin=get(/^NƠI GỌI/),fn=get(/^HÀM/),originItem=origin?.items?.[0],refItem=fn?.items?.[0];
    body=`<div class="reference-diagram"><section class="reference-memory ${semanticFamilyState(scene,'origin-score')}" data-concept-id="origin-score"><small>Ô NHỚ GỐC · score</small><b>${escapeHtml(originItem?.value??'—')}</b></section><div class="reference-bridge"><span>value là bí danh</span><i>⇄</i></div><section class="reference-alias ${semanticFamilyState(scene,'reference-value')}" data-concept-id="reference-value"><small>THAM SỐ THAM CHIẾU · value</small><b>${escapeHtml(refItem?.value??'chờ gọi')}</b><span>cùng một ô nhớ</span></section></div><div class="family-equation">${escapeHtml(frame.summary||'Đối số gắn với tham số')}</div>`;
  }else if(id==='pointer-swap'){
    const memory=get(/^Ô NHỚ/),ptrs=get(/^CON TRỎ/),temp=get(/^TEMP/),x=memory?.items?.find(item=>item.id==='swap-x'),y=memory?.items?.find(item=>item.id==='swap-y');
    body=`<div class="swap-memory-diagram"><div class="swap-pointers"><span class="family-card ${semanticFamilyState(scene,'swap-p')}"><small>a</small><b>${escapeHtml(value(ptrs,0))}</b></span><span class="family-card ${semanticFamilyState(scene,'swap-q')}"><small>b</small><b>${escapeHtml(value(ptrs,1))}</b></span></div><div class="memory-flow-arrows"><i>↓</i><i>↓</i></div><div class="swap-memory-cells"><section class="memory-unit ${semanticFamilyState(scene,'swap-x')}"><small>x · *a</small><b>${escapeHtml(x?.value??'—')}</b></section><section class="memory-unit ${semanticFamilyState(scene,'swap-y')}"><small>y · *b</small><b>${escapeHtml(y?.value??'—')}</b></section></div><div class="temp-register ${semanticFamilyState(scene,'swap-temp')}"><small>BIẾN TẠM · temp</small><b>${escapeHtml(value(temp,0))}</b><span>giữ giá trị cũ trong lúc ghi đè</span></div></div>`;
  }else if(id==='dynamic-array'){
    const stack=get(/^STACK/),heap=get(/^HEAP/),pointer=stack?.items?.find(item=>item.id==='a'),nItem=stack?.items?.find(item=>item.id==='n'),nVariable=frame.vars?.find(item=>item[0]==='n'||item[0]==='size'),block=heap?.items?.[0],freed=/giải phóng/i.test(String(block?.value||'')),cells=String(block?.value||'').match(/\[([^\]]*)\]/g)||[],nValue=nItem?.value??nVariable?.[1]??(cells.length||3);
    body=`<div class="dynamic-memory-diagram"><section class="memory-zone stack-zone"><h4>STACK · biến tự động</h4><div class="family-card ${semanticFamilyState(scene,'n')}"><small>n · số ô đã xin</small><b>${escapeHtml(nValue)}</b></div><div class="family-card ${semanticFamilyState(scene,'a')}"><small>a · con trỏ</small><b>${escapeHtml(pointer?.value??'nullptr')}</b></div></section><div class="memory-connector ${freed?'is-broken':'is-linked'}"><span>${freed?'đã giải phóng':'a trỏ tới vùng đầu'}</span><i>${freed?'×':'→'}</i></div><section class="memory-zone heap-zone ${freed?'is-freed':''}"><h4>HEAP · vùng mảng động</h4><div class="heap-cells">${cells.length?cells.map((cell,index)=>`<div class="heap-cell ${semanticFamilyState(scene,'block')}"><b>${escapeHtml(cell.slice(1,-1)||'·')}</b><small>a[${index}]</small></div>`).join(''):`<div class="heap-cell is-empty"><b>${escapeHtml(block?.value??'chưa cấp phát')}</b></div>`}</div></section></div>`;
  }else if(id==='memory-lifetime'){
    const stack=get(/^KHỐI HÀM/),pointer=get(/^CON TRỎ/),heap=get(/^HEAP/),local=stack?.items?.[0],heapRule=semanticFamilyLane(scene,/QUY TẮC/),dangling=/dangling|địa chỉ cũ/i.test(String(value(pointer,0))+' '+String(local?.value||'')),localGone=/hết vòng đời/i.test(String(local?.value||'')),heapReleased=/giải phóng/i.test(String(value(heap,0))),safePhase=!!heap&&!stack;
    body=safePhase
      ?`<div class="lifetime-diagram"><section class="lifetime-zone is-ended"><h4>STACK FRAME · đã kết thúc</h4><div class="expired-frame"><b>local không còn tồn tại</b><small>không trả địa chỉ biến cục bộ ra ngoài</small></div></section><div class="memory-connector is-linked"><span>quản lý bằng cấp phát rõ ràng</span><i>→</i></div><section class="heap-lifetime"><h4>HEAP · vòng đời tường minh</h4><div class="heap-cell ${heapReleased?'is-warning':'is-confirmed'}"><b>${escapeHtml(value(heap,0))}</b><small>${escapeHtml(value(heapRule,0))}</small></div></section></div>`
      :`<div class="lifetime-diagram"><section class="lifetime-zone ${localGone?'is-ended':''}"><h4>STACK FRAME · makeValue()</h4><div class="memory-unit ${semanticFamilyState(scene,'local')} ${localGone?'is-ended':''}"><small>local</small><b>${escapeHtml(local?.value??'—')}</b><span>${localGone?'hết vòng đời khi hàm trả về':'chỉ sống trong hàm'}</span></div></section><div class="memory-connector ${dangling?'is-broken':'is-linked'}"><span>${dangling?'dangling · không được đọc':'địa chỉ trả ra'}</span><i>${dangling?'×':'→'}</i></div><section class="lifetime-zone"><h4>CON TRỎ BÊN NGOÀI</h4><div class="family-card ${semanticFamilyState(scene,'p')} ${dangling?'is-danger':''}"><small>p</small><b>${escapeHtml(value(pointer,0))}</b></div></section></div>`;
  }
  if(!body)return null;
  return semanticFamilyHeading('MÔ HÌNH BỘ NHỚ',frame.label||id,body);
}
function renderSemanticFlowFamily(id,frame){
  const scene=frame.scene||{},vars=frame.vars||[];
  if(id==='function-parameters'){
    const call=semanticFamilyLane(scene,/NƠI GỌI/),stack=semanticFamilyLane(scene,/KHUNG HÀM/),callValue=call?.items?.[0]?.value??'square(4)',param=stack?.items?.find(item=>item.id==='param'),ret=stack?.items?.find(item=>item.id==='return');
    const motion=scene.motion,flowValue=escapeHtml(scene.motionValue??''),output=scene.output==null?'chưa in':String(scene.output),outputState=semanticFamilyState(scene,'output');
    const argumentToken=motion==='argument'?`<span class="flow-payload is-forward" aria-label="Đối số ${flowValue}">${flowValue}</span>`:'',returnToken=motion==='return'?`<span class="flow-payload is-backward" aria-label="Giá trị trả về ${flowValue}">${flowValue}</span>`:'';
    const body=`<div class="call-flow-diagram"><section class="call-flow-box ${semanticFamilyState(scene,'call')}"><small>NƠI GỌI</small><b>${escapeHtml(callValue)}</b><span>${escapeHtml(scene.callCaption||'đối số tại nơi gọi')}</span><span class="call-output ${outputState}"><small>CONSOLE</small><b>${escapeHtml(output)}</b></span></section><div class="flow-arrow">${argumentToken}<b>→</b><small>gọi hàm</small></div><section class="call-flow-box ${semanticFamilyState(scene,'param')}"><small>KHUNG HÀM · square(int x)</small><b>${escapeHtml(param?.value??'x = —')}</b><span>tham số nhận bản sao</span></section><div class="flow-arrow return-arrow">${returnToken}<b>←</b><small>return</small></div><section class="call-flow-box ${semanticFamilyState(scene,'return')}"><small>GIÁ TRỊ TRẢ VỀ</small><b>${escapeHtml(ret?.value??(frame.summary||'chờ'))}</b><span>${escapeHtml(scene.returnCaption||'kết quả về nơi gọi')}</span></section></div>`;
    return semanticFamilyHeading('MÔ HÌNH HÀM',frame.label||'Đối số → tham số → kết quả',body);
  }
  if(id==='gcd-euclid'){
    const sequence=scene.gcdSequence||[],pair=scene.currentPair||[0,0],a=Number(vars.find(item=>item[0]==='a')?.[1]??pair[0]),b=Number(vars.find(item=>item[0]==='b')?.[1]??pair[1]),activeIndex=Number.isInteger(scene.currentIndex)?scene.currentIndex:sequence.findIndex(item=>item.a===pair[0]&&item.b===pair[1]),operation=scene.operation||null,remainder=operation?.remainder??(b===0?'—':String(a%b));
    const pairs=sequence.length?sequence:[{a:pair[0],b:pair[1]}];
    const tiles=pairs.map((item,index)=>`<div class="euclid-pair ${index===activeIndex?'is-active':index<activeIndex?'is-confirmed':''}"><b>(${item.a}, ${item.b})</b><small>${index===activeIndex?'cặp hiện tại':index<activeIndex?'đã xử lý':'bước kế tiếp'}</small></div>${index<pairs.length-1?'<span class="euclid-arrow">→</span>':''}`).join('');
    const phase=scene.phase||'',operationText=operation?`${operation.a} ÷ ${operation.b} · dư ${operation.remainder}`:phase==='condition'?`b == 0 · ${scene.condition?'ĐÚNG':'SAI'}`:phase==='base-return'||phase==='unwind'?`return ${scene.returnValue}`:phase==='main-result'?`result = ${scene.result}`:phase==='output'?`cout → ${scene.result}`:phase==='exit'?'return 0':b===0?'b = 0':`Chuẩn bị tính ${a} % ${b}`;
    const remainderText=operation?String(operation.remainder):phase==='condition'?String(b===0?0:'—'):b===0?'0':'?';
    const stack=(scene.callStack||[]).map((item,index)=>`<span class="euclid-stack-call ${index===(scene.callStack.length-1)?'is-top':''}">gcd(${item.a}, ${item.b})</span>`).join('<span class="euclid-stack-arrow">→</span>')||'<span class="euclid-stack-empty">Các lời gọi đã trả về main</span>';
    const equation=scene.phaseLabel||(b===0?`Đã dừng · gcd = ${a}`:'Bước kế: (a, b) ← (b, a % b)');
    const body=`<div class="euclid-visual" data-density="${pairs.length>8?'dense':'standard'}"><div class="euclid-registers"><div class="euclid-register ${semanticFamilyState(scene,'a')}"><small>a</small><b>${a}</b></div><div class="euclid-operation">${escapeHtml(operationText)}</div><div class="euclid-register ${semanticFamilyState(scene,'b')}"><small>b</small><b>${b}</b></div><div class="euclid-remainder">r = ${escapeHtml(remainderText)}</div></div><div class="euclid-chain">${tiles}</div><div class="euclid-call-stack"><small>NGĂN XẾP LỜI GỌI</small><div class="euclid-stack-items">${stack}</div></div><div class="family-equation">${escapeHtml(equation)}</div></div>`;
    return semanticFamilyHeading('MÔ HÌNH ĐỆ QUY / PHẦN DƯ',frame.label||'Thuật toán Euclid',body);
  }
  return null;
}
function renderSemanticArrayFamily(id,frame){
  const scene=frame.scene||{},lane=semanticFamilyLane(scene,id==='two-sum'?/DÃY ĐÃ XẾP/:/DÃY/),items=lane?.items||[];
  if(!items.length)return null;
  const active=new Set(scene.active||[]),confirmed=new Set(scene.confirmed||[]),warning=new Set(scene.warning||[]);
  if(id==='find-number-max'){
    const bestRaw=frame.vars?.find(item=>item[0]==='best')?.[1],best=Number(bestRaw),bestIndex=items.findIndex(item=>Number(item.value)===best),density=items.length>8?' is-dense':'',cells=items.map((item,index)=>{const value=String(item.value),compactValue=value.length>5?' is-long-value':'';return`<div class="scan-cell${compactValue} ${semanticStateClass(item.id,active,confirmed,warning)} ${index===bestIndex?'is-best':''}" data-concept-id="${escapeHtml(item.id)}"><b>${escapeHtml(value)}</b><small>a[${index}]</small>${index===bestIndex?'<span>MAX</span>':''}</div>`;}).join('');
    const body=`<div class="scan-array"><div class="scan-cells${density}" data-count="${items.length}">${cells}</div><div class="scan-best"><small>GIÁ TRỊ LỚN NHẤT ĐANG GIỮ</small><b>${escapeHtml(bestRaw??items[0].value)}</b></div></div>`;
    return semanticFamilyHeading('MẢNG · DUYỆT VÀ GIỮ MỐC',frame.label||'Tìm số lớn nhất',body);
  }
  const integerOrNull=value=>Number.isInteger(value)?value:null;
  const left=integerOrNull(scene.left),right=integerOrNull(scene.right),target=scene.targetReady?scene.target:'—',pair=scene.comparedPair;
  const showPointers=scene.showPointers!==false,meeting=showPointers&&left!==null&&left===right;
  const cells=items.map((item,index)=>{
    const isLeft=showPointers&&index===left,isRight=showPointers&&index===right,isEliminated=(scene.eliminated||[]).includes(index),isResult=(scene.resultIndices||[]).includes(index),longValue=String(item.value).length>5?' is-long-value':'';
    const pointers=meeting&&index===left?'<span class="two-sum-pointer pointer-meeting" data-pointer="meeting">L = R</span>':`${isLeft?'<span class="two-sum-pointer left-pointer" data-pointer="left">L</span>':''}${isRight?'<span class="two-sum-pointer right-pointer" data-pointer="right">R</span>':''}`;
    return `<div class="two-sum-cell${longValue} ${semanticStateClass(item.id,active,confirmed,warning)} ${isLeft?'is-left':''} ${isRight?'is-right':''} ${isEliminated?'is-eliminated':''} ${isResult?'is-result':''}" data-concept-id="${escapeHtml(item.id)}">${pointers}<b>${escapeHtml(item.value)}</b><small>a[${index}]</small></div>`;
  }).join('');
  const pairMatchesPointers=Boolean(pair&&pair.left===left&&pair.right===right&&pair.sum===scene.sum);
  const comparison=scene.phase==='advance-left'&&pair?`${pair.sum} < ${target} → left = ${left}`:scene.phase==='advance-right'&&pair?`${pair.sum} > ${target} → right = ${right}`:pairMatchesPointers?`${pair.leftValue} + ${pair.rightValue} = ${scene.sum}`:scene.targetReady&&showPointers&&left!==null&&right!==null&&left<right?'Sẵn sàng xét cặp tiếp theo':scene.comparisons?'Đã xét xong các cặp hợp lệ':'Chưa có cặp nào được cộng';
  const verdict=scene.phase==='check-equal'?`sum == target · ${scene.condition?'ĐÚNG':'SAI'}`:scene.phase==='check-direction'?`sum < target · ${scene.condition?'ĐÚNG':'SAI'}`:scene.phase==='loop-condition'?`left < right · ${scene.condition?'ĐÚNG':'SAI'}`:scene.phase==='advance-left'?`Tổng nhỏ hơn target · left tiến một ô`:scene.phase==='advance-right'?`Tổng lớn hơn target · right lùi một ô`:scene.phase==='save-result'||scene.phase==='break-loop'||scene.phase==='print-indices'||scene.phase==='print-values'?'Đã tìm thấy đúng cặp':scene.phase==='print-not-found'?'Không có cặp phù hợp':`target = ${target}`;
  const targetState=semanticStateClass('target',active,confirmed,warning),output=scene.output||[];
  const outputMarkup=output.length?`<div class="two-sum-output"><small>KẾT QUẢ CHƯƠNG TRÌNH</small><b>${escapeHtml(output.join('\n'))}</b></div>`:'';
  const body=`<div class="two-sum-model"><div class="two-sum-target ${targetState}">MỤC TIÊU <b>target = ${escapeHtml(target)}</b></div><div class="two-sum-array" data-count="${items.length}">${cells}</div><div class="two-sum-equation"><b>${escapeHtml(comparison)}</b><span>${escapeHtml(verdict)}</span></div>${outputMarkup}</div>`;
  return semanticFamilyHeading('MẢNG ĐÃ XẾP · HAI ĐẦU',frame.label||'Hai con trỏ · Two Sum',body);
}
function renderSemanticStructureChoice(frame){
  const scene=frame.scene||{},models=[
    {id:'vector',name:'vector',desc:'truy cập theo chỉ số',kind:'vector'},
    {id:'queue',name:'queue',desc:'FIFO · vào trước ra trước',kind:'queue'},
    {id:'stack',name:'stack',desc:'LIFO · vào sau ra trước',kind:'stack'},
    {id:'map',name:'unordered_map',desc:'tra cứu theo khóa',kind:'map'}
  ];
  const diagrams=models.map(model=>`<article class="structure-choice-card ${semanticFamilyState(scene,model.id)}"><h4>${model.name}</h4><div class="structure-sketch ${model.kind}">${model.kind==='vector'?'<span>4</span><span>7</span><span>2</span><span>9</span>':model.kind==='queue'?'<span class="front">ra</span><i>4</i><i>7</i><i>2</i><span class="back">vào</span>':model.kind==='stack'?'<i>4</i><i>7</i><i>2</i><span>top</span>':'<span>key</span><i>→</i><b>value</b><small>bucket</small>'}</div><p>${model.desc}</p></article>`).join('');
  const body=`<div class="structure-choice-model">${diagrams}</div><div class="family-equation">${escapeHtml(frame.summary||'Chọn cấu trúc theo thao tác cần tối ưu')}</div>`;
  return semanticFamilyHeading('CẤU TRÚC DỮ LIỆU · CHỌN THEO THAO TÁC',frame.label||'Nhu cầu → cấu trúc phù hợp',body);
}
function renderSemanticOopFamily(id,frame){
  const scene=frame.scene||{};
  const box=(id,title,sub,content)=>`<section class="oop-class-box ${semanticFamilyState(scene,id)}" data-concept-id="${escapeHtml(id)}"><header>${escapeHtml(title)}</header><small>${escapeHtml(sub)}</small><div>${content}</div></section>`;
  const runtime=scene.runtime,output=runtime?.output||[];
  const runtimeMarkup=runtime?`<section class="oop-runtime-state" aria-label="Trạng thái chạy"><div class="oop-runtime-cell"><small>ĐỐI TƯỢNG</small><b>${escapeHtml(runtime.object||'—')}</b></div><div class="oop-runtime-cell"><small>LUỒNG GỌI</small><b>${escapeHtml(runtime.call||'main đang chờ')}</b></div><div class="oop-runtime-output"><small>STDOUT</small><pre>${output.length?escapeHtml(output.join('\n')):'Chưa in dữ liệu'}</pre></div></section>`:'';
  let body='';
  if(id==='encapsulation-inheritance'){
    body=`<div class="oop-class-flow"><div>${box('base','Animal','lớp cha · quyền truy cập',`<span class="${semanticFamilyState(scene,'name')}">private · name</span><span class="${semanticFamilyState(scene,'nameLabel')}">protected · nameLabel()</span><span class="${semanticFamilyState(scene,'speak')}">public · speak()</span>`)}</div><div class="oop-inherit-link"><b>→</b><span>Dog : public Animal</span></div><div>${box('child','Dog','lớp con',`<span class="${semanticFamilyState(scene,'child')}">kế thừa speak()</span><span class="${semanticFamilyState(scene,'bark')}">public · bark()</span>`)}</div></div>${runtimeMarkup}<div class="family-equation">${escapeHtml(frame.summary||'Lớp con kế thừa hành vi qua giao diện công khai')}</div>`;  }else if(id==='polymorphism'){
    body=`<div class="oop-dispatch-flow">${box('ptr','Shape* shape','kiểu tĩnh','=&rectangle') }<span class="oop-arrow">→</span>${box('obj','Rectangle','đối tượng thật','width = 4 · height = 3') }<span class="oop-arrow">→</span>${box('method','shape->area()','dispatch lúc chạy','Rectangle::area()') }</div>${runtimeMarkup}<div class="family-equation">${escapeHtml(frame.summary||'virtual chọn phần cài đặt theo kiểu đối tượng thật')}</div>`;
  }else{
    body=`<div class="oop-summary-flow"><div class="oop-summary-pair">${box('shape','Shape','giao diện','virtual area()')}<span class="oop-arrow">→</span>${box('rect','Rectangle','lớp cụ thể','private · 4 × 3')}</div><div class="oop-summary-pair">${box('object','rectangle','đối tượng','Shape& item')}<span class="oop-arrow">→</span>${box('out','area() = 12','kết quả','diện tích')}</div></div>${runtimeMarkup}<div class="family-equation">${escapeHtml(frame.summary||'Lớp → đối tượng → hành vi đa hình')}</div>`;
  }
  return semanticFamilyHeading('MÔ HÌNH LỚP VÀ ĐỐI TƯỢNG',frame.label||id,body);
}
function renderSemanticAdditionalModel(id,frame){
  if(['pointer-deref','reference-function','pointer-swap','dynamic-array','memory-lifetime'].includes(id))return renderSemanticMemoryFamily(id,frame);
  if(['function-parameters','gcd-euclid'].includes(id))return renderSemanticFlowFamily(id,frame);
  if(['find-number-max','two-sum'].includes(id))return renderSemanticArrayFamily(id,frame);
  if(id==='choose-structure')return renderSemanticStructureChoice(frame);
  if(['encapsulation-inheritance','polymorphism','oop-summary'].includes(id))return renderSemanticOopFamily(id,frame);
  return null;
}
