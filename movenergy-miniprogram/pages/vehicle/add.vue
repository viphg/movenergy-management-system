<template>
  <view class="add-vehicle-container">
    <view class="header">
      <text class="back-btn" @click="goBack">‹</text>
      <text class="header-title">添加车辆</text>
      <text class="save-btn" @click="saveVehicle">保存</text>
    </view>

    <view class="form-section">
      <view class="form-item">
        <text class="form-label">车牌号</text>
        <input
          class="form-input"
          v-model="form.plate"
          placeholder="请输入车牌号"
          maxlength="10"
        />
      </view>

      <view class="form-item">
        <text class="form-label">品牌</text>
        <picker :range="brands" @change="onBrandChange">
          <view class="picker-value">
            <text v-if="form.brand">{{ form.brand }}</text>
            <text v-else class="placeholder">请选择品牌</text>
            <text class="arrow">›</text>
          </view>
        </picker>
      </view>

      <view class="form-item">
        <text class="form-label">车型</text>
        <input
          class="form-input"
          v-model="form.model"
          placeholder="如: Model 3"
        />
      </view>

      <view class="form-item">
        <text class="form-label">电池容量 (kWh)</text>
        <input
          class="form-input"
          type="digit"
          v-model="form.battery"
          placeholder="如: 75"
        />
      </view>

      <view class="form-item">
        <text class="form-label">充电口类型</text>
        <picker :range="connectorTypes" @change="onConnectorChange">
          <view class="picker-value">
            <text v-if="form.connectorType">{{ form.connectorType }}</text>
            <text v-else class="placeholder">请选择充电口类型</text>
            <text class="arrow">›</text>
          </view>
        </picker>
      </view>
    </view>

    <view class="agreement-section">
      <checkbox-group @change="onAgreementChange">
        <label class="checkbox-item">
          <checkbox :checked="agreed" color="#22c55e" />
          <text class="checkbox-text">我已阅读并同意</text>
        </label>
      </checkbox-group>
      <text class="agreement-link">《车辆管理服务协议》</text>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue';

const brands = ['特斯拉', '比亚迪', '蔚来', '小鹏', '理想', '大众', '宝马', '奔驰', '奥迪', '其他'];
const connectorTypes = ['GB/T', '特斯拉专用', 'CCS2', 'CHAdeMO', '其他'];

const form = reactive({
  plate: '',
  brand: '',
  model: '',
  battery: '',
  connectorType: '',
});

const agreed = ref(false);

function goBack() {
  uni.navigateBack();
}

function onBrandChange(e) {
  form.brand = brands[e.detail.value];
}

function onConnectorChange(e) {
  form.connectorType = connectorTypes[e.detail.value];
}

function onAgreementChange(e) {
  agreed.value = e.detail.value.length > 0;
}

function saveVehicle() {
  if (!form.plate) {
    uni.showToast({ title: '请输入车牌号', icon: 'none' });
    return;
  }
  if (!form.brand) {
    uni.showToast({ title: '请选择品牌', icon: 'none' });
    return;
  }
  if (!form.connectorType) {
    uni.showToast({ title: '请选择充电口类型', icon: 'none' });
    return;
  }
  if (!agreed.value) {
    uni.showToast({ title: '请同意服务协议', icon: 'none' });
    return;
  }

  uni.showToast({ title: '添加成功', icon: 'success' });
  setTimeout(() => {
    uni.navigateBack();
  }, 1000);
}
</script>

<style lang="scss" scoped>
.add-vehicle-container {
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

  .save-btn {
    font-size: 28rpx;
    color: #4ade80;
  }
}

.form-section {
  background: #fff;
  margin-top: 24rpx;

  .form-item {
    display: flex;
    align-items: center;
    padding: 30rpx;
    border-bottom: 1rpx solid #f5f5f5;

    .form-label {
      width: 200rpx;
      font-size: 28rpx;
      color: #1a1a2e;
      flex-shrink: 0;
    }

    .form-input {
      flex: 1;
      font-size: 28rpx;
      color: #1a1a2e;
    }

    .picker-value {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .placeholder {
        color: #999;
      }

      .arrow {
        font-size: 32rpx;
        color: #ccc;
      }
    }
  }
}

.agreement-section {
  display: flex;
  align-items: center;
  padding: 30rpx;
  margin-top: 24rpx;

  .checkbox-item {
    display: flex;
    align-items: center;

    .checkbox-text {
      font-size: 26rpx;
      color: #666;
      margin-left: 12rpx;
    }
  }

  .agreement-link {
    font-size: 26rpx;
    color: #4ade80;
  }
}
</style>
