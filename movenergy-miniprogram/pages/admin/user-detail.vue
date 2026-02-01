<template>
  <view class="user-detail-container">
    <view class="header">
      <text class="back-btn" @click="goBack">‹</text>
      <text class="header-title">用户详情</text>
    </view>

    <scroll-view class="content" scroll-y v-if="user">
      <view class="user-card">
        <image class="avatar" :src="user.avatar || '/static/images/default-avatar.png'" mode="aspectFill" />
        <text class="username">{{ user.username }}</text>
        <view class="tags">
          <text class="tag role" :class="user.role">{{ user.role }}</text>
          <text class="tag member" :class="user.membership?.level">{{ membershipLabels[user.membership?.level] || '普通' }}</text>
        </view>
      </view>

      <view class="info-section">
        <text class="section-title">基本信息</text>
        <view class="info-grid">
          <view class="info-item">
            <text class="label">用户ID</text>
            <text class="value">{{ user.id }}</text>
          </view>
          <view class="info-item">
            <text class="label">手机号</text>
            <text class="value">{{ user.phone }}</text>
          </view>
          <view class="info-item">
            <text class="label">邮箱</text>
            <text class="value">{{ user.email || '未设置' }}</text>
          </view>
          <view class="info-item">
            <text class="label">注册时间</text>
            <text class="value">{{ formatDate(user.createdAt) }}</text>
          </view>
        </view>
      </view>

      <view class="info-section">
        <text class="section-title">账户信息</text>
        <view class="info-grid">
          <view class="info-item">
            <text class="label">余额</text>
            <text class="value balance">¥{{ user.balance?.toFixed(2) }}</text>
          </view>
          <view class="info-item">
            <text class="label">积分</text>
            <text class="value">{{ user.credit || 0 }}</text>
          </view>
          <view class="info-item">
            <text class="label">会员等级</text>
            <text class="value">{{ membershipLabels[user.membership?.level] || '普通' }}</text>
          </view>
          <view class="info-item">
            <text class="label">累计充电</text>
            <text class="value">{{ user.membership?.totalCharging || 0 }} kWh</text>
          </view>
        </view>
      </view>

      <view class="info-section">
        <text class="section-title">车辆信息</text>
        <view class="vehicle-list" v-if="user.vehicles?.length > 0">
          <view class="vehicle-item" v-for="(vehicle, index) in user.vehicles" :key="index">
            <text class="vehicle-plate">{{ vehicle.licensePlate }}</text>
            <text class="vehicle-info">{{ vehicle.make }} {{ vehicle.model }}</text>
            <text class="vehicle-default" v-if="vehicle.isDefault">默认</text>
          </view>
        </view>
        <view class="empty-text" v-else>
          暂未添加车辆
        </view>
      </view>

      <view class="stats-section">
        <text class="section-title">充电统计</text>
        <view class="stats-grid">
          <view class="stat-item">
            <text class="stat-value">{{ orderStats.totalOrders || 0 }}</text>
            <text class="stat-label">总订单数</text>
          </view>
          <view class="stat-item">
            <text class="stat-value">{{ orderStats.totalEnergy || 0 }}</text>
            <text class="stat-label">总充电量(kWh)</text>
          </view>
          <view class="stat-item">
            <text class="stat-value">¥{{ orderStats.totalAmount || 0 }}</text>
            <text class="stat-label">总消费(元)</text>
          </view>
        </view>
      </view>

      <view class="action-section">
        <view class="action-btn" @click="showAdjustModal = true">
          <text>调整余额</text>
        </view>
        <view class="action-btn" @click="showEditModal = true">
          <text>编辑用户</text>
        </view>
        <view 
          class="action-btn" 
          :class="user.isActive === false ? 'enable' : 'disable'"
          @click="toggleStatus"
        >
          <text>{{ user.isActive === false ? '启用用户' : '禁用用户' }}</text>
        </view>
      </view>
    </scroll-view>

    <view class="loading" v-else>
      <text>加载中...</text>
    </view>

    <view class="adjust-modal" v-if="showAdjustModal" @click.self="showAdjustModal = false">
      <view class="modal-content">
        <view class="modal-header">
          <text class="modal-title">调整余额</text>
          <text class="modal-close" @click="showAdjustModal = false">✕</text>
        </view>
        <view class="modal-body">
          <view class="current-balance">
            当前余额: <text class="amount">¥{{ user?.balance?.toFixed(2) }}</text>
          </view>
          <view class="amount-type">
            <view 
              class="type-item" 
              :class="{ active: adjustType === 'add' }"
              @click="adjustType = 'add'"
            >
              增加
            </view>
            <view 
              class="type-item" 
              :class="{ active: adjustType === 'subtract' }"
              @click="adjustType = 'subtract'"
            >
              减少
            </view>
          </view>
          <input 
            class="amount-input" 
            type="digit" 
            v-model="adjustAmount" 
            placeholder="请输入金额"
          />
          <input 
            class="reason-input" 
            v-model="adjustReason" 
            placeholder="操作原因（可选）"
          />
        </view>
        <view class="modal-footer">
          <view class="btn cancel" @click="showAdjustModal = false">取消</view>
          <view class="btn confirm" @click="submitAdjust">确定</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, put } from '../../utils/request';

const userId = ref('');
const user = ref(null);
const orderStats = ref({});
const showAdjustModal = ref(false);
const showEditModal = ref(false);
const adjustType = ref('add');
const adjustAmount = ref('');
const adjustReason = ref('');

const membershipLabels = {
  bronze: '青铜',
  silver: '白银',
  gold: '黄金',
  platinum: '铂金',
  diamond: '钻石'
};

onLoad((options) => {
  userId.value = options.id;
  fetchUserDetail();
});

onMounted(() => {
  fetchUserDetail();
});

async function fetchUserDetail() {
  try {
    uni.showLoading({ title: '加载中...' });
    const res = await get(`/admin/users/${userId.value}`);
    if (res.success) {
      user.value = res.data.user;
      orderStats.value = res.data.orderStats || {};
    }
  } catch (error) {
    uni.showToast({ title: '加载失败', icon: 'none' });
  } finally {
    uni.hideLoading();
  }
}

function goBack() {
  uni.navigateBack();
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

async function toggleStatus() {
  const action = user.value.isActive === false ? '启用' : '禁用';
  
  uni.showModal({
    title: '确认操作',
    content: `确定要${action}该用户吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          const result = await put(`/admin/users/${userId.value}/status`);
          if (result.success) {
            uni.showToast({ title: '操作成功', icon: 'success' });
            fetchUserDetail();
          }
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' });
        }
      }
    }
  });
}

async function submitAdjust() {
  if (!adjustAmount.value || parseFloat(adjustAmount.value) <= 0) {
    uni.showToast({ title: '请输入有效金额', icon: 'none' });
    return;
  }

  try {
    const res = await put(`/admin/users/${userId.value}/balance`, {
      amount: parseFloat(adjustAmount.value),
      type: adjustType.value,
      reason: adjustReason.value
    });
    
    if (res.success) {
      uni.showToast({ title: '调整成功', icon: 'success' });
      showAdjustModal.value = false;
      adjustAmount.value = '';
      adjustReason.value = '';
      fetchUserDetail();
    }
  } catch (error) {
    uni.showToast({ title: error.message || '调整失败', icon: 'none' });
  }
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
.user-detail-container {
  min-height: 100vh;
  background: #f1f5f9;
}

.header {
  display: flex;
  align-items: center;
  padding: 40rpx 30rpx;
  background: linear-gradient(135deg, #1e293b 0%, #334155 100%);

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

.content {
  padding: 20rpx 30rpx 40rpx;
  height: calc(100vh - 120rpx);
}

.user-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: #fff;
  border-radius: 24rpx;
  padding: 40rpx;
  margin-bottom: 20rpx;

  .avatar {
    width: 140rpx;
    height: 140rpx;
    border-radius: 50%;
    margin-bottom: 20rpx;
    background: #e2e8f0;
  }

  .username {
    font-size: 36rpx;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 16rpx;
  }

  .tags {
    display: flex;
    gap: 16rpx;

    .tag {
      font-size: 24rpx;
      padding: 8rpx 20rpx;
      border-radius: 20rpx;

      &.role.admin {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }

      &.role.user {
        background: rgba(34, 197, 94, 0.1);
        color: #22c55e;
      }

      &.member {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }
    }
  }
}

.info-section {
  background: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;

  .section-title {
    font-size: 30rpx;
    font-weight: 600;
    color: #1e293b;
    display: block;
    margin-bottom: 24rpx;
  }

  .info-grid {
    display: flex;
    flex-wrap: wrap;

    .info-item {
      width: 50%;
      margin-bottom: 24rpx;

      .label {
        font-size: 24rpx;
        color: #94a3b8;
        display: block;
        margin-bottom: 8rpx;
      }

      .value {
        font-size: 28rpx;
        color: #1e293b;

        &.balance {
          color: #f59e0b;
          font-weight: 600;
        }
      }
    }
  }

  .vehicle-list {
    .vehicle-item {
      display: flex;
      align-items: center;
      padding: 20rpx 0;
      border-bottom: 1rpx solid #f1f5f9;

      &:last-child {
        border-bottom: none;
      }

      .vehicle-plate {
        font-size: 28rpx;
        font-weight: 600;
        color: #1e293b;
        margin-right: 20rpx;
      }

      .vehicle-info {
        flex: 1;
        font-size: 26rpx;
        color: #64748b;
      }

      .vehicle-default {
        font-size: 22rpx;
        padding: 4rpx 12rpx;
        background: rgba(34, 197, 94, 0.1);
        color: #22c55e;
        border-radius: 6rpx;
      }
    }
  }

  .empty-text {
    text-align: center;
    color: #94a3b8;
    padding: 40rpx;
    font-size: 26rpx;
  }
}

.stats-section {
  background: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;

  .section-title {
    font-size: 30rpx;
    font-weight: 600;
    color: #1e293b;
    display: block;
    margin-bottom: 24rpx;
  }

  .stats-grid {
    display: flex;

    .stat-item {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;

      .stat-value {
        font-size: 36rpx;
        font-weight: bold;
        color: #1e293b;
      }

      .stat-label {
        font-size: 24rpx;
        color: #94a3b8;
        margin-top: 8rpx;
      }
    }
  }
}

.action-section {
  display: flex;
  gap: 20rpx;

  .action-btn {
    flex: 1;
    height: 88rpx;
    background: #fff;
    border-radius: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28rpx;
    color: #64748b;

    &.disable {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    &.enable {
      background: rgba(34, 197, 94, 0.1);
      color: #22c55e;
    }
  }
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 100rpx;
  color: #94a3b8;
}

.adjust-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;

  .modal-content {
    width: 600rpx;
    background: #fff;
    border-radius: 24rpx;
    overflow: hidden;

    .modal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 30rpx;
      border-bottom: 1rpx solid #e2e8f0;

      .modal-title {
        font-size: 32rpx;
        font-weight: 600;
        color: #1e293b;
      }

      .modal-close {
        font-size: 36rpx;
        color: #94a3b8;
      }
    }

    .modal-body {
      padding: 30rpx;

      .current-balance {
        font-size: 28rpx;
        color: #64748b;
        margin-bottom: 24rpx;

        .amount {
          color: #f59e0b;
          font-weight: 600;
        }
      }

      .amount-type {
        display: flex;
        gap: 20rpx;
        margin-bottom: 24rpx;

        .type-item {
          flex: 1;
          height: 80rpx;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f1f5f9;
          border-radius: 12rpx;
          font-size: 28rpx;
          color: #64748b;

          &.active {
            background: rgba(34, 197, 94, 0.1);
            color: #22c55e;
          }
        }
      }

      .amount-input,
      .reason-input {
        height: 88rpx;
        background: #f1f5f9;
        border-radius: 12rpx;
        padding: 0 24rpx;
        font-size: 28rpx;
        margin-bottom: 20rpx;
      }
    }

    .modal-footer {
      display: flex;
      border-top: 1rpx solid #e2e8f0;

      .btn {
        flex: 1;
        height: 100rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 30rpx;

        &.cancel {
          color: #64748b;
          border-right: 1rpx solid #e2e8f0;
        }

        &.confirm {
          color: #22c55e;
        }
      }
    }
  }
}
</style>
