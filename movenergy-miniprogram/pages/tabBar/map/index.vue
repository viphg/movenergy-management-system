<template>
  <view class="map-container">
    <map
      id="myMap"
      class="map-view"
      :latitude="latitude"
      :longitude="longitude"
      :markers="markers"
      :show-location="true"
      @markertap="onMarkerTap"
    ></map>

    <view class="search-bar">
      <view class="search-input" @click="searchStation">
        <text class="search-icon">🔍</text>
        <text>搜索充电站</text>
      </view>
      <view class="filter-btn" @click="showFilter = true">
        <text>筛选</text>
      </view>
    </view>

    <view class="station-panel" v-if="selectedStation" @click="goToStation">
      <view class="panel-header">
        <text class="station-name">{{ selectedStation.name }}</text>
        <text class="distance">{{ selectedStation.distance }}km</text>
      </view>
      <text class="station-address">{{ selectedStation.address }}</text>
      <view class="station-tags">
        <text class="tag" v-if="selectedStation.hasFast">快充</text>
        <text class="tag" v-if="selectedStation.hasSlow">慢充</text>
        <text class="tag" :class="{ available: selectedStation.available > 0 }">
          {{ selectedStation.available }}个空闲
        </text>
      </view>
      <view class="panel-footer">
        <view class="price-info">
          <text class="price">¥{{ selectedStation.price }}/kWh</text>
        </view>
        <view class="navigate-btn">
          导航
        </view>
      </view>
    </view>

    <view class="location-btn" @click="centerLocation">
      <text>📍</text>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const latitude = ref(31.2304);
const longitude = ref(121.4737);
const showFilter = ref(false);
const selectedStation = ref(null);

const markers = ref([
  {
    id: 1,
    latitude: 31.2304,
    longitude: 121.4737,
    iconPath: '/static/images/marker.png',
    width: 40,
    height: 40,
  },
  {
    id: 2,
    latitude: 31.2354,
    longitude: 121.4837,
    iconPath: '/static/images/marker.png',
    width: 40,
    height: 40,
  },
]);

const stationData = {
  1: {
    name: '浦东新区充电站',
    address: '浦东新区张江高科技园区',
    distance: 1.2,
    hasFast: true,
    hasSlow: true,
    available: 8,
    total: 20,
    price: 1.2,
  },
  2: {
    name: '静安寺充电中心',
    address: '静安区南京西路',
    distance: 3.5,
    hasFast: true,
    hasSlow: false,
    available: 3,
    total: 15,
    price: 1.5,
  },
};

onMounted(() => {
  getLocation();
});

function getLocation() {
  uni.getLocation({
    type: 'gcj02',
    success: (res) => {
      latitude.value = res.latitude;
      longitude.value = res.longitude;
    },
    fail: () => {
      uni.showToast({ title: '定位失败', icon: 'none' });
    },
  });
}

function onMarkerTap(e) {
  const markerId = e.detail.markerId;
  selectedStation.value = { id: markerId, ...stationData[markerId] };
}

function centerLocation() {
  getLocation();
}

function searchStation() {
  uni.showToast({ title: '搜索功能开发中', icon: 'none' });
}

function goToStation() {
  if (selectedStation.value) {
    uni.navigateTo({ url: `/pages/station/detail.vue?id=${selectedStation.value.id}` });
  }
}
</script>

<style lang="scss" scoped>
.map-container {
  height: 100vh;
  position: relative;
}

.map-view {
  width: 100%;
  height: 100%;
}

.search-bar {
  position: absolute;
  top: 40rpx;
  left: 30rpx;
  right: 30rpx;
  display: flex;
  gap: 20rpx;

  .search-input {
    flex: 1;
    display: flex;
    align-items: center;
    background: #fff;
    border-radius: 40rpx;
    padding: 20rpx 30rpx;
    box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);

    .search-icon {
      margin-right: 16rpx;
    }

    text {
      font-size: 28rpx;
      color: #999;
    }
  }

  .filter-btn {
    background: #fff;
    border-radius: 40rpx;
    padding: 20rpx 30rpx;
    box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);

    text {
      font-size: 28rpx;
      color: #1a1a2e;
    }
  }
}

.station-panel {
  position: absolute;
  bottom: 40rpx;
  left: 30rpx;
  right: 30rpx;
  background: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
  box-shadow: 0 -8rpx 40rpx rgba(0, 0, 0, 0.1);

  .panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12rpx;

    .station-name {
      font-size: 32rpx;
      font-weight: 600;
      color: #1a1a2e;
    }

    .distance {
      font-size: 26rpx;
      color: #22c55e;
    }
  }

  .station-address {
    font-size: 26rpx;
    color: #999;
    display: block;
    margin-bottom: 16rpx;
  }

  .station-tags {
    display: flex;
    gap: 12rpx;
    margin-bottom: 24rpx;

    .tag {
      font-size: 22rpx;
      padding: 6rpx 16rpx;
      border-radius: 8rpx;
      background: rgba(34, 197, 94, 0.1);
      color: #22c55e;

      &.available {
        background: rgba(59, 130, 246, 0.1);
        color: #3b82f6;
      }
    }
  }

  .panel-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 20rpx;
    border-top: 1rpx solid #f5f5f5;

    .price-info {
      .price {
        font-size: 32rpx;
        font-weight: bold;
        color: #ef4444;
      }
    }

    .navigate-btn {
      background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%);
      border-radius: 32rpx;
      padding: 16rpx 40rpx;
      font-size: 28rpx;
      color: #fff;
    }
  }
}

.location-btn {
  position: absolute;
  bottom: 200rpx;
  right: 30rpx;
  width: 80rpx;
  height: 80rpx;
  background: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.15);

  text {
    font-size: 40rpx;
  }
}
</style>
