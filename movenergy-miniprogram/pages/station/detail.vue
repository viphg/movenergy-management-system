<template>
  <view class="station-detail-container">
    <view class="header">
      <text class="back-btn" @click="goBack">‹</text>
      <text class="header-title">电站详情</text>
      <text class="favorite-btn" @click="toggleFavorite">{{ isFavorite ? '⭐' : '☆' }}</text>
    </view>

    <scroll-view class="content" scroll-y>
      <view class="station-image">
        <image src="/static/images/station1.png" mode="aspectFill" />
        <view class="image-overlay">
          <text class="station-name">{{ station.name }}</text>
          <view class="rating">
            <text class="star">⭐</text>
            <text class="score">{{ station.rating }}</text>
            <text class="orders">{{ station.orderCount }}单</text>
          </view>
        </view>
      </view>

      <view class="info-section">
        <view class="info-row">
          <text class="info-icon">📍</text>
          <text class="info-text">{{ station.address }}</text>
        </view>
        <view class="info-row" @click="callPhone">
          <text class="info-icon">📞</text>
          <text class="info-text">{{ station.phone }}</text>
        </view>
        <view class="info-row">
          <text class="info-icon">🕐</text>
          <text class="info-text">营业时间: {{ station.openTime }}</text>
        </view>
      </view>

      <view class="price-section">
        <text class="section-title">充电价格</text>
        <view class="price-list">
          <view class="price-item" v-for="pile in station.piles" :key="pile.id">
            <view class="pile-info">
              <text class="pile-type">{{ pile.type }}</text>
              <text class="pile-power">{{ pile.power }}kW</text>
            </view>
            <view class="pile-price">
              <text class="price-value">¥{{ pile.price }}/kWh</text>
              <text class="pile-status" :class="pile.available > 0 ? 'available' : 'busy'">
                {{ pile.available }}/{{ pile.total }}空闲
              </text>
            </view>
          </view>
        </view>
      </view>

      <view class="services-section">
        <text class="section-title">配套设施</text>
        <view class="services-list">
          <text class="service-tag" v-for="service in station.services" :key="service">
            {{ service }}
          </text>
        </view>
      </view>

      <view class="comments-section">
        <view class="section-header">
          <text class="section-title">用户评价</text>
          <text class="more-btn">查看全部 ›</text>
        </view>
        <view class="comment-list">
          <view class="comment-item" v-for="comment in station.comments" :key="comment.id">
            <view class="comment-header">
              <image class="comment-avatar" :src="comment.avatar" />
              <view class="comment-user">
                <text class="user-name">{{ comment.nickname }}</text>
                <text class="comment-time">{{ comment.time }}</text>
              </view>
              <view class="comment-rating">
                <text v-for="i in 5" :key="i" class="star">⭐</text>
              </view>
            </view>
            <text class="comment-text">{{ comment.content }}</text>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="bottom-bar">
      <view class="nav-btn" @click="navigate">
        <text class="btn-icon">🗺️</text>
        <text>导航</text>
      </view>
      <view class="charge-btn" @click="startCharging">
        扫码充电
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';

const isFavorite = ref(false);

const station = ref({
  id: '1',
  name: '浦东新区充电站',
  address: '浦东新区张江高科技园区路123号',
  phone: '400-123-4567',
  openTime: '24小时营业',
  rating: 4.8,
  orderCount: 12580,
  services: ['免费停车', '休息室', '卫生间', '便利店', '24小时营业'],
  piles: [
    { id: '1', type: '快充', power: 120, price: 1.2, available: 4, total: 8 },
    { id: '2', type: '超充', power: 250, price: 1.5, available: 2, total: 4 },
    { id: '3', type: '慢充', power: 7, price: 0.8, available: 6, total: 8 },
  ],
  comments: [
    {
      id: '1',
      nickname: '张三',
      avatar: '/static/images/default-avatar.png',
      time: '2024-01-15',
      content: '充电站环境很好，充电速度快，工作人员服务态度不错。',
    },
    {
      id: '2',
      nickname: '李四',
      avatar: '/static/images/default-avatar.png',
      time: '2024-01-14',
      content: '位置很好找，停车方便，充电桩数量充足。',
    },
  ],
});

function goBack() {
  uni.navigateBack();
}

function toggleFavorite() {
  isFavorite.value = !isFavorite.value;
  uni.showToast({
    title: isFavorite.value ? '收藏成功' : '取消收藏',
    icon: 'success',
  });
}

function callPhone() {
  uni.makePhoneCall({
    phoneNumber: station.value.phone,
  });
}

function navigate() {
  uni.openLocation({
    latitude: 31.2304,
    longitude: 121.4737,
    name: station.value.name,
    address: station.value.address,
  });
}

function startCharging() {
  uni.scanCode({
    success: () => {
      uni.navigateTo({ url: '/pages/charging/process.vue' });
    },
    fail: () => {
      uni.showToast({ title: '请扫描充电桩二维码', icon: 'none' });
    },
  });
}
</script>

<style lang="scss" scoped>
.station-detail-container {
  min-height: 100vh;
  background: #f5f7fa;
  padding-bottom: 120rpx;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 40rpx 30rpx;
  background: #1a1a2e;
  position: sticky;
  top: 0;
  z-index: 100;

  .back-btn {
    font-size: 48rpx;
    color: #fff;
  }

  .header-title {
    font-size: 34rpx;
    font-weight: 600;
    color: #fff;
  }

  .favorite-btn {
    font-size: 40rpx;
  }
}

.content {
  height: calc(100vh - 120rpx);
}

.station-image {
  position: relative;
  height: 400rpx;

  image {
    width: 100%;
    height: 100%;
  }

  .image-overlay {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 30rpx;
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));

    .station-name {
      font-size: 40rpx;
      font-weight: bold;
      color: #fff;
      display: block;
    }

    .rating {
      display: flex;
      align-items: center;
      margin-top: 12rpx;

      .star {
        font-size: 28rpx;
      }

      .score {
        font-size: 28rpx;
        color: #fbbf24;
        margin-left: 8rpx;
      }

      .orders {
        font-size: 24rpx;
        color: rgba(255, 255, 255, 0.8);
        margin-left: 16rpx;
      }
    }
  }
}

.info-section {
  background: #fff;
  padding: 24rpx 30rpx;
  margin-bottom: 24rpx;

  .info-row {
    display: flex;
    align-items: center;
    padding: 16rpx 0;

    .info-icon {
      font-size: 32rpx;
      margin-right: 16rpx;
    }

    .info-text {
      font-size: 28rpx;
      color: #666;
    }
  }
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #1a1a2e;
}

.price-section,
.services-section,
.comments-section {
  background: #fff;
  padding: 30rpx;
  margin-bottom: 24rpx;
}

.price-list {
  margin-top: 24rpx;

  .price-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 24rpx 0;
    border-bottom: 1rpx solid #f5f5f5;

    &:last-child {
      border-bottom: none;
    }

    .pile-info {
      .pile-type {
        font-size: 28rpx;
        font-weight: 600;
        color: #1a1a2e;
        display: block;
      }

      .pile-power {
        font-size: 24rpx;
        color: #999;
      }
    }

    .pile-price {
      text-align: right;

      .price-value {
        font-size: 32rpx;
        font-weight: bold;
        color: #ef4444;
        display: block;
      }

      .pile-status {
        font-size: 24rpx;
        color: #22c55e;

        &.busy {
          color: #f59e0b;
        }
      }
    }
  }
}

.services-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 24rpx;

  .service-tag {
    font-size: 24rpx;
    color: #666;
    background: #f5f7fa;
    padding: 12rpx 24rpx;
    border-radius: 8rpx;
  }
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;

  .more-btn {
    font-size: 26rpx;
    color: #999;
  }
}

.comment-list {
  margin-top: 24rpx;

  .comment-item {
    padding: 20rpx 0;
    border-bottom: 1rpx solid #f5f5f5;

    &:last-child {
      border-bottom: none;
    }

    .comment-header {
      display: flex;
      align-items: center;
      margin-bottom: 16rpx;

      .comment-avatar {
        width: 64rpx;
        height: 64rpx;
        border-radius: 50%;
        margin-right: 16rpx;
        background: #e5e7eb;
      }

      .comment-user {
        flex: 1;

        .user-name {
          font-size: 28rpx;
          font-weight: 600;
          color: #1a1a2e;
          display: block;
        }

        .comment-time {
          font-size: 24rpx;
          color: #999;
        }
      }

      .comment-rating {
        .star {
          font-size: 24rpx;
        }
      }
    }

    .comment-text {
      font-size: 26rpx;
      color: #666;
      line-height: 1.6;
    }
  }
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  padding: 20rpx 30rpx;
  background: #fff;
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.1);

  .nav-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 16rpx 40rpx;
    margin-right: 20rpx;

    .btn-icon {
      font-size: 32rpx;
    }

    text {
      font-size: 22rpx;
      color: #666;
    }
  }

  .charge-btn {
    flex: 1;
    height: 88rpx;
    background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%);
    border-radius: 44rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32rpx;
    font-weight: 600;
    color: #fff;
  }
}
</style>
