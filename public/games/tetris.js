// Tetris Game Implementation
window.addEventListener('load', () => {
  const canvas = document.querySelector('#game-container canvas');
  if (!canvas) {
    console.error('Game canvas not found');
    return;
  }

  const ctx = canvas.getContext('2d');
  
  // Game variables
  let blockSize = Math.min(canvas.width / 12, canvas.height / 24);
  const COLS = 10;
  const ROWS = 20;
  let board = Array(ROWS).fill().map(() => Array(COLS).fill(0));
  let score = 0;
  let gameLoop;
  let currentPiece;
  let isPaused = false;

  // Tetromino shapes
  const SHAPES = [
    [[1,1,1,1]], // I
    [[1,1,1],[0,1,0]], // T
    [[1,1,1],[1,0,0]], // L
    [[1,1,1],[0,0,1]], // J
    [[1,1],[1,1]], // O
    [[1,1,0],[0,1,1]], // S
    [[0,1,1],[1,1,0]] // Z
  ];

  const COLORS = [
    '#00f0f0', // I - Cyan
    '#a000f0', // T - Purple
    '#f0a000', // L - Orange
    '#0000f0', // J - Blue
    '#f0f000', // O - Yellow
    '#00f000', // S - Green
    '#f00000'  // Z - Red
  ];

  // Game controls
  const keyHandler = (e) => {
    if (!currentPiece || isPaused) return;

    switch(e.key) {
      case 'ArrowLeft':
        if (isValidMove(currentPiece.x - 1, currentPiece.y, currentPiece.shape)) {
          currentPiece.x--;
        }
        e.preventDefault();
        break;
      case 'ArrowRight':
        if (isValidMove(currentPiece.x + 1, currentPiece.y, currentPiece.shape)) {
          currentPiece.x++;
        }
        e.preventDefault();
        break;
      case 'ArrowDown':
        if (isValidMove(currentPiece.x, currentPiece.y + 1, currentPiece.shape)) {
          currentPiece.y++;
          score += 1;
        }
        e.preventDefault();
        break;
      case 'ArrowUp':
        const rotated = rotate(currentPiece.shape);
        if (isValidMove(currentPiece.x, currentPiece.y, rotated)) {
          currentPiece.shape = rotated;
        }
        e.preventDefault();
        break;
      case ' ':
        togglePause();
        e.preventDefault();
        break;
    }
    draw();
  };

  document.addEventListener('keydown', keyHandler);

  function togglePause() {
    isPaused = !isPaused;
    if (isPaused) {
      clearInterval(gameLoop);
      drawPauseScreen();
    } else {
      gameLoop = setInterval(gameStep, 1000);
    }
  }

  // Piece rotation
  function rotate(matrix) {
    const N = matrix.length;
    const ret = Array(N).fill().map(() => Array(N).fill(0));
    for (let i = 0; i < N; ++i) {
      for (let j = 0; j < N; ++j) {
        ret[i][j] = matrix[N - j - 1][i];
      }
    }
    return ret;
  }

  // Collision detection
  function isValidMove(x, y, shape) {
    for (let r = 0; r < shape.length; ++r) {
      for (let c = 0; c < shape[r].length; ++c) {
        if (!shape[r][c]) continue;
        
        const newX = x + c;
        const newY = y + r;
        
        if (newX < 0 || newX >= COLS || newY >= ROWS) return false;
        if (newY < 0) continue;
        if (board[newY][newX]) return false;
      }
    }
    return true;
  }

  // Create new piece
  function newPiece() {
    const typeId = Math.floor(Math.random() * SHAPES.length);
    const shape = SHAPES[typeId];
    const piece = {
      shape,
      color: COLORS[typeId],
      x: Math.floor((COLS - shape[0].length) / 2),
      y: 0
    };
    
    if (!isValidMove(piece.x, piece.y, piece.shape)) {
      gameOver();
      return null;
    }
    
    return piece;
  }

  // Game logic
  function gameStep() {
    if (!currentPiece) {
      currentPiece = newPiece();
      if (!currentPiece) return;
      draw();
      return;
    }

    if (isValidMove(currentPiece.x, currentPiece.y + 1, currentPiece.shape)) {
      currentPiece.y++;
      draw();
    } else {
      freeze();
      clearLines();
      currentPiece = newPiece();
      if (!currentPiece) return;
    }
  }

  function freeze() {
    for (let r = 0; r < currentPiece.shape.length; r++) {
      for (let c = 0; c < currentPiece.shape[r].length; c++) {
        if (currentPiece.shape[r][c]) {
          const newY = currentPiece.y + r;
          const newX = currentPiece.x + c;
          if (newY >= 0) {
            board[newY][newX] = currentPiece.color;
          }
        }
      }
    }
  }

  function clearLines() {
    let linesCleared = 0;
    
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r].every(cell => cell !== 0)) {
        board.splice(r, 1);
        board.unshift(Array(COLS).fill(0));
        linesCleared++;
        r++; // Check the same row again
      }
    }
    
    if (linesCleared > 0) {
      score += [40, 100, 300, 1200][linesCleared - 1];
    }
  }

  function draw() {
    // Clear canvas
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw board
    const offsetX = (canvas.width - COLS * blockSize) / 2;
    const offsetY = (canvas.height - ROWS * blockSize) / 2;

    // Draw grid
    ctx.strokeStyle = '#333333';
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        ctx.strokeRect(
          offsetX + c * blockSize,
          offsetY + r * blockSize,
          blockSize,
          blockSize
        );
      }
    }

    // Draw placed pieces
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (board[r][c]) {
          ctx.fillStyle = board[r][c];
          ctx.fillRect(
            offsetX + c * blockSize,
            offsetY + r * blockSize,
            blockSize - 1,
            blockSize - 1
          );
        }
      }
    }

    // Draw current piece
    if (currentPiece) {
      ctx.fillStyle = currentPiece.color;
      for (let r = 0; r < currentPiece.shape.length; r++) {
        for (let c = 0; c < currentPiece.shape[r].length; c++) {
          if (currentPiece.shape[r][c]) {
            ctx.fillRect(
              offsetX + (currentPiece.x + c) * blockSize,
              offsetY + (currentPiece.y + r) * blockSize,
              blockSize - 1,
              blockSize - 1
            );
          }
        }
      }
    }

    // Draw score
    ctx.fillStyle = '#ffffff';
    ctx.font = `${blockSize}px Arial`;
    ctx.textAlign = 'left';
    ctx.fillText(`Score: ${score}`, 10, blockSize * 1.5);
  }

  function drawPauseScreen() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffffff';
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
    ctx.fillStyle = '#ffffff';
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
    board = Array(ROWS).fill().map(() => Array(COLS).fill(0));
    score = 0;
    currentPiece = null;
    document.addEventListener('keydown', keyHandler);
    gameLoop = setInterval(gameStep, 1000);
  }

  // Start game
  resetGame();
});

function handleResize() {
  const canvas = document.querySelector('#game-container canvas');
  if (!canvas) return;
  blockSize = Math.min(canvas.width / 12, canvas.height / 24);
  draw(); // Redraw game with new dimensions
} 