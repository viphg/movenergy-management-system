<template>
  <view class="scan-container">
    <view class="header">
      <text class="back-btn" @click="goBack">‹</text>
      <text class="header-title">扫码充电</text>
      <text class="album-btn" @click="scanFromAlbum">相册</text>
    </view>

    <view class="scan-area">
      <camera
        device-position="back"
        flash="auto"
        class="camera-view"
        @error="onCameraError"
      ></camera>
      <view class="scan-frame">
        <view class="corner tl"></view>
        <view class="corner tr"></view>
        <view class="corner bl"></view>
        <view class="corner br"></view>
        <view class="scan-line" :animation="scanAnimation"></view>
      </view>
      <text class="scan-tip">将充电桩二维码放入框内</text>
    </view>

    <view class="manual-section">
      <text class="manual-title">手动输入</text>
      <view class="manual-input">
        <input
          class="pile-id-input"
          v-model="pileId"
          placeholder="或输入充电桩编号"
          maxlength="20"
        />
        <view class="confirm-btn" @click="confirmPileId" :class="{ disabled: !pileId }">
          确定
        </view>
      </view>
    </view>

    <view class="help-section" @click="goToHelp">
      <text>扫码遇到问题？</text>
      <text class="arrow">›</text>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const pileId = ref('');
let scanAnimation = null;

onMounted(() => {
  startScanAnimation();
});

onUnmounted(() => {
  if (scanAnimation) {
    scanAnimation.stop();
  }
});

function startScanAnimation() {
  scanAnimation = uni.createAnimation({
    duration: 2000,
    timingFunction: 'linear',
  });
  scanAnimation.translateY(400).step();
  setTimeout(() => {
    scanAnimation.translateY(0).step();
  }, 2000);
}

function goBack() {
  uni.navigateBack();
}

function scanFromAlbum() {
  uni.chooseImage({
    count: 1,
    success: (res) => {
      uni.scanCode({
        sourceType: 'album',
        success: (scanRes) => {
          handleScanResult(scanRes.result);
        },
        fail: () => {
          uni.showToast({ title: '无法识别图片中的二维码', icon: 'none' });
        },
      });
    },
  });
}

function onCameraError(e) {
  console.error('Camera error:', e);
  uni.showToast({ title: '相机启动失败', icon: 'none' });
}

function handleScanResult(result) {
  if (result.includes('movenergy://')) {
    const pileId = result.split('/').pop();
    uni.navigateTo({ url: `/pages/charging/process.vue?pileId=${pileId}` });
  } else {
    uni.showToast({ title: '无效的二维码', icon: 'none' });
  }
}

function confirmPileId() {
  if (!pileId.value) return;
  uni.navigateTo({ url: `/pages/charging/process.vue?pileId=${pileId.value}` });
}

function goToHelp() {
  uni.showToast({ title: '帮助中心开发中', icon: 'none' });
}
</script>

<style lang="scss" scoped>
.scan-container {
  min-height: 100vh;
  background: #1a1a2e;
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 40rpx 30rpx;

  .back-btn {
    font-size: 48rpx;
    color: #fff;
  }

  .header-title {
    font-size: 34rpx;
    font-weight: 600;
    color: #fff;
  }

  .album-btn {
    font-size: 28rpx;
    color: #4ade80;
  }
}

.scan-area {
  flex: 1;
  position: relative;
  margin: 40rpx 60rpx;
  border-radius: 24rpx;
  overflow: hidden;

  .camera-view {
    width: 100%;
    height: 100%;
  }

  .scan-frame {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 500rpx;
    height: 500rpx;
    border: 2rpx solid rgba(74, 222, 128, 0.3);

    .corner {
      position: absolute;
      width: 60rpx;
      height: 60rpx;
      border-color: #4ade80;
      border-style: solid;

      &.tl {
        top: -4rpx;
        left: -4rpx;
        border-width: 6rpx 0 0 6rpx;
        border-radius: 16rpx 0 0 0;
      }

      &.tr {
        top: -4rpx;
        right: -4rpx;
        border-width: 6rpx 6rpx 0 0;
        border-radius: 0 16rpx 0 0;
      }

      &.bl {
        bottom: -4rpx;
        left: -4rpx;
        border-width: 0 0 6rpx 6rpx;
        border-radius: 0 0 0 16rpx;
      }

      &.br {
        bottom: -4rpx;
        right: -4rpx;
        border-width: 0 6rpx 6rpx 0;
        border-radius: 0 0 16rpx 0;
      }
    }

    .scan-line {
      position: absolute;
      left: 0;
      right: 0;
      height: 4rpx;
      background: linear-gradient(90deg, transparent, #4ade80, transparent);
    }
  }

  .scan-tip {
    position: absolute;
    bottom: 40rpx;
    left: 0;
    right: 0;
    text-align: center;
    font-size: 26rpx;
    color: rgba(255, 255, 255, 0.8);
  }
}

.manual-section {
  padding: 40rpx 60rpx;

  .manual-title {
    font-size: 28rpx;
    color: rgba(255, 255, 255, 0.6);
    display: block;
    margin-bottom: 20rpx;
  }

  .manual-input {
    display: flex;
    align-items: center;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 48rpx;
    padding: 8rpx;

    .pile-id-input {
      flex: 1;
      height: 80rpx;
      padding: 0 30rpx;
      font-size: 28rpx;
      color: #fff;
    }

    .confirm-btn {
      padding: 20rpx 40rpx;
      background: #4ade80;
      border-radius: 40rpx;
      font-size: 28rpx;
      color: #fff;

      &.disabled {
        opacity: 0.5;
      }
    }
  }
}

.help-section {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
  color: rgba(255, 255, 255, 0.6);
  font-size: 26rpx;

  .arrow {
    margin-left: 8rpx;
  }
}
</style>
