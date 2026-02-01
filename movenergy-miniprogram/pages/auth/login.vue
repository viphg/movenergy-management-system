<template>
  <view class="login-container">
    <view class="logo-section">
      <image class="logo" src="/static/images/logo.png" mode="aspectFit" />
      <text class="app-name">MOVENERGY</text>
      <text class="app-slogan">智能能源，绿色出行</text>
    </view>

    <view class="form-section">
      <view class="input-group">
        <text class="input-label">手机号</text>
        <input
          class="input-field"
          type="number"
          v-model="phone"
          placeholder="请输入手机号"
          maxlength="11"
        />
      </view>

      <view class="input-group" v-if="loginType === 'password'">
        <text class="input-label">密码</text>
        <input
          class="input-field"
          :password="!showPassword"
          v-model="password"
          placeholder="请输入密码"
        />
        <text class="toggle-pwd" @click="showPassword = !showPassword">
          {{ showPassword ? '隐藏' : '显示' }}
        </text>
      </view>

      <view class="input-group" v-else>
        <text class="input-label">验证码</text>
        <input
          class="input-field"
          type="number"
          v-model="code"
          placeholder="请输入验证码"
          maxlength="6"
        />
        <text
          class="get-code"
          :class="{ disabled: counting || !phoneValid }"
          @click="getVerificationCode"
        >
          {{ counting ? `${countdown}s` : '获取验证码' }}
        </text>
      </view>

      <view class="login-btn" @click="handleLogin" :class="{ disabled: !canLogin }">
        登录
      </view>

      <view class="switch-login-type" @click="switchLoginType">
        {{ loginType === 'password' ? '验证码登录' : '密码登录' }}
      </view>

      <view class="wechat-login" @click="wechatLogin" v-if="false">
        <image class="wechat-icon" src="/static/images/wechat.png" />
        <text>微信一键登录</text>
      </view>
    </view>

    <view class="agreement-section">
      <text class="agreement-text">
        登录即表示同意
        <text class="link">《用户协议》</text>
        和
        <text class="link">《隐私政策》</text>
      </text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { loginByPhone, getPhoneCode } from '../../utils/auth';
import { useUserStore } from '../../store/user';

const phone = ref('');
const password = ref('');
const code = ref('');
const loginType = ref('code');
const showPassword = ref(false);
const counting = ref(false);
const countdown = ref(60);

const phoneValid = computed(() => /^1[3-9]\d{9}$/.test(phone.value));
const canLogin = computed(() => {
  if (loginType.value === 'password') {
    return phoneValid.value && password.value.length >= 6;
  }
  return phoneValid.value && code.value.length >= 4;
});

function switchLoginType() {
  loginType.value = loginType.value === 'password' ? 'code' : 'password';
  password.value = '';
  code.value = '';
}

async function getVerificationCode() {
  if (counting.value || !phoneValid.value) return;
  
  try {
    await getPhoneCode(phone.value);
    counting.value = true;
    const timer = setInterval(() => {
      countdown.value--;
      if (countdown.value <= 0) {
        clearInterval(timer);
        counting.value = false;
        countdown.value = 60;
      }
    }, 1000);
  } catch (error) {
    uni.showToast({ title: error.message || '发送失败', icon: 'none' });
  }
}

async function handleLogin() {
  if (!canLogin.value) return;

  try {
    uni.showLoading({ title: '登录中...' });
    const result = await loginByPhone({
      phone: phone.value,
      code: code.value,
      password: password.value || undefined,
    });

    const userStore = useUserStore();
    userStore.setUser(result.user);
    
    uni.setStorageSync('auth_token', result.token);
    uni.setStorageSync('user_id', result.user.id);
    
    uni.hideLoading();
    uni.showToast({ title: '登录成功', icon: 'success' });
    
    setTimeout(() => {
      uni.reLaunch({ url: '/pages/tabBar/home/index.vue' });
    }, 1000);
  } catch (error) {
    uni.hideLoading();
    uni.showToast({ title: error.message || '登录失败', icon: 'none' });
  }
}

async function wechatLogin() {
  try {
    uni.showLoading({ title: '登录中...' });
    const { loginByWechat, getWechatCode } = await import('../../utils/auth');
    const wechatCode = await getWechatCode();
    const result = await loginByWechat(wechatCode);
    
    const userStore = useUserStore();
    userStore.setUser(result.user);
    uni.setStorageSync('auth_token', result.token);
    
    uni.hideLoading();
    uni.reLaunch({ url: '/pages/tabBar/home/index.vue' });
  } catch (error) {
    uni.hideLoading();
    uni.showToast({ title: '微信登录失败', icon: 'none' });
  }
}
</script>

<style lang="scss" scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%);
  display: flex;
  flex-direction: column;
  padding: 120rpx 60rpx 80rpx;
}

.logo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 80rpx;

  .logo {
    width: 160rpx;
    height: 160rpx;
    margin-bottom: 30rpx;
  }

  .app-name {
    font-size: 56rpx;
    font-weight: bold;
    color: #fff;
    letter-spacing: 8rpx;
    margin-bottom: 16rpx;
  }

  .app-slogan {
    font-size: 28rpx;
    color: rgba(255, 255, 255, 0.6);
  }
}

.form-section {
  flex: 1;

  .input-group {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 24rpx;
    padding: 32rpx;
    margin-bottom: 32rpx;
    display: flex;
    align-items: center;

    .input-label {
      font-size: 28rpx;
      color: rgba(255, 255, 255, 0.8);
      width: 140rpx;
      flex-shrink: 0;
    }

    .input-field {
      flex: 1;
      font-size: 30rpx;
      color: #fff;
      height: 48rpx;
    }

    .toggle-pwd,
    .get-code {
      font-size: 26rpx;
      color: #4ade80;
      padding: 10rpx 20rpx;
    }

    .get-code.disabled {
      color: rgba(255, 255, 255, 0.3);
    }
  }

  .login-btn {
    background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%);
    border-radius: 48rpx;
    height: 96rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 34rpx;
    font-weight: 600;
    color: #fff;
    margin-top: 48rpx;
    box-shadow: 0 8rpx 32rpx rgba(74, 222, 128, 0.3);

    &.disabled {
      opacity: 0.5;
    }
  }

  .switch-login-type {
    text-align: center;
    font-size: 28rpx;
    color: rgba(255, 255, 255, 0.6);
    margin-top: 32rpx;
  }

  .wechat-login {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 60rpx;
    padding: 24rpx;
    border: 1rpx solid rgba(255, 255, 255, 0.2);
    border-radius: 48rpx;

    .wechat-icon {
      width: 48rpx;
      height: 48rpx;
      margin-right: 16rpx;
    }

    text {
      font-size: 28rpx;
      color: #fff;
    }
  }
}

.agreement-section {
  text-align: center;
  margin-top: 40rpx;

  .agreement-text {
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.5);

    .link {
      color: #4ade80;
    }
  }
}
</style>
