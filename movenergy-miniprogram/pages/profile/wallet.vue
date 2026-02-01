<template>
  <view class="wallet-container">
    <view class="header">
      <text class="back-btn" @click="goBack">‹</text>
      <text class="header-title">我的钱包</text>
      <text class="history-btn" @click="goToHistory">账单</text>
    </view>

    <view class="balance-card">
      <text class="balance-label">账户余额</text>
      <text class="balance-value">¥{{ balance.toFixed(2) }}</text>
      <view class="balance-actions">
        <view class="action-btn" @click="goToRecharge">
          <text class="action-icon">💰</text>
          <text>充值</text>
        </view>
        <view class="action-btn" @click="goToWithdraw">
          <text class="action-icon">🏦</text>
          <text>提现</text>
        </view>
      </view>
    </view>

    <view class="vip-card" @click="goToVip">
      <view class="vip-info">
        <text class="vip-title">MOVENERGY 会员</text>
        <text class="vip-desc">开通会员享更多优惠</text>
      </view>
      <view class="vip-btn">去开通</view>
    </view>

    <view class="assets-section">
      <text class="section-title">我的资产</text>
      <view class="assets-grid">
        <view class="asset-item" @click="goToCoupons">
          <text class="asset-value">{{ couponCount }}</text>
          <text class="asset-label">优惠券</text>
        </view>
        <view class="asset-item">
          <text class="asset-value">{{ points }}</text>
          <text class="asset-label">积分</text>
        </view>
        <view class="asset-item">
          <text class="asset-value">{{ freeCharges }}</text>
          <text class="asset-label">免费充电</text>
        </view>
        <view class="asset-item">
          <text class="asset-value">{{ vouchers }}</text>
          <text class="asset-label">代金券</text>
        </view>
      </view>
    </view>

    <view class="menu-list">
      <view class="menu-item" @click="goToBankCards">
        <text class="menu-icon">💳</text>
        <text class="menu-text">银行卡</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goToAutoCharge">
        <text class="menu-icon">⚡</text>
        <text class="menu-text">自动充电</text>
        <text class="menu-value">已开启</text>
      </view>
      <view class="menu-item" @click="goToReceipt">
        <text class="menu-icon">📄</text>
        <text class="menu-text">电子发票</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { useUserStore } from '../../store/user';

const userStore = useUserStore();
const balance = ref(userStore.balance);
const couponCount = ref(5);
const points = ref(1280);
const freeCharges = ref(2);
const vouchers = ref(3);

function goBack() {
  uni.navigateBack();
}

function goToHistory() {
  uni.navigateTo({ url: '/pages/profile/transaction-history.vue' });
}

function goToRecharge() {
  uni.navigateTo({ url: 'recharge.vue' });
}

function goToWithdraw() {
  uni.showToast({ title: '提现功能开发中', icon: 'none' });
}

function goToVip() {
  uni.showToast({ title: '会员功能开发中', icon: 'none' });
}

function goToCoupons() {
  uni.navigateTo({ url: 'coupons.vue' });
}

function goToBankCards() {
  uni.showToast({ title: '银行卡功能开发中', icon: 'none' });
}

function goToAutoCharge() {
  uni.showToast({ title: '自动充电设置开发中', icon: 'none' });
}

function goToReceipt() {
  uni.navigateTo({ url: 'invoices.vue' });
}
</script>

<style lang="scss" scoped>
.wallet-container {
  min-height: 100vh;
  background: #f5f7fa;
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

  .history-btn {
    font-size: 28rpx;
    color: rgba(255, 255, 255, 0.8);
  }
}

.balance-card {
  margin: 30rpx;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  border-radius: 24rpx;
  padding: 40rpx;

  .balance-label {
    font-size: 26rpx;
    color: rgba(255, 255, 255, 0.6);
    display: block;
  }

  .balance-value {
    font-size: 72rpx;
    font-weight: bold;
    color: #fff;
    display: block;
    margin: 20rpx 0 40rpx;
  }

  .balance-actions {
    display: flex;
    gap: 24rpx;

    .action-btn {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24rpx;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 16rpx;

      .action-icon {
        font-size: 32rpx;
        margin-right: 12rpx;
      }

      text {
        font-size: 28rpx;
        color: #fff;
      }
    }
  }
}

.vip-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 30rpx;
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  border-radius: 24rpx;
  padding: 30rpx;

  .vip-info {
    .vip-title {
      font-size: 32rpx;
      font-weight: 600;
      color: #fff;
      display: block;
    }

    .vip-desc {
      font-size: 24rpx;
      color: rgba(255, 255, 255, 0.8);
      margin-top: 8rpx;
      display: block;
    }
  }

  .vip-btn {
    background: rgba(255, 255, 255, 0.2);
    padding: 12rpx 32rpx;
    border-radius: 24rpx;
    font-size: 26rpx;
    color: #fff;
  }
}

.assets-section {
  margin: 30rpx;
  background: #fff;
  border-radius: 24rpx;
  padding: 30rpx;

  .section-title {
    font-size: 30rpx;
    font-weight: 600;
    color: #1a1a2e;
    display: block;
    margin-bottom: 30rpx;
  }

  .assets-grid {
    display: flex;
    flex-wrap: wrap;

    .asset-item {
      width: 25%;
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-bottom: 30rpx;

      .asset-value {
        font-size: 36rpx;
        font-weight: bold;
        color: #1a1a2e;
      }

      .asset-label {
        font-size: 24rpx;
        color: #999;
        margin-top: 8rpx;
      }
    }
  }
}

.menu-list {
  margin: 30rpx;
  background: #fff;
  border-radius: 24rpx;
  overflow: hidden;

  .menu-item {
    display: flex;
    align-items: center;
    padding: 30rpx;
    border-bottom: 1rpx solid #f5f5f5;

    &:last-child {
      border-bottom: none;
    }

    .menu-icon {
      font-size: 40rpx;
      margin-right: 20rpx;
    }

    .menu-text {
      flex: 1;
      font-size: 30rpx;
      color: #1a1a2e;
    }

    .menu-value {
      font-size: 26rpx;
      color: #22c55e;
    }

    .menu-arrow {
      font-size: 32rpx;
      color: #ccc;
    }
  }
}
</style>
