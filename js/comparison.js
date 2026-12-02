const compareAlgorithms={
  bubble:{name:'Sắp xếp nổi bọt',short:'Bubble sort',symbol:'↔',color:'bubble-symbol',moveLabel:'Đổi chỗ',build:buildBubbleTrace},
  selection:{name:'Sắp xếp chọn',short:'Selection sort',symbol:'↓',color:'selection-symbol',moveLabel:'Đổi chỗ',build:buildSelectionTrace},
  insertion:{name:'Sắp xếp chèn',short:'Insertion sort',symbol:'↳',color:'insert-symbol',moveLabel:'Dịch ô',build:buildInsertionTrace},
  merge:{name:'Sắp xếp trộn',short:'Merge sort',symbol:'⇣',color:'merge-symbol',moveLabel:'Ghi vào mảng',build:buildMergeTrace},
  quick:{name:'Sắp xếp nhanh',short:'Quick sort',symbol:'⌖',color:'quick-symbol',moveLabel:'Đổi chỗ',build:buildQuickTrace}
};

function snapshot(arr,extra={}){return{arr:[...arr],active:[],sorted:[],checks:0,moves:0,note:'',...extra};}

function buildBubbleTrace(values){
  const arr=[...values],frames=[snapshot(arr,{note:'Bắt đầu · dãy chưa sắp xếp'})];let checks=0,moves=0,sorted=[];
  for(let end=arr.length-1;end>0;end--){let changed=false;for(let j=0;j<end;j++){
    const left=arr[j],right=arr[j+1];checks++;const swapped=left>right;if(swapped){[arr[j],arr[j+1]]=[arr[j+1],arr[j]];moves++;changed=true;}
    frames.push(snapshot(arr,{active:[j,j+1],sorted:[...sorted],checks,moves,note:`So sánh ${left} với ${right}; ${swapped?'đổi chỗ hai ô liền kề.':'giữ nguyên vì cặp đã đúng thứ tự.'}`}));
  }sorted.push(end);frames.push(snapshot(arr,{active:[end],sorted:[...sorted],checks,moves,note:`Lượt kết thúc · số lớn nhất còn lại đã về ô a[${end}].`}));if(!changed){for(let i=0;i<end;i++)sorted.push(i);break;}}
  frames.push(snapshot(arr,{sorted:arr.map((_,i)=>i),checks,moves,note:'Hoàn tất · dãy đã tăng dần.'}));return frames;
}

function buildSelectionTrace(values){
  const arr=[...values],frames=[snapshot(arr,{note:'Bắt đầu · tìm số nhỏ nhất để đặt vào đầu dãy.'})];let checks=0,moves=0;const sorted=[];
  for(let start=0;start<arr.length-1;start++){
    let min=start;frames.push(snapshot(arr,{active:[start],sorted:[...sorted],checks,moves,note:`Bắt đầu lượt ${start+1} · tạm xem a[${min}] = ${arr[min]} là nhỏ nhất.`}));
    for(let j=start+1;j<arr.length;j++){
      const candidate=arr[j],current=arr[min];checks++;if(candidate<current)min=j;
      frames.push(snapshot(arr,{active:[min,j],sorted:[...sorted],checks,moves,note:`So sánh ${candidate} với min ${current}; ${candidate<current?`cập nhật min = ${candidate}.`:`giữ min = ${arr[min]}.`}`}));
    }
    if(min!==start){const before=arr[start];[arr[start],arr[min]]=[arr[min],arr[start]];moves++;frames.push(snapshot(arr,{active:[start,min],sorted:[...sorted],checks,moves,note:`Đưa min = ${arr[start]} về đầu đoạn chưa xếp; đổi với ${before}.`}));}
    else frames.push(snapshot(arr,{active:[start],sorted:[...sorted],checks,moves,note:`Min đã ở đúng đầu đoạn · không cần đổi chỗ lượt này.`}));
    sorted.push(start);frames.push(snapshot(arr,{active:[start],sorted:[...sorted],checks,moves,note:`Cố định a[${start}] = ${arr[start]} · phần đầu đã xếp thêm một ô.`}));
  }
  frames.push(snapshot(arr,{sorted:arr.map((_,i)=>i),checks,moves,note:'Hoàn tất · dãy đã tăng dần.'}));return frames;
}

function buildInsertionTrace(values){
  const arr=[...values],frames=[snapshot(arr,{sorted:[0],note:'Bắt đầu · xem phần tử đầu tiên là đoạn đã xếp.'})];let checks=0,moves=0;const sorted=[0];
  for(let i=1;i<arr.length;i++){
    const key=arr[i];arr[i]=null;let j=i-1;
    frames.push(snapshot(arr,{active:[i],sorted:[...sorted],heldKey:key,checks,moves,note:`Nhấc key = ${key} khỏi a[${i}] để tìm vị trí chèn trong đoạn bên trái.`}));
    while(j>=0){const value=arr[j];checks++;if(value>key){arr[j+1]=value;arr[j]=null;moves++;frames.push(snapshot(arr,{active:[j,j+1],sorted:[...sorted],heldKey:key,checks,moves,note:`${value} > ${key} · dịch ${value} sang phải, để trống a[${j}].`}));j--;}
      else{frames.push(snapshot(arr,{active:[j],sorted:[...sorted],heldKey:key,checks,moves,note:`${value} ≤ ${key} · đã tìm được vị trí chèn ngay sau a[${j}].`}));break;}}
    const target=j+1;arr[target]=key;sorted.push(i);frames.push(snapshot(arr,{active:[target],sorted:[...sorted],checks,moves,note:`Đặt key = ${key} vào ô trống a[${target}].`}));
  }
  frames.push(snapshot(arr,{sorted:arr.map((_,i)=>i),checks,moves,note:'Hoàn tất · dãy đã tăng dần.'}));return frames;
}

function buildMergeTrace(values){
  const arr=[...values],frames=[snapshot(arr,{note:'Bắt đầu · chia dãy thành các đoạn nhỏ rồi trộn có thứ tự.'})];let checks=0,moves=0;
  for(let width=1;width<arr.length;width*=2){
    for(let left=0;left<arr.length;left+=width*2){
      const mid=Math.min(left+width,arr.length),right=Math.min(left+width*2,arr.length);if(mid>=right)continue;
      const first=arr.slice(left,mid),second=arr.slice(mid,right),buffer=Array(arr.length).fill(null);let i=0,j=0,out=0;
      while(i<first.length&&j<second.length){checks++;const fromFirst=first[i]<=second[j],picked=fromFirst?first[i++]:second[j++];buffer[left+out]=picked;out++;frames.push(snapshot(arr,{active:[left+out-1],range:[left,right-1],buffer:[...buffer],checks,moves,note:`So sánh hai đầu đoạn con; đưa ${picked} vào vùng trộn tạm.`}));}
      while(i<first.length){const picked=first[i++];buffer[left+out]=picked;out++;frames.push(snapshot(arr,{active:[left+out-1],range:[left,right-1],buffer:[...buffer],checks,moves,note:`Đoạn phải đã hết · đưa ${picked} còn lại vào vùng trộn.`}));}
      while(j<second.length){const picked=second[j++];buffer[left+out]=picked;out++;frames.push(snapshot(arr,{active:[left+out-1],range:[left,right-1],buffer:[...buffer],checks,moves,note:`Đoạn trái đã hết · đưa ${picked} còn lại vào vùng trộn.`}));}
      for(let k=0;k<out;k++){arr[left+k]=buffer[left+k];moves++;frames.push(snapshot(arr,{active:[left+k],range:[left,right-1],buffer:[...buffer],checks,moves,note:`Ghi ${arr[left+k]} từ vùng tạm trở lại a[${left+k}].`}));}
    }
  }
  frames.push(snapshot(arr,{sorted:arr.map((_,i)=>i),checks,moves,note:'Hoàn tất · các đoạn đã được trộn thành dãy tăng dần.'}));return frames;
}

function buildQuickTrace(values){
  const arr=[...values],frames=[snapshot(arr,{note:'Bắt đầu · chọn pivot, phân hoạch rồi xử lý hai đoạn con.'})];let checks=0,moves=0;const settled=new Set();
  function partition(low,high){
    const pivot=arr[high];let boundary=low-1;
    for(let scan=low;scan<high;scan++){
      const value=arr[scan];checks++;frames.push(snapshot(arr,{active:[scan,high],pivotIndex:high,sorted:[...settled],checks,moves,note:`So sánh ${value} với pivot ${pivot}; vùng trái giữ các số không lớn hơn pivot.`}));
      if(value<=pivot){boundary++;if(boundary!==scan){[arr[boundary],arr[scan]]=[arr[scan],arr[boundary]];moves++;frames.push(snapshot(arr,{active:[boundary,scan,high],pivotIndex:high,sorted:[...settled],checks,moves,note:`${value} ≤ ${pivot} · đưa ${value} về phía trái pivot.`}));}}
    }
    const pivotAt=boundary+1;if(pivotAt!==high){[arr[pivotAt],arr[high]]=[arr[high],arr[pivotAt]];moves++;}
    settled.add(pivotAt);frames.push(snapshot(arr,{active:[pivotAt],pivotIndex:pivotAt,sorted:[...settled],checks,moves,note:`Đặt pivot ${pivot} vào vị trí đúng a[${pivotAt}].`}));return pivotAt;
  }
  function sort(low,high){if(low>=high){if(low>=0&&low<arr.length)settled.add(low);return;}const pivot=partition(low,high);sort(low,pivot-1);sort(pivot+1,high);}
  sort(0,arr.length-1);frames.push(snapshot(arr,{sorted:arr.map((_,i)=>i),checks,moves,note:'Hoàn tất · các đoạn con đã được phân hoạch đến khi dãy tăng dần.'}));return frames;
}

function buildCompareState(values,selected=compareSelected){
  return{values:[...values],selected:[...selected],traces:Object.fromEntries(selected.map(id=>[id,compareAlgorithms[id].build(values)])),index:0};
}

function renderCompare(){
  if(!compareState||compareState.selected.join('|')!==compareSelected.join('|')||compareState.values.join(',')!==compareValues.join(','))compareState=buildCompareState(compareValues,compareSelected);
  const maxSteps=Math.max(...compareSelected.map(id=>compareState.traces[id].length)),index=Math.min(compareState.index,maxSteps-1);
  $('#compare-grid').innerHTML=compareSelected.map((id,position)=>{
    const definition=compareAlgorithms[id],frames=compareState.traces[id],frame=frames[Math.min(index,frames.length-1)],finished=index>=frames.length-1,active=new Set(frame.active||[]),sorted=new Set(frame.sorted||[]);
    const tiles=frame.arr.map((value,i)=>`<div class="compare-tile ${active.has(i)?'hot':''} ${frame.active?.[1]===i?'secondary':''} ${sorted.has(i)?'done':''} ${frame.pivotIndex===i?'pivot':''} ${value===null?'hole':''}">${value===null?'·':value}<small>${i}</small></div>`).join('');
    const buffer=frame.buffer?`<div class="compare-buffer-wrap"><span>Vùng trộn</span><div class="compare-buffer" style="--compare-count:${frame.arr.length}">${frame.buffer.map(value=>`<i class="${value!==null?'filled':''}">${value===null?'·':value}</i>`).join('')}</div></div>`:'';
    return`<article class="compare-board ${finished?'is-finished':''}" data-compare-board="${id}"><div class="compare-heading"><div><span class="section-kicker">THUẬT TOÁN ${String(position+1).padStart(2,'0')}</span><h2>${definition.name}</h2></div><span class="method-symbol ${definition.color}">${definition.symbol}</span></div><p class="compare-explain">${definition.short} · cùng xử lý dãy ${frame.arr.length} số.</p><div class="compare-visual" style="--compare-count:${frame.arr.length}" aria-label="Mảng tại bước ${Math.min(index+1,frames.length)} của ${definition.name}">${tiles}</div>${buffer}<p class="compare-note">${frame.note}</p><div class="compare-metrics"><div class="metric"><span>Tiến độ</span><b>${Math.min(index+1,frames.length)} / ${frames.length}</b></div><div class="metric"><span>So sánh</span><b>${frame.checks}</b></div><div class="metric"><span>${definition.moveLabel}</span><b>${frame.moves}</b></div></div></article>`;
  }).join('');
  $('#compare-selection-status').textContent=`Đang đối chiếu ${compareSelected.length} thuật toán trên cùng một dãy ${compareValues.length} số.`;
  $('#compare-step-status').textContent=`Bước chung ${Math.min(index+1,maxSteps)} / ${maxSteps} · mô hình xong trước sẽ giữ trạng thái cuối.`;
  $('#compare-back').disabled=index===0;$('#compare-next').disabled=index>=maxSteps-1;
}
