let lessonTraceCacheKey=null,lessonTraceCacheFrames=null;
function getLessonSteps(){
  const cacheKey=JSON.stringify([currentLesson,dataValues,stringInput,stringPairInput[currentLesson]||null,sortDirectionFor(currentLesson)]);
  if(cacheKey===lessonTraceCacheKey)return lessonTraceCacheFrames;
  lessonTraceCacheKey=cacheKey;lessonTraceCacheFrames=buildLessonSteps();return lessonTraceCacheFrames;
}
function buildLessonSteps(){
  const lesson=lessonDetails[currentLesson];
  const values=dataValues;
  if(completionTraceFactories[currentLesson])return completionTraceFactories[currentLesson](values,sortDirectionFor(currentLesson));
  if(expandedTraceFactories[currentLesson])return expandedTraceFactories[currentLesson](values);
  if(lesson.kind==='condition'){
    const score=Number(values[0]??82),threshold=Number(values[1]??60),passes=score>=threshold,branch=passes?'true':'false',outcome=passes?'Đạt':'Cần cố gắng',branchName=passes?'if':'else',conditionText=`${score} >= ${threshold} → ${passes?'true':'false'}`;
    const make=(label,detail,summary,line,phase,tokenPos,result=null)=>({label,detail,summary,line,vars:[['score',score,'Điểm đầu vào',true],['ngưỡng',threshold,'Mốc cần đạt',false],['điều kiện',phase==='input'?'chưa xét':passes?'true':'false',phase==='input'?'Chờ kiểm tra':passes?'Chọn nhánh if':'Chọn nhánh else',phase!=='input'],['result',result??'chưa gán','Giá trị đầu ra',!!result]],scene:{score,threshold,passes,branch:['route-start','route-mid','result','done'].includes(phase)?branch:null,phase,tokenPos,result,outcome}});
    return [
      make('Đọc điểm đầu vào',`score nhận giá trị ${score}. Chương trình đưa dữ liệu tới biểu thức if.`,`score = ${score}`,0,'input','input'),
      make('Đánh giá điều kiện',`${score} >= ${threshold} là ${passes?'true':'false'}. Chỉ một trong hai nhánh sẽ được thực hiện.`,conditionText,3,'evaluate','condition'),
      make(`Đi vào nhánh ${passes?'TRUE':'FALSE'}`,`Điều kiện ${passes?'đúng':'sai'} nên luồng rẽ sang nhánh ${branchName}.`,passes?'true':'false',passes?4:5,'route-start','routeStart'),
      make('Giá trị đang đi trên nhánh',`score = ${score} chạy dọc đường ${passes?'TRUE · if':'FALSE · else'} tới lệnh gán kết quả.`,`score = ${score} → ${branchName}`,passes?4:6,'route-mid','routeMid'),
      make('Tới lệnh gán trong nhánh',`Luồng đã tới nhánh ${branchName}; lệnh gán result = “${outcome}” được thực hiện.`,`result = “${outcome}”`,passes?4:6,'result','result',outcome),
      make('Kết thúc if / else',`Nhánh ${branchName} đã chạy xong. result giữ giá trị “${outcome}”; nhánh còn lại được bỏ qua.`,`result = “${outcome}”`,7,'done',null,outcome)
    ];
  }
  if(extraLessonDetails[currentLesson])return lesson.steps.map(([label,detail,summary,line,vars,scene])=>({label,detail,summary,line,vars,scene}));
  if(lesson.kind==='loop'){
    const frames=[];let total=0,i=0;
    frames.push({label:'Khởi tạo biến tích lũy',detail:'Trước khi lặp, total được đặt bằng 0 để bắt đầu cộng dồn.',active:-1,i:0,consumed:0,sum:0,line:1,phase:'setup',summary:'total = 0'});
    frames.push({label:'Khởi tạo vòng for',detail:'Phần đầu của for đặt i = 0. i là chỉ số của ô mảng sẽ được xét đầu tiên.',active:0,i:0,consumed:0,sum:0,line:2,phase:'initialize',summary:'i = 0'});
    while(true){
      const condition=i<values.length;
      frames.push({label:condition?'Kiểm tra điều kiện':'Điều kiện sai · thoát vòng lặp',detail:`Kiểm tra i < ${values.length}: ${i} < ${values.length} là ${condition?'đúng':'sai'}.${condition?' Lượt này được phép chạy.':` Đã đọc hết mảng; total giữ nguyên ${total}.`}`,active:condition?i:-1,i,consumed:i,sum:total,line:2,phase:condition?'condition':'stop',condition,summary:`${i} < ${values.length} → ${condition?'đúng':'sai'}`});
      if(!condition)break;
      const before=total;total+=values[i];
      frames.push({label:`Cộng ô a[${i}] vào total`,detail:`Đọc a[${i}] = ${values[i]}, rồi thực hiện total += a[i]: ${before} + ${values[i]} = ${total}.`,active:i,i,consumed:i+1,sum:total,line:3,phase:'body',transfer:values[i],transferIndex:i,condition:true,summary:`${before} + ${values[i]} = ${total}`});
      i++;
      frames.push({label:'Tăng chỉ số',detail:`Phần cuối của for chạy ++i. Chỉ số tăng lên ${i}, rồi quay lại kiểm tra điều kiện.`,active:i<values.length?i:-1,i,consumed:i,sum:total,line:2,phase:'increment',condition:i<values.length,summary:`++i → ${i}`});
    }
    frames.push({label:'In tổng ra màn hình',detail:`Vòng lặp đã dừng. cout << total in giá trị ${total} ra stdout.`,active:-1,i,consumed:values.length,sum:total,line:5,phase:'output',output:total,condition:false,summary:`cout << ${total}`});
    frames.push({label:'Kết thúc chương trình',detail:`return 0 kết thúc main; kết quả ${total} vẫn được giữ trong total.`,active:-1,i,consumed:values.length,sum:total,line:6,phase:'done',output:total,condition:false,summary:`total = ${total}`});
    return frames;
  }
  if(lesson.kind==='palindrome'){
    const chars=Array.from(stringInput),frames=[{label:'Đặt hai con trỏ ở hai đầu',detail:`left bắt đầu ở 0, right ở ${Math.max(0,chars.length-1)}. Ta so sánh cặp ký tự ngoài cùng trước.`,chars,left:0,right:Math.max(0,chars.length-1),matched:[],line:1,summary:'Sẵn sàng so sánh'}];let left=0,right=chars.length-1,matched=[];
    while(left<right){const same=chars[left]===chars[right];if(same)matched=[...matched,left,right];frames.push({label:same?'Cặp ký tự trùng nhau':'Phát hiện cặp khác nhau',detail:`word[${left}] là “${chars[left]}”, word[${right}] là “${chars[right]}” → ${same?'hai ký tự giống nhau, tiếp tục vào giữa':'hai ký tự khác nhau, chuỗi không đối xứng'}.`,chars,left,right,matched:[...matched],same,line:same?4:3,summary:same?'Giống nhau':'Khác nhau'});if(!same)break;left++;right--;}
    const palindrome=frames.every(f=>f.same!==false);frames.push({label:palindrome?'Chuỗi đối xứng':'Chuỗi không đối xứng',detail:palindrome?'Mọi cặp ký tự từ hai đầu đều khớp nhau. Hai con trỏ đã gặp hoặc vượt qua nhau.':'Có ít nhất một cặp ký tự không khớp, vì vậy kết quả là false.',chars,left,right,matched:[...matched],palindrome,line:palindrome?6:3,summary:palindrome?'true · đối xứng':'false · không đối xứng'});return frames;
  }
  if(lesson.kind==='bubble'){
    const arr=[...values],ids=arr.map((_,index)=>index),frames=[],descending=sortDirectionFor(currentLesson)==='desc',orderWord=descending?'giảm dần':'tăng dần',outOfOrder=descending?(left,right)=>left<right:(left,right)=>left>right;let i=null,j=null,checks=0,swaps=0,sortedFrom=arr.length;
    const emit=(label,detail,line,phase,options={})=>{
      const pair=options.pair??null;
      frames.push({label,detail,arr:[...arr],ids:[...ids],pair,examinedIndices:options.examinedIndices??[],phase,resolved:phase==='resolved',sortedFrom,checks,swaps,i,j,line,condition:options.condition,didSwap:options.didSwap,output:options.output??null,summary:options.summary,
        vars:[['i',i??'—','Lượt ngoài đang chạy',i!==null],['j',j??'—','Vị trí trong lượt',j!==null],['cặp kề',pair?`${arr[pair[0]]}, ${arr[pair[1]]}`:'—','a[j], a[j+1]',!!pair],['số đổi',swaps,'Tổng số lần hoán đổi',true]]});
    };
    emit('Bắt đầu chương trình','main bắt đầu; dãy đầu vào sẽ được đưa vào mảng.',4,'start',{summary:'Bắt đầu main'});
    emit('Tạo mảng đầu vào',`a chứa ${arr.length} số: ${arr.join(', ')}.`,5,'setup',{summary:`nạp ${arr.length} phần tử`});
    emit('Đếm số phần tử',`n = ${arr.length}; các lượt sẽ thu hẹp dần phần đuôi đã đúng vị trí.`,6,'size',{summary:`n = ${arr.length}`});
    i=0;emit('Khởi tạo lượt ngoài','Đặt i = 0 để bắt đầu lượt nổi bọt đầu tiên.',7,'initialize',{summary:'i = 0'});
    while(true){
      const outerCondition=i<arr.length-1;
      if(!outerCondition)sortedFrom=0;
      emit(outerCondition?'Kiểm tra lượt ngoài':'Điều kiện lượt ngoài sai · kết thúc',`Kiểm tra i < n - 1: ${i} < ${arr.length-1} là ${outerCondition?'đúng':'sai'}.${outerCondition?' Bắt đầu lượt mới.':'Mọi cặp cần thiết đã được xét.'}`,8,outerCondition?'outer-condition':'outer-exit',{condition:outerCondition,summary:`${i} < ${arr.length-1} → ${outerCondition?'đúng':'sai'}`});
      if(!outerCondition)break;
      j=0;emit('Khởi tạo vị trí trong lượt','Đặt j = 0 để so sánh từ đầu đoạn chưa xếp.',9,'inner-initialize',{summary:'j = 0'});
      const end=arr.length-i-1;
      while(true){
        const innerCondition=j<end;
        if(!innerCondition)sortedFrom=Math.min(sortedFrom,end);
        emit(innerCondition?'Kiểm tra còn cặp kề nhau':'Hết cặp trong lượt',`Kiểm tra j < n - i - 1: ${j} < ${end} là ${innerCondition?'đúng':'sai'}.${innerCondition?' Có một cặp cần kiểm tra.':`a[${end}] = ${arr[end]} đã nổi về đúng cuối đoạn.`}`,10,innerCondition?'inner-condition':'inner-exit',{condition:innerCondition,summary:`${j} < ${end} → ${innerCondition?'đúng':'sai'}`});
        if(!innerCondition)break;
        const pair=[j,j+1],left=arr[j],right=arr[j+1],didSwap=outOfOrder(left,right),operator=descending?'<':'>';checks++;
        emit('So sánh hai giá trị kề nhau',`Kiểm tra a[${j}] ${operator} a[${j+1}]: ${left} ${operator} ${right} là ${didSwap?'đúng':'sai'}.${didSwap?' Hai cột sẽ đổi chỗ.':' Giữ nguyên thứ tự hiện tại.'}`,11,'compare',{condition:didSwap,didSwap,pair,examinedIndices:pair,summary:`${left} ${operator} ${right} → ${didSwap?'đúng':'sai'}`});
        if(didSwap){
          [arr[j],arr[j+1]]=[arr[j+1],arr[j]];[ids[j],ids[j+1]]=[ids[j+1],ids[j]];swaps++;
          emit('Đổi chỗ cặp đang xét',`Đổi a[${j}] = ${right} với a[${j+1}] = ${left}; hai giá trị đi ngang qua nhau rồi hạ vào ô đối diện.`,12,'swap',{condition:true,didSwap:true,pair,examinedIndices:pair,summary:`${right} ↔ ${left} · đang đổi`});
        }
        emit(didSwap?'Xác nhận cặp sau đổi chỗ':'Giữ nguyên cặp đúng thứ tự',didSwap?'Hai ô đã về vị trí mới; cặp vừa xử lý được xác nhận rồi mới sang bước tăng j.':'Điều kiện if sai nên không chạy swap; cặp được xác nhận và giữ nguyên vị trí.',didSwap?12:11,'resolved',{condition:didSwap,didSwap,pair,summary:didSwap?`${arr[j]}, ${arr[j+1]} · đã xử lý`:`${left}, ${right} · giữ nguyên`});
        j++;emit('Tăng j',`Chạy ++j; j tăng thành ${j}, rồi kiểm tra lại điều kiện của lượt trong.`,10,'inner-increment',{summary:`++j → ${j}`});
      }
      i++;emit('Tăng i',`Chạy ++i; i tăng thành ${i}. Lượt kế tiếp bắt đầu lại từ đầu dãy.`,8,'outer-increment',{summary:`++i → ${i}`});
    }
    emit('In dãy đã sắp xếp',`STDOUT: ${arr.join(' ')}. Vòng range-for in dãy theo thứ tự ${orderWord}.`,16,'output',{output:[...arr],summary:`Kết quả ${orderWord}: ${arr.join(' ')}`});
    emit('Xuống dòng kết quả',`cout << '\\n' kết thúc dòng kết quả đã in.`,17,'output-newline',{output:[...arr],summary:'Kết thúc dòng STDOUT'});
    emit('Kết thúc chương trình','return 0 kết thúc main; dãy đã sắp xếp vẫn được giữ nguyên.',18,'done',{output:[...arr],summary:'return 0'});return frames;
  }
  if(lesson.kind==='selection'){
    const arr=[...values],ids=arr.map((_,index)=>index),frames=[],descending=sortDirectionFor(currentLesson)==='desc',extremeName=descending?'max':'min',operator=descending?'>':'<';let checks=0,swaps=0,sortedUntil=0,stdout='',i=null,j=null,minIndex=null;
    const emit=(label,detail,line,phase,options={})=>frames.push({label,detail,arr:[...arr],ids:[...ids],pair:options.pair??null,examinedIndices:options.examinedIndices??[],phase,i,j,minIndex,sortedUntil,checks,swaps,condition:options.condition,output:options.output,source:'selection',line,summary:options.summary??label});
    emit('Bắt đầu chương trình','main bắt đầu; dãy đầu vào sẽ được đưa vào mảng.',3,'start',{summary:'Bắt đầu main'});
    emit('Nạp dãy đầu vào',`Mảng a nhận ${arr.length} số: ${arr.join(', ')}.`,4,'setup',{summary:`a = {${arr.join(', ')}}`});
    emit('Đếm số phần tử',`sizeof(a) / sizeof(a[0]) cho n = ${arr.length}.`,5,'size',{summary:`n = ${arr.length}`});
    i=0;
    while(true){
      const outerCondition=i<arr.length-1;
      if(!outerCondition)sortedUntil=arr.length;
      emit(outerCondition?'Kiểm tra lượt ngoài':'Điều kiện lượt ngoài sai',`Kiểm tra i < n - 1: ${i} < ${arr.length-1} là ${outerCondition?'đúng':'sai'}.${outerCondition?` Bắt đầu lượt tìm ${extremeName} mới.`:'Mọi vị trí đầu cần thiết đã được xử lý.'}`,6,outerCondition?'outer-condition':'outer-exit',{condition:outerCondition,summary:`i < n - 1 → ${outerCondition?'đúng':'sai'}`});
      if(!outerCondition)break;
      minIndex=i;
      emit(`Đặt ${extremeName}Index đầu lượt`,`Bắt đầu lượt i = ${i}; tạm chọn a[${i}] = ${arr[i]} làm ${extremeName}.`,7,'seed',{pair:[i],examinedIndices:[i],summary:`${extremeName}Index = ${i}`});
      for(j=i+1;;){
        const innerCondition=j<arr.length;
        emit(innerCondition?'Kiểm tra còn phần tử':'Hết phần tử để so sánh',`Kiểm tra j < n: ${j} < ${arr.length} là ${innerCondition?'đúng':'sai'}.${innerCondition?' Đọc ứng viên kế tiếp.':'Đã quét hết phần chưa xếp.'}`,8,innerCondition?'inner-condition':'inner-exit',{condition:innerCondition,pair:innerCondition?[minIndex,j]:null,examinedIndices:innerCondition?[minIndex,j]:[],summary:`j < n → ${innerCondition?'đúng':'sai'}`});
        if(!innerCondition)break;
        const previousMin=minIndex,candidate=arr[j],minimum=arr[minIndex],isBetter=descending?candidate>minimum:candidate<minimum;checks++;
        emit(`So sánh ứng viên với ${extremeName}`,`Kiểm tra a[${j}] ${operator} a[${minIndex}]: ${candidate} ${operator} ${minimum} là ${isBetter?'đúng':'sai'}.${isBetter?` Ứng viên mới ${descending?'lớn':'nhỏ'} hơn ${extremeName} hiện tại.`:`Giữ ${extremeName}Index hiện tại.`}`,9,'compare',{condition:isBetter,pair:[minIndex,j],examinedIndices:[minIndex,j],summary:`${candidate} ${operator} ${minimum} → ${isBetter?'đúng':'sai'}`});
        if(isBetter){
          minIndex=j;
          emit(`Cập nhật ${extremeName}Index`,`${extremeName}Index chuyển từ ${previousMin} sang ${minIndex}; ${extremeName} mới là a[${minIndex}] = ${arr[minIndex]}.`,10,'update-min',{condition:true,pair:[previousMin,minIndex],examinedIndices:[minIndex],summary:`${extremeName}Index = ${minIndex}`});
        }
        j++;
        emit('Tăng j',`Chạy ++j; j tăng thành ${j}, rồi kiểm tra lại điều kiện vòng trong.`,8,'inner-increment',{pair:[minIndex],summary:`++j → ${j}`});
      }
      const shouldSwap=minIndex!==i;
      emit(shouldSwap?`${extremeName} ở vị trí khác`:`${extremeName} đã ở đúng vị trí`,shouldSwap?`Kiểm tra ${extremeName}Index != i: ${minIndex} != ${i} là đúng; cần đổi với a[${i}].`:`Kiểm tra ${extremeName}Index != i: ${minIndex} != ${i} là sai; giữ nguyên a[${i}].`,13,'swap-condition',{condition:shouldSwap,pair:shouldSwap?[i,minIndex]:[i],examinedIndices:shouldSwap?[i,minIndex]:[i],summary:shouldSwap?`${extremeName}Index != i → đổi`:`${extremeName}Index == i → giữ nguyên`});
      if(shouldSwap){
        const oldAtI=arr[i];[arr[i],arr[minIndex]]=[arr[minIndex],arr[i]];[ids[i],ids[minIndex]]=[ids[minIndex],ids[i]];swaps++;
        emit(`Đưa ${extremeName} về đầu đoạn`,`Giá trị ${extremeName} ${arr[i]} đi từ a[${minIndex}] về a[${i}]; giá trị ${oldAtI} chuyển tới vị trí cũ của ${extremeName}Index.`,14,'swap',{pair:[i,minIndex],examinedIndices:[i,minIndex],summary:`a[${i}] ↔ a[${minIndex}]`});
      }
      sortedUntil=i+1;
      emit('Xác nhận vị trí đầu lượt',`a[${i}] = ${arr[i]} đã là ${descending?'lớn nhất':'nhỏ nhất'} của đoạn chưa xếp; vị trí này được cố định.`,15,'resolved',{summary:`a[${i}] = ${arr[i]} · đã cố định`});
      i++;
      emit('Tăng i',`Chạy ++i; i tăng thành ${i}, rồi kiểm tra lượt ngoài lần nữa.`,6,'outer-increment',{summary:`++i → ${i}`});
    }
    i=null;j=null;minIndex=null;
    emit('Bắt đầu in dãy',`Vòng range-for duyệt dãy đã sắp xếp từ đầu đến cuối.`,17,'output-loop',{summary:'for (int value : a)'});
    for(let index=0;index<arr.length;index++){
      stdout+=(index?' ':'')+arr[index];
      emit(`In a[${index}]`,`cout ghi ${arr[index]} ra stdout; kết quả hiện tại: ${stdout}.`,18,'output',{output:[...arr.slice(0,index+1)],summary:`cout << ${arr[index]}`});
    }
    emit('Kết thúc dòng kết quả',`cout << '\\n' hoàn tất dòng: ${stdout}.`,20,'output-newline',{output:[...arr],summary:'Kết thúc dòng stdout'});
    emit('Kết thúc chương trình','return 0 kết thúc main; dãy đã sắp xếp vẫn được giữ nguyên.',21,'done',{output:[...arr],summary:`Hoàn tất · ${arr.join(' ')}`});
    return frames;
  }
  if(lesson.kind==='insertion'){
    const descending=sortDirectionFor(currentLesson)==='desc',orderWord=descending?'giảm dần':'tăng dần',operator=descending?'<':'>',arr=[...values],ids=arr.map((_,i)=>i),frames=[{label:'Bắt đầu sắp xếp chèn',detail:`Xem phần tử đầu tiên là đoạn đã xếp; lần lượt lấy key kế tiếp để chèn vào đúng chỗ cho dãy ${orderWord}.`,arr:[...arr],ids:[...ids],pair:null,heldKey:null,keyId:null,keyIndex:null,sortedUntil:1,checks:0,shifts:0,line:1,summary:'Đoạn đầu đã có thứ tự'}];let checks=0,shifts=0;
    for(let i=1;i<arr.length;i++){
      const key=arr[i],keyId=ids[i];arr[i]=null;ids[i]=null;let j=i-1;
      frames.push({label:'Nhấc key khỏi mảng',detail:`Nhấc a[${i}] = ${key} khỏi dãy và giữ làm key. Tạo khoảng trống để tìm vị trí chèn.`,arr:[...arr],ids:[...ids],pair:[i],examinedIndices:[],phase:'take',heldKey:key,keyId,keyIndex:i,sortedUntil:i,checks,shifts,line:2,summary:`key = ${key}`});
      while(true){
        const inBounds=j>=0,left=inBounds?arr[j]:null,shouldShift=inBounds&&(descending?left<key:left>key);checks++;
        frames.push({label:shouldShift?'Điều kiện while đúng':'Điều kiện while sai',detail:!inBounds?`j = ${j}, nên j >= 0 là sai. Dừng dịch chuyển và chèn key vào ô trống.`:`Kiểm tra j >= 0 && a[j] ${operator} key: ${j} >= 0 && ${left} ${operator} ${key} là ${shouldShift?'đúng':'sai'}.${shouldShift?` Phần tử cần đi sau key trong thứ tự ${orderWord} được dịch sang phải.`:` Không còn phần tử cần dịch ở bên trái.`}`,arr:[...arr],ids:[...ids],pair:inBounds?[j]:[],examinedIndices:inBounds?[j]:[],phase:'compare',heldKey:key,keyId,keyIndex:i,sortedUntil:i,checks,shifts,line:4,summary:!inBounds?`j = ${j} · thoát while`:`${left} ${operator} ${key} · ${shouldShift?'tiếp tục':'dừng'}`});
        if(!shouldShift)break;
        arr[j+1]=left;ids[j+1]=ids[j];arr[j]=null;ids[j]=null;shifts++;
        frames.push({label:'Dịch phần tử sang phải',detail:`${left} ${descending?'nhỏ hơn':'lớn hơn'} key ${key}, nên ô dữ liệu trượt sang phải từ a[${j}] tới a[${j+1}] để mở chỗ cho thứ tự ${orderWord}.`,arr:[...arr],ids:[...ids],pair:[j,j+1],examinedIndices:[],phase:'shift',heldKey:key,keyId,keyIndex:i,sortedUntil:i,checks,shifts,line:5,summary:`a[${j}] → a[${j+1}]`});
        j--;
        frames.push({label:'Lùi chỉ số j',detail:`Chạy --j: j giảm xuống ${j}. Vòng while sẽ kiểm tra lại phần tử bên trái.`,arr:[...arr],ids:[...ids],pair:j>=0?[j]:[],examinedIndices:[],phase:'advance',heldKey:key,keyId,keyIndex:i,sortedUntil:i,checks,shifts,line:6,summary:`--j → ${j}`});
      }
      const insertAt=j+1;arr[insertAt]=key;ids[insertAt]=keyId;frames.push({label:'Chèn key vào khoảng trống',detail:`Hạ key = ${key} vào a[${insertAt}]. Đoạn từ đầu đến đây đã có thứ tự.`,arr:[...arr],ids:[...ids],pair:[insertAt],examinedIndices:[],phase:'place',heldKey:null,keyId:null,keyIndex:null,holderIndex:i,sortedUntil:i+1,checks,shifts,line:8,summary:`a[${insertAt}] = ${key}`});
    }
    frames.push({label:'Mảng đã được sắp xếp',detail:`Mỗi key đã được chèn vào đúng vị trí; toàn dãy ${orderWord}.`,arr:[...arr],ids:[...ids],pair:null,heldKey:null,keyId:null,keyIndex:null,holderIndex:arr.length-1,sortedUntil:arr.length,checks,shifts,line:9,summary:`Hoàn tất ${orderWord} · toàn bộ ô đã đúng`});return frames;
  }
  if(lesson.kind==='factorial'){
    const n=Math.max(0,Math.min(8,Math.abs(values[0]??4))),stack=[n],returns=[];
    const frames=[{label:`Gọi factorial(${n})`,detail:`Bắt đầu vào hàm với n = ${n}; giá trị n được giữ trong khung lời gọi này.`,stack:[...stack],returns:[],line:0,summary:`Gọi factorial(${n})`}];
    for(let k=n;k>=0;k--){
      const isBase=k<=1;
      frames.push({label:`Kiểm tra điều kiện tại n = ${k}`,detail:`Đánh giá n <= 1: ${k} <= 1 là ${isBase?'đúng':'sai'}.${isBase?' Chọn nhánh dừng.':' Tiếp tục tính n * factorial(n - 1).'}`,stack:[...stack],returns:[...returns],line:1,summary:isBase?'Điều kiện đúng · chạm điểm dừng':'Điều kiện sai · tiếp tục đệ quy'});
      if(isBase){
        stack.pop();returns.push(1);
        frames.push({label:`factorial(${k}) trả về 1`,detail:`Nhánh cơ sở chạy return 1; không thực hiện phép nhân. Khung factorial(${k}) rời stack và gửi giá trị 1 về lời gọi đang chờ.`,stack:[...stack],returns:[...returns],returned:{n:k,value:1,expression:'return 1',base:true},line:2,summary:'Trả về 1'});
        break;
      }
      const child=k-1;stack.push(child);
      frames.push({label:`Gọi factorial(${child})`,detail:`Khung factorial(${k}) giữ n = ${k} và tạm dừng tại n * factorial(n - 1), chờ factorial(${child}) trả kết quả.`,stack:[...stack],returns:[...returns],line:4,summary:`Gọi factorial(${child})`});
    }
    let childResult=1;
    for(let k=2;k<=n;k++){
      const result=k*childResult;stack.pop();returns.push(result);
      frames.push({label:`factorial(${k}) trả về ${result}`,detail:`Lời gọi con trả ${childResult}; lấy n = ${k} đã giữ trên stack để tính ${k} × ${childResult} = ${result}, rồi gửi ${result} về lời gọi cha.`,stack:[...stack],returns:[...returns],returned:{n:k,childValue:childResult,value:result,expression:`${k} × ${childResult} = ${result}`,base:false},line:4,summary:`Trả về ${result}`});
      childResult=result;
    }
    return frames;
  }
  const stack=[];const frames=[{label:'Ngăn xếp đang rỗng',detail:'Stack hoạt động theo LIFO: phần tử vào sau sẽ được lấy ra trước.',stack:[],line:1,summary:'Stack rỗng',phase:'empty'}];
  values.forEach(v=>{stack.push(v);frames.push({label:`PUSH ${v}`,detail:`Đưa ${v} lên đỉnh stack. Phần tử này trở thành top hiện tại.`,stack:[...stack],line:3,summary:`top = ${v}`,phase:'push'});});
  while(stack.length){const v=stack.pop();frames.push({label:`POP ${v}`,detail:`Lấy ${v} ra khỏi đỉnh. Phần tử vào sau cùng được lấy ra trước.`,stack:[...stack],line:7,summary:stack.length?`top = ${stack.at(-1)}`:'Stack rỗng',phase:'pop'});}
  frames.push({label:'Điều kiện sai · kết thúc vòng lặp',detail:`Stack rỗng nên !s.empty() là false. Vòng lặp dừng sau khi lấy hết ${values.length} phần tử.`,stack:[...stack],line:5,summary:'Stack rỗng · kết thúc vòng lặp',phase:'done'});
  return frames;
}
