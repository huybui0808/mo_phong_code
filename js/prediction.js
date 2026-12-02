function updatePrediction(frame){
  selectedAnswer=null;$('#answer-feedback').textContent='Chọn một đáp án để bắt đầu.';
  const lesson=lessonDetails[currentLesson],steps=getLessonSteps(),isComplete=stepIndex>=steps.length-1;
  $('#check-answer').disabled=isComplete;
  if(isComplete){$('#prediction-prompt').textContent='Mô phỏng đã hoàn tất';$('#answer-options').innerHTML='';$('#answer-feedback').textContent='Bạn có thể đặt lại hoặc chọn bài khác để tiếp tục.';return;}
  const next=steps[stepIndex+1];let prompt='',correct='',options=[];
  if(extraLessonDetails[currentLesson]){
    prompt='bước kế tiếp sẽ làm gì?';correct=next.summary||next.label;options=[correct,frame.summary||frame.label,'Dừng thuật toán ngay'];
  }else if(lesson.kind==='loop'){
    const predicted=next.sum;prompt='total sẽ bằng bao nhiêu?';correct=`total = ${predicted}`;options=[correct,`total = ${predicted+1}`,`total = ${predicted+dataValues[Math.min(frame.consumed,dataValues.length-1)]||predicted+2}`];
  }else if(lesson.kind==='bubble'){
    prompt='cặp đang xét sẽ đổi chỗ không?';const outcome=next.label==='Đang so sánh hai ô'?steps[stepIndex+2]||next:next;correct=outcome.resolved?(outcome.summary.includes('↔')?'Có · đổi chỗ':'Không · giữ nguyên'):(outcome.summary.includes('>')?'Có · đổi chỗ':'Không · giữ nguyên');options=[correct,correct.startsWith('Có')?'Không · giữ nguyên':'Có · đổi chỗ','Chương trình dừng'];
  }else if(lesson.kind==='selection'||lesson.kind==='insertion'){
    prompt=lesson.kind==='selection'?`bước kế tiếp sẽ làm gì với ${sortDirectionFor(currentLesson)==='desc'?'maxIndex':'minIndex'}?`:'bước kế tiếp sẽ làm gì với key?';correct=next.summary||next.label;const alternate=lesson.kind==='selection'?`Giữ ${sortDirectionFor(currentLesson)==='desc'?'maxIndex':'minIndex'} hiện tại`:'Chèn key ngay vào ô đang đứng';options=[correct,alternate,'Mảng đã được sắp xếp'];
  }else if(lesson.kind==='hanoi'){
    prompt='lời gọi sẽ làm gì tiếp theo?';correct=next.label||next.summary;options=[correct,'Chuyển đĩa trước khi kiểm tra điều kiện dừng','Kết thúc main khi lời gọi con đầu tiên vừa xong'];
  }else if(lesson.kind==='factorial'){
    prompt='hàm sẽ làm gì tiếp theo?';correct=next.summary.startsWith('Trả')?next.summary:next.summary.startsWith('Chạm')?'Trả về 1':next.summary.startsWith('Gọi')?next.summary:'Gọi lời đệ quy';options=[correct,next.summary.startsWith('Gọi')?'Trả về 1':'Gọi factorial(n - 1)','Chương trình kết thúc'];
  }else if(lesson.kind==='palindrome'){
    prompt='cặp ký tự đang so sánh có giống nhau không?';correct=next.palindrome===false?'Kết luận false · không đối xứng':next.same===false?'Không · khác nhau':next.palindrome?'Hai con trỏ đã gặp nhau':'Có · tiếp tục vào giữa';options=[correct,correct.startsWith('Không')?'Có · tiếp tục vào giữa':'Không · khác nhau','Chuỗi đã kết thúc'];
  }else{
    prompt='thao tác tiếp theo sẽ làm gì?';correct=next.summary.startsWith('POP')?next.summary:next.summary.startsWith('PUSH')?next.summary:'Lấy phần tử ở đỉnh';options=[correct,next.summary.startsWith('POP')?'Đưa số mới lên đỉnh':'Lấy phần tử ở đỉnh','Xóa toàn bộ stack'];
  }
  $('#prediction-prompt').textContent=prompt;$('#answer-options').innerHTML=[...new Set(options)].map(text=>`<button type="button" class="answer-option" data-answer="${escapeHtml(text)}" aria-pressed="false">${escapeHtml(text)}</button>`).join('');
  $('#check-answer').onclick=()=>{if(!selectedAnswer){$('#answer-feedback').textContent='Hãy chọn một phương án trước.';return;}const good=selectedAnswer===correct;$('#answer-feedback').textContent=good?'Chính xác! Hãy chạy tiếp để quan sát trạng thái.':`Chưa đúng. Đáp án là: ${correct}. Chạy tiếp để xem vì sao.`;const chosen=$$('.answer-option').find(b=>b.dataset.answer===selectedAnswer);if(chosen)chosen.classList.add(good?'correct':'wrong');const right=$$('.answer-option').find(b=>b.dataset.answer===correct);if(right)right.classList.add('correct');};
}
