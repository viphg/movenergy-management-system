<template>
  <view class="user-management-container">
    <view class="header">
      <text class="back-btn" @click="goBack">‹</text>
      <text class="header-title">用户管理</text>
      <view class="header-actions">
        <text class="search-btn" @click="toggleSearch">🔍</text>
        <text class="add-btn" @click="showAddModal = true">+</text>
      </view>
    </view>

    <view class="stats-bar">
      <view class="stat-item">
        <text class="stat-value">{{ stats.totalUsers }}</text>
        <text class="stat-label">总用户</text>
      </view>
      <view class="stat-item">
        <text class="stat-value">{{ stats.newUsersToday }}</text>
        <text class="stat-label">今日新增</text>
      </view>
      <view class="stat-item">
        <text class="stat-value">{{ stats.activeUsers }}</text>
        <text class="stat-label">活跃用户</text>
      </view>
      <view class="stat-item">
        <text class="stat-value">{{ stats.activeRate }}%</text>
        <text class="stat-label">活跃率</text>
      </view>
    </view>

    <view class="filter-bar" v-if="showSearch">
      <view class="search-box">
        <input 
          class="search-input" 
          v-model="searchKeyword" 
          placeholder="搜索用户名/邮箱/手机号"
          @confirm="handleSearch"
        />
        <text class="clear-btn" v-if="searchKeyword" @click="clearSearch">✕</text>
      </view>
      <view class="filter-row">
        <picker :range="roleOptions" @change="onRoleChange">
          <view class="filter-item">
            <text>{{ roleFilter || '全部角色' }}</text>
            <text class="arrow">▼</text>
          </view>
        </picker>
        <picker :range="membershipOptions" @change="onMembershipChange">
          <view class="filter-item">
            <text>{{ membershipFilter || '全部会员' }}</text>
            <text class="arrow">▼</text>
          </view>
        </picker>
      </view>
    </view>

    <scroll-view class="user-list" scroll-y @scrolltolower="loadMore">
      <view 
        class="user-card" 
        v-for="user in userList" 
        :key="user.id"
        @click="viewUserDetail(user)"
      >
        <view class="user-avatar">
          <image :src="user.avatar || '/static/images/default-avatar.png'" mode="aspectFill" />
        </view>
        <view class="user-info">
          <view class="user-header">
            <text class="user-name">{{ user.username }}</text>
            <text class="user-role" :class="user.role">{{ user.role }}</text>
          </view>
          <text class="user-contact">{{ user.phone }}</text>
          <view class="user-meta">
            <text class="meta-item">余额: ¥{{ user.balance.toFixed(2) }}</text>
            <text class="meta-item">积分: {{ user.credit }}</text>
            <text class="meta-item member" :class="user.membership.level">
              {{ membershipLabels[user.membership.level] || '普通' }}
            </text>
          </view>
          <text class="user-time">注册时间: {{ formatDate(user.createdAt) }}</text>
        </view>
        <view class="user-actions">
          <view class="action-btn edit" @click.stop="editUser(user)">
            编辑
          </view>
          <view 
            class="action-btn" 
            :class="user.isActive === false ? 'enable' : 'disable'"
            @click.stop="toggleUserStatus(user)"
          >
            {{ user.isActive === false ? '启用' : '禁用' }}
          </view>
        </view>
      </view>

      <view class="loading-tip" v-if="loading">
        <text>加载中...</text>
      </view>
      <view class="empty-tip" v-if="!loading && userList.length === 0">
        <text>暂无用户</text>
      </view>
      <view class="end-tip" v-if="!loading && hasMore === false && userList.length > 0">
        <text>没有更多了</text>
      </view>
    </scroll-view>

    <view class="add-modal" v-if="showAddModal" @click.self="showAddModal = false">
      <view class="modal-content">
        <view class="modal-header">
          <text class="modal-title">添加用户</text>
          <text class="modal-close" @click="showAddModal = false">✕</text>
        </view>
        <view class="modal-body">
          <view class="form-item">
            <text class="form-label">用户名</text>
            <input class="form-input" v-model="newUser.username" placeholder="请输入用户名" />
          </view>
          <view class="form-item">
            <text class="form-label">手机号</text>
            <input class="form-input" type="number" v-model="newUser.phone" placeholder="请输入手机号" />
          </view>
          <view class="form-item">
            <text class="form-label">邮箱</text>
            <input class="form-input" v-model="newUser.email" placeholder="请输入邮箱" />
          </view>
          <view class="form-item">
            <text class="form-label">密码</text>
            <input class="form-input" :password="!showNewPwd" v-model="newUser.password" placeholder="请输入密码" />
            <text class="toggle-pwd" @click="showNewPwd = !showNewPwd">{{ showNewPwd ? '隐藏' : '显示' }}</text>
          </view>
          <view class="form-item">
            <text class="form-label">角色</text>
            <picker :range="roleOptions" @change="onNewRoleChange">
              <view class="picker-value">
                <text>{{ newUser.role || '请选择' }}</text>
                <text class="arrow">▼</text>
              </view>
            </picker>
          </view>
        </view>
        <view class="modal-footer">
          <view class="btn cancel" @click="showAddModal = false">取消</view>
          <view class="btn confirm" @click="createUser">确定</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, post, del, put } from '../../../utils/request';

const searchKeyword = ref('');
const roleFilter = ref('');
const membershipFilter = ref('');
const showSearch = ref(false);
const showAddModal = ref(false);
const showNewPwd = ref(false);
const loading = ref(false);
const hasMore = ref(true);
const page = ref(1);
const limit = 20;

const stats = reactive({
  totalUsers: 0,
  newUsersToday: 0,
  activeUsers: 0,
  activeRate: 0
});

const userList = ref([]);

const roleOptions = ['user', 'admin'];
const membershipOptions = ['bronze', 'silver', 'gold', 'platinum', 'diamond'];
const membershipLabels = {
  bronze: '青铜',
  silver: '白银',
  gold: '黄金',
  platinum: '铂金',
  diamond: '钻石'
};

const newUser = reactive({
  username: '',
  phone: '',
  email: '',
  password: '',
  role: 'user'
});

onMounted(() => {
  fetchUserStats();
  fetchUserList();
});

async function fetchUserStats() {
  try {
    const res = await get('/admin/users/stats');
    if (res.success) {
      Object.assign(stats, res.data.overview);
    }
  } catch (error) {
    console.error('Failed to fetch stats:', error);
  }
}

async function fetchUserList(isLoadMore = false) {
  if (loading.value) return;
  loading.value = true;

  try {
    const params = {
      page: page.value,
      limit,
      keyword: searchKeyword.value,
      role: roleFilter.value,
      membership: membershipFilter.value
    };

    const res = await get('/admin/users', params);
    
    if (res.success) {
      if (isLoadMore) {
        userList.value = [...userList.value, ...res.data.users];
      } else {
        userList.value = res.data.users;
        page.value = 1;
      }
      hasMore.value = res.data.users.length >= limit;
    }
  } catch (error) {
    uni.showToast({ title: '加载失败', icon: 'none' });
  } finally {
    loading.value = false;
  }
}

function loadMore() {
  if (hasMore.value) {
    page.value++;
    fetchUserList(true);
  }
}

function toggleSearch() {
  showSearch.value = !showSearch.value;
}

function handleSearch() {
  page.value = 1;
  fetchUserList();
}

function clearSearch() {
  searchKeyword.value = '';
  page.value = 1;
  fetchUserList();
}

function onRoleChange(e) {
  roleFilter.value = roleOptions[e.detail.value] || '';
  page.value = 1;
  fetchUserList();
}

function onMembershipChange(e) {
  membershipFilter.value = membershipOptions[e.detail.value] || '';
  page.value = 1;
  fetchUserList();
}

function onNewRoleChange(e) {
  newUser.role = roleOptions[e.detail.value];
}

function goBack() {
  uni.navigateBack();
}

function viewUserDetail(user) {
  uni.navigateTo({ url: `/pages/admin/user-detail?id=${user.id}` });
}

function editUser(user) {
  uni.showToast({ title: '编辑功能开发中', icon: 'none' });
}

async function toggleUserStatus(user) {
  const action = user.isActive === false ? '启用' : '禁用';
  
  uni.showModal({
    title: '确认操作',
    content: `确定要${action}该用户吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          const res = await put(`/admin/users/${user.id}/status`);
          if (res.success) {
            uni.showToast({ title: '操作成功', icon: 'success' });
            fetchUserStats();
            fetchUserList();
          }
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' });
        }
      }
    }
  });
}

async function createUser() {
  if (!newUser.username || !newUser.phone || !newUser.password) {
    uni.showToast({ title: '请填写完整信息', icon: 'none' });
    return;
  }

  try {
    const res = await post('/admin/users', newUser);
    if (res.success) {
      uni.showToast({ title: '创建成功', icon: 'success' });
      showAddModal.value = false;
      Object.assign(newUser, { username: '', phone: '', email: '', password: '', role: 'user' });
      fetchUserStats();
      fetchUserList();
    }
  } catch (error) {
    uni.showToast({ title: error.message || '创建失败', icon: 'none' });
  }
}

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
</script>

<style lang="scss" scoped>
.user-management-container {
  min-height: 100vh;
  background: #f1f5f9;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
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
  }

  .header-actions {
    display: flex;
    gap: 24rpx;

    .search-btn,
    .add-btn {
      font-size: 36rpx;
      color: #fff;
    }
  }
}

.stats-bar {
  display: flex;
  background: #fff;
  padding: 30rpx 0;
  margin-bottom: 2rpx;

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

.filter-bar {
  background: #fff;
  padding: 20rpx 30rpx;
  margin-bottom: 2rpx;

  .search-box {
    display: flex;
    align-items: center;
    background: #f1f5f9;
    border-radius: 12rpx;
    padding: 16rpx 24rpx;
    margin-bottom: 20rpx;

    .search-input {
      flex: 1;
      font-size: 28rpx;
    }

    .clear-btn {
      font-size: 28rpx;
      color: #94a3b8;
      padding: 10rpx;
    }
  }

  .filter-row {
    display: flex;
    gap: 20rpx;

    .filter-item {
      display: flex;
      align-items: center;
      padding: 12rpx 24rpx;
      background: #f1f5f9;
      border-radius: 8rpx;
      font-size: 26rpx;
      color: #64748b;

      .arrow {
        font-size: 20rpx;
        margin-left: 8rpx;
      }
    }
  }
}

.user-list {
  padding: 20rpx 30rpx;
  height: calc(100vh - 300rpx);
}

.user-card {
  display: flex;
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;

  .user-avatar {
    width: 100rpx;
    height: 100rpx;
    border-radius: 50%;
    margin-right: 20rpx;
    overflow: hidden;

    image {
      width: 100%;
      height: 100%;
    }
  }

  .user-info {
    flex: 1;

    .user-header {
      display: flex;
      align-items: center;
      margin-bottom: 8rpx;

      .user-name {
        font-size: 30rpx;
        font-weight: 600;
        color: #1e293b;
        margin-right: 16rpx;
      }

      .user-role {
        font-size: 20rpx;
        padding: 4rpx 12rpx;
        border-radius: 6rpx;

        &.admin {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
        }

        &.user {
          background: rgba(34, 197, 94, 0.1);
          color: #22c55e;
        }
      }
    }

    .user-contact {
      font-size: 26rpx;
      color: #64748b;
      display: block;
      margin-bottom: 12rpx;
    }

    .user-meta {
      display: flex;
      gap: 20rpx;
      margin-bottom: 8rpx;

      .meta-item {
        font-size: 24rpx;
        color: #94a3b8;

        &.member {
          padding: 4rpx 12rpx;
          border-radius: 6rpx;
          background: rgba(245, 158, 11, 0.1);
          color: #f59e0b;
        }
      }
    }

    .user-time {
      font-size: 22rpx;
      color: #cbd5e1;
    }
  }

  .user-actions {
    display: flex;
    flex-direction: column;
    gap: 12rpx;

    .action-btn {
      padding: 12rpx 24rpx;
      border-radius: 8rpx;
      font-size: 24rpx;
      text-align: center;

      &.edit {
        background: #f1f5f9;
        color: #64748b;
      }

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
}

.loading-tip,
.empty-tip,
.end-tip {
  text-align: center;
  padding: 40rpx;
  font-size: 26rpx;
  color: #94a3b8;
}

.add-modal {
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

      .form-item {
        margin-bottom: 24rpx;

        .form-label {
          font-size: 26rpx;
          color: #64748b;
          display: block;
          margin-bottom: 12rpx;
        }

        .form-input {
          height: 80rpx;
          background: #f1f5f9;
          border-radius: 12rpx;
          padding: 0 24rpx;
          font-size: 28rpx;
        }

        .toggle-pwd {
          font-size: 26rpx;
          color: #64748b;
          padding: 16rpx;
        }

        .picker-value {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 80rpx;
          background: #f1f5f9;
          border-radius: 12rpx;
          padding: 0 24rpx;

          .arrow {
            font-size: 20rpx;
            color: #94a3b8;
          }
        }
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
