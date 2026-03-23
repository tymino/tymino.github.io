import { Ball } from './Ball.js'

const canvas = document.getElementById('canvas')
const ctx = canvas.getContext('2d')

function resizeCanvas() {
  const padding = 40
  const maxWidth = window.innerWidth - padding
  const maxHeight = window.innerHeight - padding

  canvas.width = maxWidth
  canvas.height = maxHeight

  if (balls) {
    for (let ball of balls) {
      ball.x = Math.min(Math.max(ball.x, ball.radius), canvas.width - ball.radius)
      ball.y = Math.min(Math.max(ball.y, ball.radius), canvas.height - ball.radius)
    }
  }
}

let balls = []

function createRandomBall(x = null, y = null) {
  const radius = Math.random() * 20 + 12
  let posX = x
  let posY = y

  if (posX === null) {
    posX = Math.random() * (canvas.width - 2 * radius) + radius
    posY = Math.random() * (canvas.height - 2 * radius) + radius
  }

  const hue = Math.random() * 360
  const saturation = 65 + Math.random() * 25
  const lightness = 50 + Math.random() * 20
  const color = `hsl(${hue}, ${saturation}%, ${lightness}%)`

  return new Ball(posX, posY, radius, color)
}

function isOverlapping(newBall, ballsArray) {
  for (let ball of ballsArray) {
    const dx = ball.x - newBall.x
    const dy = ball.y - newBall.y
    const distance = Math.sqrt(dx * dx + dy * dy)

    if (distance < ball.radius + newBall.radius) {
      return true
    }
  }
  return false
}

function initBalls(count = 12) {
  balls = []
  for (let i = 0; i < count; i++) {
    let newBall
    let attempts = 0

    do {
      newBall = createRandomBall()
      attempts++
      if (attempts > 200) break
    } while (isOverlapping(newBall, balls))

    balls.push(newBall)
  }
}

function handleCollisions() {
  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      const ball1 = balls[i]
      const ball2 = balls[j]

      const dx = ball2.x - ball1.x
      const dy = ball2.y - ball1.y
      const distance = Math.sqrt(dx * dx + dy * dy)
      const minDistance = ball1.radius + ball2.radius

      if (distance < minDistance) {
        const overlap = minDistance - distance
        const angle = Math.atan2(dy, dx)

        const totalMass = ball1.mass + ball2.mass
        const move1 = overlap * (ball2.mass / totalMass)
        const move2 = overlap * (ball1.mass / totalMass)

        const moveX1 = Math.cos(angle) * move1
        const moveY1 = Math.sin(angle) * move1
        const moveX2 = Math.cos(angle) * move2
        const moveY2 = Math.sin(angle) * move2

        ball1.x -= moveX1
        ball1.y -= moveY1
        ball2.x += moveX2
        ball2.y += moveY2

        const nx = dx / distance
        const ny = dy / distance

        const v1n = ball1.vx * nx + ball1.vy * ny
        const v2n = ball2.vx * nx + ball2.vy * ny

        if (v1n - v2n < 0) continue

        const e = 0.95
        const m1 = ball1.mass
        const m2 = ball2.mass

        const p = ((1 + e) * (v1n - v2n)) / (m1 + m2)

        ball1.vx -= p * m2 * nx
        ball1.vy -= p * m2 * ny
        ball2.vx += p * m1 * nx
        ball2.vy += p * m1 * ny
      }
    }
  }
}

let animationId = null

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  ctx.strokeStyle = 'rgba(100, 100, 100, 0.2)'
  ctx.lineWidth = 1

  for (let i = 0; i < canvas.width; i += 40) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i, canvas.height)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, i)
    ctx.lineTo(canvas.width, i)
    ctx.stroke()
  }

  for (let ball of balls) {
    ball.update()
  }

  handleCollisions()

  for (let ball of balls) {
    ball.draw(ctx)
  }

  animationId = requestAnimationFrame(animate)
}

function addBallAtPosition(e) {
  const rect = canvas.getBoundingClientRect()
  const scaleX = canvas.width / rect.width
  const scaleY = canvas.height / rect.height

  let mouseX = (e.clientX - rect.left) * scaleX
  let mouseY = (e.clientY - rect.top) * scaleY

  mouseX = Math.min(Math.max(mouseX, 0), canvas.width)
  mouseY = Math.min(Math.max(mouseY, 0), canvas.height)

  const radius = Math.random() * 18 + 10
  const hue = Math.random() * 360
  const color = `hsl(${hue}, 70%, 55%)`

  const newBall = new Ball(mouseX, mouseY, radius, color)

  if (!isOverlapping(newBall, balls)) {
    balls.push(newBall)
  }
}

let resizeTimeout
function handleResize() {
  clearTimeout(resizeTimeout)
  resizeTimeout = setTimeout(() => {
    resizeCanvas()
    for (let ball of balls) {
      ball.x = Math.min(Math.max(ball.x, ball.radius), canvas.width - ball.radius)
      ball.y = Math.min(Math.max(ball.y, ball.radius), canvas.height - ball.radius)
    }
  }, 100)
}

function changeVisibility() {
  if (document.hidden) {
    if (animationId) {
      cancelAnimationFrame(animationId)
      animationId = null
    }
  } else {
    if (!animationId) {
      animate()
    }
  }
}

resizeCanvas()
initBalls(12)
animate()

window.addEventListener('resize', handleResize)
canvas.addEventListener('click', addBallAtPosition)
document.addEventListener('visibilitychange', changeVisibility)
