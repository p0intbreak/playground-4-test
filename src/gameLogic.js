(function () {
  var DIRECTIONS = {
    up: { row: -1, col: 0 },
    down: { row: 1, col: 0 },
    left: { row: 0, col: -1 },
    right: { row: 0, col: 1 }
  };

  var OPPOSITES = {
    up: "down",
    down: "up",
    left: "right",
    right: "left"
  };

  function createPoint(row, col) {
    return { row: row, col: col };
  }

  function cloneSnake(snake) {
    return snake.map(function (segment) {
      return createPoint(segment.row, segment.col);
    });
  }

  function getDefaultSnake(rows, cols) {
    var centerRow = Math.floor(rows / 2);
    var centerCol = Math.floor(cols / 2);
    return [
      createPoint(centerRow, centerCol),
      createPoint(centerRow, centerCol - 1),
      createPoint(centerRow, centerCol - 2)
    ];
  }

  function toKey(point) {
    return point.row + ":" + point.col;
  }

  function getEmptyCells(rows, cols, snake) {
    var occupied = new Set(snake.map(toKey));
    var empty = [];

    for (var row = 0; row < rows; row += 1) {
      for (var col = 0; col < cols; col += 1) {
        if (!occupied.has(row + ":" + col)) {
          empty.push(createPoint(row, col));
        }
      }
    }

    return empty;
  }

  function spawnFood(rows, cols, snake, rng) {
    var emptyCells = getEmptyCells(rows, cols, snake);

    if (emptyCells.length === 0) {
      return null;
    }

    var randomIndex = Math.floor(rng() * emptyCells.length);
    return emptyCells[randomIndex];
  }

  function createInitialState(options) {
    var settings = options || {};
    var rows = settings.rows || 16;
    var cols = settings.cols || 16;
    var rng = settings.rng || Math.random;
    var snake = settings.snake ? cloneSnake(settings.snake) : getDefaultSnake(rows, cols);

    return {
      rows: rows,
      cols: cols,
      snake: snake,
      direction: settings.direction || "right",
      nextDirection: settings.direction || "right",
      food: settings.food || spawnFood(rows, cols, snake, rng),
      score: settings.score || 0,
      gameOver: false,
      hasStarted: false,
      won: false
    };
  }

  function queueDirection(state, requestedDirection) {
    if (!DIRECTIONS[requestedDirection]) {
      return state;
    }

    var activeDirection = state.nextDirection || state.direction;
    if (OPPOSITES[activeDirection] === requestedDirection) {
      return state;
    }

    return Object.assign({}, state, { nextDirection: requestedDirection });
  }

  function stepGame(state, rng) {
    if (state.gameOver || state.won) {
      return state;
    }

    var nextDirection = state.nextDirection || state.direction;
    var velocity = DIRECTIONS[nextDirection];
    var currentHead = state.snake[0];
    var nextHead = createPoint(currentHead.row + velocity.row, currentHead.col + velocity.col);
    var eatsFood = state.food && nextHead.row === state.food.row && nextHead.col === state.food.col;
    var nextSnake = [nextHead].concat(cloneSnake(state.snake));

    if (!eatsFood) {
      nextSnake.pop();
    }

    var outOfBounds =
      nextHead.row < 0 ||
      nextHead.row >= state.rows ||
      nextHead.col < 0 ||
      nextHead.col >= state.cols;

    var hitsSelf = nextSnake
      .slice(1)
      .some(function (segment) {
        return segment.row === nextHead.row && segment.col === nextHead.col;
      });

    if (outOfBounds || hitsSelf) {
      return Object.assign({}, state, {
        direction: nextDirection,
        nextDirection: nextDirection,
        gameOver: true,
        hasStarted: true
      });
    }

    var nextFood = state.food;
    var nextScore = state.score;

    if (eatsFood) {
      nextScore += 1;
      nextFood = spawnFood(state.rows, state.cols, nextSnake, rng || Math.random);
    }

    return Object.assign({}, state, {
      snake: nextSnake,
      direction: nextDirection,
      nextDirection: nextDirection,
      food: nextFood,
      score: nextScore,
      gameOver: false,
      hasStarted: true,
      won: nextFood === null
    });
  }

  window.SnakeGameLogic = {
    DIRECTIONS: DIRECTIONS,
    createInitialState: createInitialState,
    queueDirection: queueDirection,
    spawnFood: spawnFood,
    stepGame: stepGame
  };
})();
