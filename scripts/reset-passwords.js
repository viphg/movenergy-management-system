/**
 * 密码重置脚本
 * 修复登录问题，重置用户密码
 */

const mongoose = require('mongoose');
require('dotenv').config();
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/charging_station';

async function resetPasswords() {
  try {
    console.log('🔄 正在连接数据库...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ 数据库连接成功\n');

    const User = require('../models/User');

    // 重置所有用户密码为 123456
    const users = await User.find();
    
    console.log(`📊 找到 ${users.length} 个用户\n`);

    for (const user of users) {
      const hashedPassword = await bcrypt.hash('123456', 12);
      user.password = hashedPassword;
      await user.save();
      console.log(`✅ 重置密码: ${user.username} (${user.role})`);
    }

    console.log('\n🎉 所有用户密码已重置为: 123456');
    console.log('\n📋 账户信息:');
    console.log('   管理员: admin / 123456');
    console.log('   普通用户: user / 123456');
    console.log('   测试用户: test / 123456\n');

  } catch (error) {
    console.error('❌ 密码重置失败:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('👋 数据库连接已关闭');
  }
}

resetPasswords();