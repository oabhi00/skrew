// Flappy Bird Game Implementation
window.addEventListener('load', () => {
  const canvas = document.querySelector('#game-container canvas');
  if (!canvas) {
    console.error('Game canvas not found');
    return;
  }

  const ctx = canvas.getContext('2d');
  
  // Game variables
  let BIRD_SIZE = Math.min(canvas.width, canvas.height) / 20;
  let PIPE_WIDTH = BIRD_SIZE * 2;
  let GAP_HEIGHT = BIRD_SIZE * 4;
  let bird = {
    x: canvas.width / 4,
    y: canvas.height / 2,
    velocity: 0,
    gravity: 0.5,
    jump: -8
  };
  let pipes = [];
  let score = 0;
  let gameLoop;
  let isPaused = false;
  let isGameOver = false;

  // Colors
  const colors = {
    background: '#1a1a1a',
    bird: '#f87171',
    pipe: '#4ade80',
    text: '#ffffff'
  };

  // Handle window resize
  function handleResize() {
    BIRD_SIZE = Math.min(canvas.width, canvas.height) / 20;
    PIPE_WIDTH = BIRD_SIZE * 2;
    GAP_HEIGHT = BIRD_SIZE * 4;
    draw(); // Redraw game with new dimensions
  }

  window.addEventListener('resize', handleResize);

  // Game controls
  const keyHandler = (e) => {
    if (e.key === ' ' || e.type === 'click') {
      e.preventDefault();
      if (isGameOver) {
        resetGame();
      } else if (isPaused) {
        togglePause();
      } else {
        bird.velocity = bird.jump;
      }
    }
  };

  document.addEventListener('keydown', keyHandler);
  canvas.addEventListener('click', keyHandler);

  function togglePause() {
    isPaused = !isPaused;
    if (isPaused) {
      clearInterval(gameLoop);
      drawPauseScreen();
    } else {
      gameLoop = setInterval(gameStep, 1000/60);
    }
  }

  function createPipe() {
    const minHeight = GAP_HEIGHT;
    const maxHeight = canvas.height - GAP_HEIGHT - minHeight;
    const height = Math.random() * (maxHeight - minHeight) + minHeight;
    
    return {
      x: canvas.width,
      height: height,
      passed: false
    };
  }

  function gameStep() {
    if (isPaused) return;

    // Update bird
    bird.velocity += bird.gravity;
    bird.y += bird.velocity;

    // Create new pipes
    if (pipes.length === 0 || pipes[pipes.length - 1].x < canvas.width - 300) {
      pipes.push(createPipe());
    }

    // Update pipes
    for (let i = pipes.length - 1; i >= 0; i--) {
      pipes[i].x -= 2;

      // Remove off-screen pipes
      if (pipes[i].x + PIPE_WIDTH < 0) {
        pipes.splice(i, 1);
        continue;
      }

      // Check collision
      if (checkCollision(pipes[i])) {
        gameOver();
        return;
      }

      // Update score
      if (!pipes[i].passed && pipes[i].x + PIPE_WIDTH < bird.x) {
        pipes[i].passed = true;
        score++;
      }
    }

    // Check boundaries
    if (bird.y < 0 || bird.y + BIRD_SIZE > canvas.height) {
      gameOver();
      return;
    }

    draw();
  }

  function checkCollision(pipe) {
    const birdBox = {
      left: bird.x,
      right: bird.x + BIRD_SIZE,
      top: bird.y,
      bottom: bird.y + BIRD_SIZE
    };

    const topPipeBox = {
      left: pipe.x,
      right: pipe.x + PIPE_WIDTH,
      top: 0,
      bottom: pipe.height
    };

    const bottomPipeBox = {
      left: pipe.x,
      right: pipe.x + PIPE_WIDTH,
      top: pipe.height + GAP_HEIGHT,
      bottom: canvas.height
    };

    return (
      // Check collision with top pipe
      !(birdBox.right < topPipeBox.left || 
        birdBox.left > topPipeBox.right || 
        birdBox.bottom < topPipeBox.top || 
        birdBox.top > topPipeBox.bottom) ||
      // Check collision with bottom pipe
      !(birdBox.right < bottomPipeBox.left || 
        birdBox.left > bottomPipeBox.right || 
        birdBox.bottom < bottomPipeBox.top || 
        birdBox.top > bottomPipeBox.bottom)
    );
  }

  function draw() {
    // Clear canvas
    ctx.fillStyle = colors.background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw pipes
    ctx.fillStyle = colors.pipe;
    pipes.forEach(pipe => {
      // Top pipe
      ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.height);
      // Bottom pipe
      ctx.fillRect(
        pipe.x,
        pipe.height + GAP_HEIGHT,
        PIPE_WIDTH,
        canvas.height - (pipe.height + GAP_HEIGHT)
      );
    });

    // Draw bird
    ctx.fillStyle = colors.bird;
    ctx.save();
    ctx.translate(
      bird.x + BIRD_SIZE/2,
      bird.y + BIRD_SIZE/2
    );
    ctx.rotate(Math.min(Math.max(bird.velocity * 0.1, -0.5), 0.5));
    ctx.fillRect(-BIRD_SIZE/2, -BIRD_SIZE/2, BIRD_SIZE, BIRD_SIZE);
    // Draw eye
    ctx.fillStyle = colors.background;
    ctx.fillRect(0, -BIRD_SIZE/4, BIRD_SIZE/4, BIRD_SIZE/4);
    ctx.restore();

    // Draw score
    ctx.fillStyle = colors.text;
    ctx.font = `${BIRD_SIZE}px Arial`;
    ctx.textAlign = 'left';
    ctx.fillText(`Score: ${score}`, 10, BIRD_SIZE * 1.5);
  }

  function drawPauseScreen() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = colors.text;
    const fontSize = Math.min(canvas.width, canvas.height) / 10;
    ctx.font = `${fontSize}px Arial`;
    const text = 'PAUSED';
    const textWidth = ctx.measureText(text).width;
    ctx.fillText(text, (canvas.width - textWidth) / 2, canvas.height / 2);
  }

  function gameOver() {
    isGameOver = true;
    clearInterval(gameLoop);
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    const fontSize = Math.min(canvas.width, canvas.height) / 10;
    ctx.font = `${fontSize}px Arial`;
    ctx.fillStyle = colors.text;
    ctx.textAlign = 'center';
    
    const gameOverText = 'GAME OVER';
    const scoreText = `Final Score: ${score}`;
    const restartText = 'SPACE or CLICK to restart';
    
    ctx.fillText(gameOverText, canvas.width / 2, canvas.height / 2 - fontSize);
    ctx.fillText(scoreText, canvas.width / 2, canvas.height / 2);
    ctx.fillText(restartText, canvas.width / 2, canvas.height / 2 + fontSize);
  }

  function resetGame() {
    bird = {
      x: canvas.width / 4,
      y: canvas.height / 2,
      velocity: 0,
      gravity: 0.5,
      jump: -8
    };
    pipes = [];
    score = 0;
    isGameOver = false;
    isPaused = false;
    gameLoop = setInterval(gameStep, 1000/60);
  }

  // Start game
  resetGame();
}); 