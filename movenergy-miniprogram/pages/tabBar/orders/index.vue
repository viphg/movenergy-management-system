<template>
  <view class="orders-container">
    <view class="header">
      <text class="header-title">我的订单</text>
    </view>

    <view class="tabs">
      <view
        class="tab-item"
        v-for="tab in tabs"
        :key="tab.value"
        :class="{ active: currentTab === tab.value }"
        @click="currentTab = tab.value"
      >
        {{ tab.label }}
      </view>
    </view>

    <scroll-view class="order-list" scroll-y>
      <view
        class="order-card"
        v-for="order in filteredOrders"
        :key="order.id"
        @click="goToDetail(order.id)"
      >
        <view class="order-header">
          <view class="order-info">
            <text class="order-time">{{ order.time }}</text>
            <text class="order-id">订单号: {{ order.id }}</text>
          </view>
          <text class="order-status" :class="order.status">{{ order.statusText }}</text>
        </view>

        <view class="order-content">
          <view class="station-info">
            <text class="station-name">{{ order.stationName }}</text>
            <text class="station-address">{{ order.stationAddress }}</text>
          </view>
          <view class="order-amount">
            <text class="amount-label">{{ order.energy }} kWh</text>
            <text class="amount-price">¥{{ order.amount.toFixed(2) }}</text>
          </view>
        </view>

        <view class="order-actions" v-if="order.status === 'completed'">
          <view class="action-btn" @click.stop="getInvoice(order)">
            开发票
          </view>
          <view class="action-btn primary" @click.stop="rechargeAgain(order)">
            再次充电
          </view>
        </view>
      </view>

      <view class="empty-state" v-if="filteredOrders.length === 0">
        <text class="empty-icon">📋</text>
        <text class="empty-text">暂无订单</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';

const currentTab = ref('all');
const tabs = [
  { label: '全部', value: 'all' },
  { label: '充电中', value: 'charging' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' },
];

const orders = ref([
  {
    id: 'ORD202401150001',
    time: '2024-01-15 14:30',
    stationName: '浦东新区充电站',
    stationAddress: '浦东新区张江高科技园区',
    energy: 45.5,
    amount: 54.6,
    status: 'completed',
    statusText: '已完成',
  },
  {
    id: 'ORD202401140002',
    time: '2024-01-14 09:15',
    stationName: '静安寺充电中心',
    stationAddress: '静安区南京西路',
    energy: 32.0,
    amount: 38.4,
    status: 'completed',
    statusText: '已完成',
  },
  {
    id: 'ORD202401130003',
    time: '2024-01-13 20:45',
    stationName: '徐家汇充电站',
    stationAddress: '徐汇区漕溪北路',
    energy: 0,
    amount: 0,
    status: 'cancelled',
    statusText: '已取消',
  },
]);

const filteredOrders = computed(() => {
  if (currentTab.value === 'all') return orders.value;
  return orders.value.filter((order) => order.status === currentTab.value);
});

function goToDetail(id) {
  uni.navigateTo({ url: `/pages/orders/detail.vue?id=${id}` });
}

function getInvoice(order) {
  uni.showToast({ title: '发票功能开发中', icon: 'none' });
}

function rechargeAgain(order) {
  uni.switchTab({ url: '/pages/tabBar/home/index.vue' });
}
</script>

<style lang="scss" scoped>
.orders-container {
  min-height: 100vh;
  background: #f5f7fa;
}

.header {
  padding: 40rpx 30rpx;
  background: #1a1a2e;

  .header-title {
    font-size: 34rpx;
    font-weight: 600;
    color: #fff;
  }
}

.tabs {
  display: flex;
  background: #fff;
  padding: 0 30rpx;
  border-bottom: 1rpx solid #f5f5f5;

  .tab-item {
    padding: 24rpx 0;
    margin-right: 48rpx;
    font-size: 28rpx;
    color: #666;
    position: relative;

    &.active {
      color: #22c55e;
      font-weight: 600;

      &::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        height: 4rpx;
        background: #22c55e;
        border-radius: 2rpx;
      }
    }
  }
}

.order-list {
  padding: 24rpx 30rpx;
  height: calc(100vh - 200rpx);
}

.order-card {
  background: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 24rpx;

  .order-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20rpx;

    .order-info {
      .order-time {
        font-size: 28rpx;
        color: #1a1a2e;
        display: block;
      }

      .order-id {
        font-size: 24rpx;
        color: #999;
      }
    }

    .order-status {
      font-size: 26rpx;
      padding: 6rpx 16rpx;
      border-radius: 8rpx;

      &.completed {
        background: rgba(34, 197, 94, 0.1);
        color: #22c55e;
      }

      &.charging {
        background: rgba(59, 130, 246, 0.1);
        color: #3b82f6;
      }

      &.cancelled {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }
    }
  }

  .order-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20rpx 0;
    border-top: 1rpx solid #f5f5f5;
    border-bottom: 1rpx solid #f5f5f5;

    .station-info {
      .station-name {
        font-size: 30rpx;
        font-weight: 600;
        color: #1a1a2e;
        display: block;
      }

      .station-address {
        font-size: 24rpx;
        color: #999;
        margin-top: 8rpx;
        display: block;
      }
    }

    .order-amount {
      text-align: right;

      .amount-label {
        font-size: 24rpx;
        color: #999;
        display: block;
      }

      .amount-price {
        font-size: 36rpx;
        font-weight: bold;
        color: #1a1a2e;
      }
    }
  }

  .order-actions {
    display: flex;
    justify-content: flex-end;
    gap: 20rpx;
    padding-top: 20rpx;

    .action-btn {
      padding: 12rpx 32rpx;
      border: 1rpx solid #ddd;
      border-radius: 32rpx;
      font-size: 26rpx;
      color: #666;

      &.primary {
        background: #22c55e;
        border-color: #22c55e;
        color: #fff;
      }
    }
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 0;

  .empty-icon {
    font-size: 80rpx;
    margin-bottom: 24rpx;
  }

  .empty-text {
    font-size: 28rpx;
    color: #999;
  }
}
</style>
