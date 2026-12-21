var canvas = document.querySelector("#game")
var rows = 20
var cols = 10
var cell = Math.floor(innerHeight / rows)
canvas.height = cell * rows
canvas.width = cell * cols
var c = canvas.getContext("2d")

var fall_fast = false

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
var current = undefined

function drawBlock(x, y, color) {
    c.fillStyle = color
    c.fillRect(x * cell, y * cell, cell, cell)
}

var targetDt = 1/2
var acc = targetDt
var t0 = 0

function checkCollision(x, y) {
    var collide = false
    current.blocks.forEach(block => {
        var pos = {x: block.x + current.pos.x + x, y: block.y + current.pos.y + y}
        blocks.forEach(cell => {
            if (pos.x == cell.x && pos.y == cell.y) {
                collide = true
            }
        })
        if (pos.x < 0 || pos.x >= cols || pos.y >= rows) {
            collide = true
        }
    })

    return collide
}

window.onkeydown = function(e) {
    if (!current) {
        return
    }
    if (e.keyCode == 68 || e.keyCode == 39) {
        if (!checkCollision(1, 0)) {
            current.pos.x += 1
        }
    }
    else if (e.keyCode == 65 || e.keyCode == 37) {
        if (!checkCollision(-1, 0)) {
            current.pos.x -= 1
        }
    }
    if (e.keyCode == 83 || e.keyCode == 40) {
        fall_fast = true
    }
}
window.onkeyup = function(e) {
    if (e.keyCode == 83 || e.keyCode == 40) {
        fall_fast = false
    }
}

function animate(t) {
    requestAnimationFrame(animate)
    var dt = (t - t0) / 1000
    if (isNaN(dt) || dt > 0.1) {
        dt = 0
    }
    t0 = t
    acc += dt
    tdt = targetDt
    if (fall_fast) {
        tdt = 0.1 * targetDt
        if (acc > tdt * 2) {
            acc = tdt
        }
    }
    while (acc > tdt) {
        acc -= tdt
        if (current) {
            if (checkCollision(0, 1)) {
                current.blocks.forEach(block => {
                    blocks.push({x: block.x + current.pos.x, y: block.y + current.pos.y, color: current.color})
                })
                current = undefined
            }
            else {
                current.pos.y += 1
            }
        }
    }
    c.clearRect(0, 0, canvas.width, canvas.height)
    blocks.forEach(block => {
        drawBlock(block.x, block.y, block.color)
    })
    if (!current) {
        current = pieces[Math.floor(Math.random() * pieces.length)]
        free = false
    }
    else {
        current.blocks.forEach(block => {
            drawBlock(block.x + current.pos.x, block.y + current.pos.y, current.color)
        })
        
    }
}
animate()