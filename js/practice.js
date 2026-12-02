const practiceDraftKey = 'cpp-practice-draft-v1';
const solutionTemplate = `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    int total = 0;
    // TODO: lặp n lần, đọc từng value và cộng vào total

    cout << total;
    return 0;
}`;

function loadPracticeDraft() {
  try {
    return localStorage.getItem(practiceDraftKey) || '';
  } catch {
    return '';
  }
}

function savePracticeDraft(source) {
  try {
    localStorage.setItem(practiceDraftKey, source);
    return true;
  } catch {
    return false;
  }
}

function stripPracticeComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/\/\/[^\n]*/g, ' ')
    .replace(/"(?:\\.|[^"\\])*"/g, '""')
    .replace(/'(?:\\.|[^'\\])*'/g, "''");
}

function checkSolution() {
  const source = stripPracticeComments($('#solution-code').value);
  const inputNames = [...source.matchAll(/\bcin\s*>>\s*([A-Za-z_]\w*)/g)]
    .map(match => match[1]);
  const valueName = inputNames.find(name => name !== 'n');
  const loopUsesN = /\b(?:for|while)\s*\([^)]*\bn\b[^)]*\)/.test(source);
  const addsValue = valueName && new RegExp(
    `\\btotal\\s*(?:\\+=\\s*${valueName}\\b|=\\s*total\\s*\\+\\s*${valueName}\\b)`
  ).test(source);
  const checks = [
    ['Có hàm int main()', /\bint\s+main\s*\(/.test(source)],
    ['Đọc số lượng n bằng cin', /\bcin\s*>>\s*n\b/.test(source)],
    ['Khởi tạo total bằng 0', /\btotal\s*(?:=\s*0\b|\{\s*0\s*\})/.test(source)],
    ['Có vòng lặp dùng n làm giới hạn', loopUsesN],
    ['Đọc từng số và cộng vào total', Boolean(valueName && addsValue)],
    ['In total bằng cout', /\bcout\s*<<\s*total\b/.test(source)],
  ];
  const passed = checks.filter(([, ok]) => ok).length;
  $('#solution-checklist').innerHTML = checks.map(([label, ok]) =>
    `<div class="check-item ${ok ? 'pass' : ''}">${ok ? '✓' : '○'} ${label}</div>`
  ).join('');
  const result = $('#exercise-result');
  result.className = `exercise-result ${passed === checks.length ? 'success' : 'error'}`;
  result.textContent = passed === checks.length
    ? 'Đủ các yêu cầu cấu trúc mẫu. Bảng kiểm không biên dịch hoặc xác nhận kết quả chạy.'
    : `Bạn đã đạt ${passed}/${checks.length} yêu cầu. Xem danh sách bên dưới để biết cần bổ sung gì.`;
}

function initializePractice() {
  const editor = $('#solution-code');
  const draftStatus = $('#solution-draft-status');
  editor.value = loadPracticeDraft();
  draftStatus.textContent = editor.value
    ? 'Đã khôi phục bản nháp từ thiết bị này.'
    : 'Bản nháp sẽ được lưu tự động trên thiết bị này.';

  editor.addEventListener('input', () => {
    const saved = savePracticeDraft(editor.value);
    draftStatus.textContent = saved
      ? 'Đã lưu bản nháp tự động.'
      : 'Trình duyệt không cho lưu bản nháp.';
    $('#solution-checklist').innerHTML = '';
    const result = $('#exercise-result');
    result.className = 'exercise-result';
    result.textContent = 'Bài làm đã thay đổi. Kiểm tra lại để xem các yêu cầu.';
  });

  $('#load-solution-template').addEventListener('click', () => {
    if (editor.value.trim() && !window.confirm('Thay bản nháp hiện tại bằng khung C++?')) return;
    editor.value = solutionTemplate;
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    editor.focus();
  });
  $('#check-solution').addEventListener('click', checkSolution);
}
