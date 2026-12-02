/* Three small, independent, faithful sorting demonstrations for the landing page. */
(() => {
  const home = document.getElementById('view-home');
  if (!home) return;

  const cards = [...home.querySelectorAll('[data-sort-preview]')];
  const seed = [5, 2, 8, 1, 6];
  const wait = ms => new Promise(resolve => window.setTimeout(resolve, ms));
  const isVisible = () => !home.hidden && !document.hidden;

  async function pause(ms) {
    let remaining = ms;
    let previous = performance.now();
    while (remaining > 0) {
      await wait(Math.min(60, remaining));
      const now = performance.now();
      if (isVisible()) remaining -= now - previous;
      previous = now;
    }
  }

  const valueOf = token => Number(token.dataset.value);
  const setStatus = (card, message) => {
    const status = card.querySelector('.home-preview-status');
    if (status) status.textContent = message;
  };

  function tokensOf(card) {
    return [...card.querySelectorAll('.home-sort-token')];
  }

  function clearStates(card) {
    card.querySelectorAll('.home-sort-token').forEach(token => {
      token.classList.remove('is-primary', 'is-secondary', 'is-minimum', 'is-done', 'is-key', 'is-moving');
    });
  }

  function setPositions(order) {
    order.forEach((token, slot) => {
      if (token) token.style.left = `calc(${slot * 20}% + 3px)`;
    });
  }

  function setGap(card, slot) {
    const gap = card.querySelector('.home-insertion-gap');
    if (!gap) return;
    if (slot < 0) {
      gap.hidden = true;
      return;
    }
    gap.hidden = false;
    gap.style.left = `calc(${slot * 20}% + 3px)`;
    gap.style.setProperty('--gap-height', '34px');
  }

  async function restart(card, order, original) {
    clearStates(card);
    setGap(card, -1);
    setStatus(card, 'Đặt lại dãy mẫu · bắt đầu lượt mới');
    setPositions(original);
    await pause(1500);
    order.splice(0, order.length, ...original);
  }

  async function runBubble(card) {
    const order = tokensOf(card);
    const original = [...order];
    setPositions(order);
    while (true) {
      for (let end = order.length - 1; end > 0; end--) {
        for (let j = 0; j < end; j++) {
          clearStates(card);
          order.slice(end + 1).forEach(token => token.classList.add('is-done'));
          const left = order[j], right = order[j + 1];
          left.classList.add('is-primary');
          right.classList.add('is-secondary');
          setStatus(card, `So sánh ${valueOf(left)} với ${valueOf(right)}`);
          await pause(1200);
          if (valueOf(left) > valueOf(right)) {
            setStatus(card, `${valueOf(left)} > ${valueOf(right)} · đổi chỗ hai ô`);
            left.classList.add('is-moving');
            right.classList.add('is-moving');
            order[j] = right;
            order[j + 1] = left;
            setPositions(order);
            await pause(1250);
          } else {
            setStatus(card, `${valueOf(left)} ≤ ${valueOf(right)} · giữ nguyên`);
            await pause(520);
          }
          clearStates(card);
        }
        order.slice(end).forEach(token => token.classList.add('is-done'));
      }
      order[0].classList.add('is-done');
      setStatus(card, 'Hoàn tất · các số đã tăng dần');
      await pause(1750);
      await restart(card, order, original);
    }
  }

  async function runSelection(card) {
    const order = tokensOf(card);
    const original = [...order];
    setPositions(order);
    while (true) {
      for (let i = 0; i < order.length - 1; i++) {
        let minimum = i;
        clearStates(card);
        order.slice(0, i).forEach(token => token.classList.add('is-done'));
        order[minimum].classList.add('is-minimum');
        setStatus(card, `Tìm min cho vị trí a[${i}]`);
        await pause(760);
        for (let j = i + 1; j < order.length; j++) {
          clearStates(card);
          order.slice(0, i).forEach(token => token.classList.add('is-done'));
          const candidate = order[j], currentMin = order[minimum];
          candidate.classList.add('is-primary');
          currentMin.classList.add('is-minimum');
          setStatus(card, `${valueOf(candidate)} ${valueOf(candidate) < valueOf(currentMin) ? '<' : '≥'} min ${valueOf(currentMin)}`);
          await pause(1020);
          if (valueOf(candidate) < valueOf(currentMin)) {
            minimum = j;
            setStatus(card, `Min mới = ${valueOf(order[minimum])} · tiếp tục quét`);
            order[minimum].classList.add('is-minimum');
            await pause(700);
          }
        }
        clearStates(card);
        order.slice(0, i).forEach(token => token.classList.add('is-done'));
        if (minimum !== i) {
          const first = order[i], minToken = order[minimum];
          first.classList.add('is-secondary', 'is-moving');
          minToken.classList.add('is-minimum', 'is-moving');
          setStatus(card, `Đưa min ${valueOf(minToken)} về a[${i}]`);
          [order[i], order[minimum]] = [order[minimum], order[i]];
          setPositions(order);
          await pause(1320);
        }
        clearStates(card);
        order.slice(0, i + 1).forEach(token => token.classList.add('is-done'));
      }
      order.forEach(token => token.classList.add('is-done'));
      setStatus(card, 'Hoàn tất · min được chọn từng lượt');
      await pause(1750);
      await restart(card, order, original);
    }
  }

  async function runInsertion(card) {
    const order = tokensOf(card);
    const original = [...order];
    setPositions(order);
    while (true) {
      for (let i = 1; i < order.length; i++) {
        const key = order[i];
        clearStates(card);
        order.slice(0, i).forEach(token => token.classList.add('is-done'));
        key.classList.add('is-key');
        setStatus(card, `Nhấc key = ${valueOf(key)} khỏi a[${i}]`);
        await pause(980);

        order[i] = null;
        let j = i - 1;
        setGap(card, i);
        while (j >= 0 && valueOf(order[j]) > valueOf(key)) {
          const moving = order[j];
          clearStates(card);
          order.slice(0, j).forEach(token => token?.classList.add('is-done'));
          moving.classList.add('is-primary', 'is-moving');
          key.classList.add('is-key');
          setGap(card, j);
          setStatus(card, `${valueOf(moving)} > ${valueOf(key)} · dịch sang phải`);
          await pause(850);
          order[j + 1] = moving;
          order[j] = null;
          setPositions(order);
          await pause(1120);
          moving.classList.remove('is-moving', 'is-primary');
          j--;
        }

        const target = j + 1;
        setStatus(card, `Đặt key = ${valueOf(key)} vào a[${target}]`);
        key.classList.add('is-key', 'is-moving');
        key.style.left = `calc(${target * 20}% + 3px)`;
        setGap(card, target);
        await pause(980);
        order[target] = key;
        key.classList.remove('is-key', 'is-moving');
        setGap(card, -1);
        setPositions(order);
        await pause(450);
        clearStates(card);
        order.slice(0, i + 1).forEach(token => token.classList.add('is-done'));
      }
      order.forEach(token => token.classList.add('is-done'));
      setStatus(card, 'Hoàn tất · key đã vào đúng vị trí');
      await pause(1750);
      await restart(card, order, original);
    }
  }

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const runners = { bubble: runBubble, selection: runSelection, insertion: runInsertion };
  cards.forEach((card, index) => {
    const run = runners[card.dataset.sortPreview];
    if (run) window.setTimeout(() => run(card), 500 + index * 440);
  });
})();
