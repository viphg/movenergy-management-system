const EventEmitter = require('events');
const io = require('socket.io-client');

class ChargerSimulator extends EventEmitter {
  constructor(chargerId, name, location) {
    super();
    this.id = chargerId;
    this.name = name;
    this.location = location;
    this.status = 'available';
    this.power = 0;
    this.currentCharge = 0;
    this.maxPower = 50;
    this.socket = null;
    this.heartbeatInterval = null;
    this.chargingInterval = null;
    
    this.connectToServer();
  }

  connectToServer() {
    this.socket = io('http://localhost:5000');
    
    this.socket.on('connect', () => {
      console.log(`充电桩 ${this.name} 连接到服务器`);
      this.startHeartbeat();
    });

    this.socket.on('disconnect', () => {
      console.log(`充电桩 ${this.name} 与服务器断开连接`);
      this.stopHeartbeat();
    });

    this.socket.on('startCharging', (data) => {
      if (data.chargerId === this.id) {
        this.startCharging(data.userId);
      }
    });

    this.socket.on('stopCharging', (data) => {
      if (data.chargerId === this.id) {
        this.stopCharging();
      }
    });
  }

  startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      this.socket.emit('heartbeat', {
        chargerId: this.id,
        status: this.status,
        power: this.power,
        currentCharge: this.currentCharge,
        timestamp: new Date().toISOString()
      });
    }, 5000); // 每5秒发送一次心跳
  }

  stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  startCharging(userId) {
    if (this.status !== 'available') {
      console.log(`充电桩 ${this.name} 当前不可用`);
      return;
    }

    console.log(`充电桩 ${this.name} 开始为用户 ${userId} 充电`);
    this.status = 'charging';
    this.power = Math.random() * 20 + 30; // 30-50kW随机功率

    this.chargingInterval = setInterval(() => {
      this.currentCharge += (this.power / 60) * (Math.random() * 0.1 + 0.95); // 每分钟充电量
      
      // 模拟充电过程中的功率波动
      this.power = Math.max(25, Math.min(this.maxPower, this.power + (Math.random() - 0.5) * 5));
      
      // 发送充电状态更新
      this.socket.emit('chargingUpdate', {
        chargerId: this.id,
        userId: userId,
        power: this.power,
        currentCharge: this.currentCharge,
        status: this.status
      });

      // 模拟充电完成（达到80kWh时停止）
      if (this.currentCharge >= 80) {
        this.stopCharging();
      }
    }, 60000); // 每分钟更新一次
  }

  stopCharging() {
    if (this.status === 'charging') {
      console.log(`充电桩 ${this.name} 停止充电，总充电量: ${this.currentCharge.toFixed(2)} kWh`);
      
      if (this.chargingInterval) {
        clearInterval(this.chargingInterval);
        this.chargingInterval = null;
      }
      
      this.status = 'available';
      this.power = 0;
      
      this.socket.emit('chargingComplete', {
        chargerId: this.id,
        totalCharge: this.currentCharge
      });
    }
  }

  // 模拟故障
  simulateFailure() {
    console.log(`充电桩 ${this.name} 发生故障`);
    this.status = 'offline';
    this.power = 0;
    
    if (this.chargingInterval) {
      clearInterval(this.chargingInterval);
      this.chargingInterval = null;
    }
  }

  // 恢复故障
  recover() {
    console.log(`充电桩 ${this.name} 故障恢复`);
    this.status = 'available';
  }

  destroy() {
    this.stopHeartbeat();
    this.stopCharging();
    this.socket.disconnect();
  }
}

// 创建多个充电桩模拟器
const chargers = [
  new ChargerSimulator('charger_001', '充电桩 #001', 'A区-1楼停车场'),
  new ChargerSimulator('charger_002', '充电桩 #002', 'A区-1楼停车场'),
  new ChargerSimulator('charger_003', '充电桩 #003', 'B区-2楼停车场'),
  new ChargerSimulator('charger_004', '充电桩 #004', 'C区-室外停车场'),
  new ChargerSimulator('charger_005', '充电桩 #005', 'C区-室外停车场'),
];

// 模拟随机事件
setInterval(() => {
  const randomCharger = chargers[Math.floor(Math.random() * chargers.length)];
  const randomEvent = Math.random();

  if (randomEvent < 0.05) { // 5%概率发生故障
    randomCharger.simulateFailure();
  } else if (randomEvent < 0.08 && randomCharger.status === 'offline') { // 3%概率恢复
    randomCharger.recover();
  }
}, 30000); // 每30秒检查一次

// 优雅关闭
process.on('SIGINT', () => {
  console.log('正在关闭充电桩模拟器...');
  chargers.forEach(charger => charger.destroy());
  process.exit(0);
});

console.log('充电桩模拟器已启动');
console.log('模拟的充电桩:');
chargers.forEach(charger => {
  console.log(`- ${charger.name} (${charger.location}) - ID: ${charger.id}`);
});