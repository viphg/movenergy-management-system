<template>
  <view class="settings-container">
    <view class="header">
      <text class="back-btn" @click="goBack">‹</text>
      <text class="header-title">设置</text>
    </view>

    <view class="settings-list">
      <view class="setting-item" @click="goToAccount">
        <text class="setting-icon">👤</text>
        <text class="setting-text">账号与安全</text>
        <text class="setting-arrow">›</text>
      </view>
      <view class="setting-item" @click="goToPrivacy">
        <text class="setting-icon">🔒</text>
        <text class="setting-text">隐私设置</text>
        <text class="setting-arrow">›</text>
      </view>
      <view class="setting-item" @click="goToNotifications">
        <text class="setting-icon">🔔</text>
        <text class="setting-text">通知设置</text>
        <view class="setting-value">
          <switch :checked="notificationSettings.all" @change="toggleNotification" color="#22c55e" />
        </view>
      </view>
    </view>

    <view class="settings-list">
      <view class="setting-item" @click="goToLanguage">
        <text class="setting-icon">🌐</text>
        <text class="setting-text">语言</text>
        <text class="setting-value">简体中文</text>
      </view>
      <view class="setting-item" @click="goToRegion">
        <text class="setting-icon">📍</text>
        <text class="setting-text">地区</text>
        <text class="setting-value">中国大陆</text>
      </view>
    </view>

    <view class="settings-list">
      <view class="setting-item" @click="goToAbout">
        <text class="setting-icon">ℹ️</text>
        <text class="setting-text">关于我们</text>
        <text class="setting-arrow">›</text>
      </view>
      <view class="setting-item" @click="goToHelp">
        <text class="setting-icon">❓</text>
        <text class="setting-text">帮助中心</text>
        <text class="setting-arrow">›</text>
      </view>
      <view class="setting-item" @click="goToFeedback">
        <text class="setting-icon">💬</text>
        <text class="setting-text">意见反馈</text>
        <text class="setting-arrow">›</text>
      </view>
    </view>

    <view class="version-info">
      <text>当前版本 1.0.0</text>
    </view>

    <view class="logout-btn" @click="handleLogout">
      退出登录
    </view>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue';

const notificationSettings = reactive({
  all: true,
  order: true,
  promotion: false,
});

function goBack() {
  uni.navigateBack();
}

function goToAccount() {
  uni.showToast({ title: '账号与安全开发中', icon: 'none' });
}

function goToPrivacy() {
  uni.showToast({ title: '隐私设置开发中', icon: 'none' });
}

function toggleNotification(e) {
  notificationSettings.all = e.detail.value;
}

function goToLanguage() {
  uni.showToast({ title: '语言设置开发中', icon: 'none' });
}

function goToRegion() {
  uni.showToast({ title: '地区设置开发中', icon: 'none' });
}

function goToAbout() {
  uni.showToast({ title: '关于我们开发中', icon: 'none' });
}

function goToHelp() {
  uni.showToast({ title: '帮助中心开发中', icon: 'none' });
}

function goToFeedback() {
  uni.showToast({ title: '意见反馈开发中', icon: 'none' });
}

function handleLogout() {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        uni.reLaunch({ url: '/pages/auth/login.vue' });
      }
    },
  });
}
</script>

<style lang="scss" scoped>
.settings-container {
  min-height: 100vh;
  background: #f5f7fa;
  padding-bottom: 100rpx;
}

.header {
  display: flex;
  align-items: center;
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
    margin-left: 20rpx;
  }
}

.settings-list {
  background: #fff;
  margin-top: 24rpx;

  .setting-item {
    display: flex;
    align-items: center;
    padding: 30rpx;
    border-bottom: 1rpx solid #f5f5f5;

    &:last-child {
      border-bottom: none;
    }

    .setting-icon {
      font-size: 40rpx;
      margin-right: 20rpx;
    }

    .setting-text {
      flex: 1;
      font-size: 30rpx;
      color: #1a1a2e;
    }

    .setting-value {
      font-size: 26rpx;
      color: #999;
    }

    .setting-arrow {
      font-size: 32rpx;
      color: #ccc;
      margin-left: 16rpx;
    }
  }
}

.version-info {
  text-align: center;
  padding: 60rpx 0 30rpx;

  text {
    font-size: 24rpx;
    color: #999;
  }
}

.logout-btn {
  margin: 40rpx 30rpx;
  height: 96rpx;
  background: #fff;
  border-radius: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  color: #ef4444;
}
</style>
