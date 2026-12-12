import { samples } from './iss-track.js';

const player = document.querySelector('#replay-player');
const play = document.querySelector('#orbit-play');
const slider = document.querySelector('#orbit-time');
const clock = document.querySelector('#orbit-clock');
const latitude = document.querySelector('#orbit-latitude');
const longitude = document.querySelector('#orbit-longitude');
const altitude = document.querySelector('#orbit-altitude');
const speed = document.querySelector('#orbit-speed');
const marker = document.querySelector('#station');
const trail = document.querySelector('#orbit-trail');
const last = samples.length - 1;

// Unwrap the eastbound crossing at 180°. The SVG repeats this track one map
// width to the left, so the marker and trail leave and re-enter at the edges.
let offset = 0;
const track = samples.map(([, lat, lon], i) => {
  if (i && lon - samples[i - 1][2] < -180) offset += 360;
  return [lon + 180 + offset, 90 - lat];
});
document.querySelector('#orbit-path').setAttribute('points', track.join(' '));
slider.max = last;

let frame;
let index = -1;
let segment;
function display(position) {
  const step = Math.floor(position);
  if (step !== index) {
    index = step;
    segment = track.slice(0, step + 1).join(' ');
    const [time, lat, lon, km, kms] = samples[step];
    clock.dateTime = time;
    clock.textContent = time.slice(11, 19) + ' UTC';
    latitude.textContent = lat.toFixed(2) + '°';
    longitude.textContent = lon.toFixed(2) + '°';
    altitude.textContent = km.toFixed(1) + ' km';
    speed.textContent = kms.toFixed(2) + ' km/s';
    slider.value = step;
    slider.setAttribute('aria-valuetext', clock.textContent + ', altitude ' + altitude.textContent);
  }

  // Interpolate only the drawing. Numeric readouts always use an actual sample.
  const [x, y] = track[step];
  const [nextX, nextY] = track[Math.min(step + 1, last)];
  const px = x + (nextX - x) * (position - step);
  const py = y + (nextY - y) * (position - step);
  marker.setAttribute('transform', 'translate(' + px + ' ' + py + ')');
  trail.setAttribute('points', segment + ' ' + px + ',' + py);
}

function pause() {
  cancelAnimationFrame(frame);
  frame = undefined;
  display(index);
  play.textContent = index === last ? 'Replay' : 'Play orbit';
}

play.addEventListener('click', () => {
  if (frame !== undefined) return pause();
  if (index === last) display(0);
  play.textContent = 'Pause';
  const from = index;
  const start = performance.now();
  function advance(now) {
    const position = Math.min(last, from + Math.max(0, now - start) / 125);
    display(position);
    if (position < last) frame = requestAnimationFrame(advance);
    else pause();
  }
  frame = requestAnimationFrame(advance);
});

slider.addEventListener('input', () => {
  display(slider.valueAsNumber);
  pause();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});

display(0);
document.querySelector('#replay-preview').hidden = true;
player.hidden = false;
