<!-- src/components/JumpGame.vue -->
<template>
  <div class="game-container">
    <!-- UI Imbere mu mukino -->
    <div class="ui-layer">
      <div class="score-board">Score: {{ score }}</div>
      <div class="difficulty-tag">Level: {{ level }}</div>
    </div>

    <!-- Ikibuga cy'Umukino -->
    <div class="arena">
      <!-- Jax (Umukinnyi) -->
      <div 
        class="player" 
        :style="{ bottom: playerY + 'px' }"
      ></div>

      <!-- Security Drone (Obstacle) -->
      <div 
        class="obstacle" 
        :style="{ left: obstacleX + 'px' }"
      ></div>
    </div>

    <!-- Reba niba umukino warangiye -->
    <div v-if="gameOver" class="modal-overlay">
      <div class="modal-content">
        <h2>System Compromised</h2>
        <p>Final Score: {{ score }}</p>
        <button @click="restartGame">Reboot System</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'JumpGame',
  data() {
    return {
      // Local state izasimbura Vuex mu gihe itarafatanya neza
      score: 0,
      level: 1,

      animationFrameId: null,
      gameOver: false,
      isJumping: false,
      
      // Imimerere y'umukinnyi n'umwanzi
      playerY: 0,
      jumpVelocity: 0,
      gravity: 0.6,
      obstacleX: 800,
      baseSpeed: 5,
      
      // Vipimo bya Box z'umukino
      playerWidth: 40,
      playerHeight: 50,
      obstacleWidth: 30,
      obstacleHeight: 40,

      // Kubika Audio Objects
      audio: {
        jump: null,
        score: null,
        music: null
      }
    };
  },
  computed: {
    currentSpeed() {
      // Umuvuduko wiyongera uko level izamuka
      return this.baseSpeed + (this.level * 1.5);
    }
  },
  mounted() {
    this.initAudio();
    this.startGame();
    window.addEventListener('keydown', this.handleKeyDown);
  },
  beforeUnmount() {
    cancelAnimationFrame(this.animationFrameId);
    window.removeEventListener('keydown', this.handleKeyDown);
    this.stopMusic();
  },
  methods: {
    startGame() {
      this.gameOver = false;
      this.obstacleX = 800;
      this.playerY = 0;
      this.jumpVelocity = 0;
      this.isJumping = false;
      this.score = 0;
      this.level = 1;
      this.playMusic();
      this.gameLoop();
    },

    // Inzira nshya ihamye yo gufata amajwi muri /public folder
    initAudio() {
      this.audio.jump = new Audio('/sounds/jump.mp3');
      this.audio.score = new Audio('/sounds/score.mp3');
      this.audio.music = new Audio('/sounds/music.mp3');
      this.audio.music.loop = true;
    },
    playSound(soundName) {
      if (this.audio[soundName]) {
        this.audio[soundName].currentTime = 0;
        this.audio[soundName].play().catch(e => console.log("Audio blocked:", e));
      }
    },
    playMusic() {
      if (this.audio.music) {
        this.audio.music.currentTime = 0;
        this.audio.music.play().catch(e => console.log("Music blocked:", e));
      }
    },
    stopMusic() {
      if (this.audio.music) {
        this.audio.music.pause();
      }
    },

    // Game Loop ihoraho
    gameLoop() {
      if (this.gameOver) return;

      this.updatePhysics();
      this.moveObstacle();
      this.checkCollision();

      this.animationFrameId = requestAnimationFrame(this.gameLoop);
    },

    handleKeyDown(event) {
      if (event.code === 'Space') {
        event.preventDefault(); // Hagarika gu-scroll kwa page
        this.triggerJump();
      }
    },
    triggerJump() {
  // Niba umuziki utari gucuranga, ufungure ku nshuro ya mbere umuntu asimbutse
  if (this.audio.music && this.audio.music.paused && !this.gameOver) {
    this.playMusic();
  }

  if (!this.isJumping) {
    this.isJumping = true;
    this.jumpVelocity = 12; // Imbaraga zo gusimbuka
    this.playSound('jump');
  }
},


    updatePhysics() {
      if (this.isJumping) {
        this.playerY += this.jumpVelocity;
        this.jumpVelocity -= this.gravity;

        if (this.playerY <= 0) {
          this.playerY = 0;
          this.isJumping = false;
          this.jumpVelocity = 0;
        }
      }
    },
    moveObstacle() {
      this.obstacleX -= this.currentSpeed;

      // Iyo umwanzi arenze ecran asubira inyuma
      if (this.obstacleX < -this.obstacleWidth) {
        this.obstacleX = 800;
        this.incrementScore();
      }
    },

    // Reba niba bagonganye (AABB Collision)
    checkCollision() {
      const playerLeft = 50; 
      const playerRight = playerLeft + this.playerWidth;
      const playerBottom = this.playerY;
      const playerTop = this.playerY + this.playerHeight;

      const obstacleLeft = this.obstacleX;
      const obstacleRight = this.obstacleX + this.obstacleWidth;
      const obstacleBottom = 0;
      const obstacleTop = this.obstacleHeight;

      const isOverlappingX = playerRight > obstacleLeft && playerLeft < obstacleRight;
      const isOverlappingY = playerTop > obstacleBottom && playerBottom < obstacleTop;

      if (isOverlappingX && isOverlappingY) {
        this.gameOver = true;
        this.stopMusic();
      }
    },

    incrementScore() {
      this.score += 1;
      this.playSound('score');

      // Hindura difficulty buri point 5
      if (this.score % 5 === 0) {
        this.level = Math.floor(this.score / 5) + 1;
      }
    },
    restartGame() {
      this.startGame();
    }
  }
};
</script>

<style scoped>
.game-container {
  position: relative;
  width: 800px;
  margin: 50px auto;
  font-family: 'Courier New', Courier, monospace;
}
.ui-layer {
  display: flex;
  justify-content: space-between;
  padding: 10px;
  background-color: #0b0c10;
  color: #66fcf1;
  border-bottom: 2px solid #45f3ff;
}
.arena {
  position: relative;
  width: 800px;
  height: 300px;
  background-color: #1f2833;
  overflow: hidden;
  border: 2px solid #45f3ff;
}
.player {
  position: absolute;
  left: 50px;
  width: 40px;
  height: 50px;
  background-color: #66fcf1;
  border-radius: 4px;
  box-shadow: 0 0 10px #66fcf1;
}
.obstacle {
  position: absolute;
  bottom: 0;
  width: 30px;
  height: 40px;
  background-color: #ff0055;
  box-shadow: 0 0 10px #ff0055;
}
.modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(11, 12, 16, 0.85);
  display: flex;
  justify-content: center;
  align-items: center;
}
.modal-content {
  text-align: center;
  color: #fff;
  border: 2px solid #ff0055;
  padding: 30px;
  background-color: #0b0c10;
}
button {
  background-color: #ff0055;
  color: white;
  border: none;
  padding: 10px 20px;
  font-size: 16px;
  cursor: pointer;
}
button:hover {
  background-color: #ff3377;
}
</style>
