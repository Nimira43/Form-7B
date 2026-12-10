// Fourth-wall stunts that leave the canvas and touch the page itself.
// borrowButton: the celery climbs out of the game window, walks over to the sidebar,
// takes the New Game button, and carries it back into the scene.
import { createRenderer, W, H } from './render.js'
import { drawPlayer } from './player.js'

// Render the celery on its own, with a transparent background, as an image.
function celeryImage() {
  const off = document.createElement('canvas')
  const d = createRenderer(off)
  d.begin(performance.now())
  d.ctx.clearRect(0, 0, W, H)
  drawPlayer(d, { x: 480, y: 520, path: [], face: 1 }, 2)
  const scale = off.width / W
  const crop = document.createElement('canvas')
  crop.width = Math.round(140 * scale)
  crop.height = Math.round(500 * scale)
  crop
    .getContext('2d')
    .drawImage(
      off,
      (480 - 70) * scale,
      (520 - 480) * scale,
      crop.width,
      crop.height,
      0,
      0,
      crop.width,
      crop.height,
    )
  return crop.toDataURL()
}

function fixed(el, left, top, width) {
  Object.assign(el.style, {
    position: 'fixed',
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    zIndex: 60,
    pointerEvents: 'none',
    transition: 'transform 1.2s ease-in-out',
    margin: 0,
  })
  document.body.appendChild(el)
}

const move = (el, dx, dy) =>
  requestAnimationFrame(() => {
    el.style.transform = `translate(${dx}px, ${dy}px)`
  })

export function borrowButton({ button, canvas, player, scale, sea, onAtSea }) {
  const cr = canvas.getBoundingClientRect()
  const toScreen = (x, y) => [cr.left + (x / W) * cr.width, cr.top + (y / H) * cr.height]
  const pxPerUnit = cr.width / W

  // the celery, at its place in the scene
  const img = document.createElement('img')
  img.src = celeryImage()
  img.alt = ''
  const cw = 70 * scale * pxPerUnit * 0.9
  const ch = cw * (500 / 140)
  const [px, py] = toScreen(player.x, player.y)
  fixed(img, px - cw / 2, py - ch, cw)

  // step 1: out of the window, over to the button
  const br = button.getBoundingClientRect()
  move(img, br.left + br.width / 2 - px, br.top + br.height / 2 - py)

  setTimeout(() => {
    // step 2: take the button, leave an empty space behind
    const clone = button.cloneNode(true)
    clone.removeAttribute('id')
    fixed(clone, br.left, br.top, br.width)
    clone.style.height = `${br.height}px`
    button.classList.add('loaned')
    button.textContent = 'On loan'

    // step 3: carry it back into the scene, out at sea
    const [sx, sy] = toScreen(sea[0], sea[1])
    move(clone, sx - br.left - br.width / 2, sy - br.top)
    move(img, sx - px, sy - py)
    setTimeout(() => {
      clone.remove()
      img.remove()
      onAtSea()
    }, 1350)
  }, 1350)
}
