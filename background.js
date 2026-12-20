var background_canvas = document.querySelector("#background")
background_canvas.width = cell * 10
background_canvas.height = cell * 20
var bc = background_canvas.getContext("2d")

bc.strokeStyle = "#cccccc"
bc.lineWidth = 2
for (var i = 0; i < canvas.width; i += cell) {
    for (var j = 0; j < canvas.height; j += cell) {
        bc.strokeRect(i, j, i + cell, j + cell)
    }
}