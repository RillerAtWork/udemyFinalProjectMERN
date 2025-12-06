class Snake {
  constructor(
    sizeW = 30,
    sizeH = 30,
    direction = 1,
    bodyLength = 0,
    headColor = "rgb(28, 72, 218)",
    bodyColor = "rgb(0, 152, 58)",
    skinColor = "rgb(200, 253, 211)",
    location = [
      { x: 90, y: 120 },
      { x: 120, y: 120 },
      { x: 150, y: 120 },
      { x: 180, y: 120 },
    ]
  ) {
    this.sizeW = sizeW;
    this.sizeH = sizeH;
    this.direction = direction; // 0上 1右 2下 3左
    this.bodyLength = bodyLength;
    this.headColor = headColor;
    this.bodyColor = bodyColor;
    this.skinColor = skinColor;
    this.location = location;
    this.changeDirection = this.changeDirection.bind(this);
  }
  drawSnake = function () {
    for (let i = 0; i < this.location.length; i++) {
      let switchColor =
        i == this.location.length - 1 ? this.headColor : this.bodyColor;
      ctx.fillStyle = this.skinColor;
      ctx.fillRect(
        this.location[i].x,
        this.location[i].y,
        this.sizeW,
        this.sizeW
      );
      ctx.fillStyle = switchColor;
      ctx.fillRect(
        this.location[i].x + 1,
        this.location[i].y + 1,
        this.sizeW - 2,
        this.sizeW - 2
      );
    }
  };
  movement = function (x, y, fruitLocation) {
    this.location.forEach((item) =>
      ctx.clearRect(item.x, item.y, this.sizeW, this.sizeH)
    );
    let offsetX = this.location[this.location.length - 1].x + x;
    let offsetY = this.location[this.location.length - 1].y + y;
    if (offsetX > gameCanvas.width - this.sizeW) offsetX = 0;
    else if (offsetX < 0) offsetX = gameCanvas.width - this.sizeW;
    if (offsetY > gameCanvas.height - this.sizeH) offsetY = 0;
    else if (offsetY < 0) offsetY = gameCanvas.height - this.sizeH;
    for (let l of this.location) {
      if (l.x == offsetX && l.y == offsetY) {
        gameOver();
        break;
      }
    }
    if (offsetX == fruitLocation.x && offsetY == fruitLocation.y) {
      this.bodyLength++;
      if (this.bodyLength > record) {
        record = this.bodyLength;
        record_score.innerText = "最高分數:" + record;
      }
      current_score.innerText = "遊戲分數:" + this.bodyLength;
      fruit.newLocation(this.location);
      fruit.drawFruit();
    } else {
      this.location.shift();
    }
    this.location.push({
      x: offsetX,
      y: offsetY,
    });
    this.drawSnake();
  };
  changeDirection = function (e) {
    if (e.key == "ArrowUp" && this.direction != 2) this.direction = 0;
    else if (e.key == "ArrowRight" && this.direction != 3) this.direction = 1;
    else if (e.key == "ArrowDown" && this.direction != 0) this.direction = 2;
    else if (e.key == "ArrowLeft" && this.direction != 1) this.direction = 3;
  };
}
class Fruit {
  constructor(
    sizeW = 30,
    sizeH = 30,
    location = { x: 30, y: 60 },
    fruitColor = "yellow"
  ) {
    this.sizeW = sizeW;
    this.sizeH = sizeH;
    this.location = location;
    this.fruitColor = fruitColor;
  }
  newLocation = function (checkArr) {
    let location,
      sameLoc = false;
    do {
      location = {
        x:
          Math.floor(Math.random() * (gameCanvas.width / this.sizeW)) *
          this.sizeW,
        y:
          Math.floor(Math.random() * (gameCanvas.height / this.sizeH)) *
          this.sizeH,
      };
      sameLoc =
        location.x == this.location.x && location.y == this.location.y
          ? true
          : false;
      for (let l of checkArr) {
        if (l.x == location.x && l.y == location.y) {
          sameLoc = true;
          break;
        }
      }
    } while (sameLoc);
    this.location = location;
  };
  drawFruit = function () {
    ctx.fillStyle = this.fruitColor;
    ctx.fillRect(this.location.x, this.location.y, this.sizeW, this.sizeW);
  };
}
function gameOver() {
  localStorage.setItem("highestScore", record);
  window.alert("Game Over");
  clearInterval(myGame);
}
function loadHighestScore() {
  let highestScore;
  if (localStorage.getItem("highestScore") == null) {
    highestScore = 0;
  } else {
    highestScore = Number(localStorage.getItem("highestScore"));
  }
  return highestScore;
}

const snake = new Snake();
const fruit = new Fruit();
const gameCanvas = document.querySelector("canvas#game_area");
const ctx = gameCanvas.getContext("2d");
const resetBtn = document.querySelector("button#restart_button");
const current_score = document.querySelector("p#current_score");
const record_score = document.querySelector("p#record_score");
let record = loadHighestScore();
record_score.innerText = "最高分數:" + record;

window.addEventListener("keydown", snake.changeDirection, { once: true });
snake.drawSnake();
fruit.newLocation(snake.location);
fruit.drawFruit();

const myGame = setInterval(function draw() {
  window.removeEventListener("keydown", snake.changeDirection);
  if (snake.direction == 0) snake.movement(0, -snake.sizeH, fruit.location);
  else if (snake.direction == 1) snake.movement(snake.sizeW, 0, fruit.location);
  else if (snake.direction == 2) snake.movement(0, snake.sizeH, fruit.location);
  else if (snake.direction == 3)
    snake.movement(-snake.sizeW, 0, fruit.location);
  window.addEventListener("keydown", snake.changeDirection, { once: true });
}, 125);
