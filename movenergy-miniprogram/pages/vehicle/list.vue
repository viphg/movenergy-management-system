<template>
  <view class="vehicle-list-container">
    <view class="header">
      <text class="back-btn" @click="goBack">‹</text>
      <text class="header-title">我的车辆</text>
      <text class="add-btn" @click="addVehicle">添加</text>
    </view>

    <view class="vehicle-list" v-if="vehicles.length > 0">
      <view
        class="vehicle-card"
        v-for="(vehicle, index) in vehicles"
        :key="index"
        @click="editVehicle(vehicle)"
      >
        <view class="vehicle-header">
          <text class="vehicle-brand">{{ vehicle.brand }} {{ vehicle.model }}</text>
          <view class="vehicle-tags">
            <text class="tag default" v-if="vehicle.isDefault">默认</text>
            <text class="tag plate">{{ vehicle.plate }}</text>
          </view>
        </view>
        <view class="vehicle-info">
          <text class="info-item">电池容量: {{ vehicle.battery }}kWh</text>
          <text class="info-item">充电口: {{ vehicle.connectorType }}</text>
        </view>
        <view class="vehicle-actions">
          <view class="action-btn" @click.stop="setDefault(vehicle)" v-if="!vehicle.isDefault">
            设为默认
          </view>
          <view class="action-btn delete" @click.stop="deleteVehicle(vehicle)">
            删除
          </view>
        </view>
      </view>
    </view>

    <view class="empty-state" v-else>
      <text class="empty-icon">🚗</text>
      <text class="empty-text">还没有添加车辆</text>
      <text class="empty-tip">添加车辆后可以快速充电</text>
      <view class="add-vehicle-btn" @click="addVehicle">
        添加车辆
      </view>
    </view>

    <view class="tip-section">
      <text class="tip-title">温馨提示</text>
      <text class="tip-text">• 最多可添加5辆车辆</text>
      <text class="tip-text">• 默认车辆将在充电时自动选择</text>
      <text class="tip-text">• 请确保车牌信息准确</text>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';

const vehicles = ref([
  {
    id: '1',
    brand: '特斯拉',
    model: 'Model 3',
    plate: '沪A·12345',
    battery: 75,
    connectorType: '特斯拉专用',
    isDefault: true,
  },
  {
    id: '2',
    brand: '比亚迪',
    model: '汉EV',
    plate: '沪B·67890',
    battery: 85,
    connectorType: 'GB/T',
    isDefault: false,
  },
]);

function goBack() {
  uni.navigateBack();
}

function addVehicle() {
  uni.navigateTo({ url: '/pages/vehicle/add.vue' });
}

function editVehicle(vehicle) {
  uni.showToast({ title: '编辑车辆功能开发中', icon: 'none' });
}

function setDefault(vehicle) {
  vehicles.value.forEach((v) => (v.isDefault = false));
  vehicle.isDefault = true;
  uni.showToast({ title: '已设为默认车辆', icon: 'success' });
}

function deleteVehicle(vehicle) {
  uni.showModal({
    title: '提示',
    content: '确定要删除该车辆吗？',
    success: (res) => {
      if (res.confirm) {
        const index = vehicles.value.findIndex((v) => v.id === vehicle.id);
        if (index > -1) {
          vehicles.value.splice(index, 1);
          uni.showToast({ title: '删除成功', icon: 'success' });
        }
      }
    },
  });
}
</script>

<style lang="scss" scoped>
.vehicle-list-container {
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

  .add-btn {
    font-size: 28rpx;
    color: #4ade80;
  }
}

.vehicle-list {
  padding: 24rpx 30rpx;

  .vehicle-card {
    background: #fff;
    border-radius: 24rpx;
    padding: 30rpx;
    margin-bottom: 24rpx;

    .vehicle-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20rpx;

      .vehicle-brand {
        font-size: 32rpx;
        font-weight: 600;
        color: #1a1a2e;
      }

      .vehicle-tags {
        display: flex;
        gap: 12rpx;

        .tag {
          font-size: 22rpx;
          padding: 4rpx 12rpx;
          border-radius: 6rpx;

          &.default {
            background: rgba(74, 222, 128, 0.1);
            color: #22c55e;
          }

          &.plate {
            background: rgba(59, 130, 246, 0.1);
            color: #3b82f6;
          }
        }
      }
    }

    .vehicle-info {
      display: flex;
      gap: 40rpx;
      margin-bottom: 20rpx;

      .info-item {
        font-size: 26rpx;
        color: #999;
      }
    }

    .vehicle-actions {
      display: flex;
      gap: 24rpx;
      padding-top: 20rpx;
      border-top: 1rpx solid #f5f5f5;

      .action-btn {
        font-size: 26rpx;
        color: #666;
        padding: 8rpx 24rpx;
        border: 1rpx solid #ddd;
        border-radius: 8rpx;

        &.delete {
          color: #ef4444;
          border-color: #ef4444;
        }
      }
    }
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 60rpx;

  .empty-icon {
    font-size: 120rpx;
    margin-bottom: 30rpx;
  }

  .empty-text {
    font-size: 32rpx;
    font-weight: 600;
    color: #1a1a2e;
  }

  .empty-tip {
    font-size: 26rpx;
    color: #999;
    margin-top: 12rpx;
  }

  .add-vehicle-btn {
    margin-top: 40rpx;
    padding: 24rpx 60rpx;
    background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%);
    border-radius: 48rpx;
    font-size: 30rpx;
    color: #fff;
    font-weight: 600;
  }
}

.tip-section {
  margin: 40rpx 30rpx;
  padding: 30rpx;
  background: rgba(59, 130, 246, 0.1);
  border-radius: 16rpx;

  .tip-title {
    font-size: 28rpx;
    font-weight: 600;
    color: #3b82f6;
    display: block;
    margin-bottom: 16rpx;
  }

  .tip-text {
    font-size: 24rpx;
    color: #666;
    display: block;
    margin-bottom: 8rpx;
  }
}
</style>
