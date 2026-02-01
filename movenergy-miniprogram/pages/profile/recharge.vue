<template>
  <view class="recharge-container">
    <view class="header">
      <text class="back-btn" @click="goBack">‹</text>
      <text class="header-title">余额充值</text>
    </view>

    <view class="balance-info">
      <text class="balance-label">当前余额</text>
      <text class="balance-value">¥{{ userStore.balance.toFixed(2) }}</text>
    </view>

    <view class="amount-section">
      <text class="section-title">选择充值金额</text>
      <view class="amount-grid">
        <view
          class="amount-item"
          v-for="amount in amounts"
          :key="amount"
          :class="{ active: selectedAmount === amount }"
          @click="selectedAmount = amount"
        >
          <text class="amount-value">¥{{ amount }}</text>
          <text class="amount-bonus" v-if="getBonus(amount)">送¥{{ getBonus(amount) }}</text>
        </view>
      </view>
      <view class="custom-amount">
        <text class="custom-label">自定义金额</text>
        <input
          class="custom-input"
          type="digit"
          v-model="customAmount"
          placeholder="最少充值10元"
          @input="onCustomInput"
        />
      </view>
    </view>

    <view class="payment-section">
      <text class="section-title">支付方式</text>
      <view class="payment-list">
        <view
          class="payment-item"
          :class="{ active: paymentMethod === 'wechat' }"
          @click="paymentMethod = 'wechat'"
        >
          <text class="payment-icon">💬</text>
          <text class="payment-text">微信支付</text>
          <text class="check-icon" v-if="paymentMethod === 'wechat'">✓</text>
        </view>
        <view
          class="payment-item"
          :class="{ active: paymentMethod === 'alipay' }"
          @click="paymentMethod = 'alipay'"
          v-if="false"
        >
          <text class="payment-icon">💳</text>
          <text class="payment-text">支付宝</text>
          <text class="check-icon" v-if="paymentMethod === 'alipay'">✓</text>
        </view>
      </view>
    </view>

    <view class="submit-section">
      <view class="submit-btn" @click="handleRecharge" :class="{ disabled: !canRecharge }">
        <text>充值 ¥{{ finalAmount }}</text>
      </view>
      <text class="agreement-text">
        充值即表示同意
        <text class="link">《充值服务协议》</text>
      </text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useUserStore } from '../../store/user';

const userStore = useUserStore();
const amounts = [10, 20, 50, 100, 200, 500];
const selectedAmount = ref(50);
const customAmount = ref('');
const paymentMethod = ref('wechat');

const bonusRules = {
  10: 0,
  20: 0,
  50: 2,
  100: 5,
  200: 15,
  500: 50,
};

function getBonus(amount) {
  return bonusRules[amount] || 0;
}

const finalAmount = computed(() => {
  if (customAmount.value) {
    const amount = parseFloat(customAmount.value) || 0;
    const bonus = amount >= 50 ? Math.floor(amount * 0.05) : 0;
    return (amount + bonus).toFixed(2);
  }
  const bonus = bonusRules[selectedAmount.value] || 0;
  return (selectedAmount.value + bonus).toFixed(2);
});

const canRecharge = computed(() => {
  if (customAmount.value) {
    return parseFloat(customAmount.value) >= 10;
  }
  return selectedAmount.value > 0;
});

function onCustomInput() {
  selectedAmount.value = 0;
}

function goBack() {
  uni.navigateBack();
}

function handleRecharge() {
  if (!canRecharge.value) return;

  uni.showLoading({ title: '创建订单中...' });

  setTimeout(() => {
    uni.hideLoading();
    uni.showModal({
      title: '充值成功',
      content: `成功充值 ¥${finalAmount.value}`,
      showCancel: false,
      success: () => {
        userStore.updateBalance(parseFloat(finalAmount.value));
        uni.navigateBack();
      },
    });
  }, 1000);
}
</script>

<style lang="scss" scoped>
.recharge-container {
  min-height: 100vh;
  background: #f5f7fa;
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

.balance-info {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  padding: 60rpx 40rpx;

  .balance-label {
    font-size: 26rpx;
    color: rgba(255, 255, 255, 0.6);
    display: block;
  }

  .balance-value {
    font-size: 56rpx;
    font-weight: bold;
    color: #fff;
    display: block;
    margin-top: 16rpx;
  }
}

.amount-section {
  padding: 40rpx 30rpx;
  background: #fff;

  .section-title {
    font-size: 28rpx;
    font-weight: 600;
    color: #1a1a2e;
    display: block;
    margin-bottom: 30rpx;
  }

  .amount-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 24rpx;

    .amount-item {
      width: calc(33.33% - 16rpx);
      background: #f5f7fa;
      border-radius: 16rpx;
      padding: 30rpx 0;
      text-align: center;
      border: 2rpx solid transparent;

      &.active {
        border-color: #22c55e;
        background: rgba(34, 197, 94, 0.1);
      }

      .amount-value {
        font-size: 36rpx;
        font-weight: 600;
        color: #1a1a2e;
        display: block;
      }

      .amount-bonus {
        font-size: 22rpx;
        color: #f59e0b;
        margin-top: 8rpx;
        display: block;
      }
    }
  }

  .custom-amount {
    margin-top: 30rpx;
    padding-top: 30rpx;
    border-top: 1rpx solid #f5f5f5;

    .custom-label {
      font-size: 26rpx;
      color: #666;
      display: block;
      margin-bottom: 16rpx;
    }

    .custom-input {
      height: 88rpx;
      background: #f5f7fa;
      border-radius: 12rpx;
      padding: 0 24rpx;
      font-size: 32rpx;
    }
  }
}

.payment-section {
  padding: 40rpx 30rpx;
  margin-top: 24rpx;
  background: #fff;

  .section-title {
    font-size: 28rpx;
    font-weight: 600;
    color: #1a1a2e;
    display: block;
    margin-bottom: 30rpx;
  }

  .payment-list {
    .payment-item {
      display: flex;
      align-items: center;
      padding: 24rpx;
      border: 2rpx solid #eee;
      border-radius: 12rpx;
      margin-bottom: 20rpx;

      &.active {
        border-color: #22c55e;
      }

      .payment-icon {
        font-size: 40rpx;
        margin-right: 20rpx;
      }

      .payment-text {
        flex: 1;
        font-size: 30rpx;
        color: #1a1a2e;
      }

      .check-icon {
        color: #22c55e;
        font-size: 32rpx;
      }
    }
  }
}

.submit-section {
  padding: 40rpx 30rpx;

  .submit-btn {
    height: 96rpx;
    background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%);
    border-radius: 48rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32rpx;
    font-weight: 600;
    color: #fff;

    &.disabled {
      opacity: 0.5;
    }
  }

  .agreement-text {
    text-align: center;
    font-size: 24rpx;
    color: #999;
    display: block;
    margin-top: 24rpx;

    .link {
      color: #4ade80;
    }
  }
}
</style>
