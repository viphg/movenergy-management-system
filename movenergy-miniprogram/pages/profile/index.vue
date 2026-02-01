<template>
  <view class="profile-container">
    <view class="header">
      <view class="header-bg"></view>
      <view class="user-info" @click="editProfile">
        <image class="avatar" :src="userStore.avatar" mode="aspectFill" />
        <view class="user-text">
          <text class="nickname">{{ userStore.nickname }}</text>
          <text class="phone">{{ userStore.user?.phone }}</text>
        </view>
        <text class="edit-icon">›</text>
      </view>
    </view>

    <view class="stats-card">
      <view class="stat-item" @click="goToWallet">
        <text class="stat-value">¥{{ userStore.balance.toFixed(2) }}</text>
        <text class="stat-label">余额</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <text class="stat-value">{{ couponCount }}</text>
        <text class="stat-label">优惠券</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <text class="stat-value">{{ energyPoints }}</text>
        <text class="stat-label">积分</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <text class="stat-value">{{ vehicleCount }}</text>
        <text class="stat-label">车辆</text>
      </view>
    </view>

    <view class="menu-section" v-if="isAdmin">
      <view class="menu-item admin" @click="goToUserManagement">
        <text class="menu-icon">👥</text>
        <text class="menu-text">用户管理</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <view class="menu-section">
      <view class="menu-item" @click="goToChargingHistory">
        <text class="menu-icon">⚡</text>
        <text class="menu-text">充电记录</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goToFavorites">
        <text class="menu-icon">⭐</text>
        <text class="menu-text">我的收藏</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goToInvoices">
        <text class="menu-icon">📄</text>
        <text class="menu-text">电子发票</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goToCoupons">
        <text class="menu-icon">🎫</text>
        <text class="menu-text">优惠券</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <view class="menu-section">
      <view class="menu-item" @click="goToSettings">
        <text class="menu-icon">⚙️</text>
        <text class="menu-text">设置</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goToHelp">
        <text class="menu-icon">❓</text>
        <text class="menu-text">帮助中心</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goToAbout">
        <text class="menu-icon">ℹ️</text>
        <text class="menu-text">关于我们</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <view class="logout-btn" @click="handleLogout">
      退出登录
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useUserStore } from '../../store/user';

const userStore = useUserStore();
const couponCount = ref(5);
const energyPoints = ref(1280);
const vehicleCount = ref(2);

const isAdmin = computed(() => userStore.user?.role === 'admin');

function editProfile() {
  uni.showToast({ title: '编辑资料功能开发中', icon: 'none' });
}

function goToWallet() {
  uni.navigateTo({ url: 'wallet.vue' });
}

function goToChargingHistory() {
  uni.navigateTo({ url: '/pages/orders/history.vue' });
}

function goToFavorites() {
  uni.navigateTo({ url: '/pages/profile/favorites.vue' });
}

function goToInvoices() {
  uni.navigateTo({ url: '/pages/profile/invoices.vue' });
}

function goToCoupons() {
  uni.navigateTo({ url: 'coupons.vue' });
}

function goToUserManagement() {
  uni.navigateTo({ url: '/pages/admin/user-management/index.vue' });
}

function goToSettings() {
  uni.navigateTo({ url: 'settings.vue' });
}

function goToHelp() {
  uni.showToast({ title: '帮助中心开发中', icon: 'none' });
}

function goToAbout() {
  uni.showToast({ title: '关于我们开发中', icon: 'none' });
}

function handleLogout() {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        userStore.logout();
      }
    },
  });
}
</script>

<style lang="scss" scoped>
.profile-container {
  min-height: 100vh;
  background: #f5f7fa;
  padding-bottom: 100rpx;
}

.header {
  position: relative;
  padding: 60rpx 30rpx 140rpx;

  .header-bg {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 300rpx;
    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
    border-radius: 0 0 40rpx 40rpx;
  }

  .user-info {
    position: relative;
    display: flex;
    align-items: center;
    background: #fff;
    border-radius: 24rpx;
    padding: 40rpx;
    box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);

    .avatar {
      width: 120rpx;
      height: 120rpx;
      border-radius: 50%;
      margin-right: 24rpx;
      background: #e5e7eb;
    }

    .user-text {
      flex: 1;

      .nickname {
        font-size: 36rpx;
        font-weight: 600;
        color: #1a1a2e;
        display: block;
      }

      .phone {
        font-size: 26rpx;
        color: #999;
        margin-top: 8rpx;
        display: block;
      }
    }

    .edit-icon {
      font-size: 40rpx;
      color: #ccc;
    }
  }
}

.stats-card {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 24rpx;
  margin: -80rpx 30rpx 24rpx;
  padding: 40rpx 0;
  position: relative;
  z-index: 1;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);

  .stat-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;

    .stat-value {
      font-size: 36rpx;
      font-weight: bold;
      color: #1a1a2e;
    }

    .stat-label {
      font-size: 24rpx;
      color: #999;
      margin-top: 8rpx;
    }
  }

  .stat-divider {
    width: 1rpx;
    height: 60rpx;
    background: #eee;
  }
}

.menu-section {
  background: #fff;
  border-radius: 24rpx;
  margin: 24rpx 30rpx;
  overflow: hidden;

  .menu-item {
    display: flex;
    align-items: center;
    padding: 32rpx;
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

    .menu-arrow {
      font-size: 32rpx;
      color: #ccc;
    }

    &.admin {
      background: rgba(59, 130, 246, 0.05);
      
      .menu-text {
        color: #3b82f6;
        font-weight: 600;
      }
    }
  }
}

.logout-btn {
  margin: 60rpx 30rpx;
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
