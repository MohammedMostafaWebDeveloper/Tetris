var canvas = document.querySelector("#game")
var cell = Math.floor(innerHeight / 20)
canvas.height = cell * 20
canvas.width = cell * 10
var c = canvas.getContext("2d")



function animate() {
    requestAnimationFrame(animate)
    c.clearRect(0, 0, canvas.width, canvas.height)

}
animate()