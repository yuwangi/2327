const GameManager = require('./engine.js');

Page({
  data: {
    grid: [],
    score: 0,
    bestScore: 0,
    over: false,
    won: false,
    touchStartClientX: 0,
    touchStartClientY: 0
  },

  gameManager: null,

  onLoad() {
    console.log('[Page index] 页面加载完成');
    const bestScore = wx.getStorageSync('bestScore') || 0;
    this.setData({ bestScore });
    this.restart();
  },

  restart() {
    console.log('[Page index] 重新开始游戏');
    this.gameManager = new GameManager();
    this.updateData();
  },

  continueGame() {
    console.log('[Page index] 继续游戏');
    if (!this.gameManager) {
      console.warn('[Page index] gameManager为null，无法继续');
      return;
    }
    // Only hide the won modal, over remains false if game is still playable
    this.setData({ won: false });
  },

  updateData() {
    if (!this.gameManager) {
      console.warn('[Page index] gameManager为空，无法更新数据');
      return;
    }
    const grid = this.gameManager.getGrid();
    const tiles = [];
    grid.forEach((row, r) => {
      row.forEach((tile, c) => {
        if (tile) {
          tiles.push({
            id: tile.id,
            value: tile.value,
            r: r,
            c: c,
            merged: !!tile.mergedFrom
          });
        }
      });
    });

    const score = this.gameManager.score;
    const over = this.gameManager.over;
    const won = this.gameManager.won;

    if (score > this.data.bestScore) {
      wx.setStorageSync('bestScore', score);
      this.setData({ bestScore: score });
    }

    this.setData({ grid, tiles, score, over, won });
  },

  touchStart(e) {
    if (!this.gameManager) {
      console.warn('[Page index] 忽略触摸开始：gameManager不存在');
      return;
    }
    if (this.data.over || this.data.won) return;
    const touch = e.touches[0];
    this.setData({
      touchStartClientX: touch.clientX,
      touchStartClientY: touch.clientY
    });
  },

  touchMove() {
     // Prevent default scrolling via catchtouchmove on WXML
  },

  touchEnd(e) {
    if (!this.gameManager) {
      console.warn('[Page index] 忽略触摸结束：gameManager不存在');
      return;
    }
    if (this.data.over || this.data.won) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - this.data.touchStartClientX;
    const dy = touch.clientY - this.data.touchStartClientY;

    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (Math.max(absDx, absDy) > 10) {
      // 0: up, 1: right, 2: down, 3: left
      let direction;
      if (absDx > absDy) {
        direction = dx > 0 ? 1 : 3;
      } else {
        direction = dy > 0 ? 2 : 0;
      }
      
      console.log(`[Page index] 检测到滑动方向: ${direction}`);
      const moved = this.gameManager.move(direction);
      if (moved) {
        this.updateData();
      }
    }
  }
});
