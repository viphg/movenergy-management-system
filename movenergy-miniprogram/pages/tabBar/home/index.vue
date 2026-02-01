<template>
  <view class="home-container">
    <view class="header">
      <view class="location">
        <text class="city">上海</text>
        <text class="arrow">▼</text>
      </view>
      <text class="header-title">MOVENERGY</text>
      <view class="notification" @click="goToNotifications">
        <text class="bell">🔔</text>
        <view class="badge" v-if="unreadCount > 0">{{ unreadCount }}</view>
      </view>
    </view>

    <scroll-view class="content" scroll-y>
      <view class="user-card" @click="goToProfile">
        <view class="user-info">
          <image class="avatar" :src="userStore.avatar" mode="aspectFill" />
          <view class="user-text">
            <text class="nickname">{{ userStore.nickname }}</text>
            <text class="vip-tag" v-if="userStore.vipLevel > 0">VIP {{ userStore.vipLevel }}</text>
          </view>
        </view>
        <text class="arrow-right">›</text>
      </view>

      <view class="balance-card">
        <view class="balance-item">
          <text class="balance-value">¥{{ userStore.balance.toFixed(2) }}</text>
          <text class="balance-label">余额</text>
        </view>
        <view class="balance-item">
          <text class="balance-value">{{ couponCount }}</text>
          <text class="balance-label">优惠券</text>
        </view>
        <view class="balance-item">
          <text class="balance-value">{{ energyPoints }}</text>
          <text class="balance-label">积分</text>
        </view>
      </view>

      <view class="quick-actions">
        <view class="action-item" @click="goToOrders">
          <text class="action-icon">📋</text>
          <text class="action-text">我的订单</text>
        </view>
        <view class="action-item" @click="goToVehicles">
          <text class="action-icon">🚗</text>
          <text class="action-text">我的车辆</text>
        </view>
        <view class="action-item" @click="goToWallet">
          <text class="action-icon">💰</text>
          <text class="action-text">钱包</text>
        </view>
        <view class="action-item" @click="goToHistory">
          <text class="action-icon">📊</text>
          <text class="action-text">充电记录</text>
        </view>
      </view>

      <view class="section-title">附近电站</view>
      <view class="station-list">
        <view
          class="station-card"
          v-for="station in nearbyStations"
          :key="station.id"
          @click="goToStation(station.id)"
        >
          <image class="station-img" :src="station.image" mode="aspectFill" />
          <view class="station-info">
            <text class="station-name">{{ station.name }}</text>
            <text class="station-address">{{ station.address }}</text>
            <view class="station-tags">
              <text class="tag" v-if="station.hasFast">快充</text>
              <text class="tag" v-if="station.hasSlow">慢充</text>
              <text class="tag parking" v-if="station.parking">停车免费</text>
            </view>
          </view>
          <view class="station-distance">
            <text class="distance">{{ station.distance }}km</text>
            <text class="available">{{ station.available }}/{{ station.total }}</text>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="scan-btn-wrapper">
      <view class="scan-btn" @click="handleScan">
        <text class="scan-icon">⚡</text>
        <text class="scan-text">扫码充电</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useUserStore } from '../../../store/user';

const userStore = useUserStore();
const unreadCount = ref(3);
const couponCount = ref(5);
const energyPoints = ref(1280);

const nearbyStations = ref([
  {
    id: '1',
    name: '浦东新区充电站',
    address: '浦东新区张江高科技园区',
    distance: 1.2,
    available: 8,
    total: 20,
    hasFast: true,
    hasSlow: true,
    parking: true,
    image: '/static/images/station1.png',
  },
  {
    id: '2',
    name: '静安寺充电中心',
    address: '静安区南京西路',
    distance: 3.5,
    available: 3,
    total: 15,
    hasFast: true,
    hasSlow: false,
    parking: false,
    image: '/static/images/station2.png',
  },
]);

onMounted(() => {
  if (!userStore.isLoggedIn) {
    uni.navigateTo({ url: '/pages/auth/login.vue' });
  }
});

function goToProfile() {
  uni.navigateTo({ url: '/pages/profile/index.vue' });
}

function goToNotifications() {
  uni.navigateTo({ url: '/pages/profile/notifications.vue' });
}

function goToOrders() {
  uni.switchTab({ url: '/pages/tabBar/orders/index.vue' });
}

function goToVehicles() {
  uni.navigateTo({ url: '/pages/vehicle/list.vue' });
}

function goToWallet() {
  uni.navigateTo({ url: '/pages/profile/wallet.vue' });
}

function goToHistory() {
  uni.navigateTo({ url: '/pages/orders/history.vue' });
}

function goToStation(id) {
  uni.navigateTo({ url: `/pages/station/detail.vue?id=${id}` });
}

function handleScan() {
  uni.scanCode({
    success: (res) => {
      const { result } = res;
      if (result.includes('movenergy://charge/')) {
        const stationId = result.split('/').pop();
        uni.navigateTo({ url: `/pages/charging/process.vue?stationId=${stationId}` });
      } else {
        uni.showToast({ title: '无效的二维码', icon: 'none' });
      }
    },
    fail: () => {
      uni.showToast({ title: '扫码失败', icon: 'none' });
    },
  });
}
</script>

<style lang="scss" scoped>
.home-container {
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

  .location {
    display: flex;
    align-items: center;

    .city {
      font-size: 28rpx;
      color: #fff;
    }

    .arrow {
      font-size: 20rpx;
      color: rgba(255, 255, 255, 0.6);
      margin-left: 8rpx;
    }
  }

  .header-title {
    font-size: 36rpx;
    font-weight: bold;
    color: #fff;
    letter-spacing: 4rpx;
  }

  .notification {
    position: relative;

    .bell {
      font-size: 40rpx;
    }

    .badge {
      position: absolute;
      top: -8rpx;
      right: -8rpx;
      background: #ef4444;
      color: #fff;
      font-size: 20rpx;
      padding: 4rpx 10rpx;
      border-radius: 20rpx;
    }
  }
}

.content {
  flex: 1;
  padding: 0 30rpx 180rpx;
}

.user-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-top: 30rpx;

  .user-info {
    display: flex;
    align-items: center;

    .avatar {
      width: 100rpx;
      height: 100rpx;
      border-radius: 50%;
      margin-right: 24rpx;
    }

    .user-text {
      display: flex;
      flex-direction: column;

      .nickname {
        font-size: 32rpx;
        font-weight: 600;
        color: #1a1a2e;
      }

      .vip-tag {
        font-size: 22rpx;
        color: #f59e0b;
        background: rgba(245, 158, 11, 0.1);
        padding: 4rpx 16rpx;
        border-radius: 8rpx;
        margin-top: 8rpx;
        display: inline-block;
      }
    }
  }

  .arrow-right {
    font-size: 40rpx;
    color: #ccc;
  }
}

.balance-card {
  display: flex;
  justify-content: space-around;
  background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%);
  border-radius: 24rpx;
  padding: 40rpx 30rpx;
  margin-top: 24rpx;

  .balance-item {
    display: flex;
    flex-direction: column;
    align-items: center;

    .balance-value {
      font-size: 40rpx;
      font-weight: bold;
      color: #fff;
    }

    .balance-label {
      font-size: 24rpx;
      color: rgba(255, 255, 255, 0.8);
      margin-top: 8rpx;
    }
  }
}

.quick-actions {
  display: flex;
  justify-content: space-between;
  background: #fff;
  border-radius: 24rpx;
  padding: 40rpx 30rpx;
  margin-top: 24rpx;

  .action-item {
    display: flex;
    flex-direction: column;
    align-items: center;

    .action-icon {
      font-size: 56rpx;
      margin-bottom: 16rpx;
    }

    .action-text {
      font-size: 24rpx;
      color: #666;
    }
  }
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1a1a2e;
  margin: 40rpx 0 24rpx;
}

.station-list {
  .station-card {
    display: flex;
    background: #fff;
    border-radius: 24rpx;
    padding: 24rpx;
    margin-bottom: 20rpx;

    .station-img {
      width: 160rpx;
      height: 160rpx;
      border-radius: 16rpx;
      background: #e5e7eb;
    }

    .station-info {
      flex: 1;
      margin-left: 24rpx;
      display: flex;
      flex-direction: column;
      justify-content: space-between;

      .station-name {
        font-size: 30rpx;
        font-weight: 600;
        color: #1a1a2e;
      }

      .station-address {
        font-size: 24rpx;
        color: #999;
      }

      .station-tags {
        display: flex;
        gap: 12rpx;

        .tag {
          font-size: 20rpx;
          color: #22c55e;
          background: rgba(34, 197, 94, 0.1);
          padding: 4rpx 12rpx;
          border-radius: 6rpx;

          &.parking {
            color: #f59e0b;
            background: rgba(245, 158, 11, 0.1);
          }
        }
      }
    }

    .station-distance {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      justify-content: space-between;

      .distance {
        font-size: 24rpx;
        color: #999;
      }

      .available {
        font-size: 28rpx;
        font-weight: 600;
        color: #22c55e;
      }
    }
  }
}

.scan-btn-wrapper {
  position: fixed;
  bottom: 40rpx;
  left: 50%;
  transform: translateX(-50%);
}

.scan-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 200rpx;
  height: 200rpx;
  background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%);
  border-radius: 50%;
  box-shadow: 0 12rpx 40rpx rgba(34, 197, 94, 0.4);

  .scan-icon {
    font-size: 64rpx;
    margin-bottom: 8rpx;
  }

  .scan-text {
    font-size: 24rpx;
    color: #fff;
    font-weight: 600;
  }
}
</style>
