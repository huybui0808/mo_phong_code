/* Shared semantic renderers for conceptLab lessons. Each renderer reads the
   lesson trace (active/confirmed/warning and lane values); model geometry is
   a small, explicit catalog so it cannot drift with DOM order. */
const semanticGraphCatalog={
  'graph-representation':{
    title:'Đồ thị vô hướng · 3 đỉnh',
    nodes:[{id:'A',x:190,y:125},{id:'B',x:440,y:125},{id:'C',x:315,y:315}],
    edges:[{id:'e1',from:'A',to:'B'},{id:'e2',from:'A',to:'C'},{id:'e3',from:'B',to:'C'}],
    note:'Một cạnh vô hướng được lưu hai chiều trong danh sách kề; ma trận kề đối xứng qua đường chéo.'
  },
  dfs:{
    title:'Đồ thị duyệt sâu',
    nodes:[{id:'A',x:190,y:120},{id:'B',x:390,y:120},{id:'C',x:190,y:315},{id:'D',x:390,y:315}],
    edges:[{id:'ab',from:'A',to:'B'},{id:'ac',from:'A',to:'C'},{id:'bd',from:'B',to:'D'},{id:'cd',from:'C',to:'D'}],
    note:'DFS đánh dấu đỉnh ngay khi đưa vào stack và đẩy láng giềng ngược thứ tự; thứ tự thăm là A → B → D → C. Cạnh C—D là cạnh chu trình nên không tạo lượt thăm lặp.'
  },
  'connected-components':{
    title:'Hai thành phần rời nhau',
    nodes:[{id:'A',x:150,y:145,group:'g1'},{id:'B',x:290,y:105,group:'g1'},{id:'C',x:290,y:245,group:'g1'},{id:'D',x:485,y:145,group:'g2'},{id:'E',x:625,y:145,group:'g2'}],
    edges:[{id:'ab',from:'A',to:'B'},{id:'ac',from:'A',to:'C'},{id:'bc',from:'B',to:'C'},{id:'de',from:'D',to:'E'}],
    note:'DFS/BFS từ A gom A, B, C; lượt kế bắt đầu ở D và gom D, E.'
  },
  dijkstra:{
    title:'Đồ thị có trọng số · nguồn A',
    nodes:[{id:'A',x:130,y:210,value:'0'},{id:'B',x:350,y:90,value:'∞'},{id:'C',x:350,y:330,value:'∞'},{id:'D',x:590,y:210,value:'∞'}],
    edges:[{id:'ab',from:'A',to:'B',weight:4},{id:'ac',from:'A',to:'C',weight:1},{id:'bd',from:'B',to:'D',weight:3},{id:'cd',from:'C',to:'D',weight:2}],
    note:'Nhãn cạnh là trọng số; con số trong nút là khoảng cách ngắn nhất tạm thời từ A.'
  },
  'mst-prim':{
    title:'Prim · mở rộng cây từ A',
    nodes:[{id:'A',x:130,y:210},{id:'B',x:350,y:90},{id:'C',x:350,y:330},{id:'D',x:590,y:210}],
    edges:[{id:'e1',from:'A',to:'B',weight:1},{id:'e2',from:'B',to:'C',weight:2},{id:'e3',from:'A',to:'C',weight:3},{id:'e4',from:'C',to:'D',weight:4}],
    note:'Mỗi lượt Prim lấy cạnh nhẹ nhất nối cây hiện tại tới một đỉnh chưa thăm; cạnh A–C bị bỏ vì hai đầu đã ở trong cây.'
  }
};

const semanticTreeCatalog={
  'bst-search':{
    title:'Cây tìm kiếm nhị phân',mainLane:'CÂY',
    nodes:[{id:'n8',x:380,y:82},{id:'n3',x:235,y:215},{id:'n10',x:525,y:215},{id:'n6',x:305,y:350}],
    edges:[{from:'n8',to:'n3'},{from:'n8',to:'n10'},{from:'n3',to:'n6'}]
  },
  'heap-priority':{
    title:'Max-heap · cây và mảng',mainLane:'HEAP',
    nodes:[{id:'root',x:380,y:105},{id:'left',x:245,y:300},{id:'right',x:515,y:300}],
    edges:[{from:'root',to:'left'},{from:'root',to:'right'}]
  }
};
const semanticBacktrackingModel={
  nodes:[
    {id:'root',x:450,y:70,label:'search(k)',sub:'bắt đầu'},
    {id:'a',x:245,y:200,label:'A',sub:'thử trước'},
    {id:'b',x:655,y:200,label:'B',sub:'thử sau'},
    {id:'dead',x:245,y:345,label:'ngõ cụt',sub:'gỡ A'},
    {id:'deeper',x:655,y:345,label:'search(k+1)',sub:'đi sâu'}
  ],
  edges:[{from:'root',to:'a'},{from:'root',to:'b'},{from:'a',to:'dead'},{from:'b',to:'deeper'}]
};

function semanticStateClass(id,active,confirmed,warning){
  const has=(items,value)=>items instanceof Set?items.has(value):items.includes(value);
  return has(active,id)?'is-active':has(warning,id)?'is-warning':has(confirmed,id)?'is-confirmed':'';
}

function renderSemanticGraphScene(id,frame){
  const model=semanticGraphCatalog[id];
  if(!model)return null;
  const scene=frame.scene||{},active=new Set(scene.active||[]),confirmed=new Set(scene.confirmed||[]),warning=new Set(scene.warning||[]);
  if(id==='connected-components'){
    for(const lane of scene.lanes||[]){
      if(!/^NHÓM/.test(lane.title))continue;
      for(const item of lane.items){
        const group=active.has(item.id)?active:confirmed.has(item.id)?confirmed:null;
        if(!group)continue;
        for(const match of String(item.value).matchAll(/\b[A-E]\b/g))group.add(match[0]);
      }
    }
  }
  const laneForValues=(scene.lanes||[]).find(lane=>lane.title==='ĐỈNH');
  const nodeValues=new Map((laneForValues?.items||[]).map(item=>[item.id,String(item.value).split('·').slice(1).join('·').trim()]));
  const nodes=new Map(model.nodes.map(node=>[node.id,node]));
  const edgeStatus=edge=>id==='dfs'?semanticStateClass(edge.id,active,confirmed,warning):
      (semanticStateClass(edge.id,active,confirmed,warning)||
      (active.has(edge.from)&&active.has(edge.to)?'is-active':confirmed.has(edge.from)&&confirmed.has(edge.to)?'is-confirmed':''));
  const edgeMarkup=model.edges.map(edge=>{
    const a=nodes.get(edge.from),b=nodes.get(edge.to),mx=(a.x+b.x)/2,my=(a.y+b.y)/2-12,status=edgeStatus(edge);
    return `<g class="semantic-graph-edge ${status}" data-edge-id="${escapeHtml(edge.id)}"><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>${edge.weight!==undefined?`<g class="semantic-edge-weight"><rect x="${mx-18}" y="${my-13}" width="36" height="25" rx="8"/><text x="${mx}" y="${my+5}" text-anchor="middle">${edge.weight}</text></g>`:''}</g>`;
  }).join('');
  const nodeMarkup=model.nodes.map(node=>{
    const status=semanticStateClass(node.id,active,confirmed,warning),group=node.group||'',value=nodeValues.get(node.id)||node.value||'';
    return `<g class="semantic-graph-node ${status} ${group==='g1'?'component-one':group==='g2'?'component-two':''}" data-node-id="${escapeHtml(node.id)}" transform="translate(${node.x} ${node.y})"><circle r="38"/><text class="node-id" y="${value?'-3':'6'}" text-anchor="middle">${escapeHtml(node.id)}</text>${value?`<text class="node-value" y="19" text-anchor="middle">${escapeHtml(value)}</text>`:''}</g>`;
  }).join('');
  const phoneComponentPositions=id==='connected-components'?new Map([['A',{x:50,y:200}],['B',{x:140,y:105}],['C',{x:140,y:275}],['D',{x:245,y:200}],['E',{x:335,y:200}]]):null;
  const phoneComponentEdges=phoneComponentPositions?model.edges.map(edge=>{
    const a=phoneComponentPositions.get(edge.from),b=phoneComponentPositions.get(edge.to),status=edgeStatus(edge);
    return `<g class="semantic-graph-edge ${status}" data-edge-id="${escapeHtml(edge.id)}"><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/></g>`;
  }).join(''):'';
  const phoneComponentNodes=phoneComponentPositions?model.nodes.map(node=>{
    const position=phoneComponentPositions.get(node.id),status=semanticStateClass(node.id,active,confirmed,warning),group=node.group||'';
    const value=nodeValues.get(node.id)||node.value||'';
    return `<g class="semantic-graph-node ${status} ${group==='g1'?'component-one':group==='g2'?'component-two':''}" data-node-id="${escapeHtml(node.id)}" transform="translate(${position.x} ${position.y})"><circle r="38"/><text class="node-id" y="${value?'-3':'6'}" text-anchor="middle">${escapeHtml(node.id)}</text>${value?`<text class="node-value" y="19" text-anchor="middle">${escapeHtml(value)}</text>`:''}</g>`;
  }).join(''):'';
  const compactDijkstraPositions=id==='dijkstra'?new Map([['A',{x:50,y:180}],['B',{x:180,y:90}],['C',{x:180,y:270}],['D',{x:310,y:180}]]):null;
  const compactDijkstraEdges=compactDijkstraPositions?model.edges.map(edge=>{
    const a=compactDijkstraPositions.get(edge.from),b=compactDijkstraPositions.get(edge.to),mx=(a.x+b.x)/2,my=(a.y+b.y)/2-12,status=edgeStatus(edge);
    return `<g class="semantic-graph-edge ${status}" data-edge-id="${escapeHtml(edge.id)}"><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>${edge.weight!==undefined?`<g class="semantic-edge-weight"><rect x="${mx-18}" y="${my-13}" width="36" height="25" rx="8"/><text x="${mx}" y="${my+5}" text-anchor="middle">${edge.weight}</text></g>`:''}</g>`;
  }).join(''):'';
  const compactDijkstraNodes=compactDijkstraPositions?model.nodes.map(node=>{
    const position=compactDijkstraPositions.get(node.id),status=semanticStateClass(node.id,active,confirmed,warning),value=nodeValues.get(node.id)||node.value||'';
    return `<g class="semantic-graph-node ${status}" data-node-id="${escapeHtml(node.id)}" transform="translate(${position.x} ${position.y})"><circle r="38"/><text class="node-id" y="${value?'-3':'6'}" text-anchor="middle">${escapeHtml(node.id)}</text>${value?`<text class="node-value" y="19" text-anchor="middle">${escapeHtml(value)}</text>`:''}</g>`;
  }).join(''):'';
  const compactPrimPositions=id==='mst-prim'?new Map([['A',{x:50,y:180}],['B',{x:180,y:90}],['C',{x:180,y:270}],['D',{x:310,y:180}]]):null;
  const compactPrimEdges=compactPrimPositions?model.edges.map(edge=>{
    const a=compactPrimPositions.get(edge.from),b=compactPrimPositions.get(edge.to),mx=(a.x+b.x)/2,my=(a.y+b.y)/2-12,status=edgeStatus(edge);
    return `<g class="semantic-graph-edge ${status}" data-edge-id="${escapeHtml(edge.id)}"><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>${edge.weight!==undefined?`<g class="semantic-edge-weight"><rect x="${mx-18}" y="${my-13}" width="36" height="25" rx="8"/><text x="${mx}" y="${my+5}" text-anchor="middle">${edge.weight}</text></g>`:''}</g>`;
  }).join(''):'';
  const compactPrimNodes=compactPrimPositions?model.nodes.map(node=>{
    const position=compactPrimPositions.get(node.id),status=semanticStateClass(node.id,active,confirmed,warning);
    return `<g class="semantic-graph-node ${status}" data-node-id="${escapeHtml(node.id)}" transform="translate(${position.x} ${position.y})"><circle r="38"/><text class="node-id" y="6" text-anchor="middle">${escapeHtml(node.id)}</text></g>`;
  }).join(''):'';
  const detailLanes=(scene.lanes||[]).filter(lane=>!['ĐỒ THỊ','ĐỈNH'].includes(lane.title)&&!(id==='graph-representation'&&['DANH SÁCH KỀ','MA TRẬN'].includes(lane.title)));
  const side=detailLanes.map(lane=>`<section class="semantic-detail-lane"><h4>${escapeHtml(lane.title)}</h4><div>${lane.items.map(item=>`<span class="semantic-detail-chip ${semanticStateClass(item.id,active,confirmed,warning)}">${escapeHtml(item.label&&item.label!==item.value?`${item.label}: `:'')}${escapeHtml(item.value)}</span>`).join('')}</div></section>`).join('');
  const representation=scene.representation||{adjacency:[],matrix:[]};
  const adjacency=representation.adjacency||[],adjacencyMarkup=adjacency.map((neighbors,index)=>`<span>${escapeHtml(model.nodes[index]?.id||String(index))} → ${neighbors.length?neighbors.map(neighbor=>escapeHtml(model.nodes[neighbor]?.id||String(neighbor))).join(', '):'∅'}</span>`).join('');
  const matrixRows=(representation.matrix||[]).map(row=>row.map(value=>value?'1':'0').join(' ')).join('<br>');
  const matrix= id==='graph-representation' ? `<div class="semantic-adjacency"><b>Danh sách kề</b>${adjacencyMarkup}<b>Ma trận kề</b><code>${matrixRows||'—'}</code></div>`:'';
  const graphSvg=id==='dfs'
    ?`<svg class="semantic-graph-wide" viewBox="0 0 760 420" role="img" aria-label="${escapeHtml(model.title)}">${edgeMarkup}${nodeMarkup}</svg><svg class="semantic-graph-tablet" viewBox="70 30 440 375" role="img" aria-label="${escapeHtml(model.title)}">${edgeMarkup}${nodeMarkup}</svg><svg class="semantic-graph-phone" viewBox="140 70 300 295" role="img" aria-label="${escapeHtml(model.title)}">${edgeMarkup}${nodeMarkup}</svg>`
    :id==='connected-components'
      ?`<svg class="semantic-graph-wide" viewBox="0 0 760 420" role="img" aria-label="${escapeHtml(model.title)}">${edgeMarkup}${nodeMarkup}</svg><svg class="semantic-graph-tablet" viewBox="90 35 595 280" role="img" aria-label="${escapeHtml(model.title)}">${edgeMarkup}${nodeMarkup}</svg><svg class="semantic-graph-phone" viewBox="0 0 390 380" role="img" aria-label="${escapeHtml(model.title)}">${phoneComponentEdges}${phoneComponentNodes}</svg>`
    :id==='dijkstra'
      ?`<svg class="semantic-graph-wide" viewBox="0 0 760 420" role="img" aria-label="${escapeHtml(model.title)}">${edgeMarkup}${nodeMarkup}</svg><svg class="semantic-graph-tablet" viewBox="0 0 360 360" role="img" aria-label="${escapeHtml(model.title)}">${compactDijkstraEdges}${compactDijkstraNodes}</svg><svg class="semantic-graph-phone" viewBox="0 0 360 360" role="img" aria-label="${escapeHtml(model.title)}">${compactDijkstraEdges}${compactDijkstraNodes}</svg>`
    :id==='mst-prim'
      ?`<svg class="semantic-graph-wide" viewBox="0 0 760 420" role="img" aria-label="${escapeHtml(model.title)}">${edgeMarkup}${nodeMarkup}</svg><svg class="semantic-graph-tablet" viewBox="0 0 360 360" role="img" aria-label="${escapeHtml(model.title)}">${compactPrimEdges}${compactPrimNodes}</svg><svg class="semantic-graph-phone" viewBox="0 0 360 360" role="img" aria-label="${escapeHtml(model.title)}">${compactPrimEdges}${compactPrimNodes}</svg>`
    :`<svg viewBox="0 0 760 420" role="img" aria-label="${escapeHtml(model.title)}">${edgeMarkup}${nodeMarkup}</svg>`;
  const graphModifier=id==='dfs'?'semantic-graph-dfs':id==='connected-components'?'semantic-graph-components':id==='dijkstra'?'semantic-graph-dijkstra':id==='mst-prim'?'semantic-graph-prim':'';
  return `<div class="semantic-model-scene semantic-graph-scene ${graphModifier}"><header class="semantic-model-heading"><span>MÔ HÌNH ĐỒ THỊ</span><b>${escapeHtml(model.title)}</b></header><div class="semantic-graph-layout"><div class="semantic-graph-canvas">${graphSvg}</div><aside class="semantic-graph-side">${side||'<p class="semantic-empty-state">Theo dõi các đỉnh và cạnh trong đồ thị.</p>'}${matrix}</aside></div></div>`;
}

function renderSemanticTreeScene(id,frame){
  if(id==='heap-priority'&&(frame.scene?.lanes||[]).some(lane=>lane.title.startsWith('MAX-HEAP')))return renderSemanticHeapScene(frame);
  const model=semanticTreeCatalog[id];
  if(!model)return null;
  const scene=frame.scene||{},active=scene.active||[],confirmed=scene.confirmed||[],warning=scene.warning||[];
  const mainLane=(scene.lanes||[]).find(lane=>lane.title===model.mainLane);
  const items=new Map((mainLane?.items||[]).map(item=>[item.id,item]));
  const nodes=model.nodes.filter(node=>!mainLane||items.has(node.id));
  const visible=new Set(nodes.map(node=>node.id));
  const byId=new Map(model.nodes.map(node=>[node.id,node]));
  const edges=model.edges.filter(edge=>visible.has(edge.from)&&visible.has(edge.to)).map(edge=>{
    const a=byId.get(edge.from),b=byId.get(edge.to);
    return `<line x1="${a.x}" y1="${a.y+38}" x2="${b.x}" y2="${b.y-38}"/>`;
  }).join('');
  const nodeMarkup=nodes.map(node=>{
    const item=items.get(node.id),value=item?.value??node.id.replace(/^n/,'');
    const label=item?.label&&item.label!==item.value?item.label:'';
    const relationIndex=label.indexOf(' của '),labelLines=relationIndex<0?[label]:[label.slice(0,relationIndex),label.slice(relationIndex+1)];
    const labelMarkup=labelLines.map((part,index)=>`<text class="node-value" y="${labelLines.length>1?12+index*15:18}" text-anchor="middle">${escapeHtml(part)}</text>`).join('');
    const status=semanticStateClass(node.id,active,confirmed,warning);
    return `<g class="semantic-graph-node ${status}" data-node-id="${escapeHtml(node.id)}" transform="translate(${node.x} ${node.y})"><circle r="39"/><text class="node-id" y="${label?'-8':'6'}" text-anchor="middle">${escapeHtml(value)}</text>${labelMarkup}</g>`;
  }).join('');
  const side=(scene.lanes||[]).filter(lane=>lane.title!==model.mainLane).map(lane=>`<section class="semantic-detail-lane"><h4>${escapeHtml(lane.title)}</h4><div>${lane.items.map(item=>`<span class="semantic-detail-chip ${semanticStateClass(item.id,active,confirmed,warning)}">${escapeHtml(item.label&&item.label!==item.value?`${item.label}: `:'')}${escapeHtml(item.value)}</span>`).join('')}</div></section>`).join('');
  const treeMarkup=`<g class="semantic-tree-edge">${edges}</g>${nodeMarkup}`;
  const svgMarkup=id==='bst-search'
    ?`<svg class="bst-search-wide" viewBox="150 0 430 460" role="img" aria-label="${escapeHtml(model.title)}">${treeMarkup}</svg><svg class="bst-search-phone" viewBox="185 30 390 370" role="img" aria-label="${escapeHtml(model.title)}">${treeMarkup}</svg>`
    :`<svg viewBox="0 0 760 430" role="img" aria-label="${escapeHtml(model.title)}">${treeMarkup}</svg>`;
  return `<div class="semantic-model-scene semantic-graph-scene semantic-tree-scene ${id==='bst-search'?'bst-search-model':''}"><header class="semantic-model-heading"><span>MÔ HÌNH CÂY</span><b>${escapeHtml(model.title)}</b></header><div class="semantic-graph-layout"><div class="semantic-graph-canvas">${svgMarkup}</div><aside class="semantic-graph-side">${side}</aside></div></div>`;
}

function renderSemanticHeapScene(frame){
  const scene=frame.scene||{},active=scene.active||[],confirmed=scene.confirmed||[],warning=scene.warning||[];
  const heapLane=(scene.lanes||[]).find(lane=>lane.title.startsWith('MAX-HEAP'))||{items:[]};
  const removedLane=(scene.lanes||[]).find(lane=>lane.title==='ĐÃ LẤY RA')||{items:[]};
  const values=heapLane.items,depthOf=index=>Math.floor(Math.log2(index+1)),width=600,phoneWidth=420,maxDepth=values.length?depthOf(values.length-1):0,height=Math.max(360,126+maxDepth*98);
  const renderTree=treeWidth=>{
    const positions=values.map((item,index)=>{const depth=depthOf(index),first=(2**depth)-1,slot=index-first,slots=2**depth;return{x:(slot+1)*treeWidth/(slots+1),y:58+depth*98,depth,r:Math.max(18,Math.min(34,32-depth*4)),item};});
    const edges=positions.map((node,index)=>{if(index===0)return '';const parent=positions[Math.floor((index-1)/2)];return `<line x1="${parent.x}" y1="${parent.y+parent.r}" x2="${node.x}" y2="${node.y-node.r}"/>`;}).join('');
    const nodes=positions.map((node,index)=>{const status=semanticStateClass(node.item.id,active,confirmed,warning),font=Math.max(11,Math.min(22,node.r*.78));return `<g class="semantic-graph-node heap-tree-node ${status}" data-node-id="${escapeHtml(node.item.id)}" transform="translate(${node.x} ${node.y})"><circle r="${node.r}"/><text class="node-id" style="font-size:${font}px" y="-1" text-anchor="middle">${escapeHtml(node.item.value)}</text><text class="node-value" style="font-size:18px" y="${node.r*.62}" text-anchor="middle">[${index}]</text></g>`;}).join('');
    return `<g class="semantic-tree-edge">${edges}</g>${nodes}`;
  };
  const tree=renderTree(width),phoneTree=renderTree(phoneWidth);
  const array=values.map((item,index)=>`<span class="heap-array-cell ${semanticStateClass(item.id,active,confirmed,warning)}"><small>${index}</small><b>${escapeHtml(item.value)}</b></span>`).join('');
  const removed=removedLane.items.map(item=>`<span class="semantic-detail-chip is-confirmed"><small>${escapeHtml(item.label||'')}</small> ${escapeHtml(item.value)}</span>`).join('')||'<span class="semantic-empty-state">Chưa có phần tử nào được pop.</span>';
  return `<div class="semantic-model-scene semantic-graph-scene semantic-heap-scene"><header class="semantic-model-heading"><span>MÔ HÌNH HEAP</span><b>Cây cha–con ↔ mảng level-order</b></header><div class="semantic-graph-layout"><div class="semantic-graph-canvas"><svg class="heap-tree-wide" viewBox="0 0 ${width} ${height}" role="img" aria-label="Cây max-heap với ${values.length} nút">${tree}</svg><svg class="heap-tree-phone" viewBox="0 0 ${phoneWidth} ${height}" role="img" aria-label="Cây max-heap với ${values.length} nút">${phoneTree}</svg></div><aside class="semantic-graph-side"><section class="semantic-detail-lane"><h4>MẢNG HEAP · [CHỈ SỐ]</h4><div class="heap-array-row">${array||'<span class="semantic-empty-state">Heap rỗng.</span>'}</div></section><section class="semantic-detail-lane"><h4>ĐÃ LẤY RA · MAX TRƯỚC</h4><div>${removed}</div></section></aside></div></div>`;
}

function renderSemanticHashScene(frame){
  const scene=frame.scene||{},active=scene.active||[],confirmed=scene.confirmed||[],warning=scene.warning||[];
  const keyLane=(scene.lanes||[]).find(lane=>lane.title==='KHÓA')||{items:[]};
  const bucketLane=(scene.lanes||[]).find(lane=>lane.title.startsWith('BUCKET'))||{items:[]};
  const currentKey=(frame.vars||[]).find(([name])=>name==='key'||name==='lookup')?.[1];
  const capacity=Number(scene.capacity)||10;
  const bucketValue=scene.bucketIndex??(frame.vars||[]).find(([name])=>name==='bucket')?.[1];
  const numericBucket=bucketValue===undefined||bucketValue===null?null:Number(bucketValue);
  const targetBucket=Number.isInteger(numericBucket)&&numericBucket>=0&&numericBucket<capacity?numericBucket:null;
  const contents=(bucketLane.items||[]).flatMap(item=>String(item.value).match(/\d+/g)||[]);
  const keyIds=new Map((keyLane.items||[]).map(item=>[String(item.value).match(/\d+/)?.[0],item.id]));
  const buckets=Array.from({length:10},(_,index)=>{
    const isTarget=index===targetBucket,activeTarget=isTarget&&keyLane.items.some(item=>active.includes(item.id)&&Number(item.value)%capacity===index);
    const status=isTarget?(activeTarget?'is-active':semanticStateClass('b2',active,confirmed,warning)):'';
    const values=isTarget?contents:[];
    return `<div class="hash-bucket ${isTarget?'is-target':''} ${status}" data-bucket="${index}"><small>${index}</small><div>${values.map(value=>{const id=keyIds.get(value)||'';return `<span class="hash-value ${semanticStateClass(id,active,confirmed,warning)}">${escapeHtml(value)}</span>`;}).join('')}</div></div>`;
  }).join('');
  const keyMarkup=keyLane.items.map(item=>{const status=semanticStateClass(item.id,active,confirmed,warning)||(String(item.value)===String(currentKey)?'is-active':'');return `<div class="hash-key ${status}"><small>${escapeHtml(item.label||'khóa')}</small><b>${escapeHtml(item.value)}</b></div>`;}).join('');
  const formula=scene.hashFormula||`bucket = key % ${capacity}`;
  const message=scene.hashMessage|| (targetBucket===null?'Chưa chọn bucket.':`Bucket ${targetBucket}${contents.length?` chứa ${contents.join(', ')}.`:' đang trống.'}`);
  const arrow=targetBucket===null?'→':'↓';
  const ariaLabel=targetBucket===null?`${capacity} bucket; chưa có vị trí băm được chọn.`:`${capacity} bucket; bucket ${targetBucket} chứa ${contents.length?contents.join(' và '):'chưa có khóa'}.`;
  return `<div class="semantic-model-scene semantic-hash-scene"><header class="semantic-model-heading"><span>MÔ HÌNH BẢNG BĂM</span><b>Khóa → hàm băm → bucket</b></header><div class="hash-keys">${keyMarkup}</div><div class="hash-rule"><span>${escapeHtml(formula)}</span><b>${arrow}</b><strong>${escapeHtml(message)}</strong></div><div class="hash-buckets" role="img" aria-label="${escapeHtml(ariaLabel)}">${buckets}</div></div>`;
}

function renderSemanticDoublyList(frame,mobileLayout){
  if(mobileLayout===undefined)return `<div class="doubly-list-responsive"><div class="doubly-layout-desktop">${renderSemanticDoublyList(frame,false)}</div><div class="doubly-layout-mobile">${renderSemanticDoublyList(frame,true)}</div></div>`;
  const scene=frame.scene||{},active=scene.active||[],confirmed=scene.confirmed||[],warning=scene.warning||[];
  const phase=scene.listPhase||'baseline';
  const finalState=phase==='complete'||(!scene.listPhase&&((active.includes('a')&&active.includes('b')&&active.includes('c'))||(confirmed.includes('a')&&confirmed.includes('b')&&confirmed.includes('c'))||(scene.lanes||[]).some(lane=>lane.title==='DANH SÁCH')));
  const inserting=phase!=='baseline'&&!finalState;
  const arrowId=mobileLayout?'list-arrow-mobile':'list-arrow-desktop';
  const nodeWidth=mobileLayout?300:152,nodeHeight=mobileLayout?68:74;
  const positions=mobileLayout?{a:[230,58],b:[230,205],c:[230,352]}:finalState?{a:[125,205],b:[380,205],c:[635,205]}:{a:[110,165],b:[380,315],c:[650,165]};
  const data={
    a:['∅','3',finalState?'6':'8'],
    b:[phase==='baseline'?'∅':'3','6',['node-next','after-prev','complete'].includes(phase)?'8':'∅'],
    c:[['after-prev','complete'].includes(phase)?'6':'3','8','∅']
  };
  const edge=(from,to,both,label)=>{
    const [x1,y1]=positions[from],[x2,y2]=positions[to];
    if(mobileLayout){
      const goesDown=y2>y1,startY=y1+(goesDown?nodeHeight/2:-nodeHeight/2),endY=y2+(goesDown?-nodeHeight/2:nodeHeight/2);
      if(from==='a'&&to==='c'){
        const right=450,left=10;
        const forward=`<path d="M ${x1} ${startY} C ${right} ${startY+38} ${right} ${endY-38} ${x2} ${endY}" marker-end="url(#${arrowId})"/>`;
        const reverse=both?`<path class="return-pointer" d="M ${x2} ${endY} C ${left} ${endY-38} ${left} ${startY+38} ${x1} ${startY}" marker-end="url(#${arrowId})"/>`:'';
        return `<g class="list-pointer-link">${forward}${reverse}<text x="230" y="145" text-anchor="middle">${escapeHtml(label)}</text></g>`;
      }
      const offset=both?5:0,forward=`<line x1="${x1-offset}" y1="${startY}" x2="${x2-offset}" y2="${endY}" marker-end="url(#${arrowId})"/>`;
      const reverse=both?`<line class="return-pointer" x1="${x2+offset}" y1="${endY}" x2="${x1+offset}" y2="${startY}" marker-end="url(#${arrowId})"/>`:'';
      return `<g class="list-pointer-link ${from==='b'?'new-pointer-link':''}">${forward}${reverse}<text x="330" y="${(y1+y2)/2+4}" text-anchor="middle">${escapeHtml(label)}</text></g>`;
    }
    const curve=from==='b'&&!finalState?`<path d="M ${x1+(to==='a'?-54:54)} ${y1-38} Q ${(x1+x2)/2} ${(y1+y2)/2+12} ${x2+(to==='a'?54:-54)} ${y2+38}" marker-end="url(#${arrowId})"/>`:`<line x1="${x1+76}" y1="${y1-4}" x2="${x2-76}" y2="${y2-4}" marker-end="url(#${arrowId})"/>`;
    const reverse=both?`<line class="return-pointer" x1="${x2-76}" y1="${y2+5}" x2="${x1+76}" y2="${y1+5}" marker-end="url(#${arrowId})"/>`:'';
    return `<g class="list-pointer-link ${from==='b'?'new-pointer-link':''}">${curve}${reverse}<text x="${(x1+x2)/2}" y="${Math.min(y1,y2)-15}" text-anchor="middle">${escapeHtml(label)}</text></g>`;
  };
  let links='';
  if(finalState){links=edge('a','b',true,'next / prev')+edge('b','c',true,'next / prev');}
  else if(phase==='baseline')links=edge('a','c',true,'next / prev');
  else if(phase==='node-prev')links=edge('a','c',true,'next / prev')+edge('b','a',false,'prev');
  else if(phase==='node-next')links=edge('a','c',true,'next / prev')+edge('b','a',false,'prev')+edge('b','c',false,'next');
  else if(phase==='after-prev')links=edge('a','c',false,'next')+edge('b','a',false,'prev')+edge('b','c',true,'next / prev');
  else links=edge('a','c',true,'liên kết cũ');
  const nodes=['a','b','c'].map(id=>{
    const [x,y]=positions[id],status=semanticStateClass(id,active,confirmed,warning),parts=data[id];
    if(mobileLayout)return `<g class="doubly-list-node ${status} ${id==='b'&&!inserting&&!finalState?'is-pending':''}" data-node-id="${id}" transform="translate(${x-nodeWidth/2} ${y-nodeHeight/2})"><rect class="node-shell" width="${nodeWidth}" height="${nodeHeight}" rx="12"/><rect class="node-data" x="75" y="1" width="150" height="66"/><path d="M75 0V68 M225 0V68"/><text class="pointer-label" x="37.5" y="-8" text-anchor="middle">prev</text><text class="pointer-label" x="262.5" y="-8" text-anchor="middle">next</text><text class="pointer-value" x="37.5" y="42" text-anchor="middle">${escapeHtml(parts[0])}</text><text class="node-value" x="150" y="45" text-anchor="middle">${escapeHtml(parts[1])}</text><text class="pointer-value" x="262.5" y="42" text-anchor="middle">${escapeHtml(parts[2])}</text></g>`;
    return `<g class="doubly-list-node ${status} ${id==='b'&&!inserting&&!finalState?'is-pending':''}" data-node-id="${id}" transform="translate(${x-76} ${y-37})"><rect class="node-shell" width="152" height="74" rx="12"/><rect class="node-data" x="44" y="1" width="64" height="72"/><path d="M44 0V74 M108 0V74"/><text class="pointer-label" x="22" y="-8" text-anchor="middle">prev</text><text class="pointer-label" x="130" y="-8" text-anchor="middle">next</text><text class="pointer-value" x="22" y="42" text-anchor="middle">${escapeHtml(parts[0])}</text><text class="node-value" x="76" y="45" text-anchor="middle">${escapeHtml(parts[1])}</text><text class="pointer-value" x="130" y="42" text-anchor="middle">${escapeHtml(parts[2])}</text></g>`;
  }).join('');
  return `<div class="semantic-model-scene semantic-doubly-list-scene"><header class="semantic-model-heading"><span>MÔ HÌNH DANH SÁCH ĐÔI</span><b>Hai chiều liên kết · prev ↔ data ↔ next</b></header><svg class="doubly-list-canvas" viewBox="${mobileLayout?'0 0 460 410':'0 0 760 410'}" role="img" aria-label="Danh sách liên kết đôi gồm các node 3, 6 và 8"><defs><marker id="${arrowId}" markerWidth="9" markerHeight="9" refX="7" refY="3.5" orient="auto"><path d="M0,0 L0,7 L8,3.5 z"/></marker></defs>${links}${nodes}</svg></div>`;
}

function semanticFibViewportSize(){
  if(typeof document==='undefined')return{width:1200,height:560};
  const stage=document.querySelector('#model-stage');
  if(!stage)return{width:1200,height:560};
  const currentViewport=stage.querySelector('.recursion-tree-viewport')?.getBoundingClientRect();
  if(currentViewport?.width>0&&currentViewport?.height>0)return{width:currentViewport.width,height:currentViewport.height};
  const stageBounds=stage.getBoundingClientRect();
  // The scene heading and result footer sit inside the stage. Reserve their
  // real vertical footprint here; using only -84 made `meet` scale the whole
  // tree down to fit a viewport that is shorter than this estimated viewBox.
  return{width:Math.max(300,stageBounds.width-32),height:Math.max(120,stageBounds.height-132)};
}

function buildSemanticFibTree(n,viewport=semanticFibViewportSize()){
  let leafCount=0,maxDepth=0;
  const build=(k,path,depth)=>{
    maxDepth=Math.max(maxDepth,depth);
    const node={id:`fib-call-${path}`,path,k,depth,children:[]};
    if(k>1)node.children=[build(k-1,`${path}L`,depth+1),build(k-2,`${path}R`,depth+1)];
    else {node.slot=leafCount++;}
    return node;
  };
  const root=build(n,'r',0),width=Math.max(300,viewport.width||1200),height=Math.max(190,viewport.height||560),margin=Math.min(34,Math.max(12,width*.025)),step=(width-margin*2)/Math.max(1,leafCount),estimateRadius=Math.min(27,step*.46,maxDepth?height/(maxDepth+1)*.34:height*.3),verticalMargin=maxDepth?Math.min(30,Math.max(12,estimateRadius+4)):height/2,rowStep=maxDepth?(height-verticalMargin*2)/maxDepth:0;
  const place=node=>{
    let firstX,lastX;
    if(node.children.length){
      const left=place(node.children[0]),right=place(node.children[1]);
      firstX=left.firstX;lastX=right.lastX;
      // Center each call over its complete descendant span, not over the
      // recursively biased child centers; this keeps the root centered too.
      node.x=(firstX+lastX)/2;
    }else{node.x=margin+(node.slot+.5)*step;firstX=lastX=node.x;}
    node.y=maxDepth?verticalMargin+node.depth*rowStep:height/2;
    node.radius=Math.min(27,step*.49,maxDepth?rowStep*.34:height*.3);
    return{firstX,lastX};
  };
  place(root);
  const nodes=[],edges=[];
  const walk=node=>{nodes.push(node);node.children.forEach(child=>{edges.push({from:node,to:child});walk(child);});};
  walk(root);
  return{nodes,edges,width,height,maxDepth,leafStep:step,rowStep};
}

function renderSemanticFibonacciScene(frame){
  const model=frame.scene?.fibTree;
  if(!model)return null;
  const tree=buildSemanticFibTree(model.n),returned=new Set(model.returned||[]),results=model.results||{},done=Boolean(frame.scene?.done||model.done),focusPath=model.pendingPath||model.activePath||'',isReturning=['base-return','sum-return'].includes(model.phase);
  const nodeRadius=node=>node.radius,nodeFontSize=radius=>Math.max(8,Math.min(21,radius*1.58)),smallestRadius=Math.min(...tree.nodes.map(node=>node.radius)),nodeStrokeWidth=Math.max(1.05,Math.min(2.5,smallestRadius*.3)),activeNodeStrokeWidth=Math.max(nodeStrokeWidth,Math.min(3,smallestRadius*.36)),pendingNodeStrokeWidth=Math.max(nodeStrokeWidth,Math.min(3.25,smallestRadius*.38)),edgeWidth=Math.max(1.15,Math.min(3.2,tree.leafStep*.12)),activeEdgeWidth=Math.min(4.2,edgeWidth*1.5),confirmedEdgeWidth=Math.min(3.8,edgeWidth*1.28),returnEdgeWidth=Math.min(4.6,edgeWidth*1.65);
  const edges=tree.edges.map(({from,to})=>{
    const returning=isReturning&&model.returning?.path===to.path,active=!isReturning&&focusPath&&focusPath.startsWith(to.path),confirmed=returned.has(from.path)&&returned.has(to.path),status=returning?'is-returning':active?'is-active':confirmed?'is-confirmed':'';
    const x1=returning?to.x:from.x,y1=returning?to.y-nodeRadius(to):from.y+nodeRadius(from),x2=returning?from.x:to.x,y2=returning?from.y+nodeRadius(from):to.y-nodeRadius(to),arrow=returning?' marker-end="url(#fib-return-arrow)"':'';
    return `<line class="recursion-edge ${status}" data-edge-path="${from.path}>${to.path}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${arrow}/>`;
  }).join('');
  const nodes=tree.nodes.map(node=>{
    const status=returned.has(node.path)?'is-confirmed':node.path===model.activePath?'is-active':node.path===model.pendingPath?'is-pending':'';
    const radius=nodeRadius(node),fontSize=nodeFontSize(radius),result=results[node.path];
    return `<g class="semantic-graph-node fib-call-node ${status}" data-call-path="${node.path}" transform="translate(${node.x} ${node.y})"><title>fib(${node.k})${result!==undefined?` trả ${result}`:''}</title><circle r="${radius}"/><text class="node-id" y="${fontSize*.34}" text-anchor="middle" style="font-size:${fontSize}px">${node.k}</text></g>`;
  }).join('');
  let returnToken='';
  if(model.returning){
    const child=tree.nodes.find(node=>node.path===model.returning.path),parent=tree.nodes.find(node=>node.path===model.returning.parentPath);
    if(child&&parent){const fromX=parent.x+(child.x-parent.x)*.76,fromY=parent.y+(child.y-parent.y)*.76,tokenWidth=Math.max(20,child.radius*1.7),tokenHeight=Math.max(14,child.radius*1.3),tokenFont=Math.max(8,Math.min(16,child.radius*.95));returnToken=`<g class="fib-return-token" data-return-path="${escapeHtml(child.path)}" data-parent-path="${escapeHtml(parent.path)}" transform="translate(${fromX} ${fromY})"><title>Kết quả ${model.returning.value} quay về fib(${parent.k})</title><animateTransform attributeName="transform" attributeType="XML" type="translate" from="${fromX} ${fromY}" to="${parent.x} ${parent.y}" dur="0.82s" begin="0s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.25 0.1 0.25 1"/><animate attributeName="opacity" values="1;1;0" keyTimes="0;0.72;1" dur="0.82s" begin="0s" fill="freeze"/><rect x="${-tokenWidth/2}" y="${-tokenHeight/2}" width="${tokenWidth}" height="${tokenHeight}" rx="${Math.min(9,tokenHeight*.32)}"/><text x="0" y="${tokenFont*.34}" text-anchor="middle" style="font-size:${tokenFont}px">${escapeHtml(model.returning.value)}</text></g>`;}
  }
  const complete=done?`<strong>fib(${model.n}) = ${results.r}</strong>`:`<span>Đã trả ${returned.size} / ${tree.nodes.length} lời gọi</span>`;
  return `<div class="semantic-model-scene semantic-recursion-scene"><header class="semantic-model-heading"><span>CÂY LỜI GỌI</span><b>fib(n) = fib(n − 1) + fib(n − 2)</b></header><div class="recursion-tree-scroll"><div class="recursion-tree-viewport"><svg class="fib-recursion-tree" data-call-count="${tree.nodes.length}" data-tree-density="${tree.nodes.length>40?'dense':'standard'}" viewBox="0 0 ${tree.width} ${tree.height}" preserveAspectRatio="xMidYMid meet" style="--fib-edge-width:${edgeWidth}px;--fib-active-edge-width:${activeEdgeWidth}px;--fib-confirmed-edge-width:${confirmedEdgeWidth}px;--fib-return-edge-width:${returnEdgeWidth}px;--fib-node-stroke-width:${nodeStrokeWidth}px;--fib-active-node-stroke-width:${activeNodeStrokeWidth}px;--fib-pending-node-stroke-width:${pendingNodeStrokeWidth}px" role="img" aria-label="Cây đệ quy Fibonacci gồm ${tree.nodes.length} lời gọi"><defs><marker id="fib-return-arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L9,4.5 L0,9 Z"/></marker></defs><g>${edges}</g>${nodes}${returnToken}</svg></div></div><footer class="recursion-result">${complete}</footer></div>`;
}

function renderSemanticBacktrackingScene(frame){
  const scene=frame.scene||{},active=scene.active||[],confirmed=scene.confirmed||[],warning=scene.warning||[];
  const deadEnd=frame.label?.includes('ngõ cụt')||warning.includes('path')||warning.includes('a');
  const edgeStatus=edge=>{
    if(deadEnd&&(edge.from==='a'||edge.to==='dead'))return 'is-warning';
    if(edge.from==='root'&&((edge.to==='a'&&active.includes('a'))||(edge.to==='b'&&active.includes('b'))))return 'is-active';
    if(confirmed.includes(edge.from)&&confirmed.includes(edge.to))return 'is-confirmed';
    return '';
  };
  const edges=semanticBacktrackingModel.edges.map(edge=>{const a=semanticBacktrackingModel.nodes.find(node=>node.id===edge.from),b=semanticBacktrackingModel.nodes.find(node=>node.id===edge.to);return `<g class="backtrack-edge ${edgeStatus(edge)}"><line x1="${a.x}" y1="${a.y+32}" x2="${b.x}" y2="${b.y-32}"/><path d="M ${b.x-6} ${b.y-43} L ${b.x} ${b.y-32} L ${b.x+6} ${b.y-43}"/></g>`;}).join('');
  const nodes=semanticBacktrackingModel.nodes.map(node=>{
    const status=deadEnd&&(node.id==='a'||node.id==='dead')?'is-warning':semanticStateClass(node.id,active,confirmed,warning);
    return `<g class="semantic-graph-node backtrack-node ${status}" data-node-id="${node.id}" transform="translate(${node.x} ${node.y})"><rect x="-88" y="-31" width="176" height="62" rx="16"/><text class="node-id" y="-2" text-anchor="middle">${escapeHtml(node.label)}</text><text class="node-value" y="18" text-anchor="middle">${escapeHtml(node.sub)}</text></g>`;
  }).join('');
  const path=frame.vars?.find(([name])=>name==='path')?.[1]??'[]';
  return `<div class="semantic-model-scene semantic-recursion-scene backtracking-scene"><header class="semantic-model-heading"><span>CÂY QUAY LUI</span><b>Chọn → đi sâu → gỡ lựa chọn sai</b></header><div class="backtracking-path"><small>PATH HIỆN TẠI</small><strong>${escapeHtml(path)}</strong></div><div class="recursion-tree-viewport"><svg class="backtracking-tree" viewBox="150 25 600 365" role="img" aria-label="Cây lựa chọn quay lui, nhánh A dẫn tới ngõ cụt và nhánh B tiếp tục tìm kiếm">${edges}${nodes}</svg></div><p class="recursion-result">${escapeHtml(frame.detail||frame.summary||'Thử một lựa chọn, đi sâu rồi quay lại khi gặp ngõ cụt.')}</p></div>`;
}

const semanticDpCatalog={
  'coin-change':{eyebrow:'BẢNG DP · ĐỔI TIỀN',title:'Ít đồng nhất để tạo từng số tiền'},
  lis:{eyebrow:'BẢNG DP · LIS',title:'Độ dài dãy tăng kết thúc tại mỗi vị trí'},
  lcs:{eyebrow:'BẢNG DP · LCS',title:'Độ dài chung của hai tiền tố'},
};

function semanticSortTreeLayout(sort){
  const nodes=sort.nodes||sort.tree||[],byId=new Map(nodes.map(node=>[node.id,node]));
  if(!nodes.length)return null;
  const size=sort.kind==='merge'?(sort.values?.length||1):(sort.array?.length||1),depth=Math.max(...nodes.map(node=>node.depth||0));
  if(sort.kind==='merge'){
    const width=size>=5?430:360,padX=size>=8?32:48,slot=(width-padX*2)/Math.max(1,size-1);
    const rowSpacing=Math.min(32,Math.max(20,Math.floor(92/Math.max(1,depth+.5))));
    const nodeHeight=Math.min(24,Math.max(16,Math.round(rowSpacing*.78))),padY=depth>=4?8:15;
    const height=padY+depth*rowSpacing+nodeHeight/2+(depth>=4?5:7),points=new Map();
    nodes.forEach(node=>{
      const center=(node.left+node.right)/2,x=size===1?width/2:padX+center*slot;
      points.set(node.id,{x,y:padY+(node.depth||0)*rowSpacing,depth:node.depth||0});
    });
    return{nodes,byId,points,width,height,orientation:'vertical',nodeWidth:92,nodeHeight,slot};
  }
  if(sort.kind==='quick'&&depth>=5){
    const levels=new Map();
    nodes.forEach(node=>{const level=node.depth||0;if(!levels.has(level))levels.set(level,[]);levels.get(level).push(node);});
    const maxLevelCount=Math.max(...[...levels.values()].map(level=>level.length)),points=new Map();
    if(maxLevelCount===1){
      const columns=Math.min(5,depth+1),rows=Math.ceil((depth+1)/columns),width=520,height=40+rows*44,nodeWidth=84,nodeHeight=36;
      [...nodes].sort((a,b)=>a.depth-b.depth).forEach((node,index)=>{
        const row=Math.floor(index/columns),offset=index%columns,column=row%2===0?offset:columns-1-offset;
        points.set(node.id,{x:48+column*96,y:20+row*44,depth:node.depth||0});
      });
      return{nodes,byId,points,width,height,orientation:'wrapped',nodeWidth,nodeHeight};
    }
    const width=Math.max(480,depth*48+96),height=220,nodeWidth=44,usableHeight=height-40,nodeHeight=Math.min(34,Math.max(12,Math.floor(usableHeight/maxLevelCount*.82)));
    levels.forEach((level,levelIndex)=>{
      level.sort((a,b)=>a.left-b.left);
      const gap=usableHeight/level.length;
      level.forEach((node,index)=>points.set(node.id,{x:32+levelIndex*34,y:20+gap*(index+.5),depth:levelIndex}));
    });
    return{nodes,byId,points,width,height,orientation:'horizontal',nodeWidth,nodeHeight};
  }
  const xSpacing=96,padX=sort.kind==='quick'?80:60,width=Math.max(760,(size-1)*xSpacing+padX*2),rowSpacing=sort.kind==='merge'?112:68,height=Math.max(200,depth*rowSpacing+54),padXForSingle=size===1?width/2:padX,padY=28,slot=(width-padXForSingle*2)/Math.max(1,size-1),points=new Map();
  nodes.forEach(node=>{
    const center=(node.left+node.right)/2,x=size===1?width/2:padXForSingle+center*slot;
    points.set(node.id,{x,y:padY+(node.depth||0)*rowSpacing,depth:node.depth||0});
  });
  const nodeWidth=sort.kind==='quick'?Math.min(144,Math.max(82,slot*.86)):92,nodeHeight=sort.kind==='quick'?44:36;
  return{nodes,byId,points,width,height,orientation:'vertical',nodeWidth,nodeHeight};
}

function renderSemanticSortTree(sort,algorithm){
  const layout=semanticSortTreeLayout(sort);if(!layout)return '';
  const {nodes,byId,points,width,height,orientation,nodeWidth,nodeHeight}=layout,horizontal=orientation==='horizontal',denseMerge=algorithm==='merge'&&(sort.values?.length||0)>=5;
  const edges=nodes.flatMap(node=>[node.childLeft,node.childRight].filter(Boolean).map(childId=>{
    const a=points.get(node.id),b=points.get(childId);
    if(horizontal)return `<line class="sort-tree-edge" x1="${a.x+nodeWidth/2}" y1="${a.y}" x2="${b.x-nodeWidth/2}" y2="${b.y}"/>`;
    if(orientation==='wrapped'){
      const sameRow=Math.abs(a.y-b.y)<1,forward=b.x>=a.x;
      return sameRow?`<line class="sort-tree-edge" x1="${a.x+(forward?nodeWidth/2:-nodeWidth/2)}" y1="${a.y}" x2="${b.x+(forward?-nodeWidth/2:nodeWidth/2)}" y2="${b.y}"/>`:`<line class="sort-tree-edge" x1="${a.x}" y1="${a.y+nodeHeight/2}" x2="${b.x}" y2="${b.y-nodeHeight/2}"/>`;
    }
    return `<line class="sort-tree-edge" x1="${a.x}" y1="${a.y+nodeHeight/2}" x2="${b.x}" y2="${b.y-nodeHeight/2}"/>`;
  })).join('');
  const nodeMarkup=nodes.map(node=>{
    const point=points.get(node.id),focusIsResolved=algorithm==='merge'&&['leaf','complete','sorted','print-start','print','print-complete','newline','exit','done'].includes(sort.phase),active=node.state==='active'||(algorithm==='merge'&&!focusIsResolved&&sort.activeRange===node.key),confirmed=node.state==='confirmed'||(algorithm==='merge'&&(sort.completedRanges||[]).includes(node.key)),divided=node.state==='divided'||(algorithm==='merge'&&(sort.expandedRanges||[]).includes(node.key));
    const state=active?'is-active':confirmed?'is-confirmed':divided?'is-divided':'is-pending';
    const range=horizontal||orientation==='wrapped'?`${node.left}–${node.right}`:denseMerge?node.left===node.right?`${node.left}`:`${node.left}–${node.right}`:`a[${node.left}..${node.right}]`;
    const detail=algorithm==='merge'?(denseMerge?'':node.left===node.right?`giá trị ${sort.values?.[node.left]??''}`:`${node.right-node.left+1} phần tử`):node.base?`đã xếp · ${sort.array?.find(item=>item.id===`quick-${node.left}`)?.value??''}`:node.pivot===null?'chờ phân hoạch':`pivot ${node.pivot} → a[${node.pivotIndex}]`;
    const x=point.x,y=point.y,nodeW=algorithm==='merge'?Math.min(nodeWidth,Math.max(denseMerge?18:16,(node.right-node.left+1)*layout.slot*.78)):nodeWidth;
    const rangeY=y+(horizontal?3:denseMerge?1:algorithm==='quick'?(orientation==='wrapped'?6:-5):-2),detailY=y+(horizontal?11:algorithm==='quick'?13:8);
    return `<g class="sort-tree-node ${state}" data-node-id="${escapeHtml(node.id)}"><rect x="${x-nodeW/2}" y="${y-nodeHeight/2}" width="${nodeW}" height="${nodeHeight}" rx="${horizontal?5:8}"/><text class="sort-tree-range ${denseMerge?'is-compact':''}" x="${x}" y="${rangeY}" text-anchor="middle">${escapeHtml(range)}</text>${detail?`<text class="sort-tree-detail" x="${x}" y="${detailY}" text-anchor="middle">${escapeHtml(detail)}</text>`:''}</g>`;
  }).join('');
  const label=algorithm==='merge'?'CÂY CHIA ĐÔI':'CÂY PHÂN HOẠCH',order=sort.direction==='desc'?'giảm dần':'tăng dần';
  const sizingStyle=`--sort-tree-natural-width:${width}px;--sort-tree-natural-height:${height}px${algorithm==='quick'?`;--quick-narrow-range-size:${(11*width/400).toFixed(2)}px`:''}`;
  return `<div class="sort-tree-panel ${horizontal?'sort-tree-horizontal':''} ${orientation==='wrapped'?'sort-tree-wrapped':''}"><div class="sort-tree-label"><b>${label}</b><span>${algorithm==='merge'?`đoạn nhỏ → trộn ${order}`:'pivot đúng chỗ → xử lý hai đoạn con'}</span></div><div class="sort-tree-viewport"><svg class="semantic-sort-tree" style="${sizingStyle}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${algorithm==='merge'?'Cây chia mảng của Merge Sort':'Cây các đoạn đệ quy của Quick Sort'}">${edges}${nodeMarkup}</svg></div></div>`;
}

function renderSemanticSortScene(id,frame){
  const sort=frame.scene?.semanticSort;if(!sort)return null;
  const merge=id==='merge-sort',tree=renderSemanticSortTree(sort,merge?'merge':'quick');
  if(merge){
    const printed=new Set(sort.printedIds||[]);
    const lane=(title,items,focused=[])=>`<section class="sort-work-lane"><h4>${title}</h4><div class="sort-work-values">${items.length?items.map(item=>`<div class="concept-card ${title==='DÃY ĐANG GHÉP'&&printed.has(item.id)?'concept-printed':''} ${focused.includes(item.id)?'concept-active':''}" data-concept-id="${escapeHtml(item.id)}"><b>${escapeHtml(item.value)}</b></div>`).join(''):'<span class="sort-empty">—</span>'}</div></section>`;
    const wideOutput=sort.output.length>8;
    const work=`<div class="sort-work-area ${wideOutput?'has-wide-output':''}" style="--merge-count:${Math.max(1,sort.output.length)}">${lane('NỬA TRÁI',sort.left,sort.compareIds)}${lane('NỬA PHẢI',sort.right,sort.compareIds)}${lane('DÃY ĐANG GHÉP',sort.output,sort.compareIds)}</div>`;
    const denseTree=(sort.values?.length||0)>=5;
    return `<div class="semantic-model-scene semantic-sort-scene merge-sort-scene ${denseTree?'has-dense-tree':''}"><header class="semantic-model-heading"><span>MERGE SORT · CHIA VÀ TRỘN</span><b>${escapeHtml(frame.label||'Theo dõi từng lần ghép')}</b></header>${tree}${work}</div>`;
  }
  const range=sort.activeRange,[left,right]=range||[null,null];
  const printed=new Set(sort.printedIds||[]),printPhase=['print-start','print','print-end','newline','exit'].includes(sort.phase);
  const cells=(sort.array||[]).map((item,index)=>{
    const inRange=left!==null&&index>=left&&index<=right,pivot=item.id===sort.pivotId,current=item.id===sort.currentId,accepted=left!==null&&index<=(sort.boundary??left-1)&&index>=left;
    const label=(sort.array||[]).length>=10?`[${index}]`:`a[${index}]`;
    return `<div class="sort-live-cell ${inRange?'in-active-range':''} ${item.id===sort.pivotId?'is-pivot':''} ${current?'is-current':''} ${accepted?'is-accepted':''} ${printed.has(item.id)?'is-printed':''}" data-token-id="${escapeHtml(item.id)}" data-index="${index}" title="a[${index}]"><b>${escapeHtml(item.value)}</b><small>${label}</small></div>`;
  }).join('');
  const info=printPhase?`Đã in ${printed.size}/${(sort.array||[]).length} giá trị`:(sort.pivot===null?'Chọn đoạn đang xử lý để xem các lần chia.':`Đoạn a[${left}..${right}] · pivot = ${sort.pivot}${sort.j!==null&&sort.j!==undefined?` · j = ${sort.j}`:''}${sort.boundary!==null&&sort.boundary!==undefined?` · boundary = ${sort.boundary}`:''}`);
  const count=(sort.array||[]).length,cellWidth=Math.max(34,Math.min(58,Math.floor(850/Math.max(1,count))-6)),gap=6,gridWidth=count*cellWidth+Math.max(0,count-1)*gap,valueSize=Math.max(11,Math.min(18,Math.round(cellWidth*.32))),labelSize=Math.max(7,Math.min(9,Math.floor(cellWidth*.16)));
  const stdout=printPhase?`<div class="quick-stdout"><b>stdout</b><span>${escapeHtml(sort.stdout||'chưa có kết quả được in')}</span></div>`:'';
  return `<div class="semantic-model-scene semantic-sort-scene quick-sort-scene"><header class="semantic-model-heading"><span>QUICK SORT · PIVOT VÀ ĐỆ QUY</span><b>${escapeHtml(frame.label||'Phân hoạch mảng')}</b></header>${tree}<section class="quick-live-work"><div class="quick-live-heading"><b>${printPhase?'DÃY ĐÃ XẾP':'MẢNG ĐANG CHẠY'}</b><span>${escapeHtml(info)}</span></div><div class="sort-live-array" style="--quick-count:${count};--quick-grid-width:${gridWidth}px;--quick-cell-min:${cellWidth}px;--quick-gap:${gap}px;--quick-value-size:${valueSize}px;--quick-label-size:${labelSize}px">${cells}</div>${stdout}</section></div>`;
}

function renderSemanticDpScene(id,frame){
  const model=semanticDpCatalog[id],scene=frame.scene||{};
  if(!model)return null;
  let table=scene.table||null,contextLanes=scene.lanes||[];
  if(!table)return null;
  const active=table.active,tableRows=table.rows||[],tableColumns=table.columns||[];
  const context=contextLanes.map(lane=>`<section class="dp-context-lane"><h4>${escapeHtml(lane.title)}</h4><div>${lane.items.map(item=>{const status=semanticStateClass(item.id,scene.active||[],scene.confirmed||[],scene.warning||[]),related=(scene.related||[]).includes(item.id);return `<span class="dp-context-chip ${status} ${related?'is-related':''}"><small>${escapeHtml(item.label||'')}</small><b>${escapeHtml(item.value)}</b></span>`;}).join('')}</div></section>`).join('');
  const hasCell=(cells,row,col)=>(cells||[]).some(cell=>cell.row===row&&cell.col===col);
  const rowsMarkup=tableRows.map((row,r)=>`<tr><th>${escapeHtml(row.label)}</th>${row.values.map((value,c)=>{const isActive=active?.row===r&&active?.col===c,isSource=id==='lis'&&scene.sourceIndex===c,isComplete=id==='lis'&&(scene.completedIndices||[]).includes(c),isLcsComplete=id==='lcs'&&hasCell(scene.completedCells,r,c),isLcsPath=id==='lcs'&&hasCell(scene.tracePath,r,c),isLcsMatched=id==='lcs'&&hasCell(scene.matchedCells,r,c),isLcsRelated=id==='lcs'&&hasCell(table.related,r,c);return `<td class="${isComplete||isLcsComplete?'dp-cell-complete':''} ${isSource?'dp-cell-source':''} ${isLcsPath?'lcs-cell-path':''} ${isLcsMatched?'lcs-cell-match':''} ${isLcsRelated?'dp-cell-related':''} ${isActive?'dp-cell-active':''}">${escapeHtml(value)}</td>`;}).join('')}</tr>`).join('');
  const columnsMarkup=tableColumns.map(column=>`<th>${escapeHtml(column)}</th>`).join('');
  const tableMarkup=`<div class="semantic-dp-table-wrap"><table class="semantic-dp-table"><thead><tr><th>${escapeHtml(table.caption||'Trạng thái')}</th>${columnsMarkup}</tr></thead><tbody>${rowsMarkup}</tbody></table></div>`;
  const progress=frame.summary||'';
  const complete=scene.done||scene.solved;
  const lcsDirection=id==='lcs'&&scene.direction?`<span class="lcs-trace-direction">${escapeHtml(scene.direction)}</span>`:'';
  const lcsResult=id==='lcs'&&scene.result!==null&&scene.result!==undefined?`<div class="lcs-result-chip"><small>LCS · ${scene.length??0} KÝ TỰ</small><b>${escapeHtml(scene.result||'∅')}</b></div>`:'';
  const lessonClass=id==='coin-change'?' coin-change-scene':id==='lis'?' lis-scene':id==='lcs'?' lcs-scene':'';
  return `<div class="semantic-model-scene semantic-dp-scene${lessonClass}"><header class="semantic-model-heading"><span>${model.eyebrow}</span><b>${model.title}</b></header>${context?`<div class="dp-context-strip">${context}</div>`:''}${lcsResult}${tableMarkup}<div class="semantic-dp-caption ${complete?'is-complete':''}"><b>${lcsDirection}${escapeHtml(progress)}</b><span>${escapeHtml(frame.label||'')}</span></div></div>`;
}

function renderSemanticModel(id,frame){
  if(typeof renderNewControlStringScene==='function'){
    const custom=renderNewControlStringScene(id,frame);
    if(custom)return custom;
  }
  if(typeof renderNewGraphScene==='function'){
    const custom=renderNewGraphScene(id,frame);
    if(custom)return custom;
  }
  if(typeof renderSemanticAdditionalModel==='function'){
    const additional=renderSemanticAdditionalModel(id,frame);
    if(additional)return additional;
  }
  if(id==='merge-sort'||id==='quick-sort')return renderSemanticSortScene(id,frame);
  if(semanticGraphCatalog[id])return renderSemanticGraphScene(id,frame);
  if(semanticTreeCatalog[id])return renderSemanticTreeScene(id,frame);
  if(id==='hash-table')return renderSemanticHashScene(frame);
  if(id==='doubly-linked-list')return renderSemanticDoublyList(frame);
  if(id==='fibonacci')return renderSemanticFibonacciScene(frame);
  if(id==='backtracking-basics')return renderSemanticBacktrackingScene(frame);
  if(semanticDpCatalog[id])return renderSemanticDpScene(id,frame);
  return null;
}
