<template>
  <view class="order-detail-container">
    <view class="header">
      <text class="back-btn" @click="goBack">‹</text>
      <text class="header-title">订单详情</text>
    </view>

    <view class="status-card" :class="order.status">
      <text class="status-icon">{{ order.status === 'completed' ? '✓' : '⏳' }}</text>
      <text class="status-text">{{ order.statusText }}</text>
    </view>

    <view class="info-card">
      <view class="card-header">
        <text class="station-name">{{ order.stationName }}</text>
        <text class="order-id">订单号: {{ order.id }}</text>
      </view>

      <view class="info-grid">
        <view class="info-item">
          <text class="info-label">充电时间</text>
          <text class="info-value">{{ order.startTime }} - {{ order.endTime }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">充电时长</text>
          <text class="info-value">{{ order.duration }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">充电电量</text>
          <text class="info-value">{{ order.energy }} kWh</text>
        </view>
        <view class="info-item">
          <text class="info-label">充电桩编号</text>
          <text class="info-value">{{ order.pileId }}</text>
        </view>
      </view>
    </view>

    <view class="bill-card">
      <text class="card-title">费用明细</text>
      <view class="bill-row">
        <text class="bill-label">电费</text>
        <text class="bill-value">¥{{ order.electricityFee.toFixed(2) }}</text>
      </view>
      <view class="bill-row">
        <text class="bill-label">服务费</text>
        <text class="bill-value">¥{{ order.serviceFee.toFixed(2) }}</text>
      </view>
      <view class="bill-row" v-if="order.discount > 0">
        <text class="bill-label">优惠</text>
        <text class="bill-value discount">-¥{{ order.discount.toFixed(2) }}</text>
      </view>
      <view class="bill-divider"></view>
      <view class="bill-row total">
        <text class="bill-label">实付金额</text>
        <text class="bill-value price">¥{{ order.amount.toFixed(2) }}</text>
      </view>
    </view>

    <view class="vehicle-card" v-if="order.vehicle">
      <text class="card-title">车辆信息</text>
      <view class="vehicle-info">
        <text class="vehicle-plate">{{ order.vehicle.plate }}</text>
        <text class="vehicle-model">{{ order.vehicle.brand }} {{ order.vehicle.model }}</text>
      </view>
    </view>

    <view class="actions" v-if="order.status === 'completed'">
      <view class="action-btn" @click="getInvoice">
        开发票
      </view>
      <view class="action-btn primary" @click="rechargeAgain">
        再次充电
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';

const order = ref({
  id: 'ORD202401150001',
  stationName: '浦东新区充电站',
  stationAddress: '浦东新区张江高科技园区路123号',
  startTime: '2024-01-15 14:30:00',
  endTime: '2024-01-15 16:15:00',
  duration: '1小时45分',
  energy: 45.5,
  pileId: 'P-001-A02',
  electricityFee: 45.5,
  serviceFee: 9.1,
  discount: 0,
  amount: 54.6,
  status: 'completed',
  statusText: '已完成',
  vehicle: {
    plate: '沪A·12345',
    brand: '特斯拉',
    model: 'Model 3',
  },
});

function goBack() {
  uni.navigateBack();
}

function getInvoice() {
  uni.showToast({ title: '发票功能开发中', icon: 'none' });
}

function rechargeAgain() {
  uni.switchTab({ url: '/pages/tabBar/home/index.vue' });
}
</script>

<style lang="scss" scoped>
.order-detail-container {
  min-height: 100vh;
  background: #f5f7fa;
  padding-bottom: 40rpx;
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

.status-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60rpx 40rpx;
  margin: 30rpx;
  background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%);
  border-radius: 24rpx;

  &.cancelled {
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  }

  .status-icon {
    font-size: 60rpx;
    color: #fff;
  }

  .status-text {
    font-size: 36rpx;
    font-weight: 600;
    color: #fff;
    margin-top: 16rpx;
  }
}

.info-card,
.bill-card,
.vehicle-card {
  background: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin: 0 30rpx 24rpx;
}

.card-header {
  margin-bottom: 30rpx;

  .station-name {
    font-size: 32rpx;
    font-weight: 600;
    color: #1a1a2e;
    display: block;
  }

  .order-id {
    font-size: 24rpx;
    color: #999;
    margin-top: 8rpx;
    display: block;
  }
}

.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #1a1a2e;
  display: block;
  margin-bottom: 24rpx;
}

.info-grid {
  display: flex;
  flex-wrap: wrap;

  .info-item {
    width: 50%;
    margin-bottom: 24rpx;

    .info-label {
      font-size: 24rpx;
      color: #999;
      display: block;
      margin-bottom: 8rpx;
    }

    .info-value {
      font-size: 28rpx;
      color: #1a1a2e;
    }
  }
}

.bill-row {
  display: flex;
  justify-content: space-between;
  padding: 16rpx 0;

  .bill-label {
    font-size: 28rpx;
    color: #666;
  }

  .bill-value {
    font-size: 28rpx;
    color: #1a1a2e;

    &.discount {
      color: #22c55e;
    }

    &.price {
      font-size: 36rpx;
      font-weight: bold;
      color: #ef4444;
    }
  }

  &.total {
    .bill-value {
      font-weight: bold;
    }
  }
}

.bill-divider {
  height: 1rpx;
  background: #eee;
  margin: 16rpx 0;
}

.vehicle-info {
  .vehicle-plate {
    font-size: 32rpx;
    font-weight: 600;
    color: #1a1a2e;
    display: block;
  }

  .vehicle-model {
    font-size: 26rpx;
    color: #999;
    margin-top: 8rpx;
    display: block;
  }
}

.actions {
  display: flex;
  gap: 24rpx;
  padding: 40rpx 30rpx;

  .action-btn {
    flex: 1;
    height: 88rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2rpx solid #ddd;
    border-radius: 44rpx;
    font-size: 30rpx;
    color: #666;

    &.primary {
      background: #22c55e;
      border-color: #22c55e;
      color: #fff;
    }
  }
}
</style>
