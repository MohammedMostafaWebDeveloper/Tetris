var canvas = document.querySelector("#game")
var rows = 20
var cols = 10
var cell = Math.floor((innerHeight - 50) / rows)
canvas.height = cell * rows
canvas.width = cell * cols
var c = canvas.getContext("2d")

var next_canvas = document.querySelector("#next")
next_canvas.width = cell * 5
next_canvas.height = cell * 8
var nc = next_canvas.getContext("2d")

var records = [0, 0, 0, 0, 0]

if (!localStorage.getItem("scores")) {
    localStorage.setItem("scores", JSON.stringify(records))
}
else {
    records = JSON.parse(localStorage.getItem("scores"))
}

function showRecords() {
    document.querySelector("#scores").innerHTML = ""
    for (var i = 0; i < records.length; i++) {
        if (i == 4) {
            document.querySelector("#scores").innerHTML += `${records[i]}`
        }
        else {
            document.querySelector("#scores").innerHTML += `${records[i]}<br><hr>`
        }
    }
}

showRecords()

var fall_fast = false

var left = false
var right = false

var clearing_row = false

var move_down = []
var go_down = false
var down_count = 0

var scores = [0, 40, 100, 300, 1200]

var score = 0
var difficulty = 1
var rows_cleared = 0

var colors = ["#e8800e", "#f3c609", "#cc1948", "#9c2387", "#03a153", "#2f9ec9", "#1d4285"]

var next = []

var started = false

var paused = false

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

function play() {
    blocks = []
    next = []
    current = undefined
    score = 0
    rows_cleared = 0
    difficulty = 1
    document.querySelector("#tools").style.opacity = "0"
    document.querySelector("#tools").style.pointerEvents = "none"
    document.querySelector("#gameover").style.opacity = "0"
    document.querySelector("#gameover").style.pointerEvents = "none"
    setTimeout(() => {
        started = true
    }, 1000)
    document.querySelector("#pause").style.opacity = "1"
    document.querySelector("#pause").style.pointerEvents = "auto"
}

document.querySelector("#menu").addEventListener("click", () => {
    document.querySelector("#tools").style.opacity = "1"
    document.querySelector("#tools").style.pointerEvents = "auto"
    document.querySelector("#gameover").style.opacity = "0"
    document.querySelector("#gameover").style.pointerEvents = "none"
    c.clearRect(0, 0, canvas.width, canvas.height)
})

document.querySelector("#pause").addEventListener("click", () => {
    document.querySelector("#cover").style.opacity = "1"
    document.querySelector("#cover").style.pointerEvents = "auto"
    paused = true
})
document.querySelector("#resume").addEventListener("click", () => {
    document.querySelector("#cover").style.opacity = "0"
    document.querySelector("#cover").style.pointerEvents = "none"
    paused = false
})
document.querySelector("#restart").addEventListener("click", () => {
    document.querySelector("#cover").style.opacity = "0"
    document.querySelector("#cover").style.pointerEvents = "none"
    paused = false
    blocks = []
    current = undefined 
    next = []
    score = 0
    rows_cleared = 0
    difficulty = 1
})
document.querySelector("#home").addEventListener("click", () => {
    document.querySelector("#cover").style.opacity = "0"
    document.querySelector("#cover").style.pointerEvents = "none"
    document.querySelector("#pause").style.opacity = "0"
    document.querySelector("#pause").style.pointerEvents = "none"
    paused = false
    started = false
    document.querySelector("#tools").style.opacity = "1"
    document.querySelector("#tools").style.pointerEvents = "auto"
})

function drawBlock(x, y, color, alpha, cctx) {
    var ctx = cctx || c
    ctx.save()
    ctx.translate((x + 0.5) * cell, (y + 0.5) * cell)
    ctx.scale(1.25 - alpha * 0.25, 1.25 - alpha * 0.25)
    ctx.globalAlpha = alpha
    ctx.fillStyle = color
    ctx.fillRect(-cell / 2, -cell / 2, cell, cell)
    ctx.globalAlpha = 1
    ctx.restore()
}

var targetDt = 0.5
var moveDt = 0.2
var acc = targetDt
var accM = 0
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

function rotate() {
    var new_current = {
        blocks: current.blocks.map(block => ({...block})),
        color: current.color,
        pivot: current.pivot,
        pos: {...current.pos}
    }
    new_current.blocks.forEach(block => {
        var vect = {x: block.x - new_current.pivot.x + 0.5, y: block.y - new_current.pivot.y + 0.5}
        block.x = -vect.y + new_current.pivot.x - 0.5
        block.y = vect.x + new_current.pivot.y - 0.5
    })
    var valid = true
    var left_colliding = false
    var right_colliding = false

    new_current.blocks.forEach(block => {
        if (block.x + new_current.pos.x < 0) {
            left_colliding = true
            valid = false
        }
        else if (block.x + new_current.pos.x >= cols) {
            right_colliding = true
            valid = false
        }
        
        blocks.forEach(cell => {
            if (block.x + new_current.pos.x == cell.x && block.y + new_current.pos.y == cell.y) {
                var index = new_current.blocks.indexOf(block)
                var overlap = current.blocks[index].x - block.x
                if (overlap < 0) {
                    right_colliding = true
                }
                else if (overlap > 0) {
                    left_colliding = true
                }
                valid = false
            }
        })
    })
    
    var stop = false
    while (valid == false && stop == false) {
        if (left_colliding) {
            new_current.pos.x ++
        }
        else {
            new_current.pos.x --
        }
        
        valid = true
        
        new_current.blocks.forEach(block => {
            if (block.x + new_current.pos.x < 0 || block.x + new_current.pos.x >= cols) {
                stop = true
                valid = false
                return
            }
            blocks.forEach(cell => {
                
                if (block.x + new_current.pos.x == cell.x && block.y + new_current.pos.y == cell.y) {
                    valid = false
                    return
                }
            })
            
        })
        
        
    }

    if (valid == true) {
        current = new_current
    }
}

function checkRows() {
    var rows_arr = []
    for (var i = 0; i < rows; i++) {
        rows_arr[i] = []
    }
    var count = 0
    blocks.forEach(block => {
        rows_arr[block.y].push(block)
    })
    rows_arr.forEach(row => {
        if (row.length == cols) {
            row.forEach(cell => {
                blocks[blocks.indexOf(cell)].life -= 0.1
                clearing_row = true
            })
        }
    })
    var row_count = 0
    for (var i = 0; i < rows; i++) {
        if (rows_arr[i].length == cols) {
            row_count ++
            rows_cleared ++
            blocks.forEach(block => {
                if (block.y <= i) {
                    block.down_count ++
                    block.down_blocks ++
                }
            })
        }
    }
    score += scores[row_count] * difficulty
    if (rows_cleared > difficulty * 10) {
        difficulty ++
    }
    
}

window.onkeydown = function(e) {
    if (!current) {
        return
    }
    if (e.keyCode == 68 || e.keyCode == 39) {
        right = true
        accM = 0
        if (!checkCollision(1, 0) && moveDt == 0.2) {
            current.pos.x += 1
        }
    }
    else if (e.keyCode == 65 || e.keyCode == 37) {
        left = true
        accM = 0
        if (!checkCollision(-1, 0) && moveDt == 0.2) {
            current.pos.x -= 1
        }
    }
    if (e.keyCode == 83 || e.keyCode == 40) {
        fall_fast = true
    }
}
window.onkeyup = function(e) {
    if (e.keyCode == 68 || e.keyCode == 39) {
        right = false
        moveDt = 0.2
    }
    else if (e.keyCode == 65 || e.keyCode == 37) {
        left = false
        moveDt = 0.2
    }
    if (e.keyCode == 83 || e.keyCode == 40) {
        fall_fast = false
    }
    if (e.keyCode == 87 || e.keyCode == 38) {
        rotate()
    }
}

function animate(t) {
    requestAnimationFrame(animate)
    if (!started) {
        return
    }
    var dt = (t - t0) / 1000
    if (isNaN(dt) || dt > 0.1 || paused) {
        dt = 0
    }
    t0 = t
    acc += dt
    if (right ^ left) {
        accM += dt
    }
    tdt = targetDt / Math.sqrt(difficulty)
    if (fall_fast) {
        score += 0.5
        tdt = (0.08 * targetDt)
        if (acc > tdt * 2) {
            acc = tdt
        }
    }
    while (acc > tdt) {
        acc -= tdt
        if (current) {
            if (checkCollision(0, 1)) {
                current.blocks.forEach(block => {
                    blocks.push({x: block.x + current.pos.x, y: block.y + current.pos.y, color: current.color, life: 1, down_count: 0, down_blocks: 0})
                })
                current = undefined
                checkRows()
            }
            else {
                current.pos.y += 1
            }
        }
    }
    if (accM > moveDt) {
        accM -= moveDt
        if (right && left) {
            
        }
        else if (right && !checkCollision(1, 0)) {
            current.pos.x += 1
            moveDt = 0.05
        }
        else if (left && !checkCollision(-1, 0)) {
            current.pos.x -= 1
            moveDt = 0.05
        }
    }
    c.clearRect(0, 0, canvas.width, canvas.height)
    nc.clearRect(0, 0, next_canvas.width, next_canvas.height)
    
    var remove_list = []

    blocks.forEach(block => {
        if (block.life <= 0) {
            remove_list.push(blocks.indexOf(block))
            go_down = true
            down_count = 0
        }
        else {
            if (go_down) {
                
                if (block.down_count >= 10 * dt) {
                    block.y += 10 * dt * block.down_blocks
                    block.down_count -= 10 * dt * block.down_blocks
                }
                else {
                    block.y = Math.round(block.y + block.down_count)
                    block.down_count = 0
                    block.down_blocks = 0
                }
            }
            if (block.life < 1) {
                block.life -= 5 * dt
            }
            
            drawBlock(block.x, block.y, block.color, Math.max(block.life, 0))
        }
        
    })
    remove_list.reverse()
    remove_list.forEach(i => {
        blocks.splice(i, 1)
    })

    down_count += (10 * dt)

    while (next.length < 3) {
        var piece = pieces[Math.floor(Math.random() * pieces.length)]
        next.push({
            blocks: piece.blocks,
            color: piece.color,
            pivot: piece.pivot,
            pos: {...piece.pos}
        })
    }
    if (down_count >= 1 && go_down) {
        go_down = false
        move_down = []
        clearing_row = false
        blocks.forEach(block => {
            block.y = Math.round(block.y)
        })
    }
    if (!current && !clearing_row) {
        var piece = next[0]
        
        piece.blocks.forEach(block => {
            blocks.forEach(cell => {
                if (block.x + piece.pos.x == cell.x && block.y + piece.pos.y == cell.y) {
                    
                    started = false
                    document.querySelector("#gameover").style.opacity = "1"
                    document.querySelector("#gameover").style.pointerEvents = "auto"
                    document.querySelector("#pause").style.opacity = "0"
                    document.querySelector("#pause").style.pointerEvents = "none"
                }
            })
        })

        if (!started) {
            if (Math.round(score) > parseInt(records[4])) {
                records[4] = Math.round(score)
                records.sort((a, b) => b - a)
                localStorage.setItem("scores", JSON.stringify(records))
                showRecords()
            }
            return
        }

        current = {
            blocks: piece.blocks,
            color: piece.color,
            pivot: piece.pivot,
            pos: {...piece.pos}
        }
        
        next.shift()
        
    }
    else if (current) {
        current.blocks.forEach(block => {
            drawBlock(block.x + current.pos.x, block.y + current.pos.y, current.color)
        })
        
    }

    for (var i = 0; i < next.length; i++) {
        var min_x = 3
        var max_x = 0
        var min_y = 3
        var max_y = 0
        next[i].blocks.forEach(block => {
            if (block.x < min_x) {
                min_x = block.x
            }
            if (block.x > max_x) {
                max_x = block.x
            }
            if (block.y < min_y) {
                min_y = block.y
            }
            if (block.y > max_y) {
                max_y = block.y
            }
        })
        var width = max_x - min_x + 1
        var height = 3 - (max_y - min_y)
        next[i].blocks.forEach(block => {
            
            drawBlock(next_canvas.width / cell / 2 - width / 2 + block.x, i * 2.5 + 1.5 - height / 2 + block.y, next[i].color, 1, nc)
            
        })
    }
    
    document.querySelector("#score").innerHTML = Math.round(score)
    document.querySelector("#difficulty").innerHTML = difficulty
    document.querySelector("#rows").innerHTML = rows_cleared
}
animate()