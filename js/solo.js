'use strict';

function confirmSolo() {
  const dialog = document.createElement('dialog');
  dialog.className = 'solo-dialog';
  dialog.setAttribute('aria-labelledby', 'solo-title');
  dialog.innerHTML = `
    <img src="../img/fluent/robot.png" alt="">
    <h2 id="solo-title">AI와 게임을 할까요?</h2>
    <p>컴퓨터 친구가 한 자리에 앉아요.</p>
    <form method="dialog">
      <button value="no" autofocus>아니요</button>
      <button value="yes">네</button>
    </form>`;
  document.body.append(dialog);
  return new Promise(resolve => {
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(dialog.returnValue === 'yes');
    }, { once: true });
    dialog.showModal();
  });
}
