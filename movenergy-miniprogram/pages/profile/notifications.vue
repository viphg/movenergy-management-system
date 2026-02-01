<template>
  <view class="notifications-container">
    <view class="header">
      <text class="back-btn" @click="goBack">‹</text>
      <text class="header-title">消息中心</text>
      <text class="read-all" @click="markAllRead">全部已读</text>
    </view>

    <view class="tabs">
      <view
        class="tab-item"
        :class="{ active: currentTab === 'all' }"
        @click="currentTab = 'all'"
      >
        全部
      </view>
      <view
        class="tab-item"
        :class="{ active: currentTab === 'unread' }"
        @click="currentTab = 'unread'"
      >
        未读
        <view class="badge" v-if="unreadCount > 0">{{ unreadCount }}</view>
      </view>
    </view>

    <scroll-view class="notification-list" scroll-y>
      <view
        class="notification-item"
        v-for="notification in filteredNotifications"
        :key="notification.id"
        :class="{ unread: !notification.isRead }"
        @click="handleNotification(notification)"
      >
        <view class="notification-icon" :class="notification.type">
          {{ notification.icon }}
        </view>
        <view class="notification-content">
          <text class="notification-title">{{ notification.title }}</text>
          <text class="notification-desc">{{ notification.description }}</text>
          <text class="notification-time">{{ notification.time }}</text>
        </view>
        <view class="unread-dot" v-if="!notification.isRead"></view>
      </view>

      <view class="empty-state" v-if="filteredNotifications.length === 0">
        <text class="empty-icon">🔔</text>
        <text class="empty-text">暂无消息</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';

const currentTab = ref('all');
const unreadCount = ref(3);

const notifications = ref([
  {
    id: '1',
    type: 'order',
    icon: '⚡',
    title: '充电完成',
    description: '您在浦东新区充电站的充电已完成本次充电45.5度，共消费54.6元',
    time: '10分钟前',
    isRead: false,
  },
  {
    id: '2',
    type: 'promotion',
    icon: '🎁',
    title: '新人专享',
    description: '新用户首充立减10元，快来体验吧！',
    time: '2小时前',
    isRead: false,
  },
  {
    id: '3',
    type: 'system',
    icon: 'ℹ️',
    title: '系统通知',
    description: 'MOVENERGY APP v1.0.0 版本更新，修复已知问题',
    time: '1天前',
    isRead: true,
  },
  {
    id: '4',
    type: 'order',
    icon: '✅',
    title: '订单提醒',
    description: '您的订单ORD202401150001已完成评价，感谢您的使用',
    time: '2天前',
    isRead: true,
  },
]);

const filteredNotifications = computed(() => {
  if (currentTab.value === 'unread') {
    return notifications.value.filter((n) => !n.isRead);
  }
  return notifications.value;
});

function goBack() {
  uni.navigateBack();
}

function markAllRead() {
  notifications.value.forEach((n) => (n.isRead = true));
  unreadCount.value = 0;
  uni.showToast({ title: '全部已读', icon: 'success' });
}

function handleNotification(notification) {
  notification.isRead = true;
  unreadCount.value = Math.max(0, unreadCount.value - 1);

  if (notification.type === 'order') {
    uni.navigateTo({ url: '/pages/orders/detail.vue' });
  }
}
</script>

<style lang="scss" scoped>
.notifications-container {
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

  .read-all {
    font-size: 28rpx;
    color: rgba(255, 255, 255, 0.8);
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
    display: flex;
    align-items: center;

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
      }
    }

    .badge {
      background: #ef4444;
      color: #fff;
      font-size: 20rpx;
      padding: 4rpx 10rpx;
      border-radius: 20rpx;
      margin-left: 8rpx;
    }
  }
}

.notification-list {
  padding: 20rpx 30rpx;
  height: calc(100vh - 180rpx);
}

.notification-item {
  display: flex;
  align-items: flex-start;
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  position: relative;

  &.unread {
    background: rgba(34, 197, 94, 0.05);
  }

  .notification-icon {
    width: 80rpx;
    height: 80rpx;
    border-radius: 20rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 40rpx;
    margin-right: 24rpx;
    flex-shrink: 0;

    &.order {
      background: rgba(59, 130, 246, 0.1);
    }

    &.promotion {
      background: rgba(245, 158, 11, 0.1);
    }

    &.system {
      background: rgba(107, 114, 128, 0.1);
    }
  }

  .notification-content {
    flex: 1;

    .notification-title {
      font-size: 30rpx;
      font-weight: 600;
      color: #1a1a2e;
      display: block;
    }

    .notification-desc {
      font-size: 26rpx;
      color: #666;
      margin-top: 8rpx;
      display: block;
      line-height: 1.5;
    }

    .notification-time {
      font-size: 24rpx;
      color: #999;
      margin-top: 12rpx;
      display: block;
    }
  }

  .unread-dot {
    width: 16rpx;
    height: 16rpx;
    background: #ef4444;
    border-radius: 50%;
    position: absolute;
    top: 30rpx;
    right: 30rpx;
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
