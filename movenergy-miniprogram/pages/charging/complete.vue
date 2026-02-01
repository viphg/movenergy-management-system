<template>
  <view class="complete-container">
    <view class="success-icon">✓</view>
    <text class="success-title">充电完成</text>
    <text class="success-subtitle">感谢您的使用</text>

    <view class="bill-card">
      <view class="bill-row">
        <text class="bill-label">充电时长</text>
        <text class="bill-value">{{ duration }}</text>
      </view>
      <view class="bill-row">
        <text class="bill-label">充电电量</text>
        <text class="bill-value">{{ energy }} kWh</text>
      </view>
      <view class="bill-row">
        <text class="bill-label">电费</text>
        <text class="bill-value">¥{{ cost.toFixed(2) }}</text>
      </view>
      <view class="bill-row">
        <text class="bill-label">服务费</text>
        <text class="bill-value">¥{{ serviceFee.toFixed(2) }}</text>
      </view>
      <view class="bill-divider"></view>
      <view class="bill-row total">
        <text class="bill-label">合计</text>
        <text class="bill-value price">¥{{ total.toFixed(2) }}</text>
      </view>
    </view>

    <view class="coupon-section" @click="selectCoupon">
      <text class="coupon-label">优惠券</text>
      <view class="coupon-value">
        <text v-if="selectedCoupon">-¥{{ selectedCoupon.value.toFixed(2) }}</text>
        <text v-else class="unused">{{ couponCount }}张可用 ›</text>
      </view>
    </view>

    <view class="balance-section">
      <text class="balance-label">账户余额</text>
      <text class="balance-value">¥{{ balance.toFixed(2) }}</text>
    </view>

    <view class="payment-method">
      <text class="method-label">支付方式</text>
      <view class="method-options">
        <view
          class="method-item"
          :class="{ active: paymentMethod === 'balance' }"
          @click="paymentMethod = 'balance'"
        >
          <text class="method-icon">💰</text>
          <text>余额支付</text>
        </view>
        <view
          class="method-item"
          :class="{ active: paymentMethod === 'wechat' }"
          @click="paymentMethod = 'wechat'"
        >
          <text class="method-icon">💬</text>
          <text>微信支付</text>
        </view>
      </view>
    </view>

    <view class="pay-btn" @click="handlePayment" :class="{ disabled: paying }">
      <text v-if="!paying">支付 ¥{{ finalAmount.toFixed(2) }}</text>
      <text v-else>支付中...</text>
    </view>

    <view class="receipt-section" @click="getReceipt">
      <text>需要发票？</text>
      <text class="arrow">›</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useUserStore } from '../../store/user';

const userStore = useUserStore();
const energy = ref(0);
const cost = ref(0);
const duration = ref('01:23:45');
const paying = ref(false);
const paymentMethod = ref('balance');
const selectedCoupon = ref(null);
const couponCount = ref(3);

onLoad((options) => {
  energy.value = parseFloat(options.energy) || 0;
  cost.value = parseFloat(options.cost) || 0;
});

const serviceFee = computed(() => energy.value * 0.2);
const total = computed(() => cost.value + serviceFee.value);

const balance = computed(() => userStore.balance);

const finalAmount = computed(() => {
  const amount = total.value - (selectedCoupon.value?.value || 0);
  return Math.max(0, amount);
});

function selectCoupon() {
  uni.showToast({ title: '选择优惠券功能开发中', icon: 'none' });
}

function getReceipt() {
  uni.showToast({ title: '发票功能开发中', icon: 'none' });
}

async function handlePayment() {
  if (paying.value) return;

  if (paymentMethod.value === 'balance' && balance.value < finalAmount.value) {
    uni.showModal({
      title: '余额不足',
      content: '请选择其他支付方式或前往充值',
      confirmText: '去充值',
      success: (res) => {
        if (res.confirm) {
          uni.navigateTo({ url: '/pages/profile/recharge.vue' });
        }
      },
    });
    return;
  }

  paying.value = true;

  setTimeout(() => {
    paying.value = false;
    userStore.updateBalance(-finalAmount.value);
    
    uni.showModal({
      title: '支付成功',
      content: `您已成功支付 ¥${finalAmount.value.toFixed(2)}`,
      showCancel: false,
      success: () => {
        uni.switchTab({ url: '/pages/tabBar/home/index.vue' });
      },
    });
  }, 2000);
}
</script>

<script>
export default {
  onLoad(options) {
    this.$vm?.$options?.onLoad?.(options);
  }
}
</script>

<style lang="scss" scoped>
.complete-container {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 40rpx 30rpx;
  display: flex;
  flex-direction: column;
}

.success-icon {
  width: 120rpx;
  height: 120rpx;
  background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 60rpx;
  color: #fff;
  margin: 40rpx auto 24rpx;
}

.success-title {
  font-size: 40rpx;
  font-weight: bold;
  color: #1a1a2e;
  text-align: center;
  display: block;
}

.success-subtitle {
  font-size: 28rpx;
  color: #999;
  text-align: center;
  display: block;
  margin-bottom: 40rpx;
}

.bill-card {
  background: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 24rpx;

  .bill-row {
    display: flex;
    justify-content: space-between;
    padding: 20rpx 0;

    .bill-label {
      font-size: 28rpx;
      color: #666;
    }

    .bill-value {
      font-size: 28rpx;
      color: #1a1a2e;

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
    margin: 10rpx 0;
  }
}

.coupon-section,
.balance-section,
.payment-method {
  background: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.coupon-section {
  .coupon-label {
    font-size: 28rpx;
    color: #1a1a2e;
  }

  .coupon-value {
    font-size: 28rpx;
    color: #ef4444;

    .unused {
      color: #999;
    }
  }
}

.balance-section {
  .balance-label {
    font-size: 28rpx;
    color: #1a1a2e;
  }

  .balance-value {
    font-size: 28rpx;
    color: #22c55e;
    font-weight: 600;
  }
}

.payment-method {
  flex-direction: column;
  align-items: flex-start;

  .method-label {
    font-size: 28rpx;
    color: #1a1a2e;
    margin-bottom: 24rpx;
  }

  .method-options {
    display: flex;
    gap: 24rpx;
    width: 100%;

    .method-item {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24rpx;
      border: 2rpx solid #eee;
      border-radius: 16rpx;
      font-size: 28rpx;
      color: #666;

      &.active {
        border-color: #4ade80;
        background: rgba(74, 222, 128, 0.1);
        color: #22c55e;
      }

      .method-icon {
        margin-right: 12rpx;
      }
    }
  }
}

.pay-btn {
  height: 96rpx;
  background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%);
  border-radius: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  font-weight: 600;
  color: #fff;
  margin-top: 40rpx;

  &.disabled {
    opacity: 0.6;
  }
}

.receipt-section {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 30rpx;
  color: #999;
  font-size: 26rpx;

  .arrow {
    margin-left: 8rpx;
  }
}
</style>
