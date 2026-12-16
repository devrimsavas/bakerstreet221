/** Tumbling die shown in the middle of the screen when a player rolls. */

const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

export function dieFace(value: number, cls = 'die-face'): HTMLDivElement {
  const face = document.createElement('div');
  face.className = cls;
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('span');
    if (PIPS[value]!.includes(i)) cell.className = 'pip';
    face.appendChild(cell);
  }
  return face;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function rollDieAnimation(host: HTMLElement, value: number): Promise<void> {
  const stage = document.createElement('div');
  stage.className = 'dice-stage';
  host.appendChild(stage);

  const frames = 11;
  for (let i = 0; i < frames; i++) {
    const v = i === frames - 1 ? value : 1 + Math.floor(Math.random() * 6);
    const face = dieFace(v, 'die-face big');
    const t = i / (frames - 1);
    const hop = Math.sin(t * Math.PI * 3) * (1 - t) * 60;
    face.style.transform = `translateY(${-Math.abs(hop)}px) rotate(${(1 - t) * (i % 2 ? 1 : -1) * 38}deg)`;
    stage.replaceChildren(face);
    await sleep(40 + i * 9);
  }
  stage.classList.add('landed');
  await sleep(650);
  stage.classList.add('leave');
  await sleep(250);
  stage.remove();
}
