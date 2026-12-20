var canvas = document.querySelector("#game")
var cell = Math.floor(innerHeight / 20)
canvas.height = cell * 20
canvas.width = cell * 10
var c = canvas.getContext("2d")

var free = true

var colors = ["#e8800e", "#f3c609", "#cc1948", "#9c2387", "#03a153", "#2f9ec9", "#1d4285"]

var pieces = [
    {blocks: [{x: 0, y: 1}, {x: 1, y: 1}, {x: 2, y: 1}, {x: 2, y: 0}], color: colors[0], pivot: {x: 1.5, y: 1.5}, pos: {x: 3, y: 0}},
    {blocks: [{x: 0, y: 0}, {x: 0, y: 1}, {x: 1, y: 0}, {x: 1, y: 1}], color: colors[1], pivot: {x: 1, y: 1}, pos: {x: 4, y: 0}},
    {blocks: [{x: 0, y: 0}, {x: 1, y: 0}, {x: 1, y: 1}, {x: 2, y: 1}], color: colors[2], pivot: {x: 1.5, y: 1.5}, pos: {x: 3, y: 0}},
    {blocks: [{x: 0, y: 0}, {x: 0, y: 1}, {x: 1, y: 1}, {x: 2, y: 1}], color: colors[3], pivot: {x: 1.5, y: 1.5}, pos: {x: 3, y: 0}},
    {blocks: [{x: 0, y: 1}, {x: 1, y: 1}, {x: 1, y: 0}, {x: 2, y: 0}], color: colors[4], pivot: {x: 1.5, y: 1.5}, pos: {x: 3, y: 0}},
    {blocks: [{x: 0, y: 1}, {x: 1, y: 1}, {x: 2, y: 1}, {x: 3, y: 1}], color: colors[5], pivot: {x: 2, y: 2}, pos: {x: 3, y: -1}},
    {blocks: [{x: 0, y: 1}, {x: 1, y: 1}, {x: 1, y: 0}, {x: 2, y: 1}], color: colors[6], pivot: {x: 1.5, y: 1.5}, pos: {x: 3, y: 0}}
]

var blocks = []
var current = {}

function drawBlock(x, y, color) {
    c.fillStyle = color
    c.fillRect(x * cell, y * cell, cell, cell)
}

function animate() {
    requestAnimationFrame(animate)
    c.clearRect(0, 0, canvas.width, canvas.height)
    blocks.forEach(block => {
        drawBlock(block.x, block.y, block.color)
    })
    if (free) {
        current = pieces[Math.floor(Math.random() * pieces.length)]
        free = false
    }
    if (current) {
        current.blocks.forEach(block => {
            drawBlock(block.x + current.pos.x, block.y + current.pos.y, current.color)
        })
    }
}
animate()