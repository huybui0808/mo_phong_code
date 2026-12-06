const scopeLifetimeLessonModel=extraLessonDetails.scope;
scopeLifetimeLessonModel.kind='scopeLifetime';
scopeLifetimeLessonModel.caption='Khối lồng → tên đang thấy → stdout';
scopeLifetimeLessonModel.code=[
  'int score = 60;',
  'if (true) {',
  '    int score = 90;',
  '    cout << score;',
  '}',
  'cout << score;',
  'return 0;'
];

const scopeLifetimePhases=[
  {label:'Đọc literal cho score ngoài',detail:'Dòng int score = 60 khai báo biến trong main. Literal 60 chuẩn bị được ghi vào ô nhớ ngoài.',summary:'literal 60 → score ngoài',line:0,phase:'outer-source',visibleScope:null,innerState:'absent',output:[]},
  {label:'Ghi score ngoài = 60',detail:'C++ tạo score ở main và ghi literal 60 vào ô nhớ. Biến này còn sống khi khối if mở.',summary:'score ngoài = 60',line:0,phase:'outer-init',visibleScope:'outer',innerState:'absent',output:[]},
  {label:'Mở khối if',detail:'Điều kiện true mở phạm vi lồng. Chưa có score cục bộ nên tên score vẫn trỏ tới biến ngoài.',summary:'if (true) → vào khối',line:1,phase:'enter',visibleScope:'outer',innerState:'open',output:[]},
  {label:'Đọc literal cho score trong',detail:'Dòng int score = 90 sắp tạo biến cùng tên trong khối if. score ngoài vẫn giữ 60.',summary:'literal 90 · score ngoài = 60',line:2,phase:'inner-source',visibleScope:'outer',innerState:'source',output:[]},
  {label:'Tạo score cục bộ',detail:'Biến score mới nhận 90 trong khối if và che khuất tên score ngoài. Dấu tra tên chuyển sang ô trong.',summary:'score trong = 90',line:2,phase:'inner-init',visibleScope:'inner',innerState:'stored',output:[]},
  {label:'In score trong',detail:'cout đọc biến score đang thấy trong khối, rồi sao chép 90 vào stdout. Ô nhớ vẫn giữ 90.',summary:'stdout = 90',line:3,phase:'output-inner',visibleScope:'inner',innerState:'stored',output:[{value:'90',source:'inner'}]},
  {label:'Rời khối if',detail:'Đóng khối làm vòng đời score cục bộ kết thúc. Tên score lại trỏ tới biến ngoài bằng 60; stdout vẫn giữ 90.',summary:'score trong hết hạn · thấy lại 60',line:4,phase:'exit',visibleScope:'outer',innerState:'expired',output:[{value:'90',source:'inner'}]},
  {label:'In score ngoài',detail:'cout ngoài khối đọc score = 60 và nối giá trị đó sau 90 trong stdout.',summary:'stdout = 9060',line:5,phase:'output-outer',visibleScope:'outer',innerState:'expired',output:[{value:'90',source:'inner'},{value:'60',source:'outer'}]},
  {label:'Kết thúc main',detail:'return 0 kết thúc main và vòng đời score ngoài. Hai giá trị đã in vẫn còn trong stdout.',summary:'return 0 · stdout = 9060',line:6,phase:'done',visibleScope:null,innerState:'expired',output:[{value:'90',source:'inner'},{value:'60',source:'outer'}],done:true}
];

expandedTraceFactories.scope=()=>scopeLifetimePhases.map(phase=>{
  const activeScope=phase.done?'đóng':['enter','inner-source','inner-init','output-inner'].includes(phase.phase)?'if':'main()';
  const innerValue=phase.innerState==='stored'?'90':phase.innerState==='expired'?'hết':phase.innerState==='source'?'tạo':'—';
  const visibleValue=phase.visibleScope==='inner'?'90':phase.visibleScope==='outer'?'60':'—';
  const outputText=phase.output.map(item=>item.value).join('')||'trống';
  const vars=[
    ['scope',activeScope,'Khối đang hoạt động',true],
    ['score',visibleValue,'Tên hiện hành',visibleValue!=='—'],
    ['score if',innerValue,'Biến cục bộ if',phase.innerState!=='absent'&&phase.innerState!=='open'],
    ['stdout',outputText,'Các giá trị đã in',phase.output.length>0]
  ];
  return {label:phase.label,detail:phase.detail,summary:phase.summary,line:phase.line,vars,scene:{phase:phase.phase,visibleScope:phase.visibleScope,outerStored:!['outer-source'].includes(phase.phase),outerExpired:phase.done,innerState:phase.innerState,output:phase.output,done:!!phase.done}};
});

function scopeLifetimeToken(id,value,slot,extra=''){
  return `<span class="scope-motion-token scope-value-token ${extra}" data-motion-id="${escapeHtml(id)}" data-scope-slot="${slot}" aria-label="${escapeHtml(`giá trị ${value}`)}"><b>${escapeHtml(value)}</b></span>`;
}

function renderScopeLifetimeScene(frame){
  const s=frame.scene||{},sourcePhase=s.phase==='outer-source'?'outer':s.phase==='inner-source'?'inner':null,outerValue=s.outerValue??'60',innerValue=s.innerValue??'90';
  const literal=(slot,value)=>`<div class="scope-literal-port ${sourcePhase===slot?'is-current':''}" aria-label="Literal ${value} trong mã nguồn"><small>LITERAL · ${slot==='outer'?'main':'if'}</small>${sourcePhase===slot?scopeLifetimeToken(`scope-${slot}-score`,value,slot):`<b class="scope-literal-static">${value}</b>`}</div>`;
  const binding=slot=>s.visibleScope===slot?`<span class="scope-visible-name scope-motion-token" data-motion-id="scope-visible-name">ĐANG THẤY</span>`:'';
  const memory=(slot,stored,expired,value)=>{
    const name=stored?'<b class="scope-variable-name">score</b>':'<b class="scope-variable-name is-placeholder">score</b>';
    const content=stored?scopeLifetimeToken(`scope-${slot}-score`,value,slot,expired?'is-expired':''):`<span class="scope-memory-empty">${slot==='outer'?'chưa khởi tạo':'chưa khai báo'}</span>`;
    const status=expired?'hết hiệu lực':stored?'còn sống':slot==='inner'&&s.innerState==='open'?'khối đã mở':'ô nhớ';
    return `<section class="scope-memory-slot scope-${slot}-memory ${stored?'is-stored':''} ${expired?'is-expired':''}" data-scope-memory="${slot}" aria-label="${slot==='outer'?'Phạm vi main':'Phạm vi if'}; ${stored?`score bằng ${value}`:status}"><small>Ô NHỚ · ${slot==='outer'?'MAIN':'IF'}</small><div class="scope-memory-value">${content}</div><div class="scope-name-row">${name}${binding(slot)}</div><span class="scope-memory-status">${status}</span></section>`;
  };
  const outerStored=s.outerStored,outerExpired=s.outerExpired,innerStored=s.innerState==='stored'||s.innerState==='expired',innerExpired=s.innerState==='expired';
  const outputs=s.output?.length?s.output.map((item,index)=>`<span class="scope-output-token scope-motion-token" data-motion-id="scope-stdout-${index}" data-source-slot="${item.source}" data-output-index="${index}" aria-label="stdout ${escapeHtml(item.value)}"><b>${escapeHtml(item.value)}</b></span>`).join(''):'<span class="scope-output-empty">Chưa in</span>';
  const innerOpen=['open','source','stored'].includes(s.innerState)&&!s.done;
  const phaseText=s.done?'main() đã kết thúc':s.phase==='exit'?'if đã đóng':innerOpen?'main() → if':'main() đang chạy',programState=s.done?'✓ main kết thúc · stdout giữ '+(s.output?.map(item=>item.value).join('')||''):`Đang chạy · ${phaseText}`;
  return `<div class="scope-lifetime-scene"><div class="scene-label">PHẠM VI TỪ VỰNG · TÊN score ĐƯỢC TRA THEO KHỐI</div><div class="scope-literal-rail" role="group" aria-label="Các literal trong câu lệnh">${literal('outer',outerValue)}${literal('inner',innerValue)}</div><div class="scope-board"><section class="scope-main-frame ${outerExpired?'is-expired':''}" aria-label="Khối ngoài main"><header class="scope-main-heading"><small>PHẠM VI NGOÀI</small><b>main()</b></header>${memory('outer',outerStored,outerExpired,outerValue)}<section class="scope-if-frame ${innerOpen?'is-open':'is-closed'}" aria-label="Khối lồng if true"><header><small>PHẠM VI LỒNG</small><b>if (true)</b><span>${innerOpen?'đang mở':'đã đóng'}</span></header>${memory('inner',innerStored,innerExpired,innerValue)}</section></section></div><section class="scope-stdout" aria-label="Kết quả chuẩn stdout"><header><small>STDOUT</small><b>${s.output?.length?'ĐÃ IN':'CHƯA IN'}</b></header><div class="scope-output-row" aria-live="polite">${outputs}</div></section><div class="scope-program-state ${s.done?'is-done':''}" aria-live="polite">${programState}</div></div>`;
}
