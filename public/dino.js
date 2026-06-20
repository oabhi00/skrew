(() => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = 600;
  canvas.height = 150;
  
  const dinoGame = document.getElementById('dino-game');
  dinoGame.appendChild(canvas);
  
  // Game variables
  const dino = {
    x: 50,
    y: canvas.height - 40,
    width: 40,
    height: 40,
    jumping: false,
    velocity: 0,
    gravity: 0.6,
    jumpForce: -12
  };
  
  let obstacles = [];
  let gameSpeed = 5;
  let score = 0;
  let gameOver = false;
  let animationId;
  
  // Draw dino
  function drawDino() {
    ctx.fillStyle = '#535353';
    ctx.fillRect(dino.x, dino.y, dino.width, dino.height);
  }
  
  // Create obstacle
  function createObstacle() {
    return {
      x: canvas.width,
      y: canvas.height - 40,
      width: 20,
      height: 40
    };
  }
  
  // Draw obstacle
  function drawObstacle(obstacle) {
    ctx.fillStyle = '#535353';
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
  }
  
  // Check collision
  function checkCollision(dino, obstacle) {
    return dino.x < obstacle.x + obstacle.width &&
           dino.x + dino.width > obstacle.x &&
           dino.y < obstacle.y + obstacle.height &&
           dino.y + dino.height > obstacle.y;
  }
  
  // Game loop
  function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Ground
    ctx.beginPath();
    ctx.moveTo(0, canvas.height - 20);
    ctx.lineTo(canvas.width, canvas.height - 20);
    ctx.strokeStyle = '#535353';
    ctx.stroke();
    
    // Update dino
    if (dino.jumping) {
      dino.velocity += dino.gravity;
      dino.y += dino.velocity;
      
      if (dino.y > canvas.height - 40) {
        dino.y = canvas.height - 40;
        dino.jumping = false;
        dino.velocity = 0;
      }
    }
    
    drawDino();
    
    // Update and draw obstacles
    for (let i = obstacles.length - 1; i >= 0; i--) {
      obstacles[i].x -= gameSpeed;
      drawObstacle(obstacles[i]);
      
      if (checkCollision(dino, obstacles[i])) {
        gameOver = true;
      }
      
      if (obstacles[i].x + obstacles[i].width < 0) {
        obstacles.splice(i, 1);
        score++;
      }
    }
    
    // Spawn new obstacles
    if (obstacles.length === 0 || 
        obstacles[obstacles.length - 1].x < canvas.width - 300) {
      obstacles.push(createObstacle());
    }
    
    // Draw score
    ctx.fillStyle = '#535353';
    ctx.font = '20px Arial';
    ctx.fillText(`Score: ${score}`, 20, 30);
    
    if (gameOver) {
      ctx.fillStyle = '#535353';
      ctx.font = '30px Arial';
      ctx.fillText('Game Over! Press SPACE to restart', canvas.width/2 - 180, canvas.height/2);
      cancelAnimationFrame(animationId);
      return;
    }
    
    animationId = requestAnimationFrame(gameLoop);
  }
  
  // Handle keyboard input
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (gameOver) {
        // Reset game
        gameOver = false;
        score = 0;
        obstacles = [];
        dino.y = canvas.height - 40;
        dino.velocity = 0;
        gameLoop();
      } else if (!dino.jumping) {
        dino.jumping = true;
        dino.velocity = dino.jumpForce;
      }
    }
  });
  
  // Start game
  gameLoop();
})(); 