class Circle {
  constructor(x = 0, y = 0, radius = Math.floor(blockUnit / 2)) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.directionX = -this.radius / 5;
    this.directionY = -this.radius / 5;
  }

  drawCircle = function (x, y) {
    this.x = x;
    this.y = y;
    ctx.beginPath();
    ctx.arc(x, y, this.radius, 0, 2 * Math.PI, false);
    ctx.fillStyle = "rgba(130, 0, 186, 1)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, Math.floor(this.radius * 0.8), 0, 2 * Math.PI, false);
    ctx.fillStyle = "rgba(179, 0, 255, 1)";
    ctx.fill();
  };

  movement = function () {
    this.x += this.directionX;
    this.y += this.directionY;
  };
  changeDirection = function (touchX, touchY) {
    if (touchX) this.directionX = -this.directionX;
    if (touchY) this.directionY = -this.directionY;
  };
}

const gameCanvas = document.querySelector("canvas#gameArea");
const ctx = gameCanvas.getContext("2d");
ctx.fillStyle = "black";
ctx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);
const blockUnit = 50;
let block_loc = blocksLoc(20);
let bar_loc = { x: 100, y: 400 };
let bar_sizeW = 150;
let bar_sizeH = 5;
let circle = new Circle();
let start = false;

ctx.fillStyle = "rgba(255, 106, 0, 1)";
ctx.fillRect(bar_loc.x, bar_loc.y, bar_sizeW, bar_sizeH);
circle.drawCircle(175, 375);
drawBlocks(block_loc);

gameCanvas.addEventListener("mousemove", for_end_removal);

gameCanvas.addEventListener("click", () => {
  start = true;
});

const myGame = setInterval(function draw() {
  if (start) {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);
    circle.movement();
    for (let i = 0; i < block_loc.length; i++) {
      if (
        Math.abs(block_loc[i].x + Math.floor(blockUnit / 2) - circle.x) <
          blockUnit &&
        Math.abs(block_loc[i].y + Math.floor(blockUnit / 2) - circle.y) <
          blockUnit
      ) {
        if (
          Math.abs(block_loc[i].y + Math.floor(blockUnit / 2) - circle.y) >=
          blockUnit - circle.radius / 5
        )
          circle.changeDirection(false, true);
        if (
          Math.abs(block_loc[i].x + Math.floor(blockUnit / 2) - circle.x) >=
          blockUnit - circle.radius / 5
        )
          circle.changeDirection(true, false);
        block_loc.splice(i, 1);
        break;
      }
    }

    if (
      circle.x + circle.radius > gameCanvas.width ||
      circle.x < circle.radius
    ) {
      circle.changeDirection(true, false);
    }
    if (
      circle.y + circle.radius > gameCanvas.height ||
      circle.y < circle.radius
    ) {
      circle.changeDirection(false, true);
    }
    if (
      circle.y > bar_loc.y - circle.radius &&
      circle.y < circle.radius + bar_loc.y + bar_sizeH &&
      circle.x > bar_loc.x - circle.radius - bar_sizeW / 2 &&
      circle.x < bar_loc.x + circle.radius + bar_sizeW / 2
    ) {
      if (this.directionY < 0) {
        circle.y += 5;
      } else {
        circle.y -= 5;
      }
      if (Math.abs(bar_loc.x - bar_sizeW / 2 - circle.radius - circle.x) < 5) {
        circle.changeDirection(true, false);
      }
      circle.changeDirection(false, true);
    }
    circle.drawCircle(circle.x, circle.y);
    drawBlocks(block_loc);
    ctx.fillStyle = "rgba(255, 106, 0, 1)";
    ctx.fillRect(bar_loc.x - bar_sizeW / 2, bar_loc.y, bar_sizeW, bar_sizeH);
    if (block_loc.length == 0) {
      gameWin();
    }
  }
}, 10);
function drawBlocks(locations) {
  locations.forEach((loc) => {
    ctx.fillStyle = "rgba(255, 0, 157, 1)";
    ctx.fillRect(loc.x, loc.y, blockUnit, blockUnit);
    ctx.fillStyle = "rgba(0, 255, 149, 1)";
    ctx.fillRect(loc.x + 2, loc.y + 2, blockUnit - 4, blockUnit - 4);
  });
}

function blocksLoc(n) {
  let rangeX = Math.floor(gameCanvas.width / blockUnit);
  let rangeY = Math.floor(Math.floor(gameCanvas.height * 0.6) / blockUnit);
  let locations = [];
  let sameLoc = false;
  for (let i = 0; i < n; i++) {
    do {
      sameLoc = false;
      let x = Math.floor(Math.random() * rangeX) * blockUnit;
      let y = Math.floor(Math.random() * rangeY) * blockUnit;
      for (let loc of locations) {
        if (loc.x === x && loc.y === y) {
          sameLoc = true;
          break;
        }
      }
      if (!sameLoc) locations.push({ x: x, y: y });
    } while (sameLoc);
  }
  return locations;
}
function gameWin() {
  gameCanvas.removeEventListener("mousemove", for_end_removal);
  clearInterval(myGame);
  window.alert("Game Win");
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);
}

function for_end_removal(e) {
  ctx.fillStyle = "black";
  bar_loc.x = e.offsetX;
  ctx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);
  if (!start) {
    let cirX = e.offsetX;
    if (e.offsetX < circle.radius) cirX = circle.radius;
    if (e.offsetX > gameCanvas.width - circle.radius)
      cirX = gameCanvas.width - circle.radius;
    circle.drawCircle(cirX, 375);
  } else {
    if (
      circle.y > bar_loc.y - circle.radius &&
      circle.y < circle.radius + bar_loc.y + bar_sizeH &&
      circle.x > bar_loc.x - circle.radius - bar_sizeW / 2 &&
      circle.x < bar_loc.x + circle.radius + bar_sizeW / 2
    ) {
      if (circle.y > 0) {
        circle.y -= 5;
      } else {
        circle.y += 5;
      }
      if (Math.abs(bar_loc.x - bar_sizeW / 2 - circle.radius - circle.x) < 5) {
        circle.changeDirection(true, false);
      }
      circle.changeDirection(false, true);
    }
    circle.drawCircle(circle.x, circle.y);
  }
  drawBlocks(block_loc);
  ctx.fillStyle = "rgba(255, 106, 0, 1)";
  ctx.fillRect(e.offsetX - bar_sizeW / 2, bar_loc.y, bar_sizeW, bar_sizeH);
}
