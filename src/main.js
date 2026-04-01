(function () {
  var logic = window.SnakeGameLogic;
  var boardElement = document.getElementById("game-board");
  var scoreElement = document.getElementById("score");
  var statusElement = document.getElementById("status");
  var pauseButton = document.getElementById("pause-button");
  var restartButton = document.getElementById("restart-button");
  var controlButtons = document.querySelectorAll("[data-direction]");
  var tickMs = 160;
  var timerId = null;
  var state = logic.createInitialState();
  var paused = false;

  function createBoard() {
    boardElement.style.gridTemplateColumns = "repeat(" + state.cols + ", 1fr)";
    boardElement.innerHTML = "";

    for (var index = 0; index < state.rows * state.cols; index += 1) {
      var cell = document.createElement("div");
      cell.className = "cell";
      cell.setAttribute("role", "gridcell");
      boardElement.appendChild(cell);
    }
  }

  function getCellIndex(row, col) {
    return row * state.cols + col;
  }

  function render() {
    var cells = boardElement.children;

    for (var i = 0; i < cells.length; i += 1) {
      cells[i].className = "cell";
    }

    if (state.food) {
      cells[getCellIndex(state.food.row, state.food.col)].classList.add("food");
    }

    state.snake.forEach(function (segment, index) {
      var cell = cells[getCellIndex(segment.row, segment.col)];
      cell.classList.add("snake");
      if (index === 0) {
        cell.classList.add("head");
      }
    });

    scoreElement.textContent = String(state.score);

    if (state.gameOver) {
      statusElement.textContent = "Game over. Press restart to play again.";
      pauseButton.textContent = "Pause";
      return;
    }

    if (state.won) {
      statusElement.textContent = "You filled the board. Press restart to play again.";
      pauseButton.textContent = "Pause";
      return;
    }

    if (!state.hasStarted) {
      statusElement.textContent = "Press any arrow key or WASD to start.";
      pauseButton.textContent = "Pause";
      return;
    }

    if (paused) {
      statusElement.textContent = "Paused. Press space or pause to resume.";
      pauseButton.textContent = "Resume";
      return;
    }

    statusElement.textContent = "Use arrow keys, WASD, or the buttons below.";
    pauseButton.textContent = "Pause";
  }

  function stopLoop() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function startLoop() {
    if (timerId !== null || state.gameOver || state.won || paused) {
      return;
    }

    timerId = window.setInterval(function () {
      state = logic.stepGame(state, Math.random);
      render();

      if (state.gameOver || state.won) {
        stopLoop();
      }
    }, tickMs);
  }

  function handleDirection(direction) {
    state = logic.queueDirection(state, direction);
    render();
    startLoop();
  }

  function togglePause() {
    if (!state.hasStarted || state.gameOver || state.won) {
      return;
    }

    paused = !paused;
    if (paused) {
      stopLoop();
    } else {
      startLoop();
    }
    render();
  }

  function restartGame() {
    stopLoop();
    state = logic.createInitialState();
    paused = false;
    createBoard();
    render();
  }

  document.addEventListener("keydown", function (event) {
    var keyMap = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: "left",
      ArrowRight: "right",
      w: "up",
      W: "up",
      s: "down",
      S: "down",
      a: "left",
      A: "left",
      d: "right",
      D: "right"
    };

    var direction = keyMap[event.key];
    if (!direction) {
      if (event.key === " ") {
        event.preventDefault();
        togglePause();
      }
      return;
    }

    event.preventDefault();
    handleDirection(direction);
  });

  pauseButton.addEventListener("click", togglePause);
  restartButton.addEventListener("click", restartGame);

  controlButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      handleDirection(button.getAttribute("data-direction"));
    });
  });

  createBoard();
  render();
})();
