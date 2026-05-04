
//board
let board;
let boardWidth = 360;
let boardHeight = 640;
let context;

// bird
let birdWidth = 34; //width/height ratio = 408/228 = 17/12
let birdHeight = 24;
let birdX = boardWidth/8;
let birdY = boardHeight/2;
let birdImg;

let bird = {
    x: birdX,
    y: birdY,
    width: birdWidth,
    height: birdHeight
}

//pipes
let pipeArray = [];
let pipeWidth = 64;//width/height ratio = 384/3072 = 1/8
let pipeHeight = 512;
let pipeX = boardWidth;
let pipeY = 0;

let toppipeImg;
let bottompipeImg;

//physics
let velocityX = -2; //pipes moving left speed
let velocityY = 0; //bird jump speed 
let gravity = 0.4;

let gameOver = false;
let score = 0;

let wingsound = new Audio("./sfx_wing.wav");
let hitsound = new Audio("./sfx_hit.wav");
let bgm = new Audio("./bgm_mario.mp3");
bgm.loop = true; 



window.onload = function() {
    board = document.getElementById("board");
    board.height = boardHeight;
    board.width = boardWidth;
    context = board.getContext("2d");// used for drawing on the board 

    //draw flappy bird
    // context.fillstyle = "yellow";
   // context.fillRect(bird.x, bird.y, bird.width, bird.height);

    //load images
    birdImg = new Image();
    birdImg.src = "./flappybird.png";
    birdImg.onload = function() {
        context.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height);
    }

    toppipeImg = new Image();
    toppipeImg.src = "./toppipe.png";

    bottompipeImg = new Image();
    bottompipeImg.src = "./bottompipe.png";

    requestAnimationFrame(update);
    setInterval(placePipes, 1500);//ebery1.5 secounds
    document.addEventListener("keydown", moveBird);
    document.addEventListener("mousedown", moveBird);
}

function update() {
    requestAnimationFrame(update);
    context.clearRect(0, 0, board.width, board.height);

    //bird
    if (!gameOver) {
        velocityY += gravity;
    }
    //bird.y += velocityY;
    bird.y = Math.max(bird.y + velocityY, 0);//apply gravity to current bird.y, limit the bird.y to top of the canvas 

    if (bird.y + bird.height > board.height) {
        gameOver = true; // bird fell below the bottom of the board
    }

    context.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height);
     
    //pipes
    for (let i = 0; i < pipeArray.length; i++) {
        let pipe = pipeArray[i];
        if (!gameOver) {
            pipe.x += velocityX;
        }
        context.drawImage(pipe.img, pipe.x, pipe.y, pipe.width, pipe.height);

        if (!pipe.passed && bird.x > pipe.x + pipe.width){
            score += 0.5; // because there are 2 pipes! so 0.5*2 = 1, 1 for each set of pipes  
            pipe.passed = true;
        }

        if ( detectCollision(bird, pipe)) {
            hitsound.play();
            gameOver = true;
        }
    }

    //clear pipes
    while (pipeArray.length > 0 && pipeArray[0].x < -pipeWidth) {
        pipeArray.shift(); //removes first element from the array
    }
    //score
    context.fillStyle = "white";
    context.font = "45px sans-serif";
    context.fillText(score, 5, 45);

    if (gameOver) {
        context.fillStyle = "Red";
        context.font = "45px sans-serif";
        context.fillText("Game Over!", 50, board.height/2 - 50);
        context.font = "25px sans-serif";
        context.fillText("Press Space to restart", 50, board.height/2);
        context.fillText("Final Score: " + score, 50, board.height/2 + 40);
        bgm.pause();
    }
}

function placePipes() {
    if (gameOver)
        return;

    //(0-1)*pipeHeight/2.
    // 0 -> -128 (pipeHeight/4)
    // 1-> -128 -256 (pipeHeight/4 + pipeHeight/2) = -3/4 pipeHeight
    let randompipeY = pipeY - pipeHeight/4 - Math.random() * (pipeHeight/2);
    let openingSpace = board.height/4;

    let topipe = {
        img: toppipeImg,
        x: pipeX,
        y: randompipeY,
        width: pipeWidth,
        height: pipeHeight,
        passed: false
    }
    pipeArray.push(topipe);

    let bottompipe = {
        img: bottompipeImg,
        x: pipeX,
        y: randompipeY + pipeHeight + openingSpace,
        width: pipeWidth,
        height: pipeHeight,
        passed: false
    }
    pipeArray.push(bottompipe);

}

function moveBird(e) {
    if (e.type === "mousedown" || e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyX") { 
       if(bgm.paused){
           bgm.play();
           bgm.currentTime = 0; // Restart the music from the beginning
       }
        bgm.play();
        wingsound.play();
        if (gameOver) {
            bird.y = birdY;
            pipeArray = [];
            score = 0;
            velocityY = 0;
            gameOver = false;
        }
        velocityY = -6;
    }
}

function detectCollision(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}