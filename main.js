const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('score');
    const bestEl = document.getElementById('best');
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const resetBtn = document.getElementById('resetBtn');
    const levelSelect = document.getElementById('level');

    const grid = 20;
    let snake;
    let dx;
    let dy;
    let apple;
    let score;
    let best = Number(localStorage.getItem('snake_best') || '0');
    bestEl.textContent = best;
    let running = false;
    let paused = false;
    let speed = 6;
    let progress = 0;
    let lastTime = 0;

    function resizeCanvas(){
      let size = Math.min(window.innerWidth*0.9, window.innerHeight*0.7);
      size = Math.floor(size/grid)*grid;
      canvas.width = size;
      canvas.height = size;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    function setLevel(){
      const lvl = levelSelect.value;
      if(lvl === 'easy') speed = 10;
      if(lvl === 'medium') speed = 6;
      if(lvl === 'hard') speed = 3;
    }

    function initGame(){
      snake = [{x: grid*5, y: grid*5}];
      dx = grid;
      dy = 0;
      apple = randomApple();
      score = 0;
      scoreEl.textContent = score;
      paused = false;
      setLevel();
      progress = 0;
    }

    function randomApple(){
      return {
        x: Math.floor(Math.random() * (canvas.width / grid)) * grid,
        y: Math.floor(Math.random() * (canvas.height / grid)) * grid
      };
    }

    function gameLoop(timestamp){
      if(!running || paused) return;
      requestAnimationFrame(gameLoop);

      const delta = timestamp - lastTime;
      lastTime = timestamp;
      progress += delta;

      if(progress > 1000/speed){
        progress = 0;
        stepSnake();
      }
      drawScene(progress/(1000/speed));
    }

    function stepSnake(){
      const head = {x: snake[0].x + dx, y: snake[0].y + dy};
      snake.unshift(head);

      if(head.x === apple.x && head.y === apple.y){
        score++;
        scoreEl.textContent = score;
        if(score > best){
          best = score;
          localStorage.setItem('snake_best', String(best));
          bestEl.textContent = best;
        }
        apple = randomApple();
      } else {
        snake.pop();
      }

      if(head.x < 0 || head.y < 0 || head.x >= canvas.width || head.y >= canvas.height){
        gameOver();
      }

      for(let i=1;i<snake.length;i++){
        if(head.x === snake[i].x && head.y === snake[i].y){
          gameOver();
        }
      }
    }

    function drawScene(alpha){
      ctx.clearRect(0,0,canvas.width,canvas.height);

      // maçã
      ctx.fillStyle = 'red';
      ctx.beginPath();
      ctx.arc(apple.x + grid/2, apple.y + grid/2, grid/2 - 3, 0, Math.PI*2);
      ctx.fill();

      // cobra
      for(let i=0; i<snake.length; i++){
        let part = snake[i];
        let x = part.x;
        let y = part.y;

        if(i === 0 && dx !== 0){
          x = part.x - dx * (1 - alpha);
        } else if(i === 0 && dy !== 0){
          y = part.y - dy * (1 - alpha);
        }

        const grad = ctx.createLinearGradient(x, y, x+grid, y+grid);
        grad.addColorStop(0, '#3b82f6');
        grad.addColorStop(1, '#1e40af');
        ctx.fillStyle = grad;
        ctx.fillRect(x+1, y+1, grid-2, grid-2);
        ctx.strokeStyle = '#0f172a';
        ctx.strokeRect(x+1, y+1, grid-2, grid-2);
      }
    }

    function gameOver(){
      running = false;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.fillStyle = '#fff';
      ctx.font = '20px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('Game Over! Pontos: ' + score, canvas.width/2, canvas.height/2);
    }

    document.addEventListener('keydown', e => {
      if(e.key === 'ArrowLeft' && dx === 0){ dx = -grid; dy = 0; }
      if(e.key === 'ArrowRight' && dx === 0){ dx = grid; dy = 0; }
      if(e.key === 'ArrowUp' && dy === 0){ dx = 0; dy = -grid; }
      if(e.key === 'ArrowDown' && dy === 0){ dx = 0; dy = grid; }
    });

    // Controles de toque
    document.querySelectorAll('.arrow').forEach(btn => {
      btn.addEventListener('click', ()=>{
        const dir = btn.dataset.dir;
        if(dir === 'left' && dx === 0){ dx = -grid; dy = 0; }
        if(dir === 'right' && dx === 0){ dx = grid; dy = 0; }
        if(dir === 'up' && dy === 0){ dx = 0; dy = -grid; }
        if(dir === 'down' && dy === 0){ dx = 0; dy = grid; }
      });
    });

    startBtn.addEventListener('click', ()=>{
      initGame();
      running = true;
      lastTime = performance.now();
      requestAnimationFrame(gameLoop);
    });

    pauseBtn.addEventListener('click', ()=>{
      if(!running) return;
      paused = !paused;
      pauseBtn.textContent = paused ? 'Retomar' : 'Pausar';
      if(!paused) requestAnimationFrame(gameLoop);
    });

    resetBtn.addEventListener('click', ()=>{
      initGame();
      running = false;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      pauseBtn.textContent = 'Pausar';
    });

    levelSelect.addEventListener('change', ()=>{
      setLevel();
    });