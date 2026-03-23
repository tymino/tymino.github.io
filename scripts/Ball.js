export class Ball {
  constructor(x, y, radius, color) {
    this.x = x
    this.y = y
    this.radius = radius
    this.color = color
    this.vx = (Math.random() - 0.5) * 5
    this.vy = (Math.random() - 0.5) * 5
    this.mass = radius * radius

    if (Math.abs(this.vx) < 0.5) this.vx += (Math.random() - 0.5) * 1
    if (Math.abs(this.vy) < 0.5) this.vy += (Math.random() - 0.5) * 1
  }

  update() {
    this.x += this.vx
    this.y += this.vy

    if (this.x - this.radius < 0) {
      this.x = this.radius
      this.vx *= -0.98
    } else if (this.x + this.radius > canvas.width) {
      this.x = canvas.width - this.radius
      this.vx *= -0.98
    }

    if (this.y - this.radius < 0) {
      this.y = this.radius
      this.vy *= -0.98
    } else if (this.y + this.radius > canvas.height) {
      this.y = canvas.height - this.radius
      this.vy *= -0.98
    }
  }

  draw(ctx) {
    const gradient = ctx.createRadialGradient(
      this.x - this.radius * 0.3,
      this.y - this.radius * 0.3,
      this.radius * 0.2,
      this.x,
      this.y,
      this.radius,
    )
    gradient.addColorStop(0, this.color)
    gradient.addColorStop(1, this.color, 30)

    ctx.beginPath()
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
    ctx.fillStyle = gradient
    ctx.fill()

    ctx.beginPath()
    ctx.arc(
      this.x - this.radius * 0.2,
      this.y - this.radius * 0.2,
      this.radius * 0.25,
      0,
      Math.PI * 2,
    )
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
    ctx.fill()

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)'
    ctx.lineWidth = 1.5
    ctx.stroke()
  }
}
