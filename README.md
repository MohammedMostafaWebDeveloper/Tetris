# Tetris
A traditional tetris game made in HTML, CSS and JavaScript, where you get random shapes made of 4 squares each and you choose the place and the orientation they will be placed with. Complete a row to clear it.

## Gameplay
First to start the game, press the play button on the homescreen.
The controls are simple and straight forward:
* Press D or → to move a piece to the right
* Press A or ← to move a piece to the left
* Press W or ↑ to rotate a piece
* Press S or ↓ to accelerate the falling of a piece

Once there is no place for another piece to spawn, its gameover. You can click play again or menu to return to the main menu

During the game, you can press pause then you have 3 options:
* Resume: Just continue the game
* Restart: Restart the game
* Home: Go to the homescreen

## Scoring System
* When lines are cleared at once, they give you a certain amount of points multiplied by the difficulty as follows: 

|1 line|2 lines|3 lines|4 lines|
|-|-|-|-|
|40|100|300|1200|

* Every 10 lines cleared, the difficulty increases by 1. When the difficulty increases, the pieces fall faster

* Holding S or ↓ to accelerate a piece gives you bonus score as long as you hold it.

## Tips
* Once you adjust a piece orientation and place, keep holding down to earn more points
* Try completing multiple rows together, this gives you more socre over difficulty rate
* Try looking at the next pieces. It will help you plan the situation better.

## Demo
https://mohammedmostafawebdeveloper.github.io/Tetris/

## Languages
* HTML
* CSS
* Vanilla Javascript

## What I leant
* Using different time steps for different tasks in the same app
* Rotating cells around a point
* Copying arrays and objects
* Sort and filter methods for arrays
* Pause and play game mechanism
