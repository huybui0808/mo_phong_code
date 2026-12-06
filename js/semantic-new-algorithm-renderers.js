/* Dedicated scenes for the added string, graph, and DP lessons. */
function renderNewStringAlgorithmScene(id,frame){
  const s=frame.scene?.stringAlgorithmView;if(!s)return null;
  if(id==='anagram'){
    if(s.type!=='anagram')return null;
    const keys=[...new Set([...(s.first||''),...(s.second||'')])].sort();
    const isCounting=['count-first','subtract-second'].includes(s.phase);
    const currentOperation=isCounting?{string:s.activeString,index:s.index,key:s.currentKey,label:(s.phase==='count-first'?'+':'−')+s.currentKey}:null;
    const operationAt=(name,index)=>{
      const value=name==='first'?s.first:s.second;
      return index>=0&&index<value.length?{string:name,index,key:value[index],label:(name==='first'?'+':'−')+value[index]}:null;
    };
    const nextOperation=s.phase==='initialize'?operationAt('first',0):
      s.phase==='count-first'?(s.index+1<s.first.length?operationAt('first',s.index+1):operationAt('second',0)):
      s.phase==='subtract-second'?(s.index+1<s.second.length?operationAt('second',s.index+1):null):null;
    const deltaToken=(operation,source=false)=>'<span class="new-anagram-delta-token new-lesson-motion-token '+(operation.string==='first'?'is-addition':'is-subtraction')+(source?' is-source':'')+'" data-motion-id="anagram-delta-'+operation.string+'-'+operation.index+'"'+(source?' aria-hidden="true"':'')+'>'+escapeHtml(operation.label)+'</span>';
    const row=(name,value)=>'<div class="new-anagram-row"><b class="new-anagram-row-label">'+(name==='first'?'CHUỖI A':'CHUỖI B')+'</b><div class="new-anagram-char-rail">'+Array.from(value).map((character,index)=>{
      const active=s.activeString===name&&s.index===index;
      return '<div class="new-anagram-char '+(active?'is-active':'')+'"><small>'+name+'['+index+']</small><b>'+escapeHtml(character)+'</b>'+
        (active?'<span class="new-string-scanner new-lesson-motion-token" data-motion-id="scanner" aria-label="Đang xử lý ký tự">▼</span>':'')+
        (nextOperation?.string===name&&nextOperation.index===index?deltaToken(nextOperation,true):'')+'</div>';
    }).join('')+'</div></div>';
    const balances=keys.map(key=>'<div class="new-anagram-balance '+((currentOperation?.key===key)?'is-active':'')+'"><small>balance['+escapeHtml(key)+']</small><span class="new-anagram-delta-slot">'+(currentOperation?.key===key?deltaToken(currentOperation):'')+'</span><b>'+escapeHtml(s.balance[key]??0)+'</b></div>').join('');
    const result=s.same===null?'Đang cộng và trừ tần suất':s.same?'Mọi số dư bằng 0 · là anagram':'Có số dư khác 0 · không phải anagram';
    const resultSource=s.phase==='compare'&&s.same!==null?'<span class="new-anagram-value-token new-lesson-motion-token is-source" data-motion-id="anagram-result-output" aria-hidden="true">'+escapeHtml(s.same?'true':'false')+'</span>':'';
    const output=s.output===null?'<span>chưa in</span>':'<b class="new-anagram-value-token new-lesson-motion-token" data-motion-id="anagram-result-output">'+escapeHtml(s.output)+'</b><small class="new-anagram-newline">\\n</small>';
    const returnSource=s.phase==='output'?'<span class="new-anagram-flow-token new-lesson-motion-token is-source" data-motion-id="anagram-return-flow" aria-hidden="true">↗</span>':'';
    const returnTarget=s.phase==='done'?'<span class="new-anagram-flow-token new-lesson-motion-token" data-motion-id="anagram-return-flow">↗</span>':'';
    const resultText=escapeHtml(result)+resultSource;
    return '<div class="semantic-model-scene new-lesson-scene new-anagram-scene"><header class="semantic-model-heading"><span>CHUỖI · SO SÁNH TẦN SUẤT</span><b>'+escapeHtml(frame.label)+'</b></header>'+
      '<div class="new-anagram-strings">'+row('first',s.first)+row('second',s.second)+'</div><div class="new-anagram-balances"><small>SỐ DƯ CỦA CÁC KÝ TỰ TRONG MẪU</small><div>'+balances+'</div></div>'+
      '<div class="new-anagram-status '+(s.same===true?'is-match':s.same===false?'is-mismatch':'')+'">'+resultText+'</div>'+
      '<div class="new-anagram-sinks"><div class="new-algorithm-output"><small>STDOUT</small><div>'+output+'<span class="new-anagram-flow-slot">'+returnSource+'</span></div></div>'+
      '<div class="new-anagram-return '+(s.phase==='done'?'is-active':'')+'"><div><small>MAIN</small><b>return 0</b></div><span class="new-anagram-flow-slot">'+returnTarget+'</span></div></div></div>';
  }
  if(id==='substring-search'){
    if(s.type!=='substring-search')return null;
    const isWindow=index=>index>=s.start&&index<s.start+s.pattern.length;
    const isComparing=['mismatch','compare'].includes(s.phase);
    const textCells=Array.from(s.text).map((character,index)=>{
      const active=isComparing&&index===s.start+s.j;
      const found=s.found>=0&&index>=s.found&&index<s.found+s.pattern.length;
      return '<div class="new-substring-cell '+(isWindow(index)?'is-window ':'')+(active?'is-active ':'')+(found?'is-found ':'')+(s.phase==='mismatch'&&active?'is-mismatch':'')+'"><small>text['+index+']</small><b>'+escapeHtml(character)+'</b>'+
        (active?'<span class="new-string-scanner new-lesson-motion-token" data-motion-id="text-scan" aria-label="Ký tự văn bản đang xét">▼</span>':'')+'</div>';
    }).join('');
    const patternCells=Array.from(s.pattern).map((character,index)=>{
      const active=isComparing&&index===s.j;
      return '<div class="new-substring-cell new-substring-pattern-cell '+(active?'is-active':'')+'" data-pattern-index="'+index+'" style="grid-column:'+(s.start+index+1)+'"><small>pat['+index+']</small><b>'+escapeHtml(character)+'</b>'+
        (active?'<span class="new-string-scanner new-lesson-motion-token" data-motion-id="pattern-scan" aria-label="Ký tự mẫu đang xét">▼</span>':'')+'</div>';
    }).join('');
    const outputSource=s.phase==='found'&&s.found>=0?'<span class="new-substring-value-token new-lesson-motion-token is-source" data-motion-id="substring-found-output" aria-hidden="true">'+escapeHtml(s.found)+'</span>':'';
    const output=s.output===null?'<span>chưa in</span>':'<b class="new-substring-value-token new-lesson-motion-token" data-motion-id="substring-found-output">'+escapeHtml(s.output)+'</b>';
    const returnSource=s.phase==='output'?'<span class="new-substring-return-token new-lesson-motion-token is-source" data-motion-id="substring-return-flow" aria-hidden="true">↗</span>':'';
    const returnTarget=s.phase==='done'?'<span class="new-substring-return-token new-lesson-motion-token" data-motion-id="substring-return-flow" aria-label="Luồng đã tới return 0">↗</span>':'';
    const cursorLabel=s.phase==='compare'?'vừa so j = ':s.phase==='mismatch'?'đang so j = ':'j = ';
    const note=s.phase==='mismatch'?'Ký tự khác · bỏ cửa sổ này':s.phase==='not-found'?s.j+' != '+s.pattern.length+' · chưa đủ pattern':s.phase==='advance'?'Cửa sổ trượt sang phải':s.phase==='compare'?'Ký tự khớp · j vừa tăng':s.phase==='found'?'Đủ ký tự · giữ chỉ số đầu tiên':s.phase==='output'?'cout đưa found ra stdout':s.phase==='done'?'main đã kết thúc':'Tìm từ trái sang phải';
    return '<div class="semantic-model-scene new-lesson-scene new-substring-scene"><header class="semantic-model-heading"><span>CHUỖI · TÌM CHUỖI CON</span><b>'+escapeHtml(frame.label)+'</b></header>'+
      '<div class="new-substring-rail"><b class="new-substring-rail-label">TEXT</b><div style="--text-size:'+s.text.length+'">'+textCells+'</div></div>'+
      '<div class="new-substring-rail"><b class="new-substring-rail-label">PATTERN</b><div style="--text-size:'+s.text.length+'">'+patternCells+'</div></div>'+
      '<div class="new-substring-progress"><span>start = '+escapeHtml(s.start)+'</span><span>'+escapeHtml(cursorLabel)+escapeHtml(s.j)+'</span><b>'+escapeHtml(note)+'</b></div>'+
      '<div class="new-substring-sinks"><div class="new-substring-found-register"><small>FOUND</small><b>'+escapeHtml(s.found)+outputSource+'</b></div><span class="new-substring-transfer-label">cout &lt;&lt; found</span>'+
      '<div class="new-algorithm-output"><small>STDOUT</small><div class="new-substring-output-line">'+output+'<span class="new-substring-exit-source-slot">'+returnSource+'</span></div></div></div>'+
      '<div class="new-substring-return '+(s.phase==='done'?'is-active':'')+'"><div><small>MAIN</small><b>return 0</b></div><span class="new-substring-return-slot">'+returnTarget+'</span></div></div>';
  }
  if(id!=='char-frequency'||s.type!=='char-frequency')return null;
  const scanned=s.phase==='initialize'?new Set():s.index===null?new Set(s.matches):new Set([...s.matches.filter(index=>index<s.index),...(s.phase==='match'&&s.matches.includes(s.index)?[s.index]:[])]);
  const cells=Array.from(s.text).map((value,index)=>{
    const active=index===s.index,matched=scanned.has(index);
    return '<div class="new-char-cell '+(active?'is-active ':'')+(matched?'is-matched':'')+'" data-char-index="'+index+'"><small>text['+index+']</small><b>'+escapeHtml(value)+'</b>'+
      (active?'<span class="new-string-scanner new-lesson-motion-token" data-motion-id="scanner" aria-label="Đang xét ký tự">▼</span>':'')+'</div>';
  }).join('');
  const outputMotionId='char-frequency-count-output';
  const countSource=s.phase==='match'&&s.index===s.text.length-1&&s.matches.includes(s.index)?'<span class="new-char-count-token new-lesson-motion-token is-source" data-motion-id="'+outputMotionId+'" aria-hidden="true">'+escapeHtml(s.count)+'</span>':'';
  const countRegister='<span class="new-char-count-register"><b>'+escapeHtml(s.count)+'</b>'+countSource+'</span>';
  const output=s.output===null?'<span>chưa in</span>':'<b class="new-char-count-token new-lesson-motion-token" data-motion-id="'+outputMotionId+'">'+escapeHtml(s.output)+'</b><small>\n</small>';
  return '<div class="semantic-model-scene new-lesson-scene new-char-frequency-scene"><header class="semantic-model-heading"><span>CHUỖI · ĐẾM KÝ TỰ</span><b>'+escapeHtml(frame.label)+'</b></header>'+
    '<div class="new-string-target"><small>KÝ TỰ CẦN ĐẾM</small><b>'+escapeHtml(s.target)+'</b></div>'+
    '<div class="new-char-rail" aria-label="Các ký tự trong chuỗi">'+cells+'</div>'+
    '<div class="new-char-status"><div class="new-char-counter '+(s.phase==='match'?'is-changing':'')+'"><small>count</small>'+countRegister+'</div><span>'+
      (s.phase==='initialize'?'Bắt đầu từ 0':s.phase==='match'?'Trùng ký tự · tăng count':s.phase==='skip'?'Không trùng · giữ count':s.phase==='output'||s.phase==='done'?'Đã duyệt hết chuỗi':'')+'</span></div>'+
    '<div class="new-algorithm-output"><small>STDOUT</small><div>'+output+'</div></div></div>';
}

function renderNewGraphAlgorithmScene(id,frame){
  const view=frame.scene?.graphAlgorithmView;if(!view)return null;
  const directed=id==='topological-sort',topological=directed&&view.type==='topological-sort',positions=directed
    ?{A:[70,26],B:[70,102],C:[220,26],D:[220,102],E:[370,64]}
    :view.stage==='kruskal'
    ?{A:[70,34],B:[370,34],C:[70,104],D:[370,104]}
      :{A:[220,76],B:[70,34],C:[370,34],D:[370,104],E:[70,104]};
  const selected=(view.candidate&&view.stage!=='kruskal')?view.candidate:null;
  const parentEdges=!directed&&view.stage!=='kruskal'?(view.nodes||[]).flatMap((name,index)=>{
    const parent=view.parent?.[index];
    return parent===undefined||parent===index?[]:[{u:name,v:String.fromCharCode(65+parent),status:'accepted',weight:null,parent:true}];
  }):[];
  const edges=directed?(view.edges||[]):view.stage==='kruskal'?(view.edges||[]):[...parentEdges,...(selected?[selected]:[])];
  const activeNames=new Set();
  if(view.active&&String(view.active).includes('—'))String(view.active).split('—').forEach(name=>activeNames.add(name));
  else if(view.active)activeNames.add(String(view.active));
  if(view.candidate){activeNames.add(view.candidate.u);activeNames.add(view.candidate.v);}
  const orderedNames=new Set(view.order||[]),queuedNames=new Set(view.queue||[]);
  const edgeMarkup=edges.map((edge,index)=>{
    const [x1,y1]=positions[edge.u]||[0,0],[x2,y2]=positions[edge.v]||[0,0];
    const dx=x2-x1,dy=y2-y1,length=Math.hypot(dx,dy),inset=directed||edge.parent?21:0;
    const ux=length?dx/length:0,uy=length?dy/length:0;
    const formatCoord=value=>Number.isInteger(value)?String(value):value.toFixed(1);
    const lineX1=formatCoord(x1+ux*inset),lineY1=formatCoord(y1+uy*inset);
    const lineX2=formatCoord(x2-ux*inset),lineY2=formatCoord(y2-uy*inset);
    const current=view.activeEdge&&view.activeEdge.u===edge.u&&view.activeEdge.v===edge.v;
    const status=current&&view.phase==='reject'?'rejected':edge.status||'pending';
    const edgeKey=[edge.u,edge.v].sort().join('');
    const motionId=directed?`topo-edge-${edgeKey}`:view.stage==='kruskal'?`kruskal-edge-${edgeKey}`:edge.parent?`dsu-parent-${edge.u}`:edge.linkChild?`dsu-parent-${edge.linkChild}`:`dsu-edge-${edgeKey}`;
    const markerId=directed?current?'topo-arrow-current':status==='processed'?'topo-arrow-processed':'topo-arrow-pending':edge.parent?'dsu-parent-arrow':'';
    const marker=markerId?`url(#${markerId})`:'';
    const label=edge.weight===null||edge.weight===undefined?'':`<text x="${(x1+x2)/2}" y="${(y1+y2)/2-7}" text-anchor="middle" class="new-graph-edge-label">${escapeHtml(edge.weight)}</text>`;
    const deltaSource=topological&&view.nextEdge?.u===edge.u&&view.nextEdge?.v===edge.v
      ?`<foreignObject x="${(x1+x2)/2-15}" y="${(y1+y2)/2-10}" width="30" height="20"><span xmlns="http://www.w3.org/1999/xhtml" class="new-topo-delta-token new-lesson-motion-token is-source" data-motion-id="topo-delta-${edgeKey}" aria-hidden="true"><b class="new-topo-delta-receipt">−1</b></span></foreignObject>`
      :'';
    return `<g class="new-graph-edge-group is-${escapeHtml(status)} ${current?'is-current':''}" data-edge="${escapeHtml(edgeKey)}"><line class="new-lesson-motion-token" data-motion-id="${motionId}" x1="${lineX1}" y1="${lineY1}" x2="${lineX2}" y2="${lineY2}" marker-end="${marker}" />${label}${deltaSource}</g>`;
  }).join('');
  const nodeMarkup=(view.nodes||[]).map(name=>{
    const [x,y]=positions[name]||[0,0],active=activeNames.has(name),ordered=topological&&orderedNames.has(name),root=view.parent?view.parent[(name.charCodeAt(0)-65)]:null;
    const parentLabelY=view.stage==='kruskal'&&y<70?y-24:y+30;
    return `<g class="new-graph-node ${active?'is-active':''} ${ordered?'is-ordered':''}" data-node="${escapeHtml(name)}"><circle cx="${x}" cy="${y}" r="19" /><text x="${x}" y="${y+5}" text-anchor="middle">${escapeHtml(name)}</text>${view.parent?`<text class="new-graph-node-root" x="${x}" y="${parentLabelY}" text-anchor="middle">parent ${String.fromCharCode(65+root)}</text>`:''}</g>`;
  }).join('');
  const viewBox=directed?'0 0 440 132':'0 0 440 140';
  const svg=`<svg class="new-graph-svg ${directed?'is-directed':''}" viewBox="${viewBox}" role="img" aria-label="${directed?'Đồ thị có hướng và indegree':view.stage==='kruskal'?'Đồ thị trọng số và các cạnh cây khung':'Cây parent DSU và cạnh đang xét'}"><defs><marker id="topo-arrow-pending" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path fill="#65718a" d="M 0 0 L 10 5 L 0 10 z" /></marker><marker id="topo-arrow-processed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path fill="#258263" d="M 0 0 L 10 5 L 0 10 z" /></marker><marker id="topo-arrow-current" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path fill="#c17c10" d="M 0 0 L 10 5 L 0 10 z" /></marker><marker id="dsu-parent-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path fill="#258263" d="M 0 0 L 10 5 L 0 10 z" /></marker></defs><g class="new-graph-edges">${edgeMarkup}</g>${nodeMarkup}</svg>`;
  const details=view.type==='kruskal-dsu'
    ?`<div class="new-graph-state-row"><small>PARENT</small>${(view.nodes||[]).map((name,index)=>`<span class="${activeNames.has(name)?'is-active':''}"><b>${name}</b><i>→ ${String.fromCharCode(65+(view.parent[index]??index))}</i><em>rank ${view.ranks[index]??0}</em></span>`).join('')}</div>`
    :`<div class="new-graph-state-row"><small>INDEGREE</small>${(view.nodes||[]).map((name,index)=>{
      const available=topological&&!orderedNames.has(name)&&!queuedNames.has(name),target=topological&&view.activeEdge?.v===name;
      const source=available?`<span class="new-topo-vertex-token new-lesson-motion-token is-source" data-motion-id="topo-vertex-${escapeHtml(name)}" aria-hidden="true">${escapeHtml(name)}</span>`:'';
      const activeDelta=topological&&view.phase==='decrement'&&view.activeEdge?.v===name;
      const deltaKey=activeDelta?[view.activeEdge.u,view.activeEdge.v].sort().join(''):'';
      const delta=activeDelta?`<span class="new-topo-delta-token new-lesson-motion-token" data-motion-id="topo-delta-${deltaKey}" aria-hidden="true"><b class="new-topo-delta-receipt">−1</b></span>`:'';
      return `<span class="${activeNames.has(name)?'is-active':''} ${available&&(view.indegree[index]??0)===0?'is-ready':''} ${target?'is-target':''}"><b>${escapeHtml(name)}</b><i>${view.indegree[index]??0}${source}${delta}</i></span>`;
    }).join('')}</div>`;
  const queue=view.queue?`<div class="new-graph-queue"><small>QUEUE</small><div>${view.queue.length?view.queue.map((name,index)=>`<span class="${index===0?'is-front':''} ${topological?'new-topo-vertex-token new-lesson-motion-token':''}" ${topological?`data-motion-id="topo-vertex-${escapeHtml(name)}"`:''}>${escapeHtml(name)}</span>`).join(''):'<i>rỗng</i>'}</div></div>`:'';
  const order=view.order?`<div class="new-graph-order"><small>THỨ TỰ</small><div>${view.order.length?view.order.map((name,index)=>`<span class="${topological?'new-topo-vertex-token new-lesson-motion-token':''}" ${topological?`data-motion-id="topo-vertex-${escapeHtml(name)}"`:''}>${escapeHtml(name)}</span>`).join(''):'<i>chưa có</i>'}${topological&&view.output==null&&view.order.length===5?'<span class="new-topo-output-token new-lesson-motion-token is-source" data-motion-id="topo-output-value" aria-hidden="true">ABCDE</span>':''}</div></div>`:'';
  const accepted=view.accepted?.length?view.accepted.map(edge=>`${edge.u}${edge.v}`).join(' · '):'';
  const isKruskal=view.type==='kruskal-dsu'&&view.stage==='kruskal';
  const currentEdge=isKruskal&&view.candidate?view.candidate:null;
  const currentEdgeKey=currentEdge?[currentEdge.u,currentEdge.v].sort().join(''):'';
  const candidateWeight=currentEdge&&Number.isFinite(currentEdge.weight)
    ?`<span class="new-graph-weight-token ${view.phase==='accept'&&currentEdge.status==='accepted'?'new-lesson-motion-token':''}" ${view.phase==='accept'&&currentEdge.status==='accepted'?`data-motion-id="kruskal-weight-${currentEdgeKey}"`:''}>${escapeHtml(currentEdge.weight)}</span>`
    :'<span class="new-graph-weight-placeholder">—</span>';
  const candidateCard=isKruskal?`<div class="new-graph-current-edge ${currentEdge?.status==='rejected'?'is-rejected':currentEdge?.status==='accepted'?'is-accepted':''}"><small>ĐANG XÉT</small><b>${currentEdge?`${escapeHtml(currentEdge.u)}${escapeHtml(currentEdge.v)}`:'—'}</b>${candidateWeight}</div>`:'';
  const acceptedChips=isKruskal&&(view.accepted||[]).length
    ?view.accepted.map(edge=>{
      const edgeKey=[edge.u,edge.v].sort().join('');
      return `<span class="new-graph-accepted-chip"><b>${escapeHtml(edge.u)}${escapeHtml(edge.v)}</b><i class="new-graph-weight-token new-lesson-motion-token" data-motion-id="kruskal-weight-${edgeKey}">${escapeHtml(edge.weight)}</i></span>`;
    }).join('')
    :'<span class="new-graph-empty-accepted">chưa có</span>';
  const totalSource=isKruskal&&view.phase==='break'
    ?`<b class="new-graph-motion-value new-lesson-motion-token" data-motion-id="kruskal-output-value">${escapeHtml(view.total??0)}</b>`
    :`<b class="new-graph-total-value">${escapeHtml(view.total??0)}</b>`;
  const total=isKruskal?`<div class="new-graph-total"><div class="new-graph-current-slot">${candidateCard}</div><div class="new-graph-selected-slot"><small>CẠNH ĐƯỢC CHỌN</small><div class="new-graph-accepted-list">${acceptedChips}</div></div><div class="new-graph-sum-slot"><small>TỔNG · CẠNH</small><span>${totalSource}<i>${escapeHtml(view.chosen??0)}/3</i></span></div></div>`:'';
  const outputValue=view.output===null||view.output===undefined
    ?'<span class="new-graph-output-placeholder">chưa in</span>'
    :isKruskal
      ?`<b class="new-graph-motion-value new-lesson-motion-token" data-motion-id="kruskal-output-value">${escapeHtml(view.output)}</b>`
      :topological
        ?`<b class="new-topo-output-token new-lesson-motion-token" data-motion-id="topo-output-value">${escapeHtml(view.output)}</b>`
        :`<b class="new-graph-motion-value">${escapeHtml(view.output)}</b>`;
  const returnSource=isKruskal&&view.phase==='output'
    ?'<span class="new-graph-return-token new-lesson-motion-token" data-motion-id="kruskal-return-flow" aria-hidden="true">↗</span>'
    :'';
  const returnTarget=isKruskal&&view.phase==='done'
    ?'<span class="new-graph-return-token new-lesson-motion-token" data-motion-id="kruskal-return-flow" aria-hidden="true">↗</span>'
    :'<span class="new-graph-return-placeholder" aria-hidden="true">·</span>';
  const topoReturnSource=topological&&view.phase==='output'
    ?'<span class="new-graph-return-token new-lesson-motion-token is-source" data-motion-id="topo-return-flow" aria-hidden="true">↗</span>'
    :'';
  const topoReturnTarget=topological&&view.phase==='done'
    ?'<span class="new-graph-return-token new-lesson-motion-token" data-motion-id="topo-return-flow" aria-label="Luồng đã tới return 0">↗</span>'
    :'<span class="new-graph-return-placeholder" aria-hidden="true">·</span>';
  const outputBlock=isKruskal
    ?`<div class="new-graph-execution-row"><div class="new-algorithm-output"><small>STDOUT</small><div>${outputValue}${returnSource}</div></div><div class="new-graph-main-return ${view.phase==='done'?'is-complete':''}"><small>MAIN</small><b>return 0</b>${returnTarget}</div></div>`
    :topological
      ?`<div class="new-graph-execution-row new-topo-execution-row"><div class="new-algorithm-output"><small>STDOUT</small><div>${outputValue}${topoReturnSource}</div></div><div class="new-graph-main-return ${view.phase==='done'?'is-complete':''}"><small>MAIN</small><b>return 0</b>${topoReturnTarget}</div></div>`
    :view.output===null||view.output===undefined?'':`<div class="new-algorithm-output"><small>STDOUT</small><div><b>${escapeHtml(view.output)}</b></div></div>`;
  const title=directed?'ĐỒ THỊ · KAHN / TOPOLOGICAL SORT':'DSU · UNION-BY-RANK / KRUSKAL';
  return `<div class="semantic-model-scene new-lesson-scene new-graph-algorithm-scene ${directed?'new-topological-scene':'new-kruskal-scene'}"><header class="semantic-model-heading"><span>${title}</span><b>${escapeHtml(frame.label)}</b></header><div class="new-graph-stage">${svg}</div>${details}${queue}${order}${total}<div class="new-graph-note">${escapeHtml(frame.summary||'')}</div>${outputBlock}</div>`;
}

function renderNewEditDistanceScene(frame){
  const view=frame.scene?.dpAlgorithmView;if(view?.type!=='edit-distance')return null;
  const completed=new Set((view.completed||[]).map(cell=>`${cell.row}:${cell.col}`)),trace=new Set((view.trace||[]).map(cell=>`${cell.row}:${cell.col}`));
  const active=view.active,cursor=view.cursor,header=`<tr><th>DP</th>${view.columns.map(label=>`<th>${escapeHtml(label)}</th>`).join('')}</tr>`;
  const rows=view.rows.map((label,row)=>`<tr><th>${escapeHtml(label)}</th>${view.columns.map((_,col)=>{
    const key=`${row}:${col}`,isActive=active?.row===row&&active?.col===col,isCursor=cursor?.row===row&&cursor?.col===col,hasValue=completed.has(key)||row===0&&col===0;
    return `<td class="${hasValue?'is-complete':''} ${isActive?'is-active':''} ${trace.has(key)?'is-trace':''}" ${isActive?'aria-current="step"':''}><span>${hasValue?escapeHtml(view.dp[row][col]):'·'}</span>${isCursor?'<i class="new-edit-distance-cursor new-edit-distance-motion-token" data-motion-id="edit-distance-cursor" aria-hidden="true">●</i>':''}</td>`;
  }).join('')}</tr>`).join('');
  const distancePending=view.distance===null||view.distance===undefined,
    distance=distancePending?'…':view.distance;
  const traceText=(view.trace||[]).length?(view.trace||[]).map(cell=>`(${cell.row},${cell.col})`).join(' → '):'chưa bắt đầu';
  const printed=view.output!==null&&view.output!==undefined&&['print','done'].includes(view.phase),
    resultValue=distancePending?'<span class="new-edit-value-placeholder" aria-label="Chưa tính distance">…</span>':printed?`<b class="new-edit-value-static">${escapeHtml(distance)}</b>`:`<b class="new-edit-distance-value-token new-edit-distance-motion-token" data-motion-id="edit-distance-output-value">${escapeHtml(distance)}</b>`,
    outputValue=printed?`<b class="new-edit-distance-value-token new-edit-distance-motion-token" data-motion-id="edit-distance-output-value">${escapeHtml(view.output)}</b>`:'<span class="new-edit-output-placeholder">chưa in</span>',
    returnSource=view.phase==='print'?'<span class="new-edit-return-token new-edit-distance-motion-token" data-motion-id="edit-distance-return-flow" aria-hidden="true">↗</span>':'',
    returnTarget=view.phase==='done'?'<span class="new-edit-return-token new-edit-distance-motion-token" data-motion-id="edit-distance-return-flow" aria-label="Luồng đã tới return 0">↗</span>':'<span class="new-edit-return-placeholder" aria-hidden="true">·</span>';
  return `<div class="semantic-model-scene new-lesson-scene new-edit-distance-scene"><header class="semantic-model-heading"><span>QUY HOẠCH ĐỘNG · LEVENSHTEIN</span><b>${escapeHtml(frame.label)}</b></header><div class="new-edit-strings"><span><small>CHUỖI GỐC</small><b>${escapeHtml(view.source)}</b></span><i>→</i><span><small>CHUỖI ĐÍCH</small><b>${escapeHtml(view.target)}</b></span></div><div class="new-edit-table-wrap"><table class="new-edit-table" aria-label="Bảng khoảng cách chỉnh sửa"><thead>${header}</thead><tbody>${rows}</tbody></table></div><div class="new-edit-equation">${escapeHtml(view.operation||'Mỗi ô lưu số thao tác tối thiểu đến hai tiền tố.')}</div><div class="new-edit-trace"><small>TRUY VẾT</small><b>${escapeHtml(traceText)}</b></div><div class="new-edit-execution-row"><div class="new-edit-result"><small>DISTANCE</small><div>${resultValue}</div></div><div class="new-algorithm-output"><small>STDOUT</small><div>${outputValue}<span class="new-edit-return-slot">${returnSource}</span></div></div><div class="new-edit-main-return ${view.phase==='done'?'is-complete':''}"><small>MAIN</small><b>return 0</b><span class="new-edit-return-slot">${returnTarget}</span></div></div></div>`;
}

function renderNewGraphScene(id,frame){
  const stringScene=renderNewStringAlgorithmScene(id,frame);
  if(stringScene)return stringScene;
  const graphScene=renderNewGraphAlgorithmScene(id,frame);
  if(graphScene)return graphScene;
  if(id==='edit-distance')return renderNewEditDistanceScene(frame);
  return null;
}
