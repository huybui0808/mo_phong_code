function renderVariables(frame){
  const lesson=lessonDetails[currentLesson];let items=[];
  if(extraLessonDetails[currentLesson])items=frame.vars||[];
  else if(lesson.kind==='loop')items=[['i',frame.phase==='setup'?'—':frame.i,'Chỉ số ô hiện tại',frame.phase==='initialize'||frame.phase==='condition'||frame.phase==='increment'],['a[i]',frame.phase==='setup'||frame.i>=dataValues.length?'—':dataValues[frame.i],'Giá trị tại ô đang xét',frame.phase==='body'],['total',frame.sum,'Tổng đã cộng đến bước này',true]];
  if(lesson.kind==='bubble')items=frame.vars||[['i',frame.i??'—','Lượt ngoài đang chạy',frame.i!==null&&frame.i!==undefined],['j',frame.j??'—','Vị trí trong lượt',frame.j!==null&&frame.j!==undefined],['cặp kề',frame.pair?`${frame.arr[frame.pair[0]]}, ${frame.arr[frame.pair[1]]}`:'—','a[j], a[j+1]',!!frame.pair],['số đổi',frame.swaps,'Tổng số lần hoán đổi',true]];
  if(lesson.kind==='selection'){const descending=sortDirectionFor(currentLesson)==='desc',extreme=descending?'max':'min';items=[['i',frame.i??'—',`Lượt đang cố định phần tử ${descending?'lớn nhất':'nhỏ nhất'}`,frame.i!==null&&frame.i!==undefined],['j',frame.j??'—','Ứng viên đang quét',frame.j!==null&&frame.j!==undefined],[`${extreme}Index`,frame.minIndex??'—',`Chỉ số ${descending?'lớn nhất':'nhỏ nhất'} hiện tại`,frame.minIndex!==null&&frame.minIndex!==undefined]];}
  if(lesson.kind==='insertion')items=[['i',frame.keyIndex??'—','Vị trí lấy key',frame.keyIndex!==null&&frame.keyIndex!==undefined],['key',frame.heldKey??'—','Giá trị đang được giữ',frame.heldKey!==null&&frame.heldKey!==undefined],['dịch',frame.shifts??0,'Số lần dịch sang phải',true]];
  if(lesson.kind==='factorial')items=[['n',frame.stack?.at(-1)??dataValues[0]??1,'Lời gọi đang ở đỉnh',true],['kết quả',frame.returns?.at(-1)??'đang chờ','Giá trị trả về',false],['độ sâu',frame.stack?.length??0,'Số lời gọi đang chờ',true]];
  if(lesson.kind==='palindrome')items=[['left',frame.left,'Chỉ số từ đầu chuỗi',true],['right',frame.right,'Chỉ số từ cuối chuỗi',true],['đã so',frame.matched.length/2,'Số cặp đã kiểm tra',!!frame.matched.length]];
  if(lesson.kind==='stack')items=[['top',frame.stack?.at(-1)??'rỗng','Phần tử trên cùng',true],['size',frame.stack?.length??0,'Số phần tử trong stack',false],['thứ tự','LIFO','Vào sau · ra trước',false]];
  const list=$('#variable-list');list.style.setProperty('--variable-count',Math.max(1,Math.min(4,items.length)));list.innerHTML=items.map(([name,value,desc,active])=>`<div class="variable-item ${active?'active':''}"><strong>${escapeHtml(name)}</strong><span>${escapeHtml(value)}</span><small>${escapeHtml(desc)}</small></div>`).join('');
}

function makeArrayModel(values,activeIndex,extras={}){
  const n=values.length;const pair=extras.pair||[];const done=extras.done||0;const cells=values.map((value,i)=>{const state=pair.includes(i)?(i===pair[0]?'current':'comparing'):i===activeIndex?'current':i<done?'visited':'';return `<div class="array-cell ${state}" data-index="${i}"><b class="object-value-layer">${escapeHtml(value)}</b><small>a[${i}]</small></div>`}).join('');
  const pointerIndex=Math.max(0,Math.min(activeIndex,n-1));const pointer=extras.hidePointer?'':`<div class="array-pointer" style="--pointer-x:${((pointerIndex+.5)/Math.max(1,n))*100}%"><span>▼</span><b>${extras.pointerLabel||'i'}</b></div>`;
  const loop=extras.loop;const loopTrack=loop?`<div class="for-controller"><span class="for-badge">for</span><span class="for-step ${loop.phase==='initialize'?'for-active':''}">i = 0</span><i>→</i><span class="for-step ${loop.phase==='condition'?'for-active':''} ${loop.phase==='stop'||loop.phase==='done'?'for-stop':''}">i &lt; ${loop.n}</span><i>→</i><span class="for-step ${loop.phase==='body'?'for-active':''}">total += a[i]</span><i>→</i><span class="for-step ${loop.phase==='increment'?'for-active':''}">++i</span></div>`:'';
  const bowl=extras.bowl?`<div class="equation-bowl"><div><span>${escapeHtml(extras.bowl.label||'total')}</span><b>${escapeHtml(extras.bowl.value)}</b></div><div class="collected-values">${(extras.bowl.tokens||[]).map(v=>`<i>${escapeHtml(v)}</i>`).join('')||'<small>chưa có giá trị</small>'}</div></div>`:'';
  const consoleOutput=extras.consoleOutput===undefined?'':`<div class="loop-console-output" aria-label="Kết quả in ra màn hình"><small>STDOUT · cout</small><code>${escapeHtml(extras.consoleOutput)}</code></div>`;
  const transferX=((Math.max(0,Math.min(extras.transferIndex,n-1))+.5)/Math.max(1,n))*100;
  const transfer=extras.transfer!==undefined?`<svg class="transfer-arc" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="transfer-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 Z" fill="currentColor"/></marker></defs><path d="M ${transferX} 31 C ${transferX} 48, 52 58, 50 78" marker-end="url(#transfer-arrow)"/></svg><div class="falling-token" style="--token-x:${transferX}%">${escapeHtml(extras.transfer)}</div>`:'';
  return `<div class="array-model${loop?' loop-accumulation-model':''}" style="--array-size:${n}">${loopTrack}${pointer}${cells}${transfer}${consoleOutput}${bowl}</div>`;
}

function renderExtraStage(kind,frame){
  const s=frame.scene||{};
  if(kind==='pointer')return `<div class="memory-scene"><div class="scene-label">BẢN ĐỒ Ô NHỚ</div><div class="memory-cells"><div class="memory-cell ${s.target==='x'?'memory-active':''} ${s.write?'memory-written':''}"><small>0x100</small><b>${s.x}</b><span>biến x</span></div><div class="memory-cell ${s.target==='y'?'memory-active':''}"><small>0x200</small><b>${s.y}</b><span>biến y</span></div></div><div class="pointer-connector ${s.target?'connected':''}" style="--pointer-shift:${s.target==='x'?'-82px':s.target==='y'?'82px':'0px'}"><span>p = ${s.target?'0x'+(s.target==='x'?'100':'200'):'nullptr'}</span><b>↓</b><small>${s.target?`trỏ tới ${s.target}`:'chưa có địa chỉ'}</small></div><div class="pointer-memory-note"><code>*p</code><span>${s.target?`đọc/ghi giá trị ${s.target}`:'chưa thể dereference'}</span></div></div>`;
  if(kind==='queue')return `<div class="queue-scene"><div class="scene-label">HÀNG ĐỢI FIFO</div><div class="queue-scrollport"><div class="queue-scroll-content"><div class="queue-direction"><span>ĐẦU · FRONT</span><span>CUỐI · BACK</span></div><div class="queue-track" data-scroll-edge="${s.enter?'back':'front'}"><span class="queue-cap">◀</span>${s.items.map((v,i)=>`<div class="queue-item ${i===0?'queue-front':''} ${i===s.items.length-1?'queue-back':''}"><b class="object-value-layer">${v}</b></div>`).join('')||'<div class="queue-empty">hàng đang rỗng</div>'}<span class="queue-cap">▶</span></div></div></div><div class="queue-scroll-hint" aria-hidden="true">Vuốt ngang để xem hết hàng</div><div class="queue-motion"><span class="motion-arrow">${s.leave?'←':'→'}</span><b>${s.leave?`POP ${s.leave}`:s.enter?`PUSH ${s.enter}`:'đầu vào trước · lấy ra trước'}</b></div></div>`;
  if(kind==='linkedlist'){
    const nodes=s.nodes||[],detached=Boolean(s.detached),addedIndex=Number.isInteger(s.addedIndex)?s.addedIndex:-1,inserted=addedIndex>=0;
    const visited=new Set(s.visited||[]),target=s.addedNext==='nullptr'||s.addedNext===undefined?'nullptr':`node 2 = ${s.addedNext}`;
    const nodeMarkup=nodes.map((value,index)=>{
      const isAdded=index===addedIndex,isCurrent=index===s.current||index===s.highlight,isConfirmed=(isAdded&&!detached)||visited.has(index);
      const classes=['linked-node',isCurrent?'node-focus':'',isAdded?'node-new':'',isConfirmed?'node-confirmed':''].filter(Boolean).join(' ');
      return `<div class="${classes}" aria-label="node data ${escapeHtml(value)}"><b>${escapeHtml(value)}</b><small>data</small><i>next</i></div>${!inserted&&index===0?'<div class="linked-insertion-slot" aria-hidden="true"></div>':''}`;
    }).join('');
    const detachedCard=`<div class="linked-detached ${detached?'':'linked-detached-placeholder'}" ${detached?'':'aria-hidden="true"'}><small>added</small><div class="linked-node node-new"><b>${escapeHtml(s.added??'—')}</b><small>data</small><i>next</i></div><strong class="linked-detached-next" title="next → ${escapeHtml(target)}" ${detached?'':'aria-hidden="true"'}>next → ${escapeHtml(target)}</strong></div>`;
    const current=s.current===undefined||s.current===null&&!s.done?'':' · current='+escapeHtml(nodes[s.current]??'nullptr');
    const stdout=String(s.stdout||''),hasOutput=stdout.length>0;
    return `<div class="linked-scene"><div class="scene-label">MỖI NODE CÓ DATA VÀ NEXT</div><div class="linked-row"><div class="linked-chain"><span class="head-tag">head</span>${nodeMarkup}<span class="null-tag">nullptr</span></div></div>${detachedCard}<div class="link-caption">head · ${nodes.length} node${nodes.length===1?'':'s'}${current}</div><div class="linked-stdout ${hasOutput?'':'linked-stdout-empty'}" aria-label="Kết quả in ra"><span>stdout</span><code>${hasOutput?escapeHtml(stdout):'chưa có'}</code></div></div>`;
  }
  if(kind==='graph'){
    const {labels,positions,adjacency}=lessonDetails.graph.topology;
    const edges=adjacency.flatMap((neighbors,index)=>neighbors.filter(next=>index<next).map(next=>[labels[index],labels[next]]));
    const discovered=s.discovered||[],processed=s.processed||[],queue=s.queue||[],order=s.order||[],distance=s.distance||{};
    const edgeKey=edge=>[...edge].sort().join('-'),treeEdges=new Set((s.treeEdges||[]).map(edgeKey)),activeEdge=s.edge?edgeKey(s.edge):'';
    const groups=new Map();
    labels.forEach(name=>{const depth=distance[name];if(depth<0)return;if(!groups.has(depth))groups.set(depth,[]);groups.get(depth).push(name);});
    const layers=[...groups.entries()].sort(([left],[right])=>left-right);
    return `<div class="graph-scene"><div class="scene-label">BFS · LAN TỪ LỚP GẦN ĐẾN LỚP XA</div><div class="graph-canvas"><svg class="graph-edges" viewBox="0 0 600 250" preserveAspectRatio="none" role="img" aria-label="Đồ thị BFS gồm các đỉnh A đến F">${edges.map(([a,b])=>{const key=edgeKey([a,b]);return `<line class="${treeEdges.has(key)?'graph-edge-tree ':''}${activeEdge===key?'graph-edge-active':''}" x1="${positions[a][0]*6}" y1="${positions[a][1]*2.5}" x2="${positions[b][0]*6}" y2="${positions[b][1]*2.5}"/>`;}).join('')}</svg>${labels.map(name=>{const [x,y]=positions[name],depth=distance[name];const status=queue.includes(name)?'node-pending':processed.includes(name)?'node-visited':'';const active=s.active===name?'node-current':'',neighbor=s.neighbor===name?'node-neighbor':'';return `<div class="graph-node ${discovered.includes(name)?'node-discovered':''} ${status} ${active} ${neighbor}" title="${name}${depth>=0?` · lớp ${depth}`:' · chưa phát hiện'}" style="left:${x}%;top:${y}%">${name}</div>`;}).join('')}</div><div class="graph-bfs-ledger"><div class="bfs-ledger-row bfs-queue"><b>QUEUE</b><span class="bfs-order-note">đầu hàng →</span>${queue.length?queue.map((name,index)=>`${index===0?'<span class="bfs-queue-head-label">ĐẦU</span>':''}<i class="${index===0?'queue-head':''}">${name}</i>`).join(''):'<span class="bfs-empty">rỗng</span>'}</div><div class="bfs-ledger-row bfs-layers"><b>LỚP</b>${layers.length?layers.map(([depth,nodes])=>`<span class="bfs-layer-tag"><i>${depth}</i><span>${nodes.join(', ')}</span></span>`).join(''):'<span class="bfs-empty">chưa có đỉnh</span>'}</div><div class="bfs-ledger-row bfs-output"><b>THỨ TỰ XỬ LÝ</b><span>${order.join(' → ')||'—'}</span></div></div></div>`;
  }
  if(kind==='grid'){
    const walls=[7,12,14],visited=s.visited||[],queue=s.queue||[];return '<div class="grid-scene"><div class="scene-label">BFS LAN TỪ ĐIỂM BẮT ĐẦU</div><div class="maze-grid">'+Array.from({length:16},(_,i)=>'<div class="maze-cell '+(walls.includes(i)?'maze-wall':'')+' '+(visited.includes(i)?'maze-visited':'')+' '+(queue.includes(i)?'maze-pending':'')+' '+(s.active===i?'maze-current':'')+' '+(i===0?'maze-start':'')+'">'+((i===0?'S':walls.includes(i)?'':visited.includes(i)?'•':'')?'<span class="object-value-layer">'+(i===0?'S':'•')+'</span>':'')+'</div>').join('')+'</div><div class="grid-queue">QUEUE: '+(queue.join(' → ')||'rỗng')+'</div><div class="maze-caption"><span><i class="maze-swatch visited"></i>vùng đã thăm</span><span><i class="maze-swatch wall"></i>tường</span><span><i class="maze-swatch current"></i>ô hiện tại</span><span><i class="maze-swatch pending"></i>đang chờ</span></div></div>';
  }
  if(kind==='queens'){
    const n=Math.max(4,Math.min(8,s.n||dataValues[0]||4)),q=s.queens||[];
    const cells=Array.from({length:n*n},(_,i)=>{
      const r=Math.floor(i/n),c=i%n,hasQueen=q[r]===c,isTry=s.tryCell?.row===r&&s.tryCell?.col===c,isBacktrack=isTry&&s.backtrack===r;
      const attemptClass=isTry&&!hasQueen?(isBacktrack?'queen-backtrack':s.conflict?'queen-conflict':'queen-candidate'):'';
      const classes=[(r+c)%2?'dark-square':'',hasQueen?'queen-square':'',hasQueen&&r===q.length-1?'queen-latest':'',r===q.length&&!s.solved?'queen-row-current':'',attemptClass].filter(Boolean).join(' ');
      const marker=hasQueen?`<span class="queen-piece" data-row="${r}">♛</span>`:isBacktrack?'<span class="queen-probe queen-backtrack-mark">↶</span>':isTry?`<span class="queen-probe">${s.conflict?'×':'♛'}</span>`:'';
      return `<div class="chess-square ${classes}">${marker}</div>`;
    }).join('');
    const caption=s.solved?`✓ N = ${n} · đã đặt đủ ${n} quân an toàn`:s.backtrack!==null&&s.backtrack!==undefined?`↶ gỡ quân ở hàng ${s.backtrack}, quay lại thử cột khác`:s.tryCell?s.conflict?`× ô (${s.tryCell.row}, ${s.tryCell.col}) bị tấn công · đã đặt ${q.length}/${n}`:q[s.tryCell.row]===s.tryCell.col?`✓ đã đặt hậu tại (${s.tryCell.row}, ${s.tryCell.col}) · ${q.length}/${n}`:`◇ đang thử ô (${s.tryCell.row}, ${s.tryCell.col}) · đã đặt ${q.length}/${n}`:`đã đặt ${q.length} / ${n} quân`;
    return `<div class="queen-scene"><div class="scene-label">BÀN CỜ ${n} × ${n} · THỬ NƯỚC VÀ QUAY LUI</div><div class="chessboard" style="--queen-count:${n}">${cells}</div><div class="queen-caption">${caption}</div></div>`;
  }
  if(kind==='hanoi'){
    const count=s.n||3,moveLimit=2**count-1,stack=s.callStack||[],activeId=s.activeCall?.id;
    const diskMarkup=(tower,peg)=>tower.slice().reverse().map(d=>`<i class="hanoi-disk disk-${((d-1)%3)+1} ${s.solved?'disk-confirmed':''} ${s.move?.[0]===d&&!s.solved?'disk-active':''}" style="--disk-width:${Math.round(count===1?142:46+(d-1)*96/(count-1))}px;--disk-width-tablet:${Math.round(count===1?103:37+(d-1)*66/(count-1))}px;--disk-width-compact:${Math.round(count===1?82:34+(d-1)*48/(count-1))}px;--disk-height:${Math.min(32,(260-(count-1)*4)/count)}px;--disk-height-tablet:${Math.min(25,(210-(count-1)*3)/count)}px;--disk-height-compact:${Math.min(20,(170-(count-1)*2)/count)}px" data-disk-id="${d}" data-peg-index="${peg}"><span class="object-value-layer">${d}</span></i>`).join('');
    const callMarkup=stack.map((call,index)=>`<div class="hanoi-call-frame ${call.kind==='main'?'is-main':''} ${call.id===activeId?'is-active':''}" data-call-id="${call.id}" data-depth="${index}"><span>${index===0?'M':'↳'}</span><b>${call.label}</b></div>`).join('');
    const pendingMarkup=s.pendingCall?`<div class="hanoi-pending-call"><span>GỌI TIẾP</span><b>${s.pendingCall.label}</b></div>`:'';
    const conditionMarkup=s.condition===null?'':`<div class="hanoi-condition ${s.condition?'is-true':'is-false'}">if (n == 1) <b>${s.condition?'ĐÚNG':'SAI'}</b></div>`;
    return `<div class="hanoi-scene"><div class="scene-label">THÁP HÀ NỘI · ${count} ĐĨA</div><div class="hanoi-visual-layout"><div class="hanoi-board-column"><div class="hanoi-pegs">${(s.towers||[[],[],[]]).map((tower,i)=>`<div class="hanoi-peg-wrap" data-peg="${i}"><div class="hanoi-peg">${diskMarkup(tower,i)}</div><div class="peg-base"></div></div>`).join('')}</div><div class="hanoi-footer"><div class="hanoi-peg-labels" aria-label="Tên các cọc"><b>A</b><b>B</b><b>C</b></div><div class="hanoi-caption">${s.solved?`✓ Hoàn tất · ${moveLimit} lần chuyển tối thiểu`:s.move?`Đĩa ${s.move[0]}: cọc ${['A','B','C'][s.move[1]]} → cọc ${['A','B','C'][s.move[2]]}`:'Chuyển từ cọc A sang C'}</div></div></div><aside class="hanoi-call-stack" aria-label="Ngăn xếp lời gọi"><div class="hanoi-stack-heading"><span>CALL STACK</span><b>${stack.length?`độ sâu ${Math.max(0,stack.length-1)}`:'đã rỗng'}</b></div><div class="hanoi-phase-label">${s.phaseLabel||'ĐANG CHẠY'}</div><div class="hanoi-call-stack-list">${callMarkup}</div>${pendingMarkup}${conditionMarkup}<div class="hanoi-move-count">${(s.moves||[]).length} / ${moveLimit} lần chuyển</div></aside></div></div>`;
  }
  if(kind==='knapsack'){
    const items=s.items||[{weight:2,value:3},{weight:3,value:4},{weight:4,value:5}],capacity=s.capacity??5;
    const rows=s.dp||[[...Array(capacity+1).fill(0)]],activeRow=rows.length-1,activeValue=rows.at(-1)?.at(-1)??0;
    const activeItemIndex=Number.isInteger(s.activeItemIndex)?s.activeItemIndex:Number.isInteger(s.item)&&s.item>0?s.item-1:null;
    const chosenItems=Array.isArray(s.chosen)?s.chosen:[],processedCount=Math.max(0,Number(s.processed)||0);
    const itemCards=items.map((item,i)=>{
      const chosen=chosenItems.includes(i+1),active=activeItemIndex===i,processed=i<processedCount,confirmed=s.solved&&chosen;
      const status=active?'đang xét':processed?(chosen?'đã xử lý, thuộc phương án tốt nhất hiện tại':'đã xử lý'):chosen?'thuộc phương án tốt nhất hiện tại':'chưa được xét';
      return `<div class="dp-item ${chosen?'item-chosen':''} ${processed?'item-processed':''} ${confirmed?'item-confirmed':''} ${active?'item-active':''}" aria-label="Món ${i+1}, ${item.weight} kg, giá trị ${item.value}, ${status}"><span class="item-shape">${['◆','●','▲','⬟','★'][i%5]}</span><b>${item.weight} kg${chosen?'<i class="dp-item-check" aria-hidden="true">✓</i>':''}</b><small>giá trị ${item.value}</small></div>`;
    }).join('');
    const tableRows=rows.map((row,i)=>{
      const working=Boolean(s.workingRow)&&i===activeRow,processed=i>0&&i<=processedCount;
      const label=i===0?'khởi tạo':working?`đang xét món ${processedCount+1}`:`sau món ${i}`;
      return `<tr class="${working?'dp-current-row':''} ${processed?'dp-row-processed':''}"><th>${label}</th>${row.map((value,c)=>{
        const active=i===activeRow&&c===s.activeCapacity,changed=active&&s.phase==='update'&&value!==rows[i-1]?.[c];
        return `<td class="${active?'dp-cell-active':''} ${changed?'dp-value-changed':''}">${value}</td>`;
      }).join('')}</tr>`;
    }).join('');
    return `<div class="knapsack-scene"><div class="scene-label">CHỌN ĐỒ VẬT · SỨC CHỨA TỐI ĐA ${capacity} KG</div><div class="item-shelf">${itemCards}</div><div class="dp-table-wrap"><table class="dp-table"><thead><tr><th>món / sức chứa</th>${Array.from({length:capacity+1},(_,n)=>`<th>${n}</th>`).join('')}</tr></thead><tbody>${tableRows}</tbody></table></div>${s.activeCapacity!==null&&s.activeCapacity!==undefined?`<div class="dp-active-note">c = ${s.activeCapacity} · dp[c] = ${rows.at(-1)?.[s.activeCapacity]??0}${s.candidate!==null&&s.candidate!==undefined?` · ứng viên = ${s.candidate}`:''}</div>`:''}<div class="dp-caption">Giá trị hiện tại tại sức chứa ${capacity} kg: <b>${activeValue}</b>${s.solved?' · đã hoàn tất':''}</div></div>`;
  }
  if(kind==='condition'){
    const selected=s.branch,routeActive=['route-start','route-mid','result','done'].includes(s.phase),resultActive=['result','done'].includes(s.phase),tokenX=selected==='true'?'24%':'76%',tokenPositions={input:['50%','17%'],condition:['50%','26%'],routeStart:['50%','53%'],routeMid:[selected==='true'?'38%':'62%','60%'],routeEnd:[tokenX,'67%']};
    const tokenColor=s.branch==='true'?'token-true':s.branch==='false'?'token-false':'';
    const token=s.tokenPos==='result'?`<i class="branch-token ${tokenColor} token-docked" data-value="${s.score}">${s.score}</i>`:s.tokenPos&&tokenPositions[s.tokenPos]?`<i class="branch-token ${tokenColor}" style="--token-x:${tokenPositions[s.tokenPos][0]};--token-y:${tokenPositions[s.tokenPos][1]}" data-value="${s.score}">${s.score}</i>`:'';
    const route=(name)=>`branch-route ${name}-route ${selected===name&&routeActive?'route-active':''} ${selected===name&&s.phase==='route-start'?'route-just-selected':''}`;
    return `<div class="branch-scene">
      <div class="scene-label">IF / ELSE · MỘT ĐIỀU KIỆN, HAI LỐI ĐI</div>
      <div class="branch-input"><small>DỮ LIỆU ĐẦU VÀO</small><b>score = ${s.score}</b></div>
      <svg class="branch-connectors" viewBox="0 0 600 360" preserveAspectRatio="none" aria-hidden="true">
        <defs><marker id="branch-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z"/></marker></defs>
        <path class="branch-trunk" d="M300 53 V105" marker-end="url(#branch-arrow)"/>
        <path class="${route('true')}" d="M300 183 C300 218 145 211 145 247" marker-end="url(#branch-arrow)"/>
        <path class="${route('false')}" d="M300 183 C300 218 455 211 455 247" marker-end="url(#branch-arrow)"/>
      </svg>
      <div class="branch-diamond ${s.phase==='evaluate'?'diamond-active':''}"><small>if</small><b>score ≥ ${s.threshold??60}?</b></div>
      <span class="branch-label true-label ${selected==='true'&&routeActive?'label-active':''}">TRUE · ĐÚNG</span>
      <span class="branch-label false-label ${selected==='false'&&routeActive?'label-active':''}">FALSE · SAI</span>
      <div class="branch-arm yes-arm ${selected==='true'&&routeActive?'path-active':''}" data-outcome="true">
        <div class="branch-result ${resultActive&&selected==='true'?'output-confirmed':''}"><small>LỆNH ĐẦU RA</small><b>${resultActive&&selected==='true'?`result = “${s.result}”`:'chưa chạy'}</b>${token&&s.tokenPos==='result'&&selected==='true'?token:''}</div>
      </div>
      <div class="branch-arm no-arm ${selected==='false'&&routeActive?'path-active':''}" data-outcome="false">
        <div class="branch-result ${resultActive&&selected==='false'?'output-confirmed':''}"><small>LỆNH ĐẦU RA</small><b>${resultActive&&selected==='false'?`result = “${s.result}”`:'chưa chạy'}</b>${token&&s.tokenPos==='result'&&selected==='false'?token:''}</div>
      </div>
      ${token&&s.tokenPos!=='result'?token:''}
      <div class="branch-caption">${s.phase==='input'?'score đi vào nút điều kiện':s.phase==='evaluate'?`Kết quả: ${s.passes?'true':'false'} · chọn đúng một nhánh`:s.phase==='done'?`Hoàn tất · ${selected==='true'?'nhánh if':'nhánh else'} đã chạy`:'Luồng dữ liệu đang đi tới lệnh của nhánh được chọn'}</div>
    </div>`;
  }
  if(kind==='binary'){const found=s.found!==null&&s.found!==undefined;const leftPosition=Math.max(0,Math.min(s.values.length-1,s.left)),rightPosition=Math.max(0,Math.min(s.values.length-1,s.right));return `<div class="binary-scene"><div class="scene-label">TÌM <span class="target-chip">target = ${s.target}</span> TRONG DÃY ĐÃ XẾP</div><div class="binary-array" style="--binary-count:${s.values.length}"><div class="binary-markers"><span class="binary-boundary left" style="left:${((leftPosition+.5)/s.values.length)*100}%">left ↓</span>${s.mid!==null&&s.mid!==undefined?`<span class="binary-mid-pointer" style="left:${((s.mid+.5)/s.values.length)*100}%">mid ↓</span>`:''}<span class="binary-boundary right" style="left:${((rightPosition+.5)/s.values.length)*100}%">right ↓</span></div><div class="binary-cells">${s.values.map((v,i)=>`<div class="binary-cell ${i>=s.left&&i<=s.right?'in-range':'out-range'} ${i===s.mid?'mid-cell':''} ${found&&i===s.found?'found-cell':''}"><b>${v}</b><small>${i===s.mid?'mid':i}</small></div>`).join('')}</div></div><div class="binary-caption">${found?`✓ tìm thấy ${s.target} tại chỉ số ${s.found}`:s.done?`Không có ${s.target} trong dãy`:`loại nửa không thể chứa ${s.target}`}</div></div>`;}
  if(kind==='tree'){
    const positions={A:[50,17],B:[28,48],C:[72,48],D:[17,80],E:[39,80],F:[61,80]};const edges=[['A','B'],['A','C'],['B','D'],['B','E'],['C','F']];return `<div class="tree-scene"><div class="scene-label">PREORDER · GỐC → TRÁI → PHẢI</div><div class="tree-canvas"><svg class="tree-edges" viewBox="0 0 600 240" preserveAspectRatio="none" aria-hidden="true">${edges.map(([a,b])=>`<line x1="${positions[a][0]*6}" y1="${positions[a][1]*2.4}" x2="${positions[b][0]*6}" y2="${positions[b][1]*2.4}"/>`).join('')}</svg>${Object.entries(positions).map(([name,[x,y]])=>`<div class="tree-node ${s.visited.includes(name)?'tree-visited':''} ${s.active===name?'tree-current':''}" style="left:${x}%;top:${y}%">${name}</div>`).join('')}</div><div class="tree-order">${s.visited.map(n=>`<i>${n}</i>`).join('')}<span>${s.active?`đang thăm ${s.active}`:'hoàn tất'}</span></div></div>`;
  }
  if(kind==='oop')return `<div class="oop-scene"><div class="scene-label">LỚP LÀ KHUÔN · ĐỐI TƯỢNG LÀ THỰC THỂ</div><div class="oop-blueprint ${s.active==='class'?'oop-active':''}"><span class="blueprint-title">class Student</span><span>name : string</span><span>score : int</span><span>introduce()</span></div><div class="oop-arrow">${s.objects?'↓ tạo đối tượng':'↓ khởi tạo'}</div><div class="object-row">${['linh','minh'].slice(0,s.objects).map(name=>`<div class="student-object ${s.active===name||s.active==='method'&&name==='linh'?'object-active':(name==='linh'?s.linhName:name==='minh'?s.minhName:null)?'object-confirmed':''}"><b>object ${name}</b><span>name = ${name==='linh'?(s.linhName??'chưa gán'):(s.minhName??'chưa gán')}</span><span>score = ${name==='linh'?'0':'0'}</span>${s.active==='method'&&name==='linh'?'<small>introduce() → “Xin chào, mình là Linh!”</small>':''}</div>`).join('')||'<div class="object-placeholder">Chưa khởi tạo object</div>'}</div></div>`;
  return '';
}

function renderSortStage(frame,kind){
  const arr=frame.arr||[],values=arr.filter(Number.isFinite),max=Math.max(...values,1),min=Math.min(...values,0),pair=frame.pair||[];
  const activeIndex=kind==='bubble'?pair[0]:kind==='selection'?(frame.phase==='swap'?pair[0]:pair.at(-1)):pair[0];
  const descending=sortDirectionFor(currentLesson)==='desc',extremeName=descending?'max':'min';
  const selectionPairActive=kind==='selection'&&['seed','inner-condition','compare','update-min','swap-condition','swap'].includes(frame.phase);
  const selectionInspectionActive=kind==='selection'&&['seed','inner-condition','compare','update-min','inner-increment','inner-exit','swap-condition','swap'].includes(frame.phase);
  const selectionMinimumIndex=kind==='selection'&&frame.phase==='swap'?pair[0]:frame.minIndex;
  const examined=new Set(frame.examinedIndices||[]);
  const holderIndex=frame.keyIndex??frame.holderIndex;
  const held=kind==='insertion'?`<div class="key-holder"${Number.isInteger(holderIndex)?` data-key-index="${holderIndex}"`:''}>${frame.heldKey===null||frame.heldKey===undefined?'<span>KHAY</span>':`<div class="held-sort-key ${frame.phase==='compare'?'is-examined':''}" data-token-id="${frame.keyId??'held'}"><small>KEY</small><b>${frame.heldKey}</b></div>`}</div>`:'';
  const bars=arr.map((v,i)=>{
    const current=kind==='bubble'?pair.includes(i)&&['compare','swap'].includes(frame.phase):kind==='selection'?selectionPairActive&&(frame.phase==='swap-condition'||frame.phase==='swap'?pair.includes(i):i===activeIndex):pair.includes(i)&&frame.heldKey!==null&&frame.heldKey!==undefined;
    const secondary=kind==='bubble'?pair.length>1&&i===pair[1]&&current:kind==='selection'?current&&i!==activeIndex&&frame.phase!=='compare'&&frame.phase!=='inner-condition':false;
    const confirmed=kind==='bubble'?(i>=(frame.sortedFrom??arr.length)||i<(pair[0]??0)||frame.phase==='resolved'&&pair.includes(i)):kind==='insertion'?i<(frame.sortedUntil??0)&&!current:i<(frame.sortedUntil??0);
    const minimumIsVisible=selectionInspectionActive&&selectionMinimumIndex===i;
    const heldExtreme=minimumIsVisible;
    const classes=`${current?(secondary?'bar-secondary':'bar-primary'):''} ${secondary?'bar-secondary':''} ${confirmed?'bar-confirmed':''} ${v===null?'bar-hole':''} ${minimumIsVisible?'bar-minimum':''} ${heldExtreme?'bar-held-extreme':''} ${examined.has(i)?'is-examined':''}`;
    // Scale from zero to the upper guide instead of letting large bars clip at
    // the plot edge. A small 8px floor keeps zero and low values visible while
    // preserving a measurable difference between nearby values such as 50/45.
    const baseHeight=v===null?34:8+(v-min)/(max-min||1)*164;
    const heightPercent=v===null?18:(baseHeight/172)*100;
    const tokenId=frame.ids?.[i]??(v===null?(kind==='insertion'?'insertion-hole':`hole-${i}`):i);
    const indexLabel=kind==='bubble'||kind==='selection'||kind==='insertion'?`<small class="sort-index-label" aria-label="a[${i}]">a<span>${i}</span></small>`:`<small class="sort-index-label">a<span>[${i}]</span></small>`;
    return `<div class="sort-bar-wrap ${v===null?'has-hole':''}" data-slot="${i}"><div class="sort-bar ${classes}" data-sort-value="${v===null?'hole':v}" data-token-id="${tokenId}" style="--bar-height:${heightPercent.toFixed(3)}%"><b>${v===null?'':v}</b></div>${indexLabel}</div>`;
  }).join('');
  const label=kind==='bubble'?'ĐƯỜNG SO SÁNH · CẶP LIỀN KỀ':kind==='selection'?`ĐƯỜNG QUÉT · TÌM ${extremeName.toUpperCase()}`:'';
  const annotation=frame.summary||frame.label;
  const detail=kind==='bubble'?frame.phase==='swap'?'Cặp đang đi ngang qua nhau; giữ màu phân biệt trong lúc đổi vị trí.':frame.pair&&!frame.resolved?'Hai ô kề nhau được tô riêng để thấy rõ cặp đang so sánh.':frame.pair?'Cặp đã xử lý chuyển xanh; các ô còn lại giữ màu trạng thái ban đầu.':`Mỗi lượt đẩy số ${descending?'nhỏ':'lớn'} về cuối dãy.`:kind==='selection'?frame.phase==='swap'?`Đưa ${extremeName} về đầu đoạn; giá trị ở đầu chuyển tới vị trí cũ của ${extremeName}.`:frame.phase==='swap-condition'?`Kiểm tra ${extremeName}Index có khác i để quyết định đổi chỗ.`:frame.phase==='compare'?`So sánh a[j] với ${extremeName} đang chọn.`:`Tiếp tục tìm giá trị ${descending?'lớn':'nhỏ'} nhất trong đoạn chưa xếp.`:'Giữ key bên ngoài dãy, dịch ô lớn sang phải rồi chèn vào khoảng trống.';
  return `<div class="sort-model sort-${kind}" data-sort-phase="${frame.phase||''}">${held}<div class="sort-bars-model" data-density="${arr.length>=10?'dense':'sparse'}" style="--sort-count:${arr.length}">${bars}</div><div class="sort-annotation"><span class="annotation-arrow">${frame.pair?'↔':'↓'}</span><b>${escapeHtml(annotation)}</b><small>${label?`${label} · `:''}${detail}</small></div></div>`;
}

function renderStage(frame,{animate=true,target=$('#model-stage'),complete=null}={}){
  const stageRoot=target||$('#model-stage'),isPrimaryStage=stageRoot===$('#model-stage');
  const oldFibScroll=stageRoot.querySelector('.recursion-tree-scroll');
  const oldFibScrollLeft=oldFibScroll&&oldFibScroll.scrollWidth>oldFibScroll.clientWidth?oldFibScroll.scrollLeft:null;
  const kind=lessonDetails[currentLesson].kind;let stage='';
  if(extraLessonDetails[currentLesson])stage=renderExpansionStage(kind,frame)||renderExtraStage(kind,frame);
  else if(kind==='loop'){
    stage=makeArrayModel(dataValues,frame.active,{done:frame.consumed,pointerLabel:`i = ${frame.i}`,hidePointer:frame.active<0,loop:{phase:frame.phase,n:dataValues.length},transfer:frame.transfer,transferIndex:frame.transferIndex,bowl:{label:'total =',value:frame.sum,tokens:dataValues.slice(0,frame.consumed)},consoleOutput:frame.output});
  }else if(kind==='palindrome'){
    const chars=frame.chars||Array.from(stringInput),left=frame.left,right=frame.right,matched=frame.matched||[];stage=`<div class="string-model"><div class="string-pointers" style="--char-count:${chars.length}"><span style="--char-index:${left}">▼ left</span><span style="--char-index:${right}">▼ right</span></div><div class="string-rail" style="--char-count:${chars.length}">${chars.map((ch,i)=>`<div class="char-cell ${i===left?'char-active char-primary':i===right?'char-active char-secondary':''} ${matched.includes(i)?'char-checked':''}"><b class="object-value-layer">${escapeHtml(ch)}</b><small>${i}</small></div>`).join('')}</div><div class="string-result"><span>word</span><b>${escapeHtml(frame.summary)}</b><small>So sánh từ hai đầu, tiến dần vào giữa</small></div></div>`;
  }else if(['bubble','selection','insertion'].includes(kind)){
    stage=renderSortStage(frame,kind);
  }else if(kind==='factorial'){
    const stack=frame.stack||[],returned=frame.returned;
    const stackFrames=stack.slice().reverse().map((value,i)=>'<div class="call-frame factorial-call-card '+(i===0?'top-frame':'')+'"><span>factorial('+value+') · giữ n='+value+'</span><b>'+(value<=1?'kiểm tra điểm dừng':'đợi factorial('+(value-1)+')')+'</b></div>').join('');
    const stackContents=stackFrames||'<div class="factorial-stack-empty">Không còn lời gọi đang chờ</div>';
    const returnTitle=returned?'factorial('+returned.n+') → '+returned.value:frame.summary;
    const returnDetail=returned?returned.expression:frame.detail;
    const returnFooter=returned?'Giá trị gửi về: '+returned.value:'n được giữ lại trong từng khung lời gọi';
    stage='<div class="recursion-model factorial-recursion-model"><div class="call-stack-model"><span class="stack-direction">STACK · LỜI GỌI CHỜ</span>'+stackContents+'</div><div class="return-path factorial-return-path"><span>'+(returned?'↗':'↘')+'</span><b>'+escapeHtml(returnTitle)+'</b><small>'+escapeHtml(returnDetail)+'</small><strong>'+escapeHtml(returnFooter)+'</strong></div></div>';
  }else{
    const stack=frame.stack||[],stackAction=frame.phase==='push'?'↑':frame.phase==='pop'?'↓':frame.summary.startsWith('PUSH')?'↑':frame.summary.startsWith('POP')?'↓':'↕';stage=`<div class="stack-model"><div class="stack-column"><span class="stack-top-label">TOP ${stack.length?'▼':'·'}</span><div class="stack-blocks">${stack.slice().reverse().map((v,i)=>`<div class="stack-block ${i===0?'top-block':''}"><span class="object-value-layer">${v}</span></div>`).join('')||'<div class="empty-stack">đang rỗng</div>'}</div><div class="stack-base"></div></div><div class="stack-explanation"><span class="stack-action-icon">${stackAction}</span><b>${escapeHtml(frame.summary)}</b><small>Vào sau · lấy ra trước</small><div class="token-row">${dataValues.map(v=>`<i>${v}</i>`).join('')}</div></div></div>`;
  }
  updateStageWithMotion(stageRoot,stage,kind,frame,{animate});
  const isComplete=complete===null?(isPrimaryStage&&stepIndex>=getLessonSteps().length-1):complete;
  if(currentLesson==='fibonacci'&&isPrimaryStage){
    const scrollport=stageRoot.querySelector('.recursion-tree-scroll'),denseTree=scrollport?.querySelector('.fib-recursion-tree[data-tree-density="dense"]');
    if(denseTree&&window.matchMedia('(max-width:480px)').matches){
      scrollport.scrollLeft=oldFibScrollLeft??Math.max(0,(scrollport.scrollWidth-scrollport.clientWidth)/2);
    }
    const viewport=stageRoot.querySelector('.recursion-tree-viewport'),svg=viewport?.querySelector('.fib-recursion-tree'),box=svg?.viewBox?.baseVal,rect=viewport?.getBoundingClientRect();
    if(rect?.width>0&&rect?.height>0&&box&&(Math.abs(rect.width-box.width)>1||Math.abs(rect.height-box.height)>1)){
      const renderedStep=stepIndex;
      requestAnimationFrame(()=>{
        if(currentLesson!=='fibonacci'||stepIndex!==renderedStep)return;
        const liveViewport=stageRoot.querySelector('.recursion-tree-viewport'),liveSvg=liveViewport?.querySelector('.fib-recursion-tree'),liveBox=liveSvg?.viewBox?.baseVal,liveRect=liveViewport?.getBoundingClientRect();
        if(liveRect?.width>0&&liveRect?.height>0&&liveBox&&(Math.abs(liveRect.width-liveBox.width)>1||Math.abs(liveRect.height-liveBox.height)>1))renderStage(getLessonSteps()[stepIndex],{animate:false});
      });
    }
  }
  stageRoot.classList.remove('run-complete');
  const completionToken=String((Number(stageRoot.dataset.completionToken)||0)+1);
  stageRoot.dataset.completionToken=completionToken;
  if(isComplete){
    const pending=stageRoot.getAnimations({subtree:true}).filter(animation=>animation.playState==='running');
    const signalCompletion=()=>{if(stageRoot.dataset.completionToken===completionToken&&stepIndex>=getLessonSteps().length-1)stageRoot.classList.add('run-complete');};
    if(pending.length)Promise.all(pending.map(animation=>animation.finished.catch(()=>undefined))).then(signalCompletion);else signalCompletion();
  }
  if(isPrimaryStage){
    $('#step-count').textContent=`Bước ${stepIndex+1} / ${getLessonSteps().length}`;
    $('#step-progress').textContent=lessonDetails[currentLesson].kind==='bubble'?`So sánh ${frame.checks||0} · đổi ${frame.swaps||0}`:lessonDetails[currentLesson].kind==='selection'?`So sánh ${frame.checks||0} · đổi ${frame.swaps||0}`:lessonDetails[currentLesson].kind==='insertion'?`So sánh ${frame.checks||0} · dịch ${frame.shifts||0}`:`Lượt ${Math.min(stepIndex+1,getLessonSteps().length)} / ${getLessonSteps().length}`;
  }
}

function fitStageObjectGroups(root=$('#model-stage')){
  if(!root?.clientWidth)return;
  const lessonPanel=root.closest('.model-panel'),workbench=lessonPanel?.parentElement;
  if(workbench?.dataset.linkedListFit==='true'){
    workbench.style.gridTemplateRows=workbench.dataset.linkedListGridBase||'';
    delete workbench.dataset.linkedListFit;delete workbench.dataset.linkedListGridBase;
    root.style.height='';root.style.minHeight='';root.style.flex='';
    lessonPanel.style.height='';lessonPanel.style.minHeight='';
  }
  const stageStyle=getComputedStyle(root);
  const contentWidth=Math.max(0,root.clientWidth-parseFloat(stageStyle.paddingLeft)-parseFloat(stageStyle.paddingRight));
  const contentHeight=Math.max(0,root.clientHeight-parseFloat(stageStyle.paddingTop)-parseFloat(stageStyle.paddingBottom));
  const available=Math.max(0,contentWidth-24);
  root.querySelectorAll('.grid-scene').forEach(scene=>{
    const grid=scene.querySelector('.maze-grid');
    if(!grid)return;
    const sceneStyle=getComputedStyle(scene);
    const paddingX=parseFloat(sceneStyle.paddingLeft)+parseFloat(sceneStyle.paddingRight);
    const paddingY=parseFloat(sceneStyle.paddingTop)+parseFloat(sceneStyle.paddingBottom);
    const sceneGap=parseFloat(sceneStyle.rowGap||sceneStyle.gap)||0;
    const queueHeight=scene.querySelector('.grid-queue')?.getBoundingClientRect().height||0;
    const captionHeight=scene.querySelector('.maze-caption')?.getBoundingClientRect().height||0;
    const cellGap=Math.min(10,Math.max(4,available*.006));
    const fitWidth=Math.min(available,Math.max(0,scene.clientWidth-paddingX))-12;
    const reservedHeight=paddingY+queueHeight+captionHeight+sceneGap*2+18;
    const fitHeight=scene.clientHeight-reservedHeight;
    const cellSize=Math.max(40,Math.min(112,(fitWidth-3*cellGap)/4,(fitHeight-3*cellGap)/4));
    grid.style.setProperty('--maze-cell-size',cellSize+'px');
    grid.style.setProperty('--maze-gap',cellGap+'px');
    grid.style.setProperty('--maze-value-size',Math.max(12,Math.min(24,cellSize*.34))+'px');
  });
  const gap=Math.min(8,Math.max(2,available*.006));
  root.querySelectorAll('.array-model[style*="--array-size"]').forEach(group=>{
    const count=Math.max(1,Number.parseInt(group.style.getPropertyValue('--array-size'),10)||1);
    const layoutWidth=Math.min(available,count*78+(count-1)*gap);
    const cellWidth=Math.max(0,(layoutWidth-(count-1)*gap)/count);
    group.style.setProperty('--array-layout-width',`${layoutWidth}px`);
    group.style.setProperty('--array-cell-width',`${cellWidth}px`);
    group.style.setProperty('--array-gap',`${gap}px`);
    group.style.setProperty('--array-value-size',`${Math.max(11,Math.min(22,cellWidth*.38))}px`);
  });
  root.querySelectorAll('.binary-array[style*="--binary-count"]').forEach(group=>{
    const count=Math.max(1,Number.parseInt(group.style.getPropertyValue('--binary-count'),10)||1);
    const binaryGap=Math.min(8,Math.max(2,available*.006));
    const layoutWidth=Math.min(available,count*58+(count-1)*binaryGap);
    const cellWidth=Math.max(0,(layoutWidth-(count-1)*binaryGap)/count);
    group.style.setProperty('--binary-layout-width',`${layoutWidth}px`);
    group.style.setProperty('--binary-cell-width',`${cellWidth}px`);
    group.style.setProperty('--binary-gap',`${binaryGap}px`);
    group.style.setProperty('--binary-value-size',`${Math.max(11,Math.min(19,cellWidth*.4))}px`);
  });
  root.querySelectorAll('.lab-array[style*="--lab-count"]').forEach(group=>{
    const count=Math.max(1,Number.parseInt(group.style.getPropertyValue('--lab-count'),10)||1);
    const labGap=Math.min(8,Math.max(3,available*.006));
    const layoutWidth=Math.min(available,count*74+(count-1)*labGap);
    const cellWidth=Math.max(0,(layoutWidth-(count-1)*labGap)/count);
    group.style.setProperty('--lab-layout-width',`${layoutWidth}px`);
    group.style.setProperty('--lab-cell-width',`${cellWidth}px`);
    group.style.setProperty('--lab-gap',`${labGap}px`);
    group.style.setProperty('--lab-value-size',`${Math.max(11,Math.min(20,cellWidth*.38))}px`);
  });
  root.querySelectorAll('.sort-bars-model[style*="--sort-count"]').forEach(group=>{
    const count=Math.max(1,Number.parseInt(group.style.getPropertyValue('--sort-count'),10)||1);
    const slotWidth=Math.min(72,(available-(count-1)*gap)/count);
    group.style.setProperty('--sort-value-size',`${Math.max(11,Math.min(20,slotWidth*.38))}px`);
    group.style.setProperty('--sort-index-size',`${Math.max(8.5,Math.min(10.5,slotWidth*.28))}px`);
    group.querySelectorAll('.sort-bar:not(.bar-hole)').forEach(bar=>{
      const value=bar.querySelector('b');
      bar.classList.toggle('bar-value-above',!!value&&bar.getBoundingClientRect().height<value.getBoundingClientRect().height+3);
    });
  });
  root.querySelectorAll('.two-sum-array[data-count]').forEach(group=>{
    const count=Math.max(1,Number.parseInt(group.dataset.count,10)||1);
    const sumGap=Math.min(8,Math.max(3,available*.006));
    const minCellWidth=44,fullRowWidth=(available-(count-1)*sumGap)/count;
    const columns=fullRowWidth>=minCellWidth?count:Math.max(2,Math.min(count,Math.floor((available+sumGap)/(minCellWidth+sumGap))));
    const layoutWidth=Math.min(available,columns*72+(columns-1)*sumGap);
    const cellWidth=Math.max(0,(layoutWidth-(columns-1)*sumGap)/columns);
    group.style.setProperty('--two-sum-layout-width',`${layoutWidth}px`);
    group.style.setProperty('--two-sum-cell-width',`${cellWidth}px`);
    group.style.setProperty('--two-sum-gap',`${sumGap}px`);
    group.style.setProperty('--two-sum-value-size',`${Math.max(10,Math.min(22,cellWidth*.34))}px`);
    group.style.setProperty('--two-sum-index-size',`${Math.max(8,Math.min(10.5,cellWidth*.15))}px`);
  });
  root.querySelectorAll('.sort-model.sort-insertion .key-holder').forEach(holder=>{
    const model=holder.closest('.sort-model'),slots=[...(model?.querySelectorAll('.sort-bar-wrap')||[])];
    const requestedIndex=Number.parseInt(holder.dataset.keyIndex,10);
    const fallbackSlot=slots[Math.floor((slots.length-1)/2)];
    const slot=Number.isInteger(requestedIndex)?slots.find(item=>Number(item.dataset.slot)===requestedIndex)||fallbackSlot:fallbackSlot;
    if(!slot)return;
    const slotWidth=slot.getBoundingClientRect().width;
    const holderWidth=Math.max(slots.length>=10?58:72,Math.min(96,slotWidth*1.1));
    holder.style.setProperty('--key-holder-width',`${holderWidth}px`);
    const modelRect=model.getBoundingClientRect(),slotRect=slot.getBoundingClientRect();
    const requestedCenter=slotRect.left-modelRect.left+slotRect.width/2;
    const inset=Math.min(modelRect.width/2,holderWidth/2+6);
    const boundedCenter=Math.max(inset,Math.min(modelRect.width-inset,requestedCenter));
    holder.style.setProperty('--key-holder-left',`${boundedCenter}px`);
  });
  root.querySelectorAll('.queue-track').forEach(track=>{
    const inputCapacity=Math.max(1,dataValues.length);
    const queueGap=Math.min(8,Math.max(2,available*.006));
    const trackEnds=46;
    const width=Math.min(available,inputCapacity*62+(inputCapacity+1)*queueGap+trackEnds);
    const longestValue=Math.max(1,...dataValues.map(value=>String(value).length));
    const minimumItemWidth=Math.max(32,longestValue*7.5+10);
    const itemWidth=Math.max(minimumItemWidth,(width-trackEnds-(inputCapacity+1)*queueGap)/inputCapacity);
    const contentWidth=Math.max(width,inputCapacity*itemWidth+(inputCapacity+1)*queueGap+trackEnds);
    const scene=track.closest('.queue-scene');
    const scrollport=track.closest('.queue-scrollport');
    scene?.classList.toggle('queue-overflowing',contentWidth>width+1);
    scene?.style.setProperty('--queue-content-width',`${contentWidth}px`);
    scrollport?.style.setProperty('--queue-track-width',`${width}px`);
    track.style.setProperty('--queue-track-width',`${width}px`);
    track.style.setProperty('--queue-gap',`${queueGap}px`);
    track.style.setProperty('--queue-item-size',`${itemWidth}px`);
    track.style.setProperty('--queue-item-height',`${Math.max(34,Math.min(58,itemWidth))}px`);
    track.style.setProperty('--queue-value-size',`${Math.max(12,Math.min(17,itemWidth*.28))}px`);
    track.style.setProperty('--queue-track-height',`${Math.max(55,Math.min(84,itemWidth+22))}px`);
    if(scrollport){
      scrollport.scrollLeft=0;
      const backItem=track.dataset.scrollEdge==='back'?track.querySelector('.queue-item.queue-back'):null;
      if(backItem){
        const itemCount=track.querySelectorAll('.queue-item').length;
        if(contentWidth>width+1&&itemCount>=inputCapacity)scrollport.scrollLeft=scrollport.scrollWidth;
        else{
          const itemRect=backItem.getBoundingClientRect(),portRect=scrollport.getBoundingClientRect();
          if(itemRect.right>portRect.right)scrollport.scrollLeft+=itemRect.right-portRect.right;
        }
      }
    }
  });
  root.querySelectorAll('.stack-blocks').forEach(column=>{
    const inputCapacity=Math.max(1,dataValues.length);
    const blockGap=inputCapacity>9?2:6;
    const maxHeight=Math.max(150,Math.min(250,contentHeight-65));
    const desiredHeight=inputCapacity*34+(inputCapacity-1)*blockGap+16;
    const stackHeight=Math.min(maxHeight,Math.max(130,desiredHeight));
    const blockHeight=Math.max(11,(stackHeight-16-(inputCapacity-1)*blockGap)/inputCapacity);
    column.style.setProperty('--stack-height',`${stackHeight}px`);
    column.style.setProperty('--stack-gap',`${blockGap}px`);
    column.style.setProperty('--stack-block-height',`${blockHeight}px`);
    column.style.setProperty('--stack-value-size',`${Math.max(10.5,Math.min(13,blockHeight*.72))}px`);
  });
  root.querySelectorAll('.linked-row').forEach(row=>{
    const chain=row.querySelector('.linked-chain');
    if(!chain)return;
    const items=[...chain.querySelectorAll(':scope > .linked-node, :scope > .linked-insertion-slot')];
    const nodes=items.filter(node=>node.classList.contains('linked-node'));
    if(!items.length||!nodes.length)return;
    const rowWidth=Math.min(available,row.clientWidth||available),dense=items.length+2>9;
    const rowGap=dense?4:Math.min(12,Math.max(4,rowWidth*.012));
    const chainWidth=Math.max(0,rowWidth-4);
    const scene=row.closest('.linked-scene'),detachedNode=scene?.querySelector('.linked-detached .linked-node');
    const maxValueChars=Math.max(1,...nodes.map(node=>node.querySelector('b')?.textContent?.length||1),detachedNode?.querySelector('b')?.textContent?.length||1);
    const minNodeWidth=Math.max(64,maxValueChars*6.2+34);
    const columns=Math.max(1,Math.min(items.length+2,Math.floor((chainWidth+rowGap)/(minNodeWidth+rowGap))));
    const nodeWidth=Math.min(88,(chainWidth-(columns-1)*rowGap)/columns);
    const nodeHeight=dense?Math.max(30,Math.min(65,nodeWidth*.74)):Math.max(42,Math.min(65,nodeWidth*.74));
    const nextWidth=Math.max(26,Math.min(30,nodeWidth*.46));
    const valueFont=Math.max(10,Math.min(17,nodeWidth*.25,(nodeWidth-nextWidth-4)/(maxValueChars*.62)));
    const fittedChainWidth=columns*nodeWidth+(columns-1)*rowGap;
    chain.style.setProperty('--linked-chain-width',`${fittedChainWidth}px`);
    row.style.setProperty('--linked-row-gap',`${rowGap}px`);
    chain.style.setProperty('--linked-columns',columns);
    chain.style.setProperty('--linked-node-width',`${nodeWidth}px`);
    chain.style.setProperty('--linked-node-height',`${nodeHeight}px`);
    chain.style.setProperty('--linked-next-width',`${nextWidth}px`);
    chain.style.setProperty('--linked-label-height',`${Math.max(14,Math.min(20,nodeHeight*.3))}px`);
    chain.style.setProperty('--linked-gap',`${rowGap}px`);
    chain.style.setProperty('--linked-value-size',`${valueFont}px`);
    chain.style.setProperty('--linked-meta-size','10px');

    if(detachedNode){
      detachedNode.style.width=`${nodeWidth}px`;detachedNode.style.height=`${nodeHeight}px`;detachedNode.style.minWidth=`${nodeWidth}px`;
      detachedNode.style.flex=`0 0 ${nodeWidth}px`;detachedNode.style.gridTemplateColumns=`minmax(0, 1fr) ${nextWidth}px`;
      detachedNode.style.gridTemplateRows=`minmax(0, 1fr) ${Math.max(14,Math.min(20,nodeHeight*.3))}px`;
      detachedNode.style.setProperty('--linked-value-size',`${valueFont}px`);
      detachedNode.style.setProperty('--linked-meta-size','10px');
    }

    if(currentLesson==='linkedlist'&&window.innerWidth<=800&&workbench){
      const sceneStyle=getComputedStyle(scene),rowStyle=getComputedStyle(row);
      const rowCount=Math.ceil((items.length+2)/columns),fittedChainHeight=rowCount*nodeHeight+Math.max(0,rowCount-1)*rowGap;
      const detachedHeight=scene.querySelector('.linked-detached')?.getBoundingClientRect().height||76;
      const captionHeight=scene.querySelector('.link-caption')?.getBoundingClientRect().height||30;
      const stdoutHeight=scene.querySelector('.linked-stdout')?.getBoundingClientRect().height||30;
      const scenePadding=parseFloat(sceneStyle.paddingTop)+parseFloat(sceneStyle.paddingBottom);
      const sceneGap=parseFloat(sceneStyle.rowGap||sceneStyle.gap)||0;
      const rowMargin=parseFloat(rowStyle.marginTop)||0;
      const stagePadding=parseFloat(stageStyle.paddingTop)+parseFloat(stageStyle.paddingBottom);
      const requiredStageHeight=Math.ceil(fittedChainHeight+detachedHeight+captionHeight+stdoutHeight+sceneGap*3+rowMargin+scenePadding+stagePadding);
      const baseStageHeight=root.clientHeight;
      if(requiredStageHeight>baseStageHeight+1){
        const gridRows=getComputedStyle(workbench).gridTemplateRows,tracks=gridRows.split(/\s+/),firstTrack=parseFloat(tracks[0])||lessonPanel.clientHeight;
        const extraHeight=requiredStageHeight-baseStageHeight;
        workbench.dataset.linkedListFit='true';workbench.dataset.linkedListGridBase=gridRows;
        workbench.style.gridTemplateRows=`${Math.ceil(firstTrack+extraHeight)}px ${tracks.slice(1).join(' ')}`;
        lessonPanel.style.height=`${Math.ceil(lessonPanel.clientHeight+extraHeight)}px`;lessonPanel.style.minHeight=lessonPanel.style.height;
        root.style.height=`${requiredStageHeight}px`;root.style.minHeight=`${requiredStageHeight}px`;root.style.flex='0 0 auto';
      }
    }

    let svg=chain.querySelector('.linked-connectors');
    if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('linked-connectors');svg.setAttribute('aria-hidden','true');chain.prepend(svg);}
    const chainRect=chain.getBoundingClientRect();
    const chainHeight=Math.max(chain.scrollHeight,chain.clientHeight);
    svg.setAttribute('viewBox',`0 0 ${Math.max(1,chain.clientWidth)} ${Math.max(1,chainHeight)}`);
    svg.setAttribute('preserveAspectRatio','none');
    const edgeId=`linked-arrow-${nodes.length}`;
    const marker=document.createElementNS('http://www.w3.org/2000/svg','defs');
    marker.innerHTML=`<marker id="${edgeId}" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L7,3.5 L0,7 Z" fill="#53627c"></path></marker>`;
    svg.replaceChildren(marker);
    const targets=[chain.querySelector('.head-tag'),...nodes,chain.querySelector('.null-tag')].filter(Boolean);
    const drawEdge=(from,to)=>{
      const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
      const sx=a.right-chainRect.left,sy=(a.top+a.bottom)/2-chainRect.top;
      const targetCenterY=(b.top+b.bottom)/2-chainRect.top;
      const wrapped=targetCenterY>sy+nodeHeight*.45;
      const tx=(wrapped?b.right:b.left)-chainRect.left,ty=wrapped?b.top-chainRect.top:targetCenterY;
      const d=wrapped?`M ${sx} ${sy} H ${Math.min(chain.clientWidth-2,Math.max(sx+rowGap,chain.clientWidth-3))} V ${(sy+ty)/2} H ${tx}`:`M ${sx} ${sy} H ${tx}`;
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d',d);path.setAttribute('class','linked-edge');path.setAttribute('marker-end',`url(#${edgeId})`);svg.append(path);
    };
    for(let i=0;i<targets.length-1;i++)drawEdge(targets[i],targets[i+1]);
  });
  root.querySelectorAll('.item-shelf').forEach(shelf=>{
    const count=shelf.querySelectorAll('.dp-item').length;
    if(!count)return;
    const itemGap=Math.min(10,Math.max(4,available*.008));
    const width=Math.min(available,count*104+(count-1)*itemGap);
    const itemWidth=(width-(count-1)*itemGap)/count;
    shelf.style.setProperty('--item-shelf-width',`${width}px`);
    shelf.style.setProperty('--item-shelf-gap',`${itemGap}px`);
    shelf.style.setProperty('--dp-item-width',`${itemWidth}px`);
    shelf.style.setProperty('--dp-item-shape-size',`${Math.max(12,Math.min(20,itemWidth*.2))}px`);
    shelf.style.setProperty('--dp-item-meta-size',`${Math.max(9,Math.min(10.5,itemWidth*.095))}px`);
  });
  root.querySelectorAll('.call-stack-model').forEach(stack=>{
    const count=stack.querySelectorAll('.call-frame').length;
    if(!count)return;
    const frameGap=count>5?3:6;
    const maxHeight=Math.max(150,Math.min(250,contentHeight-64));
    const desiredHeight=count*37+(count-1)*frameGap+24;
    const stackHeight=Math.min(maxHeight,Math.max(150,desiredHeight));
    const frameHeight=Math.max(18,(stackHeight-24-(count-1)*frameGap)/count);
    stack.style.setProperty('--call-stack-height',`${stackHeight}px`);
    stack.style.setProperty('--call-frame-height',`${frameHeight}px`);
    stack.style.setProperty('--call-frame-font-size',`${Math.max(9,Math.min(11,frameHeight*.35))}px`);
    stack.style.setProperty('--call-frame-gap',`${frameGap}px`);
  });
  root.querySelectorAll('.pattern-grid[style*="--pattern-rows"]').forEach(grid=>{
    const rows=Math.max(1,Number.parseInt(grid.style.getPropertyValue('--pattern-rows'),10)||1);
    const cols=Math.max(1,Number.parseInt(grid.style.getPropertyValue('--pattern-cols'),10)||1);
    const cellGap=Math.min(8,Math.max(4,available*.008));
    const widthCell=(available-(cols-1)*cellGap)/cols;
    const scene=grid.closest('.pattern-scene');
    const nestedLabel=scene?.matches('.nested-loops-pattern-scene, .rectangle-pattern-scene, .inverted-triangle-pattern-scene, .pyramid-pattern-scene, .diamond-pattern-scene, .hollow-square-pattern-scene, .x-pattern-scene, .right-triangle-pattern-scene, .inverted-pyramid-pattern-scene, .hollow-diamond-pattern-scene, .butterfly-pattern-scene, .checkerboard-pattern-scene, .floyd-pattern-scene, .number-triangle-pattern-scene')?scene.querySelector('.scene-label'):null;
    const nestedLabelReserve=nestedLabel&&getComputedStyle(nestedLabel).position!=='absolute'
      ?nestedLabel.getBoundingClientRect().height+(parseFloat(getComputedStyle(scene).rowGap||getComputedStyle(scene).gap)||0)
      :0;
    const heightCell=(contentHeight-56-(rows-1)*cellGap-nestedLabelReserve)/rows;
    const cellSize=Math.max(8,Math.min(112,widthCell,heightCell));
    grid.style.setProperty('--pattern-cell-size',`${cellSize}px`);
    grid.style.setProperty('--pattern-cell-gap',`${cellGap}px`);
    grid.style.setProperty('--pattern-font-size',`${Math.max(11,Math.min(28,cellSize*.42))}px`);
    grid.style.setProperty('--pattern-radius',`${Math.max(2,Math.min(13,cellSize*.12))}px`);
  });
  root.querySelectorAll('.chessboard[style*="--queen-count"]').forEach(board=>{
    const count=Math.max(4,Number.parseInt(board.style.getPropertyValue('--queen-count'),10)||4);
    const scene=board.closest('.queen-scene');
    const sceneStyle=scene?getComputedStyle(scene):null;
    const sceneGap=sceneStyle?parseFloat(sceneStyle.rowGap||sceneStyle.gap)||0:0;
    const verticalPadding=sceneStyle
      ?parseFloat(sceneStyle.paddingTop)+parseFloat(sceneStyle.paddingBottom)
      :0;
    const labelHeight=scene?.querySelector('.scene-label')?.getBoundingClientRect().height||0;
    const captionHeight=scene?.querySelector('.queen-caption')?.getBoundingClientRect().height||0;
    const reservedHeight=verticalPadding+labelHeight+captionHeight+sceneGap*2+4;
    const sceneHeight=scene?.clientHeight||contentHeight;
    const fitHeight=Math.max(96,sceneHeight-reservedHeight);
    const queenSide=Math.max(96,Math.min(available,fitHeight,count*58));
    board.style.setProperty('--queen-layout-width',`${queenSide}px`);
    board.style.setProperty('--queen-glyph-size',`${Math.max(14,Math.min(38,queenSide/count*.68))}px`);
  });
  root.querySelectorAll('.matrix-grid[style*="--matrix-cols"]').forEach(grid=>{
    const cols=Math.max(1,Number.parseInt(grid.style.getPropertyValue('--matrix-cols'),10)||1);
    const rows=Math.max(1,Math.ceil(grid.children.length/cols));
    const cellGap=Math.min(6,Math.max(3,available*.006));
    const cellSize=Math.max(28,Math.min(92,(available-24-(cols-1)*cellGap)/cols,(contentHeight-148-(rows-1)*cellGap)/rows));
    grid.style.setProperty('--matrix-cell-size',`${cellSize}px`);
    grid.style.setProperty('--matrix-index-label-display',cellSize<42?'none':'block');
    grid.style.setProperty('--matrix-value-size',`${Math.max(12,Math.min(19,cellSize*.34))}px`);
    grid.style.setProperty('--matrix-gap',`${cellGap}px`);
  });
}

let complexityGraphCompactViewport=typeof matchMedia==='function'&&matchMedia('(max-width: 560px)').matches;
const stageObjectResizeObserver=new ResizeObserver(()=>{
  fitStageObjectGroups();
  if(currentLesson==='fibonacci'){
    const frame=getLessonSteps()[stepIndex];
    if(frame)renderStage(frame,{animate:false});
  }else if(currentLesson==='complexity-basics'){
    const compact=matchMedia('(max-width: 560px)').matches;
    if(compact!==complexityGraphCompactViewport){
      complexityGraphCompactViewport=compact;
      const frame=getLessonSteps()[stepIndex];
      if(frame)renderStage(frame,{animate:false});
    }
  }
});
stageObjectResizeObserver.observe($('#model-stage'));

function keepActiveCodeRowVisible(){
  const codeView=$('#code-view');
  const activeCodeRow=codeView.querySelector('.code-line.active');
  if(!activeCodeRow||!codeView.clientHeight)return;
  const viewRect=codeView.getBoundingClientRect();
  const rowRect=activeCodeRow.getBoundingClientRect();
  const inset=10;
  if(rowRect.top<viewRect.top+inset)codeView.scrollTop-=viewRect.top+inset-rowRect.top;
  else if(rowRect.bottom>viewRect.bottom-inset)codeView.scrollTop+=rowRect.bottom-(viewRect.bottom-inset);
}
const codeViewResizeObserver=new ResizeObserver(keepActiveCodeRowVisible);
codeViewResizeObserver.observe($('#code-view'));

const cppSyntaxKeywords=new Set('if else switch case default for while do break continue return class struct public private protected virtual const constexpr static using namespace new delete try catch throw auto override'.split(' '));
const cppSyntaxTypes=new Set('void bool char wchar_t short int long float double signed unsigned size_t string vector array map unordered_map set queue stack pair tuple'.split(' '));
const cppSyntaxBuiltins=new Set('std cout cin cerr clog endl nullptr true false'.split(' '));
const cppSyntaxPattern=/\/\/.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#[ \t]*[A-Za-z_]\w*|\b[A-Za-z_]\w*\b|\b\d+(?:\.\d+)?(?:[uUlLfF]*)\b|<<|>>|::|->|==|!=|<=|>=|\+\+|--|&&|\|\||[=+\-*/%<>!]/g;
function highlightCppTokens(source){
  let html='',cursor=0;
  for(const match of source.matchAll(cppSyntaxPattern)){
    const token=match[0],start=match.index;
    html+=escapeHtml(source.slice(cursor,start));
    let kind='';
    if(token.startsWith('//'))kind='comment';
    else if(token.startsWith('"')||token.startsWith("'"))kind='string';
    else if(token.startsWith('#'))kind='preprocessor';
    else if(cppSyntaxTypes.has(token))kind='type';
    else if(cppSyntaxKeywords.has(token))kind='keyword';
    else if(cppSyntaxBuiltins.has(token))kind='builtin';
    else if(/^\d/.test(token))kind='number';
    else if(/^[A-Za-z_]\w*$/.test(token)&&/^\s*\(/.test(source.slice(start+token.length)))kind='function';
    else if(/^(?:<<|>>|::|->|==|!=|<=|>=|\+\+|--|&&|\|\||[=+\-*/%<>!])$/.test(token))kind='operator';
    const escaped=escapeHtml(token);
    html+=kind?`<span class="syntax-${kind}">${escaped}</span>`:escaped;
    cursor=start+token.length;
  }
  return html+escapeHtml(source.slice(cursor));
}

function highlightCppLine(line){
  const include=/^(\s*)(#\s*include)(\s+)(<[^>]+>|"[^"\n]+")/.exec(line);
  if(!include)return highlightCppTokens(line);
  return escapeHtml(include[1])+`<span class="syntax-preprocessor">${escapeHtml(include[2])}</span>`+escapeHtml(include[3])+`<span class="syntax-string">${escapeHtml(include[4])}</span>`+highlightCppTokens(line.slice(include[0].length));
}
const pythonSyntaxKeywords=new Set('and as assert async await break class continue def del elif else except False finally for from global if import in is lambda nonlocal not or pass raise return True try while with yield'.split(' '));
const pythonSyntaxBuiltins=new Set('abs all any bool dict enumerate float int len list max min print range reversed set str sum tuple zip'.split(' '));
const pythonSyntaxPattern=/#.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b[A-Za-z_]\w*\b|\b\d+(?:\.\d+)?\b|==|!=|<=|>=|\+=|-=|\*=|\*\*|[=+\-*/%<>!]/g;
function highlightPythonLine(source){
  let html='',cursor=0;
  for(const match of source.matchAll(pythonSyntaxPattern)){
    const token=match[0],start=match.index;
    html+=escapeHtml(source.slice(cursor,start));
    let kind='';
    if(token.startsWith('#'))kind='comment';
    else if(token.startsWith('"')||token.startsWith("'"))kind='string';
    else if(pythonSyntaxKeywords.has(token))kind='keyword';
    else if(pythonSyntaxBuiltins.has(token))kind='builtin';
    else if(/^\d/.test(token))kind='number';
    else if(/^[A-Za-z_]\w*$/.test(token)&&/^\s*\(/.test(source.slice(start+token.length)))kind='function';
    else if(/^(?:==|!=|<=|>=|\+=|-=|\*=|\*\*|[=+\-*/%<>!])$/.test(token))kind='operator';
    const escaped=escapeHtml(token);
    html+=kind?`<span class="syntax-${kind}">${escaped}</span>`:escaped;
    cursor=start+token.length;
  }
  return html+escapeHtml(source.slice(cursor));
}

function renderCode(frame){
  const lesson=lessonDetails[currentLesson],cppProgram=buildLessonProgram(currentLesson,dataValues,stringInput);
  const isPython=codeLanguage==='python';
  const program=isPython?buildPythonLessonProgram(currentLesson,dataValues,stringInput,cppProgram):cppProgram;
  const codeLines=program.lines,activeCppSourceLine=frame.line===false?-1:(frame.line??lesson.lineForStep[Math.min(stepIndex,lesson.lineForStep.length-1)]??0)+cppProgram.offset;
  const formatted=isPython?{lines:codeLines.map(String),sourceToDisplay:program.sourceToDisplay}:formatCppLines(codeLines);
  const mappedSourceLine=activeCppSourceLine<0?-1:isPython
    ?(program.sourceToDisplay[Math.min(activeCppSourceLine,program.sourceToDisplay.length-1)]??0)
    :(formatted.sourceToDisplay[Math.min(activeCppSourceLine,formatted.sourceToDisplay.length-1)]??0);
  const displayOffset=!isPython&&Number.isInteger(frame.codeDisplayOffset)?frame.codeDisplayOffset:0;
  const activeLine=mappedSourceLine<0?-1:Math.max(0,Math.min(formatted.lines.length-1,mappedSourceLine+displayOffset));
  $('#code-language-title').textContent='CODE';
  $('#code-view').setAttribute('aria-label','Code đang hiển thị');
  const comparisonMarks=new Map();
  if(currentLesson==='sorting-comparison'){
    for(const model of frame.scene?.sortingComparison?.models||[]){
      for(const sourceLine of model.state?.codeLines||[]){
        const cppIndex=sourceLine-1;
        const mappedLine=isPython?program.sourceToDisplay[cppIndex]:formatted.sourceToDisplay[cppIndex];
        const displayLine=mappedLine===undefined?undefined:mappedLine+(isPython?0:(model.state?.codeLineOffsets?.[sourceLine]||0));
        if(displayLine===undefined)continue;
        if(!comparisonMarks.has(displayLine))comparisonMarks.set(displayLine,[]);
        comparisonMarks.get(displayLine).push(model.id);
      }
    }
  }
  $('#code-view').innerHTML=formatted.lines.map((line,i)=>{
    const marks=comparisonMarks.get(i)||[];
    const classes=[i===activeLine?'active':'',...marks.map(id=>'active compare-'+id)].filter(Boolean).join(' ');
    return '<span class="code-line '+classes+'"><span class="line-number">'+String(i+1).padStart(2,'0')+'</span>'+(isPython?highlightPythonLine(line):highlightCppLine(line))+'</span>';
  }).join('');
  renderMobileCodeFocus(formatted.lines,activeLine,currentLesson,isPython?'Python':'C++');
  keepActiveCodeRowVisible();
}
function renderMobileCodeFocus(displayLines,activeLine,lessonId,language){
  const focus=$('#mobile-code-focus');
  if(!focus)return;
  if(lessonId==='sorting-comparison'){
    focus.innerHTML='<span class="mobile-code-focus-label">'+language+' · 3 mô hình</span><code class="mobile-code-focus-line">Mỗi thuật toán có dòng riêng, đang được tô sáng trong bảng code.</code>';
    focus.setAttribute('aria-label','Ba mô hình có các dòng '+language+' đang chạy riêng');
    return;
  }
  if(activeLine<0||!displayLines[activeLine]){
    focus.innerHTML='<span class="mobile-code-focus-label">'+language+' · theo bước</span><code class="mobile-code-focus-line">Pha này không gắn với một dòng lệnh riêng.</code>';
    focus.setAttribute('aria-label','Pha hiện tại không gắn với một dòng '+language+' riêng');
    return;
  }
  const line=displayLines[activeLine],lineNumber=activeLine+1;
  focus.innerHTML='<span class="mobile-code-focus-label">'+language+' · dòng '+lineNumber+'</span><code class="mobile-code-focus-line">'+(language==='Python'?highlightPythonLine(line):highlightCppLine(line))+'</code>';
  focus.setAttribute('aria-label','Dòng '+language+' '+lineNumber+': '+line.trim());
}
function formatCppLines(sourceLines){
  const source=sourceLines.map(String),inline=new Map(),openAfter=new Map(),closeAfter=new Map();
  const indentation=line=>line.length-line.trimStart().length;
  const nextCodeLine=from=>{for(let i=from;i<source.length;i++)if(source[i].trim()&&!source[i].trimStart().startsWith('//'))return i;return -1;};
  const matchingParenEnd=(line,start)=>{let depth=0,quote='',escaped=false;for(let i=start;i<line.length;i++){const ch=line[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='(')depth++;else if(ch===')'&&--depth===0)return i;}return -1;};
  const add=(map,index,value)=>{if(!map.has(index))map.set(index,[]);map.get(index).push(value);};
  const controls=[];
  for(let i=0;i<source.length;i++){
    const line=source[i],trimmed=line.trimStart();if(!trimmed||trimmed.startsWith('//'))continue;
    const prefix=trimmed.startsWith('else if')?'else if':trimmed.startsWith('if')?'if':trimmed.startsWith('for')?'for':trimmed.startsWith('while')?'while':trimmed.startsWith('else')?'else':null;
    if(!prefix)continue;
    let headEnd,tail;
    if(prefix==='else'){
      if(trimmed==='else'){headEnd=line.length;tail='';}
      else if(trimmed.startsWith('else ')){headEnd=line.indexOf('else')+4;tail=trimmed.slice(4).trim();}
      else continue;
    }else{
      const keywordOffset=line.length-trimmed.length+(prefix==='else if'?5:0),open=line.indexOf('(',keywordOffset);if(open<0)continue;
      const close=matchingParenEnd(line,open);if(close<0)continue;
      headEnd=close+1;tail=line.slice(headEnd).trim();
    }
    if(tail.includes('{'))continue;
    const level=indentation(line);
    if(tail){
      const head=line.slice(0,headEnd).trimEnd();
      const elseAt=tail.indexOf(' else ');
      if(elseAt>=0){
        const first=tail.slice(0,elseAt).trim(),second=tail.slice(elseAt+6).trim();
        inline.set(i,{rows:[`${head} {`,`${' '.repeat(level+4)}${first}`,`${' '.repeat(level)}} else {`,`${' '.repeat(level+4)}${second}`,`${' '.repeat(level)}}`],activeOffset:1});
      }else{
        inline.set(i,{rows:[`${head} {`,`${' '.repeat(level+4)}${tail}`,`${' '.repeat(level)}}`],activeOffset:1});
      }
      continue;
    }
    const body=nextCodeLine(i+1);if(body<0)continue;
    if(source[body].trimStart().startsWith('{'))continue;
    let end=body;
    if(indentation(source[body])>level){
      for(let j=body+1;j<source.length;j++){
        if(!source[j].trim())continue;
        if(indentation(source[j])<=level)break;
        end=j;
      }
    }
    controls.push({start:i,end,level});
  }
  controls.sort((a,b)=>b.start-a.start);
  for(const control of controls){
    openAfter.set(control.start,`${source[control.start]} {`);
    add(closeAfter,control.end,`${' '.repeat(control.level)}}`);
  }
  const lines=[],sourceToDisplay=[];
  for(let i=0;i<source.length;i++){
    if(inline.has(i)){
      const block=inline.get(i);sourceToDisplay[i]=lines.length+block.activeOffset;lines.push(...block.rows);
      if(closeAfter.has(i))lines.push(...closeAfter.get(i));
      continue;
    }
    sourceToDisplay[i]=lines.length;
    lines.push(openAfter.get(i)||source[i]);
    if(closeAfter.has(i))lines.push(...closeAfter.get(i));
  }
  return {lines,sourceToDisplay};
}

function getLegendMarkup(kind){
  if(currentLesson==='complexity-basics'){
    const active=getLessonSteps()[stepIndex]?.scene?.complexityGraph?.active;
    const curves=[['constant','O(1)','#187c70'],['logarithmic','O(log n)','#8067b3'],['linear','O(n)','#d18a16'],['linearithmic','O(n log n)','#2676a6'],['quadratic','O(n²)','#c35f4f']];
    return curves.map(([id,label,color])=>`<span class="complexity-legend-item ${id===active?'is-active':''}"><i style="--complexity-color:${color}"></i>${label}</span>`).join('');
  }
  const primary='<span><i class="legend-dot primary"></i>Đang xét chính</span>';
  const secondary='<span><i class="legend-dot secondary"></i>Đang xét kèm</span>';
  const confirmed='<span><i class="legend-dot confirmed"></i>Đã xác nhận / xử lý đúng</span>';
  const minimum='<span><i class="legend-dot minimum"></i>Ô xanh ngọc giữ min hiện tại</span>';
  const neutral='<span><i class="legend-dot lavender"></i>Chưa xét</span>';
  const legends={
    loop:[primary,'<span><i class="legend-dot secondary"></i>Giá trị đang chuyển</span>','<span><i class="legend-dot confirmed"></i>Đã cộng vào total</span>'],
    ioPipeline:[primary,'<span><i class="legend-dot secondary"></i>Đường cin / cout đang dùng</span>','<span><i class="legend-dot confirmed"></i>Dữ liệu đã đọc / đã in</span>',neutral],
    bubble:[primary,secondary,confirmed],
    selection:['<span><i class="legend-dot primary"></i>Ứng viên / ô tham gia đổi chỗ</span>',minimum,'<span><i class="legend-dot confirmed"></i>Mỗi lượt tìm xong sẽ cố định một ô xanh lá</span>',neutral],
    factorial:[primary,secondary,confirmed],
    palindrome:[primary,secondary,confirmed],
    stack:[primary,'<span><i class="legend-dot secondary"></i>Phần tử vừa thêm / sắp lấy</span>',confirmed],
    pointer:[primary,secondary,confirmed],
    queue:[primary,secondary,confirmed],
    linkedlist:[primary,secondary,confirmed],
    graph:[primary,'<span><i class="legend-dot secondary"></i>Đang chờ trong queue</span>',confirmed],
    grid:[primary,'<span><i class="legend-dot secondary"></i>Đang chờ duyệt</span>',confirmed],
    queens:[primary,'<span><i class="legend-dot lavender"></i>Ô trống / chưa thử</span>','<span><i class="legend-dot confirmed"></i>Quân đã đặt an toàn</span>'],
    hanoi:[primary,secondary,confirmed],
    knapsack:[primary,secondary,confirmed],
    condition:[primary,secondary,'<span><i class="legend-dot confirmed"></i>Nhánh được chọn</span>'],
    binary:[primary,secondary,confirmed],
    tree:[primary,secondary,confirmed],
    oop:[primary,secondary,confirmed],
    operatorBench:[primary,'<span><i class="legend-dot secondary"></i>Giá trị đang chuyển tới ô nhớ</span>','<span><i class="legend-dot confirmed"></i>Kết quả đã lưu</span>',neutral]
  };
  return (legends[kind]||[primary,secondary,confirmed,neutral]).join('');
}

function assignMotionKeys(root,kind){
  const mark=(selector,prefix,keyOf)=>{
    const seen=new Map();
    root.querySelectorAll(selector).forEach((element,index)=>{
      const identity=String(keyOf(element,index));
      const occurrence=seen.get(identity)||0;seen.set(identity,occurrence+1);
      element.dataset.motionKey=`${kind}:${prefix}:${identity}:${occurrence}`;
    });
  };
  mark('.array-cell','array',el=>el.dataset.index);
  mark('.array-lab-cell','array-lab',el=>el.dataset.tokenId??el.dataset.index);
  mark('.array-pointer','loop-pointer',()=>0);
  mark('.for-step','for-step',el=>el.textContent.trim());
  mark('.equation-bowl > div:first-child b','total',()=>0);
  mark('.sort-bar','sort-token',el=>el.dataset.tokenId??el.dataset.sortValue??el.textContent.trim());
  mark('.held-sort-key','sort-token',el=>el.dataset.tokenId??el.textContent.trim());
  mark('.key-holder','key-holder',()=>0);
  mark('.char-cell','character',el=>el.querySelector('small')?.textContent||0);
  mark('.string-pointers > span','string-pointer',(_,i)=>i);
  mark('.call-frame','call-frame',el=>el.querySelector('span')?.textContent||el.textContent);
  mark('.stack-block','stack-block',el=>el.textContent.trim());
  mark('.memory-cell','memory-cell',el=>el.querySelector('small')?.textContent||0);
  mark('.pointer-connector','pointer-wire',()=>0);
  mark('.queue-item','queue-item',el=>el.textContent.trim());
  mark('.linked-node','linked-node',el=>el.querySelector('b')?.textContent||el.textContent);
  mark('.graph-node','graph-node',el=>el.textContent.trim());
  mark('.graph-edges line','graph-edge',el=>`${el.getAttribute('x1')},${el.getAttribute('y1')}-${el.getAttribute('x2')},${el.getAttribute('y2')}`);
  mark('.fib-call-node','fib-call',el=>el.dataset.callPath);
  mark('.recursion-edge','fib-edge',el=>el.dataset.edgePath);
  mark('.fib-return-token','fib-return',el=>el.dataset.returnPath);
  mark('.maze-cell','maze-cell',(_,i)=>i);
  mark('.queen-piece','queen',el=>el.dataset.row);
  mark('.chess-square','queen-square',(_,i)=>i);
  mark('.hanoi-disk','hanoi-disk',el=>el.textContent.trim());
  mark('.hanoi-call-frame','hanoi-call',el=>el.dataset.callId);
  mark('.hanoi-pending-call','hanoi-pending',el=>el.textContent.trim());
  mark('.dp-item','dp-item',(_,i)=>i);
  mark('.dp-table td','dp-cell',el=>`${el.parentElement.rowIndex}-${[...el.parentElement.cells].indexOf(el)}`);
  mark('.concept-dp-table td','concept-dp-cell',el=>`${el.parentElement.rowIndex}-${[...el.parentElement.cells].indexOf(el)}`);
  mark('.branch-input','branch-input',()=>0);
  mark('.branch-token','branch-token',()=>0);
  mark('.branch-route','branch-route',el=>el.classList.contains('true-route')?'true':'false');
  mark('.branch-stem','branch-stem',()=>0);
  mark('.branch-diamond','branch-test',()=>0);
  mark('.branch-arm','branch',el=>el.classList.contains('yes-arm')?'yes':'no');
  mark('.branch-result','branch-result',el=>el.textContent.trim());
  mark('.binary-mid-pointer','binary-mid-pointer',()=>0);
  mark('.binary-boundary','binary-boundary',el=>el.classList.contains('left')?'left':'right');
  mark('.two-sum-pointer','two-sum-pointer',el=>el.dataset.pointer||el.textContent.trim());
  mark('.return-path','return-path',()=>0);
  mark('.binary-cell','binary-cell',(_,i)=>i);
  mark('.tree-node','tree-node',el=>el.textContent.trim());
  mark('.tree-edges line','tree-edge',el=>`${el.getAttribute('x1')},${el.getAttribute('y1')}-${el.getAttribute('x2')},${el.getAttribute('y2')}`);
  mark('.oop-blueprint','class-blueprint',()=>0);
  mark('.student-object','object',el=>el.querySelector('b')?.textContent||el.textContent);
  mark('.concept-card','concept-card',el=>el.dataset.conceptId);
  mark('.sort-tree-node','sort-tree-node',el=>el.dataset.nodeId);
  mark('.sort-live-cell','sort-live-cell',el=>el.dataset.tokenId??el.dataset.index);
  mark('.pattern-cell','pattern-cell',el=>el.dataset.patternCell);
  mark('.new-substring-pattern-cell','substring-pattern',el=>el.dataset.patternIndex);
  mark('.divisor-card','divisor',el=>el.dataset.divisor);
  mark('.new-switch-motion-token','switch-motion',el=>el.dataset.motionId);
  mark('.new-switch-output-token','switch-output',()=>0);
  mark('.new-do-while-motion-token','do-while-motion',el=>el.dataset.motionId);
  mark('.new-edit-distance-motion-token','edit-distance-motion',el=>el.dataset.motionId);
  mark('.new-lesson-motion-token','new-lesson-motion',el=>el.dataset.motionId);
  mark('.summary-motion-token','summary-value',el=>el.dataset.motionId);
  mark('.cast-token,.cast-output-token','cast-motion',el=>el.dataset.motionId);
  mark('.precedence-motion-token','precedence-motion',el=>el.dataset.motionId);
  mark('.scope-motion-token','scope-motion',el=>el.dataset.motionId);
  mark('.typed-memory-token','typed-memory',el=>el.dataset.memoryId);
  mark('.typed-output-token','typed-output',el=>el.dataset.outputIndex);
  mark('.operator-operand','operator-operand',el=>el.dataset.operatorOperand);
  mark('.operator-register','operator-register',el=>el.dataset.operatorRegister);
}

function animateSortTokenMorph(sourceElement,targetElement,sourceRect,targetRect,direction,sourceSnapshot=null){
  const sourceStyle=sourceSnapshot?{borderTopWidth:sourceSnapshot.borderTopWidth,borderColor:sourceSnapshot.border,borderRadius:sourceSnapshot.borderRadius,backgroundColor:sourceSnapshot.background,color:sourceSnapshot.color}:getComputedStyle(sourceElement),targetStyle=getComputedStyle(targetElement);
  const raw=sourceElement.querySelector('b')?.textContent.trim()||targetElement.querySelector('b')?.textContent.trim()||'';
  const value=raw.replace(/^key\s*=\s*/i,'');
  // One ghost owns the value from lift through placement. Separate number/key
  // labels created overlapping cross-fades when a fast step retargeted it.
  const startRect=sourceRect,endRect=targetRect;
  const startWidth=sourceRect.width,startHeight=sourceRect.height;
  const endWidth=targetRect.width,endHeight=targetRect.height;
  const ghost=document.createElement('div');ghost.className='motion-ghost sort-token-ghost';
  ghost.dataset.tokenId=sourceElement.dataset.tokenId??targetElement.dataset.tokenId??'';
  const destinationKind=targetElement.matches('.held-sort-key')?'held':'bar';
  const destinationSlot=destinationKind==='held'?targetElement.closest('.key-holder')?.dataset.keyIndex??'':targetElement.closest('.sort-bar-wrap')?.dataset.slot??'';
  ghost.dataset.destinationKey=`${destinationKind}:${destinationSlot}`;
  ghost.dataset.targetLeft=String(endRect.left);ghost.dataset.targetTop=String(endRect.top);ghost.dataset.targetWidth=String(endRect.width);ghost.dataset.targetHeight=String(endRect.height);
  ghost.innerHTML=`<b class="token-number">${escapeHtml(value)}</b>`;
  Object.assign(ghost.style,{position:'fixed',left:`${startRect.left+startRect.width/2}px`,top:`${startRect.top+startRect.height/2}px`,width:`${startWidth}px`,height:`${startHeight}px`,margin:'0',padding:'0',boxSizing:'border-box',zIndex:'9999',pointerEvents:'none',display:'grid',placeItems:'center',transform:'translate(-50%, -50%)',border:`${sourceStyle.borderTopWidth} solid ${sourceStyle.borderColor}`,borderRadius:sourceStyle.borderRadius,backgroundColor:sourceStyle.backgroundColor,color:sourceStyle.color,willChange:'translate,width,height,border-radius,background-color,color'});
  const number=ghost.querySelector('.token-number');
  const numberFont=Math.max(9,Math.min(14,Math.floor((Math.min(startWidth,endWidth)-12)/Math.max(1,value.length)*1.65)));
  Object.assign(number.style,{display:'grid',placeItems:'center',maxWidth:'100%',font:`600 ${numberFont}px var(--mono)`,lineHeight:'1',whiteSpace:'nowrap'});
  document.body.append(ghost);
  const dx=endRect.left+endRect.width/2-(startRect.left+startRect.width/2),dy=endRect.top+endRect.height/2-(startRect.top+startRect.height/2);
  const duration=Math.max(620,Math.min(1120,(Number(playbackDelay)||1250)*.82));
  const start={width:`${startWidth}px`,height:`${startHeight}px`,borderRadius:sourceStyle.borderRadius,backgroundColor:sourceStyle.backgroundColor,color:sourceStyle.color};
  const end={width:`${endWidth}px`,height:`${endHeight}px`,borderRadius:targetStyle.borderRadius,backgroundColor:targetStyle.backgroundColor,color:targetStyle.color};
  const arc=-Math.min(12,Math.max(6,Math.abs(dx)*.012+Math.abs(dy)*.012));
  const flight=direction==='place' ? [
    {translate:'0px 0px',...start,offset:0},
    {translate:`${dx*.82}px ${dy*.35-40}px`,width:`${startWidth+(endWidth-startWidth)*.82}px`,height:`${startHeight+(endHeight-startHeight)*.82}px`,borderRadius:'11px',offset:.4},
    {translate:`${dx}px ${dy*.58-30}px`,width:`${startWidth+(endWidth-startWidth)*.92}px`,height:`${startHeight+(endHeight-startHeight)*.92}px`,borderRadius:targetStyle.borderRadius,offset:.72},
    {translate:`${dx}px ${dy}px`,...end,offset:1}
  ] : [
    {translate:'0px 0px',...start,offset:0},
    {translate:`${dx*.52}px ${dy*.52+arc}px`,width:`${startWidth+(endWidth-startWidth)*.52}px`,height:`${startHeight+(endHeight-startHeight)*.52}px`,borderRadius:'11px',offset:.52},
    {translate:`${dx}px ${dy}px`,...end,offset:1}
  ];
  targetElement.style.opacity='0';targetElement.style.visibility='hidden';
  const shapeAnimation=ghost.animate(flight,{duration,easing:'cubic-bezier(.35,.05,.25,1)'});
  shapeAnimation.onfinish=()=>{
    const tokenId=ghost.dataset.tokenId;
    ghost.remove();
    const liveTarget=[...document.querySelectorAll('.held-sort-key,.sort-bar')].find(element=>element.dataset.tokenId===tokenId);
    if(liveTarget){liveTarget.style.opacity='';liveTarget.style.visibility='';}
  };
}

function animatePrimeDivisorTest(root,sourceSnapshot,divisor,remainder,duration){
  const source=root.querySelector(`.divisor-card[data-divisor="${divisor}"]`);
  const target=root.querySelector('[data-divisor-target]');
  const sourceValue=source?.querySelector('b');
  const sourceLabel=source?.querySelector('small');
  if(!source||!sourceValue||!target||!Number.isInteger(remainder)||!sourceSnapshot?.rect)return;

  const start=sourceSnapshot.anchorRect||sourceSnapshot.rect,end=target.getBoundingClientRect();
  const ghost=document.createElement('div');
  ghost.className='motion-ghost number-divisor-ghost';
  ghost.textContent=String(divisor);
  const startWidth=Math.max(30,Math.min(38,start.width+18));
  const endWidth=Math.max(32,end.width);
  const height=Math.max(30,end.height);
  const startX=start.left+start.width/2,startY=start.top+start.height/2;
  const endX=end.left+end.width/2,endY=end.top+end.height/2;
  Object.assign(ghost.style,{
    position:'fixed',left:`${startX-startWidth/2}px`,top:`${startY-height/2}px`,
    width:`${startWidth}px`,height:`${height}px`,margin:'0',boxSizing:'border-box',
    zIndex:'9999',pointerEvents:'none',opacity:'1',willChange:'translate,opacity'
  });
  root.ownerDocument.body.append(ghost);
  // Keep the card and its grid slot planted; only its number travels.
  const departure=sourceValue.animate([{opacity:1},{opacity:0}],{duration:150,easing:'ease-out'});
  departure.onfinish=()=>{if(sourceValue.isConnected)sourceValue.style.opacity='0';};

  const reveal=(element,delay=0,fadeDuration=170)=>{
    if(!element)return;
    const animation=element.animate([{opacity:0},{opacity:1}],{duration:fadeDuration,delay,easing:'ease-out'});
    animation.onfinish=()=>{if(element.isConnected)element.style.opacity='';};
  };
  const dx=endX-startX,dy=endY-startY;
  const flight=ghost.animate([
    {translate:'0px 0px',width:`${startWidth}px`,opacity:1,offset:0},
    {translate:`${dx*.84}px ${dy*.84}px`,width:`${startWidth+(endWidth-startWidth)*.84}px`,opacity:1,offset:.84},
    {translate:`${dx}px ${dy}px`,width:`${endWidth}px`,opacity:1,offset:1}
  ],{duration,easing:'cubic-bezier(.36,.04,.24,1)'});
  flight.onfinish=()=>{
    ghost.animate([{opacity:1},{opacity:0}],{duration:110,easing:'linear'}).onfinish=()=>ghost.remove();
    if(source.isConnected){
      source.classList.remove('divisor-current');
      source.classList.add('divisor-tested');
      if(sourceLabel)sourceLabel.textContent=`d = ${divisor}`;
      sourceValue.textContent=source.classList.contains('divisor-hit')?'×':'✓';
      reveal(sourceValue,0,150);
    }
  };
}

let complexityGraphMotionFrame=0;
let complexityGraphMotionToken=0;

function cancelComplexityGraphMotion(){
  complexityGraphMotionToken++;
  if(complexityGraphMotionFrame)cancelAnimationFrame(complexityGraphMotionFrame);
  complexityGraphMotionFrame=0;
}

function settleComplexityGraphMarker(marker,progress){
  if(!progress)return;
  const end=progress.getPointAtLength(progress.getTotalLength());
  marker.setAttribute('cx',end.x.toFixed(2));marker.setAttribute('cy',end.y.toFixed(2));
  marker.classList.remove('is-traveling');marker.classList.add('is-complete');
  progress.classList.remove('is-traveling');progress.classList.add('is-complete');
  progress.style.removeProperty('stroke-dasharray');progress.style.removeProperty('stroke-dashoffset');
}

function animateComplexityGraphMarker(root,{animate=true}={}){
  const marker=root.querySelector('.complexity-point.is-traveling');
  if(!marker)return;
  const id=marker.dataset.curveId;
  const progress=root.querySelector(`[data-complexity-progress="${id}"]`);
  if(!progress)return;
  if(!animate||matchMedia('(prefers-reduced-motion: reduce)').matches){settleComplexityGraphMarker(marker,progress);return;}
  const total=progress.getTotalLength();
  if(!total){settleComplexityGraphMarker(marker,progress);return;}
  const start=progress.getPointAtLength(0),end=progress.getPointAtLength(total),duration=Math.max(340,Math.min(900,(Number(playbackDelay)||1250)*.72));
  let low=0,high=total;
  marker.setAttribute('cx',start.x.toFixed(2));marker.setAttribute('cy',start.y.toFixed(2));
  progress.style.strokeDasharray=`${total}`;progress.style.strokeDashoffset=`${total}`;
  const token=complexityGraphMotionToken,started=performance.now();
  const tick=now=>{
    if(token!==complexityGraphMotionToken||!marker.isConnected||!progress.isConnected)return;
    const ratio=Math.min(1,(now-started)/duration),targetX=start.x+(end.x-start.x)*ratio;
    low=0;high=total;
    for(let i=0;i<12;i++){
      const middle=(low+high)/2;
      if(progress.getPointAtLength(middle).x<targetX)low=middle;else high=middle;
    }
    const traveled=(low+high)/2,point=progress.getPointAtLength(traveled);
    marker.setAttribute('cx',point.x.toFixed(2));marker.setAttribute('cy',point.y.toFixed(2));
    progress.style.strokeDashoffset=`${Math.max(0,total-traveled)}`;
    if(ratio<1)complexityGraphMotionFrame=requestAnimationFrame(tick);
    else{
      marker.setAttribute('cx',end.x.toFixed(2));marker.setAttribute('cy',end.y.toFixed(2));
      marker.classList.remove('is-traveling');marker.classList.add('is-complete');
      progress.classList.remove('is-traveling');progress.classList.add('is-complete');
      progress.style.removeProperty('stroke-dasharray');progress.style.removeProperty('stroke-dashoffset');
      complexityGraphMotionFrame=0;
    }
  };
  complexityGraphMotionFrame=requestAnimationFrame(tick);
}

function updateStageWithMotion(root,markup,kind,frame={},options={}){
  cancelComplexityGraphMotion();
  // Cancel only the previous frame's motion. The next frame must still animate
  // from the last visible token position when a key morph is interrupted.
  const inFlightSortToken=kind==='insertion'?document.querySelector('.sort-token-ghost'):null;
  const insertionMorph=inFlightSortToken?(()=>{const style=getComputedStyle(inFlightSortToken),rect=inFlightSortToken.getBoundingClientRect();return{tokenId:inFlightSortToken.dataset.tokenId,value:inFlightSortToken.querySelector('.token-number')?.textContent.trim()||'',rect,destinationKey:inFlightSortToken.dataset.destinationKey,targetRect:{left:Number(inFlightSortToken.dataset.targetLeft),top:Number(inFlightSortToken.dataset.targetTop),width:Number(inFlightSortToken.dataset.targetWidth),height:Number(inFlightSortToken.dataset.targetHeight)},style:{borderTopWidth:style.borderTopWidth,border:style.borderColor,borderRadius:style.borderRadius,background:style.backgroundColor,color:style.color}};})():null;
  const activeMotions=[...root.getAnimations({subtree:true}),...document.querySelectorAll('.motion-ghost')].flatMap(item=>item instanceof Animation?[item]:item.getAnimations());
  const preservedSortMotions=new Set(inFlightSortToken?.getAnimations({subtree:true})||[]);
  assignMotionKeys(root,kind);
  const previous=[...root.querySelectorAll('[data-motion-key]')].map(element=>{const style=getComputedStyle(element),label=element.matches('.sort-bar,.divisor-card')?element.querySelector('b'):null,circle=element.matches('.fib-call-node')?element.querySelector('circle'):null,circleStyle=circle?getComputedStyle(circle):null;return {element,key:element.dataset.motionKey,rect:element.getBoundingClientRect(),anchorRect:label?.getBoundingClientRect()||null,background:style.backgroundColor,border:style.borderColor,borderTopWidth:style.borderTopWidth,borderRadius:style.borderRadius,color:style.color,opacity:style.opacity,transform:style.transform,translate:style.translate,stroke:style.stroke,circleFill:circleStyle?.fill||'',circleStroke:circleStyle?.stroke||'',circleStrokeWidth:circleStyle?.strokeWidth||'',className:element.getAttribute('class')||'',text:element.textContent.trim(),pegIndex:element.matches('.hanoi-disk')?Number(element.dataset.pegIndex):null,diskId:element.matches('.hanoi-disk')?Number(element.dataset.diskId):null};});
  activeMotions.filter(animation=>!preservedSortMotions.has(animation)).forEach(animation=>{try{animation.cancel();}catch{}});
  document.querySelectorAll('.motion-ghost').forEach(ghost=>{if(ghost!==inFlightSortToken)ghost.remove();});
  const hasPrevious=previous.length>0,previousByKey=new Map(previous.map(item=>[item.key,item]));
  root.innerHTML=markup;assignMotionKeys(root,kind);fitStageObjectGroups(root);
  keepHanoiCurrentCallVisible(root);
  if(currentLesson==='complexity-basics')animateComplexityGraphMarker(root,{animate:options.animate!==false});
  if(options.animate===false||!hasPrevious||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const duration=Math.max(520,Math.min(920,(Number(playbackDelay)||1250)*.62));
  const nextElements=[...root.querySelectorAll('[data-motion-key]')];
  const nextKeys=new Set(nextElements.map(element=>element.dataset.motionKey));
  let retargetedSortTokenId=null;
  if(insertionMorph?.tokenId){
    const target=nextElements.find(element=>element.dataset.tokenId===insertionMorph.tokenId&&element.matches('.held-sort-key,.sort-bar'));
    if(target){
      const destinationKind=target.matches('.held-sort-key')?'held':'bar';
      const destinationSlot=destinationKind==='held'?target.closest('.key-holder')?.dataset.keyIndex??'':target.closest('.sort-bar-wrap')?.dataset.slot??'';
      const destinationKey=`${destinationKind}:${destinationSlot}`,targetRect=target.getBoundingClientRect(),oldTarget=insertionMorph.targetRect;
      const sameTarget=inFlightSortToken?.isConnected&&insertionMorph.destinationKey===destinationKey&&Math.abs(targetRect.left-oldTarget.left)<1.5&&Math.abs(targetRect.top-oldTarget.top)<1.5&&Math.abs(targetRect.width-oldTarget.width)<1.5&&Math.abs(targetRect.height-oldTarget.height)<1.5;
      if(sameTarget){
        target.style.opacity='0';target.style.visibility='hidden';
      }else{
        inFlightSortToken?.getAnimations({subtree:true}).forEach(animation=>{try{animation.cancel();}catch{}});
        inFlightSortToken?.remove();
        const source=document.createElement('div');source.className='motion-ghost sort-token-ghost';source.dataset.tokenId=insertionMorph.tokenId;source.innerHTML=`<b class="token-number">${escapeHtml(insertionMorph.value)}</b><span class="token-key">key = ${escapeHtml(insertionMorph.value)}</span>`;
        Object.assign(source.style,{position:'fixed',left:`${insertionMorph.rect.left+insertionMorph.rect.width/2}px`,top:`${insertionMorph.rect.top+insertionMorph.rect.height/2}px`,width:`${insertionMorph.rect.width}px`,height:`${insertionMorph.rect.height}px`,margin:'0',padding:'0',boxSizing:'border-box',transform:'translate(-50%, -50%)',border:`${insertionMorph.style.borderTopWidth} solid ${insertionMorph.style.border}`,borderRadius:insertionMorph.style.borderRadius,backgroundColor:insertionMorph.style.background,color:insertionMorph.style.color});
        animateSortTokenMorph(source,target,insertionMorph.rect,targetRect,destinationKind==='held'?'take':'place',insertionMorph.style);
      }
      retargetedSortTokenId=insertionMorph.tokenId;
    }else{
      inFlightSortToken?.getAnimations({subtree:true}).forEach(animation=>{try{animation.cancel();}catch{}});
      inFlightSortToken?.remove();
    }
  }
  const focusedSelector='.array-cell.current,.array-cell.comparing,.array-cell.secondary,.sort-bar.is-examined,.held-sort-key.is-examined,.char-cell.char-primary,.char-cell.char-secondary,.graph-node.node-current,.tree-node.tree-current,.fib-call-node.is-active,.binary-cell.mid-cell,.memory-cell.memory-active,.linked-node.node-focus,.dp-item.item-active,.dp-cell-active,.concept-card.concept-active,.sort-tree-node.is-active,.sort-live-cell.is-current,.queen-square.queen-latest,.student-object.object-active,.pattern-cell.pattern-current,.matrix-cell.matrix-current';
        previous.filter(item=>!nextKeys.has(item.key)&&item.element.matches('.queen-piece,.call-frame,.hanoi-call-frame,.hanoi-pending-call,.stack-block,.queue-item,.linked-node,.branch-token,.scope-visible-name')).forEach(item=>{
    const ghost=item.element.cloneNode(true),rect=item.rect;
    if(ghost.matches('.scope-visible-name'))ghost.setAttribute('aria-hidden','true');
    Object.assign(ghost.style,{position:'fixed',left:`${rect.left}px`,top:`${rect.top}px`,width:`${rect.width}px`,height:`${rect.height}px`,margin:'0',zIndex:'9999',pointerEvents:'none',willChange:'translate,opacity'});
    document.body.append(ghost);
    const horizontal=ghost.matches('.queue-item,.linked-node')?-18:0;
    ghost.animate([{opacity:.96,translate:'0px 0px'},{opacity:0,translate:`${horizontal}px -20px`}],{duration:420,easing:'cubic-bezier(.3,0,.7,1)'}).onfinish=()=>ghost.remove();
  });
  nextElements.forEach(element=>{
    if(kind==='insertion'&&retargetedSortTokenId===element.dataset.tokenId&&element.matches('.held-sort-key,.sort-bar'))return;
    const old=previousByKey.get(element.dataset.motionKey),rect=element.getBoundingClientRect();
    // The key cradle is positioned over the current source slot. Let it snap
    // to that slot before the key token flies; moving both together makes the
    // target chase the token and reads as two competing animations.
    if(kind==='insertion'&&element.matches('.key-holder'))return;
    if(!old){
      if(currentLesson==='precedence'&&element.matches('.precedence-motion-token')){
        const sourceRegister=element.dataset.sourceRegister,source=sourceRegister?root.querySelector(`.precedence-register[data-register-id="${sourceRegister}"] .precedence-motion-token`):null;
        if(source){
          const from=source.getBoundingClientRect(),to=element.getBoundingClientRect(),x=from.left+from.width/2-to.left-to.width/2,y=from.top+from.height/2-to.top-to.height/2,lift=Math.max(4,Math.min(10,Math.hypot(x,y)*.035)),delay=Number(element.dataset.outputIndex||0)*90;
          element.animate([{translate:`${x}px ${y}px`,opacity:0,offset:0},{translate:`${x*.5}px ${y*.5-lift}px`,opacity:.8,offset:.52},{translate:'0px 0px',opacity:1,offset:1}],{duration:Math.max(560,Math.min(760,duration*.72)),delay,easing:'cubic-bezier(.32,.04,.22,1)'});
        }else element.animate([{opacity:0},{opacity:1}],{duration:Math.min(420,duration),easing:'ease-out'});
      }
      else if(currentLesson==='scope'&&element.matches('.scope-motion-token')){
        if(element.matches('.scope-output-token')){
          const slot=element.dataset.sourceSlot,source=slot?root.querySelector(`.scope-memory-slot[data-scope-memory="${slot}"] .scope-value-token:not(.is-expired)`):null;
          if(source){
            const from=source.getBoundingClientRect(),to=element.getBoundingClientRect(),x=from.left+from.width/2-to.left-to.width/2,y=from.top+from.height/2-to.top-to.height/2,lift=Math.max(5,Math.min(12,Math.hypot(x,y)*.045)),delay=Number(element.dataset.outputIndex||0)*80;
            element.animate([{translate:`${x}px ${y}px`,opacity:0,offset:0},{translate:`${x*.5}px ${y*.5-lift}px`,opacity:.88,offset:.56},{translate:'0px 0px',opacity:1,offset:1}],{duration:Math.max(540,Math.min(720,duration*.72)),delay,easing:'cubic-bezier(.27,.05,.22,1)'});
          }else element.animate([{opacity:0},{opacity:1}],{duration:Math.min(360,duration),easing:'ease-out'});
        }else element.animate([{opacity:0},{opacity:1}],{duration:Math.min(360,duration),easing:'ease-out'});
      }
      else if(currentLesson==='base-summary'&&element.matches('.summary-motion-token'))element.animate([{opacity:0},{opacity:1}],{duration:Math.min(360,duration),easing:'ease-out'});
      else if(currentLesson==='edit-distance'&&element.matches('.new-edit-distance-motion-token'))element.animate([{opacity:0},{opacity:1}],{duration:Math.min(240,duration),easing:'ease-out'});
      else if(element.matches('.queue-item'))element.animate([{opacity:0,translate:'24px 0px'},{opacity:1,translate:'0px 0px'}],{duration:Math.min(620,duration),easing:'ease-out'});
      else if(element.matches('.cast-output-token')){
        const slot=element.dataset.sourceSlot,source=slot?root.querySelector(`[data-cast-slot="${slot}"] .cast-slot-value .cast-token`):null;
        if(source){
          const from=source.getBoundingClientRect(),to=element.getBoundingClientRect(),x=from.left+from.width/2-to.left-to.width/2,y=from.top+from.height/2-to.top-to.height/2;
          const lift=Math.max(7,Math.min(15,Math.hypot(x,y)*.07));
          element.animate([{translate:`${x}px ${y}px`,opacity:.25,offset:0},{translate:`${x*.5}px ${y*.5-lift}px`,opacity:.8,offset:.52},{translate:'0px 0px',opacity:1,offset:1}],{duration:Math.max(520,Math.min(760,duration*.72)),easing:'cubic-bezier(.32,.04,.22,1)'});
        }else element.animate([{opacity:0},{opacity:1}],{duration:Math.min(420,duration),easing:'ease-out'});
      }
      else if(currentLesson==='casts'&&element.matches('.cast-token'))element.animate([{opacity:0},{opacity:1}],{duration:Math.min(420,duration),easing:'ease-out'});
      else if(element.matches('.operator-transfer-token')){
        const origin=root.querySelector('.operator-result-origin');
        if(origin){
          const originRect=origin.getBoundingClientRect(),targetRect=element.getBoundingClientRect();
          const startX=originRect.left+originRect.width/2-(targetRect.left+targetRect.width/2);
          const startY=originRect.top+originRect.height/2-(targetRect.top+targetRect.height/2);
          const lift=Math.max(7,Math.min(16,Math.hypot(startX,startY)*.08));
          element.animate([{translate:`${startX}px ${startY}px`,offset:0},{translate:`${startX*.5}px ${startY*.5-lift}px`,offset:.5},{translate:'0px 0px',offset:1}],{duration:Math.max(580,Math.min(800,duration)),easing:'cubic-bezier(.32,.04,.22,1)'});
        }
      }
      else if(element.matches('.queen-piece,.call-frame,.hanoi-call-frame,.hanoi-pending-call,.stack-block'))element.animate([{opacity:0,translate:'0px -18px'},{opacity:1,translate:'0px 0px'}],{duration:Math.min(560,duration),easing:'cubic-bezier(.2,.72,.25,1)'});
      else if(element.matches('.linked-node,.student-object,.dp-item'))element.animate([{opacity:0,translate:'0px 12px'},{opacity:1,translate:'0px 0px'}],{duration:Math.min(560,duration),easing:'cubic-bezier(.2,.72,.25,1)'});
      else if(element.matches('.operator-output-token')){
        const outputDelay=Number(element.dataset.outputIndex||0)*72;
        element.animate([{opacity:0},{opacity:1}],{duration:Math.min(480,duration),delay:outputDelay,easing:'cubic-bezier(.2,.72,.25,1)'});
      }
      else if(element.matches('.new-switch-motion-token,.new-switch-output-token,.new-do-while-motion-token,.new-lesson-motion-token')){
        const outputDelay=currentLesson==='variables'&&element.matches('.typed-output-token')?Number(element.dataset.outputIndex||0)*72:0;
        element.animate([{opacity:0,scale:.76},{opacity:1,scale:1}],{duration:Math.min(480,duration),delay:outputDelay,easing:'cubic-bezier(.2,.72,.25,1)'});
      }
      return;
    }
    const dx=old.rect.left-rect.left,dy=old.rect.top-rect.top;
    const stateChanged=old.className!==(element.getAttribute('class')||'');
    const isMazeCell=element.matches('.maze-cell');
    const wasFocused=old.element.matches(focusedSelector),focusedNow=element.matches(focusedSelector);
    const nextStyle=getComputedStyle(element);
    if(element.matches('.fib-call-node')&&stateChanged&&old.circleFill){
      const circle=element.querySelector('circle'),circleStyle=circle?getComputedStyle(circle):null;
      if(circle&&circleStyle&&(old.circleFill!==circleStyle.fill||old.circleStroke!==circleStyle.stroke||old.circleStrokeWidth!==circleStyle.strokeWidth))circle.animate([{fill:old.circleFill,stroke:old.circleStroke,strokeWidth:old.circleStrokeWidth},{fill:circleStyle.fill,stroke:circleStyle.stroke,strokeWidth:circleStyle.strokeWidth}],{duration:Math.min(700,duration),easing:'ease-out'});
    }
    const readTranslate=value=>{if(!value||value==='none')return {x:0,y:0};const parts=value.trim().split(/\s+/).map(part=>Number.parseFloat(part)||0);return {x:parts[0]||0,y:parts[1]||0};};
    const oldTranslate=readTranslate(old.translate),targetTranslate=readTranslate(nextStyle.translate);
    const layoutDx=(old.rect.left-oldTranslate.x)-(rect.left-targetTranslate.x);
    const layoutDy=(old.rect.top-oldTranslate.y)-(rect.top-targetTranslate.y);
    const sameLayout=Math.abs(layoutDx)<=6&&Math.abs(layoutDy)<=6;
    const translateChanged=Math.abs(oldTranslate.x-targetTranslate.x)>1||Math.abs(oldTranslate.y-targetTranslate.y)>1;
    const focusOnlyShift=!isMazeCell&&sameLayout&&((stateChanged&&wasFocused!==focusedNow)||translateChanged);
    const startX=targetTranslate.x+dx,startY=targetTranslate.y+dy,endX=targetTranslate.x,endY=targetTranslate.y;
    if(currentLesson==='scope'&&element.matches('.scope-value-token.is-expired')&&!old.element.matches('.scope-value-token.is-expired')){
      element.animate([{opacity:1,translate:'0px 0px'},{opacity:.38,translate:'0px -3px'}],{duration:380,easing:'ease-out'});
    }
    if(focusOnlyShift){
      const focusDuration=focusedNow?Math.min(660,Math.max(500,duration*.82)):460;
      element.animate([
        {translate:`${startX}px ${startY}px`,offset:0},
        {translate:`${endX}px ${endY}px`,offset:1}
      ],{duration:focusDuration,easing:focusedNow?'cubic-bezier(.2,.62,.28,1)':'cubic-bezier(.3,0,.7,1)'});
    }
    if((Math.abs(layoutDx)>1||Math.abs(layoutDy)>1)&&!focusOnlyShift&&!isMazeCell){
      if(kind==='condition'&&element.matches('.branch-token')){
        const moveDuration=frame.scene?.phase==='route-mid'?760:640;
        element.animate([{translate:`${startX}px ${startY}px`},{translate:`${endX}px ${endY}px`}],{duration:moveDuration,easing:'cubic-bezier(.34,.05,.2,1)'});
      }else if(currentLesson==='precedence'&&element.matches('.precedence-motion-token')){
        const lift=Math.max(4,Math.min(10,Math.hypot(layoutDx,layoutDy)*.035));
        element.animate([{translate:`${startX}px ${startY}px`,offset:0},{translate:`${(startX+endX)*.5}px ${(startY+endY)*.5-lift}px`,offset:.52},{translate:`${endX}px ${endY}px`,offset:1}],{duration:Math.max(580,Math.min(800,duration*.76)),easing:'cubic-bezier(.32,.04,.22,1)'});
      }else if(currentLesson==='scope'&&element.matches('.scope-visible-name')){
        element.animate([{translate:`${startX}px ${startY}px`},{translate:`${endX}px ${endY}px`}],{duration:Math.max(420,Math.min(540,duration*.54)),easing:'cubic-bezier(.4,0,.2,1)'});
      }else if(currentLesson==='scope'&&element.matches('.scope-motion-token')){
        const lift=Math.max(5,Math.min(12,Math.hypot(layoutDx,layoutDy)*.045));
        element.animate([{translate:`${startX}px ${startY}px`,offset:0},{translate:`${(startX+endX)*.5}px ${(startY+endY)*.5-lift}px`,offset:.55},{translate:`${endX}px ${endY}px`,offset:1}],{duration:Math.max(540,Math.min(740,duration*.72)),easing:'cubic-bezier(.27,.05,.22,1)'});
      }else if(currentLesson==='base-summary'&&element.matches('.summary-motion-token')){
        const lift=Math.max(8,Math.min(15,Math.hypot(layoutDx,layoutDy)*.075));
        element.animate([{translate:`${startX}px ${startY}px`,offset:0},{translate:`${(startX+endX)*.5}px ${(startY+endY)*.5-lift}px`,offset:.52},{translate:`${endX}px ${endY}px`,offset:1}],{duration:Math.max(560,Math.min(740,duration*.72)),easing:'cubic-bezier(.3,.04,.2,1)'});
      }else if((currentLesson==='switch-case'&&element.matches('.new-switch-motion-token'))||(currentLesson==='do-while'&&element.matches('.new-do-while-motion-token'))){
        const lift=Math.max(12,Math.min(28,Math.hypot(dx,dy)*.14));
        element.animate([
          {translate:`${startX}px ${startY}px`,offset:0},
          {translate:`${(startX+endX)*.5}px ${(startY+endY)*.5-lift}px`,offset:.52},
          {translate:`${endX}px ${endY}px`,offset:1}
        ],{duration:Math.max(580,Math.min(820,duration)),easing:'cubic-bezier(.34,.05,.2,1)'});
      }else if(currentLesson==='variables'&&element.matches('.typed-memory-token')){
        const lift=Math.min(6,Math.max(2,Math.abs(dy)*.035));
        element.animate([
          {translate:`${startX}px ${startY}px`,offset:0},
          {translate:`${(startX+endX)*.5}px ${(startY+endY)*.5-lift}px`,offset:.52},
          {translate:`${endX}px ${endY}px`,offset:1}
        ],{duration:Math.max(560,Math.min(780,duration)),easing:'cubic-bezier(.28,.04,.22,1)'});
      }else if(currentLesson==='casts'&&element.matches('.cast-token')){
        const lift=Math.max(6,Math.min(13,Math.hypot(dx,dy)*.07));
        element.animate([{translate:`${startX}px ${startY}px`,offset:0},{translate:`${(startX+endX)*.5}px ${(startY+endY)*.5-lift}px`,offset:.52},{translate:`${endX}px ${endY}px`,offset:1}],{duration:Math.max(560,Math.min(780,duration*.74)),easing:'cubic-bezier(.31,.04,.22,1)'});
      }else if(currentLesson==='edit-distance'&&element.matches('.new-edit-distance-motion-token')){
        element.animate([
          {translate:`${startX}px ${startY}px`,offset:0},
          {translate:`${endX}px ${endY}px`,offset:1}
        ],{duration:Math.max(400,Math.min(640,duration*.7)),easing:'cubic-bezier(.22,.68,.28,1)'});
      }else if(element.matches('.new-lesson-motion-token')){
        const lift=Math.max(8,Math.min(20,Math.hypot(dx,dy)*.11));
        element.animate([
          {translate:`${startX}px ${startY}px`,offset:0},
          {translate:`${(startX+endX)*.5}px ${(startY+endY)*.5-lift}px`,offset:.52},
          {translate:`${endX}px ${endY}px`,offset:1}
        ],{duration:Math.max(520,Math.min(760,duration)),easing:'cubic-bezier(.34,.05,.2,1)'});
      }else if(kind==='insertion'&&element.matches('.held-sort-key')&&old.element.matches('.sort-bar')){
        animateSortTokenMorph(old.element,element,old.rect,rect,'take',old);
      }else if(kind==='insertion'&&element.matches('.sort-bar')&&old.element.matches('.held-sort-key')){
        animateSortTokenMorph(old.element,element,old.rect,rect,'place',old);
      }else if(kind==='insertion'&&element.matches('.sort-bar')&&old.element.matches('.sort-bar')&&Math.abs(dx)>1){
        const baseMoveDuration=Math.max(360,Math.min(980,(Number(playbackDelay)||1250)*.58));
        const remainingDistance=Math.hypot(dx,dy),travelFraction=Math.min(1,remainingDistance/Math.max(1,rect.width));
        const moveDuration=Math.max(140,Math.round(baseMoveDuration*travelFraction));
        const lift=Math.max(3,Math.min(5,rect.height*.028));
        element.animate([
          {translate:`${startX}px ${startY}px`,offset:0},
          {translate:`${startX}px ${startY-lift}px`,offset:.16},
          {translate:`${endX}px ${endY-lift}px`,offset:.78},
          {translate:`${endX}px ${endY}px`,offset:1}
        ],{duration:moveDuration,easing:'cubic-bezier(.34,.05,.25,1)'});
      }else if(['bubble','selection'].includes(kind)&&element.matches('.sort-bar')&&frame.phase==='swap'){
        const lift=Math.max(4,Math.min(7,rect.height*.035));
        element.animate([{translate:`${startX}px ${startY}px`,offset:0},{translate:`${startX}px ${startY-lift}px`,offset:.2},{translate:`${endX}px ${endY-lift}px`,offset:.78},{translate:`${endX}px ${endY}px`,offset:1}],{duration:Math.max(1120,duration),easing:'cubic-bezier(.42,0,.22,1)'});
      }else if(kind==='hanoi'&&element.matches('.hanoi-disk')){
        const move=frame.scene?.move,diskId=Number(element.dataset.diskId),targetPeg=Number(element.dataset.pegIndex);
        const isTransported=Array.isArray(move)&&diskId===Number(move[0])&&old.element.matches('.hanoi-disk')&&old.pegIndex===Number(move[1])&&targetPeg===Number(move[2]);
        if(isTransported){
          const scene=root.querySelector('.hanoi-scene'),rods=[...(scene?.querySelectorAll('.hanoi-peg')||[])];
          const rodTop=rods.length?Math.min(...rods.map(rod=>rod.getBoundingClientRect().top)):rect.top-100;
          const clearanceTop=rodTop-(rect.height||28)-8;
          const liftY=clearanceTop-(rect.top-targetTranslate.y);
          const moveDuration=Math.max(1900,Math.min(3100,(Number(playbackDelay)||1250)*1.6));
          element.style.zIndex='20';
          element.animate([
            {translate:startX+'px '+startY+'px',offset:0},
            {translate:startX+'px '+liftY+'px',offset:.27},
            {translate:endX+'px '+liftY+'px',offset:.76},
            {translate:endX+'px '+endY+'px',offset:1}
          ],{duration:moveDuration,easing:'cubic-bezier(.42,0,.22,1)'}).onfinish=()=>{element.style.zIndex='';};
        }else{
          const settleDuration=Math.max(260,Math.min(480,duration*.55));
          element.animate([{translate:startX+'px '+startY+'px'},{translate:endX+'px '+endY+'px'}],{duration:settleDuration,easing:'cubic-bezier(.2,.68,.28,1)'});
        }
      }else{
        const moveDuration=element.matches('.sort-bar,.binary-mid-pointer,.binary-boundary')?Math.max(620,duration):Math.min(680,duration);
        element.animate([{translate:`${startX}px ${startY}px`},{translate:`${endX}px ${endY}px`}],{duration:moveDuration,easing:'cubic-bezier(.22,.75,.28,1)'});
      }
    }
    const style=nextStyle;
    if(stateChanged&&(old.background!==style.backgroundColor||old.border!==style.borderColor||old.color!==style.color))element.animate([{backgroundColor:old.background,borderColor:old.border,color:old.color},{backgroundColor:style.backgroundColor,borderColor:style.borderColor,color:style.color}],{duration:Math.min(460,duration),easing:'ease-out'});
    if(stateChanged&&old.opacity!==style.opacity)element.animate([{opacity:old.opacity},{opacity:style.opacity}],{duration:Math.min(520,duration),easing:'ease-in-out'});
    if(stateChanged&&old.transform!==style.transform&&element.matches('.graph-node,.tree-node,.memory-cell,.branch-diamond,.student-object,.dp-item'))element.animate([{transform:old.transform},{transform:style.transform}],{duration:360,easing:'cubic-bezier(.2,.72,.25,1)'});
    if(stateChanged&&old.stroke!==style.stroke)element.animate([{stroke:old.stroke},{stroke:style.stroke}],{duration:Math.min(kind==='condition'?620:480,duration+180),easing:'ease-out'});
  });
  if(kind==='numberLab'&&frame.scene?.phase==='trial'&&Number.isInteger(frame.scene.active)){
    const old=previousByKey.get(`numberLab:divisor:${frame.scene.active}:0`);
    if(old)animatePrimeDivisorTest(root,old,frame.scene.active,frame.scene.remainder,Math.max(1100,Math.min(1400,(Number(playbackDelay)||1250)*1.05)));
  }
}

function keepHanoiCurrentCallVisible(root){
  const list=root.querySelector('.hanoi-call-stack-list'),active=list?.querySelector('.hanoi-call-frame.is-active');
  if(!list||!active)return;
  requestAnimationFrame(()=>{
    if(!list.isConnected||!active.isConnected)return;
    const listRect=list.getBoundingClientRect(),activeRect=active.getBoundingClientRect(),horizontal=getComputedStyle(list).flexDirection==='row',inset=4;
    if(horizontal){
      if(activeRect.right>listRect.right-inset)list.scrollLeft+=activeRect.right-(listRect.right-inset);
      else if(activeRect.left<listRect.left+inset)list.scrollLeft-=listRect.left+inset-activeRect.left;
    }else{
      if(activeRect.bottom>listRect.bottom-inset)list.scrollTop+=activeRect.bottom-(listRect.bottom-inset);
      else if(activeRect.top<listRect.top+inset)list.scrollTop-=listRect.top+inset-activeRect.top;
    }
  });
}
