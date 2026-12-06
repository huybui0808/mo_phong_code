const MAX_SEQUENCE_ITEMS=15;

function buildLessonTabs(){
  const select=$('#lesson-picker'),tabs=$('#lesson-tabs');
  const selected=select.value||'loop',assigned=new Set();
  const groups=chapterData.map(chapter=>({title:chapter.title,lessons:chapter.lessons.flatMap(id=>{
    if(!lessonDetails[id]||assigned.has(id))return[];
    assigned.add(id);return[{id,lesson:lessonDetails[id]}];
  })})).filter(group=>group.lessons.length);
  const unassigned=Object.keys(lessonDetails).filter(id=>!assigned.has(id));
  if(unassigned.length)groups.push({title:'Chưa xếp chủ đề',lessons:unassigned.map(id=>({id,lesson:lessonDetails[id]}))});
  select.innerHTML=groups.map(group=>`<optgroup label="${escapeHtml(group.title)}">${group.lessons.map(({id,lesson})=>`<option value="${escapeHtml(id)}">${escapeHtml(lesson.title)}</option>`).join('')}</optgroup>`).join('');select.value=lessonDetails[selected]?selected:'loop';
  const count=Object.keys(lessonDetails).length,approximateCount=count>=90?'90+':'80+';
  $('#lesson-picker-count').textContent=`${approximateCount} mô phỏng`;
  $('#lesson-menu-count').textContent=`${approximateCount} bài tương tác`;
  $('#simulation-library-note').textContent=`${approximateCount} bài có mô phỏng từng bước; thư viện hiển thị số lượng chính xác.`;
  const homeCount=$('#home-simulation-count');if(homeCount)homeCount.textContent=approximateCount;
  const libraryCount=$('#library-ready-count');if(libraryCount)libraryCount.textContent=count;
  tabs.innerHTML=groups.map(group=>`<div class="lesson-chapter-heading" role="heading" aria-level="3"><span>${escapeHtml(group.title)}</span><small>${group.lessons.length} bài</small></div>${group.lessons.map(({id,lesson})=>`<button type="button" class="lesson-tab" data-lesson-tab="${escapeHtml(id)}" aria-pressed="false">${escapeHtml(lesson.title)}</button>`).join('')}`).join('');
  tabs.addEventListener('click',event=>{const button=event.target.closest('[data-lesson-tab]');if(button)setLesson(button.dataset.lessonTab);});
}

function validateDataset(raw){
  const tokens=raw.split(',').map(part=>part.trim());if(tokens.some(token=>token===''))return{ok:false,message:'Có ô đang để trống. Hãy nhập số nguyên vào mọi ô.'};
  if(tokens.some(token=>!/^[-+]?\d+$/.test(token)))return{ok:false,message:'Dữ liệu này cần là số nguyên. Hãy bỏ chữ và ký tự lạ rồi thử lại.'};
  const nums=tokens.map(Number);if(nums.some(n=>!Number.isSafeInteger(n)))return{ok:false,message:'Có số vượt quá giới hạn an toàn của demo.'};if(!Number.isSafeInteger(nums.reduce((sum,n)=>sum+n,0)))return{ok:false,message:'Tổng dãy vượt quá giới hạn tính an toàn. Hãy giảm các giá trị.'};
  if(nums.length<1||nums.length>MAX_SEQUENCE_ITEMS)return{ok:false,message:`Dãy cần có từ 1 đến ${MAX_SEQUENCE_ITEMS} số để mô phỏng rõ ràng.`};return{ok:true,values:nums,message:`Hợp lệ · ${nums.length} số nguyên đã sẵn sàng.`};
}
function isSequenceDatasetType(type){return ['array','array-target','sorted-target'].includes(type);}
function validateStringPair(raw){
  const parts=raw.split(';').map(part=>part.trim());
  if(parts.length!==2)return{ok:false,message:'Nhập hai chuỗi và ngăn bằng dấu chấm phẩy. Ví dụ: ABCD; ACD'};
  if(parts.some(part=>!/^[A-Za-z0-9]{1,6}$/.test(part)))return{ok:false,message:'Mỗi chuỗi cần 1–6 ký tự chữ hoặc số ASCII, không để trống.'};
  return{ok:true,values:parts,message:`Hợp lệ · hai chuỗi dài ${parts[0].length} và ${parts[1].length} ký tự.`};
}
function getDatasetConfig(lesson=lessonDetails[currentLesson]){
  if(lesson.kind==='palindrome')return{type:'string',label:'Chuỗi chữ hoặc số',placeholder:'Ví dụ: level hoặc 12321'};
  if(lesson.dataInput&&typeof lesson.dataInput==='object')return lesson.dataInput;
  if(lesson.dataInput===true)return{type:'array'};
  if(lesson.kind==='loop')return{type:'array',label:'Dãy số cần cộng dồn',min:-1000000,max:1000000,placeholder:'Ví dụ: 2, 5, 1, 4'};
  if(lesson.kind==='factorial')return{type:'scalar',label:'Số n đang dùng',min:0,max:8,placeholder:'Ví dụ: 4'};
  if(lesson.kind==='condition')return{type:'scalar',label:'Điểm score đang dùng',min:0,max:100,placeholder:'Ví dụ: 82'};
  return{type:'none'};
}
function validateStringTarget(raw){
  const parts=String(raw??'').split(';').map(part=>part.trim());
  if(parts.length!==2)return{ok:false,message:'Nhập chuỗi cần đếm; rồi đúng một ký tự mục tiêu. Ví dụ: ABAA; A'};
  if(!/^[A-Za-z0-9]{1,12}$/.test(parts[0]))return{ok:false,message:'Chuỗi cần đếm phải có 1–12 ký tự chữ hoặc số ASCII.'};
  if(!/^[A-Za-z0-9]$/.test(parts[1]))return{ok:false,message:'Ký tự mục tiêu cần đúng một ký tự chữ hoặc số ASCII.'};
  return{ok:true,values:parts,message:`Hợp lệ · ${parts[0].length} ký tự và mục tiêu ${parts[1]}.`};
}
function validateConfiguredNumbers(raw,config=getDatasetConfig()){
  if(config.type==='string'){
    const value=String(raw??'').trim();
    if(!/^[A-Za-z0-9]{1,12}$/.test(value))return{ok:false,message:'Nhập từ 1 đến 12 ký tự chữ hoặc số A–Z, 0–9.'};
    return{ok:true,values:[value],message:`Hợp lệ · chuỗi có ${value.length} ký tự chữ/số.`};
  }
  if(config.type==='string-pair')return validateStringPair(raw);
  if(config.type==='string-target')return validateStringTarget(raw);
  if(config.type==='coin-change'){
    const parts=raw.split(';');if(parts.length!==2)return{ok:false,message:'Nhập số tiền; rồi các mệnh giá. Ví dụ: 6; 1, 3, 4'};
    if(!/^\d+$/.test(parts[0].trim()))return{ok:false,message:'Số tiền cần là số nguyên từ 0 đến 12.'};
    const amount=Number(parts[0].trim()),coinResult=validateDataset(parts[1].trim());if(amount>12)return{ok:false,message:'Số tiền tối đa trong bảng mô phỏng là 12.'};if(!coinResult.ok)return coinResult;
    if(coinResult.values.length>5)return{ok:false,message:'Chọn từ 1 đến 5 mệnh giá để bảng còn rõ.'};
    if(coinResult.values.some(coin=>coin<1||coin>12))return{ok:false,message:'Mỗi mệnh giá phải từ 1 đến 12.'};
    if(new Set(coinResult.values).size!==coinResult.values.length)return{ok:false,message:'Mỗi mệnh giá chỉ nhập một lần.'};
    return{ok:true,values:[amount,...coinResult.values],message:`Hợp lệ · đổi ${amount} bằng ${coinResult.values.length} mệnh giá.`};
  }
  if(config.type==='knapsack'){
    const parts=raw.split(';');if(parts.length!==2)return{ok:false,message:'Nhập sức chứa, dấu ; rồi các cặp khối lượng:giá trị. Ví dụ: 5; 2:3, 3:4, 4:5'};
    const capacityText=parts[0].trim(),pairTexts=parts[1].split(',').map(part=>part.trim());
    if(!/^\d+$/.test(capacityText))return{ok:false,message:'Sức chứa phải là số nguyên từ 1 đến 8 kg.'};
    const capacity=Number(capacityText);if(capacity<1||capacity>8)return{ok:false,message:'Sức chứa phải từ 1 đến 8 kg để bảng DP hiển thị rõ.'};
    if(pairTexts.length<1||pairTexts.length>5)return{ok:false,message:'Nhập từ 1 đến 5 món, mỗi món theo dạng khối lượng:giá trị.'};
    const values=[capacity];
    for(const pair of pairTexts){const match=pair.match(/^(\d+)\s*:\s*(\d+)$/);if(!match)return{ok:false,message:'Mỗi món cần đúng dạng khối lượng:giá trị, ví dụ 2:3.'};const weight=Number(match[1]),value=Number(match[2]);if(weight<1||weight>8)return{ok:false,message:'Khối lượng mỗi món cần là số nguyên từ 1 đến 8 kg.'};if(value>1000)return{ok:false,message:'Giá trị mỗi món cần từ 0 đến 1000.'};values.push(weight,value);}
    return{ok:true,values,message:`Hợp lệ · sức chứa ${capacity} kg, ${pairTexts.length} món đã sẵn sàng.`};
  }
  if(config.type==='array-target'||config.type==='sorted-target'){
    const parts=raw.split(';');if(parts.length!==2)return{ok:false,message:'Hãy ngăn dãy số và mục tiêu bằng dấu chấm phẩy. Ví dụ: 2, 5, 8; 5'};
    const arrayResult=validateDataset(parts[0].trim()),targetResult=validateDataset(parts[1].trim());if(!arrayResult.ok)return arrayResult;if(!targetResult.ok)return targetResult;
    if(targetResult.values.length!==1)return{ok:false,message:'Phần sau dấu chấm phẩy cần đúng một số mục tiêu.'};
    const min=config.min??-1000000,max=config.max??1000000,all=[...arrayResult.values,...targetResult.values];if(all.some(value=>value<min||value>max))return{ok:false,message:`Mỗi số cần nằm trong khoảng ${min} đến ${max}.`};
    if(config.type==='sorted-target'&&arrayResult.values.some((value,index,values)=>index>0&&values[index-1]>value))return{ok:false,message:'Dãy trước dấu chấm phẩy phải được xếp tăng dần.'};
    if(config.type==='sorted-target'&&arrayResult.values.length<2)return{ok:false,message:'Dãy cần ít nhất hai số để chạy thuật toán hai con trỏ.'};
    return{ok:true,values:all,message:config.type==='sorted-target'?`Hợp lệ · ${arrayResult.values.length} số tăng dần và mục tiêu ${targetResult.values[0]}.`:`Hợp lệ · ${arrayResult.values.length} số và mục tiêu ${targetResult.values[0]}.`};
  }
  const result=validateDataset(raw);if(!result.ok)return result;
  if(config.type==='array'&&config.minItems&&result.values.length<config.minItems)return{ok:false,message:`Bài này cần ít nhất ${config.minItems} số để tạo được mô hình.`};
  const exact=config.type==='scalar'?1:config.type==='pair'?2:null;
  if(exact!==null&&result.values.length!==exact)return{ok:false,message:config.type==='scalar'?'Bài này cần đúng một số nguyên.':`Bài này cần đúng hai số nguyên, cách nhau bằng dấu phẩy.`};
  if(config.type==='scalar'&&currentLesson==='factorial'&&result.values[0]<0)return{ok:false,message:'Số n của bài giai thừa phải từ 0 trở lên.'};
  const min=config.min??(config.type==='array'?-Number.MAX_SAFE_INTEGER:0),max=config.max??(config.type==='array'?Number.MAX_SAFE_INTEGER:currentLesson==='factorial'?8:currentLesson==='condition'?100:1000000);
  if(result.values.some(value=>value<min||value>max))return{ok:false,message:`Mỗi số cần nằm trong khoảng ${min} đến ${max}.`};
  if(config.nonZeroIndices?.some(index=>result.values[index]===0))return{ok:false,message:'Số b phải khác 0 vì chương trình dùng b làm số chia.'};
  return{...result,message:config.type==='pair'?`Hợp lệ · hai số nguyên ${result.values.join(' và ')} đã sẵn sàng.`:config.type==='scalar'?`Hợp lệ · nạp số nguyên ${result.values[0]}.`:result.message};
}
function setDatasetMessage(message,isError=false){$('#dataset-feedback').textContent=message;$('#dataset-feedback').classList.toggle('error',isError);}
function getDatasetScenarioPresets(id=currentLesson){
  if(id==='variables')return[
    {label:'Tuổi phổ biến · 18',input:'18'},
    {label:'Biên nhỏ · 0',input:'0'}
  ];
  if(id==='io')return[
    {label:'Đọc tuổi · 18',input:'18'},
    {label:'Biên nhỏ · 0',input:'0'}
  ];
  if(id==='casts')return[
    {label:'Chia hết · 8 và 2',input:'8, 2'},
    {label:'Có phần lẻ · 11 và 4',input:'11, 4'}
  ];
  if(id==='scope')return[
    {label:'Hai giá trị khác nhau',input:'42, 77'},
    {label:'Mẫu cơ bản · 60 và 90',input:'60, 90'}
  ];
  if(id==='base-summary')return[
    {label:'Đơn giá 20 · 4 món',input:'20, 4'},
    {label:'Số lượng bằng 0',input:'12, 0'}
  ];
  if(id==='switch-case')return[
    {label:'Khớp case 2',input:'2'},
    {label:'Đi vào default',input:'9'}
  ];
  if(id==='do-while')return[
    {label:'Dừng sau thân đầu tiên',input:'1'},
    {label:'Chạy nhiều lượt',input:'5'}
  ];
  if(id==='char-frequency')return[
    {label:'Đếm chữ A trong ABAA',input:'ABAA; A'},
    {label:'Đếm chữ N trong BANANA',input:'BANANA; N'}
  ];
  if(id==='anagram')return[
    {label:'Cùng tần suất · LISTEN / SILENT',input:'LISTEN; SILENT'},
    {label:'Khác tần suất · APPLE / PLEAT',input:'APPLE; PLEAT'}
  ];
  if(id==='substring-search')return[
    {label:'Tìm thấy · BANANA / ANA',input:'BANANA; ANA'},
    {label:'Không có mẫu · BANANA / Z',input:'BANANA; Z'}
  ];
  if(id==='complexity-basics')return[
    {label:'n nhỏ · 4 phần tử',input:'4'},
    {label:'Mẫu đang dùng · n = 8',input:'8'},
    {label:'n vừa · 16 phần tử',input:'16'},
    {label:'n lớn · 64 phần tử',input:'64'}
  ];
  if(id==='operators')return[
    {label:'Mẫu quen thuộc · 17 và 5',input:'17, 5'},
    {label:'Có số âm · xem dấu của phép chia dư',input:'-7, 3'},
    {label:'Số 0 ở tử số',input:'0, 5'},
    {label:'Chia cho số âm',input:'7, -3'}
  ];
  if(id==='loop')return[
    {label:'Một phần tử · kiểm tra số vòng tối thiểu',input:'7'},
    {label:'Có số âm và số 0',input:'-4, 0, 7, -2'},
    {label:'Giá trị lặp · cộng từng lượt',input:'3, 3, 3, 3'}
  ];
  const sorting=[
    {label:'Dãy đã tăng dần',input:'1, 2, 3, 4, 5'},
    {label:'Dãy đã giảm dần',input:'5, 4, 3, 2, 1'},
    {label:'Có phần tử trùng nhau',input:'4, 2, 4, 1, 2'},
    {label:'Số âm và số dương',input:'-3, 2, -1, 5, 0'}
  ];
  if(sortingLessonIds.has(id))return sorting;
  if(id==='linear-search')return[
    {label:'Tìm thấy ở đầu dãy',input:'3, 8, 4, 7, 2; 3'},
    {label:'Tìm thấy ở giữa dãy',input:'3, 8, 4, 7, 2; 4'},
    {label:'Tìm thấy ở cuối dãy',input:'3, 8, 4, 7, 2; 2'},
    {label:'Không có trong dãy',input:'3, 8, 4, 7, 2; 6'}
  ];
  if(id==='binary')return[
    {label:'Tìm thấy ở đầu dãy',input:'1, 3, 5, 7, 9, 11, 13; 1'},
    {label:'Tìm thấy gần giữa',input:'1, 3, 5, 7, 9, 11, 13; 7'},
    {label:'Tìm thấy ở cuối dãy',input:'1, 3, 5, 7, 9, 11, 13; 13'},
    {label:'Không có trong dãy',input:'1, 3, 5, 7, 9, 11, 13; 8'},
    {label:'Dãy có giá trị trùng',input:'1, 3, 5, 5, 9, 11; 5'}
  ];
  if(id==='frequency')return[
    {label:'Có nhiều lần xuất hiện',input:'2, 5, 2, 1, 2, 4; 2'},
    {label:'Chỉ xuất hiện một lần',input:'2, 5, 2, 1, 2, 4; 5'},
    {label:'Không xuất hiện',input:'2, 5, 2, 1, 2, 4; 9'}
  ];
  if(id==='two-sum')return[
    {label:'Cặp nằm ở hai đầu dãy',input:'1, 2, 4, 7, 11; 12'},
    {label:'Cặp gần giữa dãy',input:'1, 2, 4, 7, 11; 6'},
    {label:'Không có cặp phù hợp',input:'1, 2, 4, 7, 11; 30'}
  ];
  if(id==='prime-check')return[
    {label:'Biên nhỏ · 0',input:'0'},
    {label:'Biên nhỏ · 1',input:'1'},
    {label:'Số nguyên tố nhỏ nhất',input:'2'},
    {label:'Số nguyên tố',input:'29'},
    {label:'Hợp số có ước giữa',input:'49'},
    {label:'Số nguyên tố lớn hơn',input:'1000003'}
  ];
  if(id==='fibonacci'||id==='factorial')return[
    {label:'Điều kiện cơ sở · n = 0',input:'0'},
    {label:'Điều kiện cơ sở · n = 1',input:'1'},
    {label:'Trường hợp vừa',input:'5'},
    {label:'Trường hợp lớn nhất trong demo',input:'8'}
  ];
  if(id==='gcd-euclid')return[
    {label:'Có ước chung lớn hơn 1',input:'48, 18'},
    {label:'Hai số nguyên tố cùng nhau',input:'7, 13'},
    {label:'Một số bằng 0',input:'0, 12'}
  ];
  if(id==='condition')return[
    {label:'Dưới ngưỡng',input:'45, 60'},
    {label:'Đúng tại ngưỡng',input:'60, 60'},
    {label:'Vượt ngưỡng',input:'82, 60'}
  ];
  if(id==='array-sum')return[
    {label:'Dãy tăng dần',input:'1, 2, 3, 4, 5'},
    {label:'Có số âm và số dương',input:'-4, 0, 7, -2'},
    {label:'Giá trị lặp',input:'3, 3, 3, 3'}
  ];
  if(id==='find-max'||id==='find-number-max')return[
    {label:'Giá trị lớn nhất ở đầu',input:'9, 2, 5, 1'},
    {label:'Giá trị lớn nhất ở cuối',input:'2, 5, 1, 9'},
    {label:'Có nhiều giá trị bằng nhau',input:'7, 2, 7, 1'},
    {label:'Toàn số âm',input:'-8, -2, -5, -11'}
  ];
  if(id==='reverse-array')return[
    {label:'Số phần tử lẻ',input:'1, 2, 3, 4, 5'},
    {label:'Số phần tử chẵn',input:'1, 2, 3, 4, 5, 6'},
    {label:'Có giá trị trùng',input:'2, 5, 2, 1'}
  ];
  if(id==='multiplication-table'||id==='matrix')return[
    {label:'Biên nhỏ · 1 × 1',input:'1, 1'},
    {label:'Bảng chữ nhật',input:'3, 5'},
    {label:'Bảng vuông lớn nhất',input:'5, 5'}
  ];
  if(['nested-loops','pattern-rectangle','pattern-inverted-triangle','pattern-pyramid','pattern-diamond','pattern-hollow-square','pattern-x','pattern-right-triangle','pattern-inverted-pyramid','pattern-hollow-pyramid','pattern-hollow-diamond','pattern-butterfly','pattern-checkerboard','pattern-floyd-triangle','pattern-number-triangle','sum-n'].includes(id)){
    const config=getDatasetConfig(lessonDetails[id]),minimum=config.min??1,maximum=config.max??10;
    return[
      {label:`Kích thước nhỏ nhất · n = ${minimum}`,input:String(minimum)},
      {label:'Kích thước vừa · n = 5',input:'5'},
      {label:'Kích thước lớn nhất · n = 10',input:'10'}
    ].filter(item=>{const value=Number(item.input);return value>=minimum&&value<=maximum;});
  }
  if(id==='knapsack')return[
    {label:'Vừa khít · hai món tổng khối lượng đúng 5',input:'5; 2:3, 3:4, 4:5'},
    {label:'Một món nặng hơn sức chứa',input:'4; 5:9, 2:3, 3:4'},
    {label:'Nhiều món · chọn giá trị tối ưu',input:'8; 2:3, 3:4, 4:6, 5:8'}
  ];
  if(id==='coin-change')return[
    {label:'Đổi được bằng nhiều cách',input:'6; 1, 3, 4'},
    {label:'Ít mệnh giá · phải ghép 2 đồng',input:'10; 4, 6'},
    {label:'Không thể tạo đúng số tiền',input:'7; 4, 6'}
  ];
  if(id==='hanoi')return[
    {label:'Biên nhỏ · 1 đĩa',input:'1'},
    {label:'Mẫu trực quan · 3 đĩa',input:'3'},
    {label:'Trường hợp lớn nhất · 8 đĩa',input:'8'}
  ];
  if(id==='queue'||id==='stack')return[
    {label:'Hai phần tử',input:'4, 7'},
    {label:'Nhiều phần tử',input:'4, 7, 2, 5, 1, 8'},
    {label:'Giá trị âm và dương',input:'-3, 0, 5, -1'}
  ];
  if(id==='linkedlist')return[
    {label:'Chèn vào danh sách hai node',input:'3, 8, 12'},
    {label:'Danh sách dài hơn',input:'2, 5, 8, 12, 6'},
    {label:'Giá trị âm',input:'-4, 0, 7, -2'}
  ];
  if(id==='lis')return[
    {label:'Đã tăng sẵn',input:'1, 2, 3, 4, 5'},
    {label:'Đảo chiều',input:'5, 4, 3, 2, 1'},
    {label:'Nhiều đoạn tăng',input:'3, 1, 2, 5, 4, 6'},
    {label:'Có giá trị trùng',input:'2, 2, 3, 1, 4'}
  ];
  if(id==='heap-priority')return[
    {label:'Đầu vào tăng dần',input:'1, 2, 3, 4, 5'},
    {label:'Đầu vào giảm dần',input:'5, 4, 3, 2, 1'},
    {label:'Có phần tử trùng',input:'4, 9, 4, 2, 9'}
  ];
  if(id==='pointer-swap')return[
    {label:'Giá trị thuận',input:'3, 8'},
    {label:'Có số âm',input:'-5, 9'},
    {label:'Hai giá trị bằng nhau',input:'6, 6'}
  ];
  if(id==='pointer')return[
    {label:'Hai giá trị dương',input:'5, 9'},
    {label:'Có số âm',input:'-5, 9'},
    {label:'Hai ô bằng nhau',input:'6, 6'}
  ];
  if(id==='pointer-deref'||id==='reference-function')return[
    {label:'Giá trị dương nhỏ',input:'5'},
    {label:'Giá trị bằng 0',input:'0'},
    {label:'Giá trị âm',input:'-8'}
  ];
  if(id==='function-parameters')return[
    {label:'Đối số bằng 0 · hàm trả 0',input:'0'},
    {label:'Đối số dương · square(4)',input:'4'},
    {label:'Đối số âm · bình phương vẫn dương',input:'-3'}
  ];
  if(id==='queens')return[
    {label:'Bàn nhỏ nhất có nghiệm · 4 × 4',input:'4'},
    {label:'Bàn vừa · 5 × 5',input:'5'},
    {label:'Bàn lớn nhất trong demo · 8 × 8',input:'8'}
  ];
  if(id==='break-continue')return[
    {label:'Không gặp break · chỉ lọc số chẵn',input:'2, 3, 4, 5, 8'},
    {label:'Dừng tại 7 · bỏ qua số lẻ trước đó',input:'2, 3, 4, 5, 7, 8'},
    {label:'break xuất hiện ngay đầu dãy',input:'7, 2, 4'}
  ];
  if(id==='lcs')return[
    {label:'Hai chuỗi có thứ tự gần giống nhau',input:'ABCD; ACD'},
    {label:'Có ký tự lặp',input:'BANANA; ATANA'},
    {label:'Không có ký tự chung',input:'ABC; XYZ'}
  ];
  if(id==='palindrome')return[
    {label:'Chuỗi chữ đối xứng',input:'level'},
    {label:'Chuỗi số đối xứng',input:'12321'},
    {label:'Chuỗi không đối xứng',input:'12345'}
  ];
  return[];
}
function syncDatasetScenarioPicker(){
  const wrap=$('#dataset-scenario-wrap'),select=$('#dataset-scenario');
  if(!wrap||!select)return;
  const presets=getDatasetScenarioPresets(currentLesson),directionWrap=$('#dataset-direction-wrap'),direction=$('#dataset-direction');
  wrap.hidden=presets.length===0;
  if(select.dataset.lesson!==currentLesson){
    select.dataset.lesson=currentLesson;
    select.innerHTML='<option value="">Chọn tình huống để minh họa</option>'+presets.map((preset,index)=>`<option value="${index}">${escapeHtml(preset.label)}</option>`).join('');
    select.value='';
  }
  const isSorting=sortingLessonIds.has(currentLesson);
  if(directionWrap)directionWrap.hidden=!isSorting;
  if(direction&&isSorting)direction.value=sortDirectionFor(currentLesson);
}
function syncDatasetInput(){const config=getDatasetConfig();if(config.type==='string')$('#dataset-input').value=stringInput;else if(config.type==='string-pair'||config.type==='string-target')$('#dataset-input').value=(stringPairInput[currentLesson]||['ABCD','ACD']).join('; ');else if(config.type==='array-target'||config.type==='sorted-target')$('#dataset-input').value=`${dataValues.slice(0,-1).join(', ')}; ${dataValues.at(-1)}`;else if(config.type==='knapsack')$('#dataset-input').value=`${dataValues[0]}; ${Array.from({length:Math.floor((dataValues.length-1)/2)},(_,i)=>`${dataValues[1+i*2]}:${dataValues[2+i*2]}`).join(', ')}`;else if(config.type==='coin-change')$('#dataset-input').value=`${dataValues[0]}; ${dataValues.slice(1).join(', ')}`;else $('#dataset-input').value=dataValues.join(', ');}
