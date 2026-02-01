<template>
  <view class="charging-container">
    <view class="header">
      <text class="back-btn" @click="goBack">‹</text>
      <text class="header-title">充电中</text>
      <text class="help-btn">帮助</text>
    </view>

    <view class="charging-status">
      <view class="status-ring">
        <view class="progress-ring" :style="{ '--progress': progress }">
          <view class="inner-circle">
            <text class="progress-text">{{ progress }}%</text>
            <text class="status-text">{{ statusText }}</text>
          </view>
        </view>
      </view>
    </view>

    <view class="info-cards">
      <view class="info-card">
        <text class="info-label">已充电量</text>
        <text class="info-value">{{ chargedEnergy.toFixed(2) }} <text class="unit">kWh</text></text>
      </view>
      <view class="info-card">
        <text class="info-label">已耗时</text>
        <text class="info-value">{{ elapsedTime }}</text>
      </view>
      <view class="info-card">
        <text class="info-label">当前功率</text>
        <text class="info-value">{{ currentPower }} <text class="unit">kW</text></text>
      </view>
      <view class="info-card">
        <text class="info-label">预估费用</text>
        <text class="info-value">¥{{ estimatedCost.toFixed(2) }}</text>
      </view>
    </view>

    <view class="chart-section">
      <text class="chart-title">充电功率曲线</text>
      <view class="chart-placeholder">
        <view
          class="chart-bar"
          v-for="(power, index) in powerHistory"
          :key="index"
          :style="{ height: `${(power / maxPower) * 100}%` }"
        ></view>
      </view>
    </view>

    <view class="action-buttons">
      <view class="stop-btn" @click="stopCharging">
        结束充电
      </view>
      <view class="optimize-btn" @click="optimizeCharging">
        智能优化
      </view>
    </view>

    <view class="bottom-tip">
      <text>充电完成后将自动结算，请及时拔枪</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';

const progress = ref(0);
const chargedEnergy = ref(0);
const startTime = ref(null);
const currentPower = ref(0);
const estimatedCost = ref(0);
const statusText = ref('连接中...');
const powerHistory = ref([]);
const maxPower = ref(60);
let timer = null;
let seconds = 0;

onMounted(() => {
  startCharging();
  startTimer();
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
});

function startCharging() {
  setTimeout(() => {
    statusText.value = '充电中';
    currentPower.value = 45;
    powerHistory.value = Array(20).fill(0).map(() => Math.random() * 50 + 20);
  }, 2000);
}

function startTimer() {
  startTime.value = Date.now();
  timer = setInterval(() => {
    seconds++;
    if (progress.value < 100) {
      progress.value = Math.min(100, progress.value + Math.random() * 2);
      chargedEnergy.value += 0.1;
      estimatedCost.value = chargedEnergy.value * 1.2;
      currentPower.value = Math.random() * 20 + 40;
      if (powerHistory.value.length >= 20) {
        powerHistory.value.shift();
      }
      powerHistory.value.push(currentPower.value);
    } else {
      statusText.value = '充电完成';
      clearInterval(timer);
    }
  }, 1000);
}

const elapsedTime = computed(() => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
});

function goBack() {
  uni.showModal({
    title: '提示',
    content: '确定要结束充电吗？',
    success: (res) => {
      if (res.confirm) {
        stopCharging();
      }
    },
  });
}

function stopCharging() {
  clearInterval(timer);
  uni.redirectTo({
    url: `/pages/charging/complete.vue?energy=${chargedEnergy.value}&cost=${estimatedCost.value}`,
  });
}

function optimizeCharging() {
  uni.showToast({ title: '已优化充电策略', icon: 'success' });
}
</script>

<style lang="scss" scoped>
.charging-container {
  min-height: 100vh;
  background: #f5f7fa;
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 40rpx 30rpx;
  background: #1a1a2e;

  .back-btn {
    font-size: 48rpx;
    color: #fff;
  }

  .header-title {
    font-size: 34rpx;
    font-weight: 600;
    color: #fff;
  }

  .help-btn {
    font-size: 28rpx;
    color: rgba(255, 255, 255, 0.8);
  }
}

.charging-status {
  display: flex;
  justify-content: center;
  padding: 60rpx 0;
  background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%);

  .status-ring {
    width: 400rpx;
    height: 400rpx;
    border-radius: 50%;
    background: conic-gradient(#4ade80 var(--progress, 0%), rgba(255, 255, 255, 0.1) var(--progress, 0%));
    display: flex;
    align-items: center;
    justify-content: center;

    .inner-circle {
      width: 340rpx;
      height: 340rpx;
      border-radius: 50%;
      background: #1a1a2e;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;

      .progress-text {
        font-size: 80rpx;
        font-weight: bold;
        color: #4ade80;
      }

      .status-text {
        font-size: 28rpx;
        color: #fff;
        margin-top: 16rpx;
      }
    }
  }
}

.info-cards {
  display: flex;
  flex-wrap: wrap;
  padding: 20rpx 30rpx;
  margin-top: -40rpx;

  .info-card {
    width: calc(50% - 20rpx);
    background: #fff;
    border-radius: 20rpx;
    padding: 30rpx;
    margin: 20rpx;
    box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);

    .info-label {
      font-size: 24rpx;
      color: #999;
      display: block;
      margin-bottom: 12rpx;
    }

    .info-value {
      font-size: 36rpx;
      font-weight: 600;
      color: #1a1a2e;

      .unit {
        font-size: 24rpx;
        font-weight: normal;
        color: #999;
      }
    }
  }
}

.chart-section {
  background: #fff;
  margin: 20rpx 30rpx;
  border-radius: 20rpx;
  padding: 30rpx;

  .chart-title {
    font-size: 28rpx;
    font-weight: 600;
    color: #1a1a2e;
    display: block;
    margin-bottom: 24rpx;
  }

  .chart-placeholder {
    height: 200rpx;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 8rpx;

    .chart-bar {
      flex: 1;
      background: linear-gradient(180deg, #4ade80 0%, #22c55e 100%);
      border-radius: 4rpx 4rpx 0 0;
      transition: height 0.3s ease;
    }
  }
}

.action-buttons {
  display: flex;
  gap: 24rpx;
  padding: 40rpx 30rpx;

  .stop-btn {
    flex: 1;
    height: 96rpx;
    background: #ef4444;
    border-radius: 48rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32rpx;
    font-weight: 600;
    color: #fff;
  }

  .optimize-btn {
    flex: 1;
    height: 96rpx;
    background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%);
    border-radius: 48rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32rpx;
    font-weight: 600;
    color: #fff;
  }
}

.bottom-tip {
  text-align: center;
  padding: 30rpx;

  text {
    font-size: 24rpx;
    color: #999;
  }
}
</style>
