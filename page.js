// The image and video share the same keyboard-accessible viewer.
const viewer = document.querySelector('dialog');
const photo = viewer.querySelector('img');
const movie = viewer.querySelector('video');
for (const link of document.querySelectorAll('.enlarge, .play')) {
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const showMovie = link.classList.contains('play');
    photo.hidden = showMovie;
    movie.hidden = !showMovie;
    if (!showMovie) {
      photo.src = link.href;
      photo.alt = link.querySelector('img').alt;
    }
    viewer.showModal();
    if (showMovie) {
      movie.currentTime = 0;
      movie.play().catch(() => { /* Native controls remain available. */ });
    }
  });
}
viewer.addEventListener('click', event => {
  if (event.target !== movie) viewer.close();
});
viewer.addEventListener('close', () => movie.pause());

// Both panels share the same 21 centre lines in a 1440 × 810 coordinate space.
// A wider stroke and an irregular edge stand in for spreading ink.
const spacing = document.getElementById('spacing');
const output = document.querySelector('output');
const paths = document.getElementById('paths').getContext('2d');
const marks = document.getElementById('marks').getContext('2d');
const {width, height} = paths.canvas;

function seededNoise(seed) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function draw() {
  const gap = Number(spacing.value);
  output.value = gap + ' px';
  spacing.setAttribute('aria-valuetext', output.value);
  paths.fillStyle = marks.fillStyle = '#fff';
  paths.fillRect(0, 0, width, height);
  marks.fillRect(0, 0, width, height);
  const noise = seededNoise(22);
  for (let n = -10; n <= 10; n++) {
    const line = new Path2D();
    const ink = new Path2D();
    for (let x = -4; x <= width + 4; x += 2) {
      const phase = x / width * Math.PI * 2 + .09;
      const interval = gap + (21 - gap) * Math.cos(phase) ** 2;
      const y = height / 2 - 226 * Math.sin(phase) + n * interval;
      line.lineTo(x, y);
      ink.lineTo(x, y + (noise() - .5) * 2.4);
    }
    paths.strokeStyle = '#111';
    paths.lineWidth = 2.2;
    paths.stroke(line);
    marks.lineJoin = 'round';
    for (const [size, colour] of [[13, '#00000012'], [9, '#00000034'], [6.5, '#111111f5']]) {
      marks.strokeStyle = colour;
      marks.lineWidth = size;
      marks.stroke(ink);
    }
  }
}
let pending;
spacing.addEventListener('input', () => {
  cancelAnimationFrame(pending);
  pending = requestAnimationFrame(draw);
});
document.getElementById('reset').addEventListener('click', () => {
  spacing.value = spacing.defaultValue;
  draw();
});
draw();
