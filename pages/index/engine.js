class GameManager {
  constructor(size = 4) {
    this.size = size;
    this.grid = [];
    this.score = 0;
    this.over = false;
    this.won = false;
    this.idCounter = 0;
    this.init();
  }

  init() {
    this.grid = Array(this.size).fill(null).map(() => Array(this.size).fill(null));
    this.score = 0;
    this.over = false;
    this.won = false;
    this.idCounter = 0;
    this.addRandomTile();
    this.addRandomTile();
  }

  addRandomTile() {
    const emptyCells = [];
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (!this.grid[r][c]) {
          emptyCells.push({ r, c });
        }
      }
    }

    if (emptyCells.length > 0) {
      const { r, c } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      const value = Math.random() < 0.9 ? 2 : 4;
      this.grid[r][c] = {
        id: this.idCounter++,
        value: value,
        r: r,
        c: c,
        mergedFrom: null
      };
      console.log(`[GameManager] 添加新方块 [${r}, ${c}] 值: ${value} ID: ${this.grid[r][c].id}`);
    }
  }

  move(direction) {
    // direction: 0: up, 1: right, 2: down, 3: left
    if (this.over) {
      console.warn('[GameManager] 游戏已结束，禁止移动');
      return false;
    }

    console.log(`[GameManager] 执行移动，方向: ${direction}`);
    let moved = false;
    const size = this.size;

    // Reset mergedFrom for all tiles
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (this.grid[r][c]) {
          this.grid[r][c].mergedFrom = null;
        }
      }
    }

    // Identify vectors for movement
    const vectors = {
      0: { r: -1, c: 0 }, // up
      1: { r: 0, c: 1 },  // right
      2: { r: 1, c: 0 },  // down
      3: { r: 0, c: -1 }  // left
    };
    const vector = vectors[direction];

    // Traverse grid in specific order based on direction
    const traversals = this.buildTraversals(vector);
    
    traversals.r.forEach(r => {
      traversals.c.forEach(c => {
        const tile = this.grid[r][c];
        if (tile) {
          const positions = this.findFarthestPosition({ r, c }, vector);
          const next = this.withinBounds(positions.next) ? this.grid[positions.next.r][positions.next.c] : null;

          if (next && next.value === tile.value && !next.mergedFrom) {
            // Merge
            const merged = {
              id: this.idCounter++,
              value: tile.value * 2,
              r: positions.next.r,
              c: positions.next.c,
              mergedFrom: [tile, next]
            };
            this.grid[positions.next.r][positions.next.c] = merged;
            this.grid[r][c] = null;

            // Move tile to its target position for animation
            tile.r = positions.next.r;
            tile.c = positions.next.c;

            this.score += merged.value;
            if (merged.value === 2048) this.won = true;
            moved = true;
          } else {
            // Move
            if (positions.farthest.r !== r || positions.farthest.c !== c) {
              this.grid[positions.farthest.r][positions.farthest.c] = tile;
              this.grid[r][c] = null;
              tile.r = positions.farthest.r;
              tile.c = positions.farthest.c;
              moved = true;
            }
          }
        }
      });
    });

    if (moved) {
      console.log(`[GameManager] 移动成功，当前得分: ${this.score}`);
      this.addRandomTile();
      if (!this.movesAvailable()) {
        console.log('[GameManager] 无可用移动，游戏结束');
        this.over = true;
      }
    }

    return moved;
  }

  buildTraversals(vector) {
    const traversals = { r: [], c: [] };
    for (let i = 0; i < this.size; i++) {
        traversals.r.push(i);
        traversals.c.push(i);
    }
    if (vector.r === 1) traversals.r.reverse();
    if (vector.c === 1) traversals.c.reverse();
    return traversals;
  }

  findFarthestPosition(cell, vector) {
    let previous;
    do {
      previous = cell;
      cell = { r: previous.r + vector.r, c: previous.c + vector.c };
    } while (this.withinBounds(cell) && !this.grid[cell.r][cell.c]);

    return {
      farthest: previous,
      next: cell
    };
  }

  withinBounds(cell) {
    return cell.r >= 0 && cell.r < this.size && cell.c >= 0 && cell.c < this.size;
  }

  movesAvailable() {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const tile = this.grid[r][c];
        if (!tile) return true;
        
        // Check adjacent tiles
        const vectors = [{ r: 0, c: 1 }, { r: 1, c: 0 }];
        for (let i = 0; i < vectors.length; i++) {
          const vector = vectors[i];
          const next = { r: r + vector.r, c: c + vector.c };
          if (this.withinBounds(next)) {
            const nextTile = this.grid[next.r][next.c];
            if (nextTile && nextTile.value === tile.value) return true;
          }
        }
      }
    }
    return false;
  }

  getGrid() {
    return this.grid;
  }
}

module.exports = GameManager;
