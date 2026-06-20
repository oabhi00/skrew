// Pong Game Implementation
window.addEventListener('load', () => {
  const canvas = document.querySelector('#game-container canvas');
  if (!canvas) {
    console.error('Game canvas not found');
    return;
  }

  const ctx = canvas.getContext('2d');
  
  // Game variables
  let paddleHeight = canvas.height / 6;
  let paddleWidth = canvas.width / 50;
  let ballSize = canvas.width / 50;
  let leftPaddle = { y: canvas.height / 2 - paddleHeight / 2, speed: 0 };
  let rightPaddle = { y: canvas.height / 2 - paddleHeight / 2, speed: 0 };
  let ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    dx: 5,
    dy: 3
  };
  let leftScore = 0;
  let rightScore = 0;
  let gameLoop;
  let isPaused = false;

  // Colors
  const colors = {
    background: '#1a1a1a',
    paddle: '#4ade80',
    ball: '#f87171',
    text: '#ffffff'
  };

  // Handle window resize
  function handleResize() {
    paddleHeight = canvas.height / 6;
    paddleWidth = canvas.width / 50;
    ballSize = canvas.width / 50;
    draw(); // Redraw game with new dimensions
  }

  window.addEventListener('resize', handleResize);

  // Game controls
  const keyHandler = (e) => {
    switch(e.key.toLowerCase()) {
      case 'w':
        leftPaddle.speed = -8;
        e.preventDefault();
        break;
      case 's':
        leftPaddle.speed = 8;
        e.preventDefault();
        break;
      case ' ':
        togglePause();
        e.preventDefault();
        break;
    }
  };

  const keyUpHandler = (e) => {
    switch(e.key.toLowerCase()) {
      case 'w':
      case 's':
        leftPaddle.speed = 0;
        e.preventDefault();
        break;
    }
  };

  document.addEventListener('keydown', keyHandler);
  document.addEventListener('keyup', keyUpHandler);

  function togglePause() {
    isPaused = !isPaused;
    if (isPaused) {
      clearInterval(gameLoop);
      drawPauseScreen();
    } else {
      gameLoop = setInterval(gameStep, 1000/60);
    }
  }

  // AI for right paddle
  function updateAI() {
    const paddleCenter = rightPaddle.y + paddleHeight / 2;
    const ballCenter = ball.y;
    const diff = ballCenter - paddleCenter;
    
    if (Math.abs(diff) > paddleHeight / 4) {
      rightPaddle.speed = diff > 0 ? 6 : -6;
    } else {
      rightPaddle.speed = 0;
    }
  }

  // Game logic
  function gameStep() {
    // Update paddle positions
    leftPaddle.y = Math.max(0, Math.min(canvas.height - paddleHeight, leftPaddle.y + leftPaddle.speed));
    rightPaddle.y = Math.max(0, Math.min(canvas.height - paddleHeight, rightPaddle.y + rightPaddle.speed));

    // Update AI
    updateAI();

    // Update ball position
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Ball collision with top and bottom
    if (ball.y <= 0 || ball.y >= canvas.height - ballSize) {
      ball.dy = -ball.dy;
    }

    // Ball collision with paddles
    if (ball.dx < 0 && ball.x <= paddleWidth && ball.y + ballSize >= leftPaddle.y && ball.y <= leftPaddle.y + paddleHeight) {
      ball.dx = -ball.dx;
      const diff = (ball.y + ballSize/2) - (leftPaddle.y + paddleHeight/2);
      ball.dy = diff * 0.2;
    }
    if (ball.dx > 0 && ball.x >= canvas.width - paddleWidth - ballSize && ball.y + ballSize >= rightPaddle.y && ball.y <= rightPaddle.y + paddleHeight) {
      ball.dx = -ball.dx;
      const diff = (ball.y + ballSize/2) - (rightPaddle.y + paddleHeight/2);
      ball.dy = diff * 0.2;
    }

    // Score points
    if (ball.x < 0) {
      rightScore++;
      resetBall();
    } else if (ball.x > canvas.width) {
      leftScore++;
      resetBall();
    }

    draw();
  }

  function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.dx = Math.random() > 0.5 ? 5 : -5;
    ball.dy = (Math.random() - 0.5) * 6;
  }

  function draw() {
    // Clear canvas
    ctx.fillStyle = colors.background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw center line
    ctx.strokeStyle = colors.text;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw paddles
    ctx.fillStyle = colors.paddle;
    ctx.fillRect(0, leftPaddle.y, paddleWidth, paddleHeight);
    ctx.fillRect(canvas.width - paddleWidth, rightPaddle.y, paddleWidth, paddleHeight);

    // Draw ball
    ctx.fillStyle = colors.ball;
    ctx.fillRect(ball.x, ball.y, ballSize, ballSize);

    // Draw score
    ctx.fillStyle = colors.text;
    const fontSize = canvas.width / 20;
    ctx.font = `${fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.fillText(leftScore, canvas.width / 4, fontSize * 1.5);
    ctx.fillText(rightScore, (canvas.width / 4) * 3, fontSize * 1.5);
  }

  function drawPauseScreen() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = colors.text;
    const fontSize = canvas.width / 15;
    ctx.font = `${fontSize}px Arial`;
    const text = 'PAUSED';
    const textWidth = ctx.measureText(text).width;
    ctx.fillText(text, (canvas.width - textWidth) / 2, canvas.height / 2);
  }

  // Start game
  gameLoop = setInterval(gameStep, 1000/60);
}); 