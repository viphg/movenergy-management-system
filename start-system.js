const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 启动充电桩管理系统...');

// 启动后端服务器
const serverProcess = spawn('node', ['server.js'], {
  cwd: __dirname,
  stdio: 'inherit'
});

// 启动充电桩模拟器
const simulatorProcess = spawn('node', ['charger-simulator/simulator.js'], {
  cwd: __dirname,
  stdio: 'inherit'
});

// 处理退出信号
process.on('SIGINT', () => {
  console.log('\n正在关闭所有服务...');
  
  serverProcess.kill('SIGINT');
  simulatorProcess.kill('SIGINT');
  
  setTimeout(() => {
    console.log('所有服务已关闭');
    process.exit(0);
  }, 2000);
});

// 监听进程状态
serverProcess.on('close', (code) => {
  console.log(`后端服务器退出，代码: ${code}`);
  process.exit(code);
});

simulatorProcess.on('close', (code) => {
  console.log(`充电桩模拟器退出，代码: ${code}`);
  simulatorProcess.kill('SIGINT');
});

console.log('✅ 系统启动完成！');
console.log('📡 后端API: http://localhost:5000');
console.log('🔌 充电桩模拟器: 已连接');
console.log('⚡ 按 Ctrl+C 停止所有服务');