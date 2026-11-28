export async function fullRoom() {
    document.getElementById('board-style')?.remove();
    document.body.innerHTML='<div id="app"></div>';
    document.body.className='ka-surface';
    await import('../../apps/web/src/main.tsx');
}
