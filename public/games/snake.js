// Snake Game Implementation
window.addEventListener('load', () => {
  console.log('Snake game initializing...');
  
  // Wait for canvas to be available
  const initGame = () => {
    const canvas = document.querySelector('.gameCanvas');
    if (!canvas) {
      console.error('Game canvas not found, retrying in 100ms...');
      setTimeout(initGame, 100);
      return;
    }

    console.log('Canvas found, initializing game...');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.error('Could not get canvas context');
      return;
    }
    
    console.log(`Canvas size: ${canvas.width}x${canvas.height}`);

    // Game variables
    let gridSize = Math.min(canvas.width, canvas.height) / 20;
    let snake = [{ x: 5, y: 5 }];
    let food = { x: 10, y: 10 };
    let direction = 'right';
    let score = 0;
    let gameSpeed = 150;
    let gameLoop;
    let isPaused = false;

    // Colors
    const colors = {
      background: '#1a1a1a',
      snake: '#4ade80',
      food: '#f87171',
      text: '#ffffff'
    };

    // Initialize food position
    function randomPosition(max) {
      return Math.floor(Math.random() * max);
    }

    function createFood() {
      const maxX = Math.floor(canvas.width / gridSize);
      const maxY = Math.floor(canvas.height / gridSize);
      
      food = {
        x: randomPosition(maxX),
        y: randomPosition(maxY)
      };
      
      // Check if food spawned on snake
      const isOnSnake = snake.some(segment => segment.x === food.x && segment.y === food.y);
      if (isOnSnake) createFood();
    }

    // Game controls
    const keyHandler = (e) => {
      switch(e.key) {
        case 'ArrowUp':
          if (direction !== 'down') direction = 'up';
          e.preventDefault();
          break;
        case 'ArrowDown':
          if (direction !== 'up') direction = 'down';
          e.preventDefault();
          break;
        case 'ArrowLeft':
          if (direction !== 'right') direction = 'left';
          e.preventDefault();
          break;
        case 'ArrowRight':
          if (direction !== 'left') direction = 'right';
          e.preventDefault();
          break;
        case ' ':
          togglePause();
          e.preventDefault();
          break;
      }
    };

    document.addEventListener('keydown', keyHandler);

    function togglePause() {
      isPaused = !isPaused;
      if (isPaused) {
        clearInterval(gameLoop);
        drawPauseScreen();
      } else {
        gameLoop = setInterval(gameStep, gameSpeed);
      }
    }

    // Game logic
    function gameStep() {
      const head = { ...snake[0] };

      switch(direction) {
        case 'up': head.y--; break;
        case 'down': head.y++; break;
        case 'left': head.x--; break;
        case 'right': head.x++; break;
      }

      // Check for collisions
      const maxX = Math.floor(canvas.width / gridSize);
      const maxY = Math.floor(canvas.height / gridSize);

      if (head.x < 0 || head.x >= maxX || head.y < 0 || head.y >= maxY ||
          snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
      }

      snake.unshift(head);

      // Check if snake ate food
      if (head.x === food.x && head.y === food.y) {
        score += 10;
        createFood();
        if (gameSpeed > 50) gameSpeed -= 5;
        clearInterval(gameLoop);
        gameLoop = setInterval(gameStep, gameSpeed);
      } else {
        snake.pop();
      }

      draw();
    }

    function draw() {
      // Clear canvas
      ctx.fillStyle = colors.background;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw snake
      snake.forEach((segment, index) => {
        ctx.fillStyle = colors.snake;
        ctx.fillRect(
          segment.x * gridSize,
          segment.y * gridSize,
          gridSize - 2,
          gridSize - 2
        );

        // Draw snake eyes on head
        if (index === 0) {
          ctx.fillStyle = colors.background;
          const eyeSize = gridSize / 5;
          const eyeOffset = gridSize / 6;
          
          // Position eyes based on direction
          let leftEye, rightEye;
          switch(direction) {
            case 'right':
              leftEye = { x: gridSize - eyeOffset * 2, y: eyeOffset };
              rightEye = { x: gridSize - eyeOffset * 2, y: gridSize - eyeOffset * 2 };
              break;
            case 'left':
              leftEye = { x: eyeOffset, y: eyeOffset };
              rightEye = { x: eyeOffset, y: gridSize - eyeOffset * 2 };
              break;
            case 'up':
              leftEye = { x: eyeOffset, y: eyeOffset };
              rightEye = { x: gridSize - eyeOffset * 2, y: eyeOffset };
              break;
            case 'down':
              leftEye = { x: eyeOffset, y: gridSize - eyeOffset };
              rightEye = { x: gridSize - eyeOffset * 2, y: gridSize - eyeOffset };
              break;
          }

          ctx.fillRect(
            segment.x * gridSize + leftEye.x,
            segment.y * gridSize + leftEye.y,
            eyeSize,
            eyeSize
          );
          ctx.fillRect(
            segment.x * gridSize + rightEye.x,
            segment.y * gridSize + rightEye.y,
            eyeSize,
            eyeSize
          );
        }
      });

      // Draw food
      ctx.fillStyle = colors.food;
      ctx.beginPath();
      ctx.arc(
        food.x * gridSize + gridSize/2,
        food.y * gridSize + gridSize/2,
        gridSize/2 - 2,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Draw score
      ctx.fillStyle = colors.text;
      ctx.font = `${gridSize}px Arial`;
      ctx.textAlign = 'left';
      ctx.fillText(`Score: ${score}`, 10, gridSize * 1.5);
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
      clearInterval(gameLoop);
      document.removeEventListener('keydown', keyHandler);
      
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      const fontSize = Math.min(canvas.width, canvas.height) / 10;
      ctx.font = `${fontSize}px Arial`;
      ctx.fillStyle = colors.text;
      ctx.textAlign = 'center';
      
      const gameOverText = 'GAME OVER';
      const scoreText = `Final Score: ${score}`;
      const restartText = 'Press SPACE to restart';
      
      ctx.fillText(gameOverText, canvas.width / 2, canvas.height / 2 - fontSize);
      ctx.fillText(scoreText, canvas.width / 2, canvas.height / 2);
      ctx.fillText(restartText, canvas.width / 2, canvas.height / 2 + fontSize);

      const restartHandler = (e) => {
        if (e.key === ' ') {
          e.preventDefault();
          document.removeEventListener('keydown', restartHandler);
          resetGame();
        }
      };
      
      document.addEventListener('keydown', restartHandler);
    }

    function resetGame() {
      snake = [{ x: 5, y: 5 }];
      direction = 'right';
      score = 0;
      gameSpeed = 150;
      createFood();
      document.addEventListener('keydown', keyHandler);
      gameLoop = setInterval(gameStep, gameSpeed);
    }

    // Start the game
    createFood();
    gameLoop = setInterval(gameStep, gameSpeed);
    console.log('Game started!');
  };

  // Start initialization
  initGame();
}); 