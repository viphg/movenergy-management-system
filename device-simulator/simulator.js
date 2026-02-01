const EventEmitter = require('events');
const io = require('socket.io-client');

class DeviceSimulator extends EventEmitter {
  constructor(config) {
    super();
    this.config = config;
    this.socket = null;
    this.heartbeatInterval = null;
    this.movementInterval = null;
    this.statusUpdateInterval = null;
    
    // 初始化设备数据
    this.deviceData = this.initializeDeviceData();
    
    this.connectToServer();
  }

  initializeDeviceData() {
    const baseData = {
      deviceId: this.config.deviceId,
      name: this.config.name,
      type: this.config.type,
      status: 'available',
      location: { ...this.config.location },
      power: { current: 0, maxPower: this.config.maxPower || 50, voltage: 380, current: 0, frequency: 50, powerFactor: 0.95 },
      battery: { 
        currentLevel: this.config.initialBattery || 100, 
        capacity: this.config.batteryCapacity || 100, 
        temperature: 25, 
        cycleCount: 0, 
        health: 100 
      },
      connectivity: { signalStrength: 95, protocol: '4g' },
      lastUpdate: new Date()
    };

    // 根据设备类型添加特定属性
    switch (this.config.type) {
      case 'mobile_robot':
        baseData.robot = {
          speed: 5,
          range: 150,
          isMoving: false,
          destination: null,
          estimatedArrival: null,
          path: [],
          lastPositionUpdate: new Date()
        };
        break;
        
      case 'home_storage':
        baseData.storage = {
          totalCapacity: 13.5,  // 家用储能典型容量
          usableCapacity: 12.8,
          chargeRate: 5.0,
          dischargeRate: 5.0,
          efficiency: 95,
          dailyEnergyFlow: 0,
          peakShavingEnabled: true,
          backupEnabled: true
        };
        break;
        
      case 'commercial_storage':
        baseData.storage = {
          totalCapacity: 500,   // 工商业储能典型容量
          usableCapacity: 475,
          chargeRate: 100,
          dischargeRate: 100,
          efficiency: 97,
          dailyEnergyFlow: 0,
          peakShavingEnabled: true,
          backupEnabled: false
        };
        break;
    }

    return baseData;
  }

  connectToServer() {
    this.socket = io('http://localhost:5000');
    
    this.socket.on('connect', () => {
      console.log(`${this.config.name} 连接到服务器`);
      this.startHeartbeat();
      this.startStatusUpdates();
      
      if (this.config.type === 'mobile_robot') {
        this.startMovementSimulation();
      }
    });

    this.socket.on('disconnect', () => {
      console.log(`${this.config.name} 与服务器断开连接`);
      this.stopAllIntervals();
    });

    this.socket.on('control_command', (data) => {
      if (data.deviceId === this.config.deviceId) {
        this.handleControlCommand(data.command, data.parameters);
      }
    });

    this.socket.on('dispatch_request', (data) => {
      if (data.deviceId === this.config.deviceId) {
        this.handleDispatchRequest(data);
      }
    });
  }

  startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      this.socket.emit('device_heartbeat', {
        deviceId: this.config.deviceId,
        status: this.deviceData.status,
        timestamp: new Date(),
        ...this.deviceData
      });
    }, 5000);
  }

  startStatusUpdates() {
    this.statusUpdateInterval = setInterval(() => {
      this.updateDeviceStatus();
      this.socket.emit('device_status_update', this.deviceData);
    }, 10000);
  }

  startMovementSimulation() {
    this.movementInterval = setInterval(() => {
      if (this.deviceData.robot.isMoving) {
        this.simulateMovement();
      }
    }, 3000);
  }

  updateDeviceStatus() {
    // 更新电池状态
    if (Math.random() < 0.1) { // 10%概率电池变化
      this.deviceData.battery.currentLevel += (Math.random() - 0.5) * 2;
      this.deviceData.battery.currentLevel = Math.max(0, Math.min(100, this.deviceData.battery.currentLevel));
      this.deviceData.battery.temperature += (Math.random() - 0.5) * 1;
    }

    // 更新功率状态
    if (this.deviceData.status === 'charging') {
      this.deviceData.power.current = this.deviceData.power.maxPower * (0.8 + Math.random() * 0.2);
    } else if (this.deviceData.status === 'busy' && this.config.type === 'mobile_robot') {
      this.deviceData.power.current = 5 + Math.random() * 10; // 移动时的功耗
    } else {
      this.deviceData.power.current = 0;
    }

    // 更新信号强度
    this.deviceData.connectivity.signalStrength = 85 + Math.random() * 15;

    // 根据设备类型更新特定数据
    this.updateTypeSpecificData();
  }

  updateTypeSpecificData() {
    switch (this.config.type) {
      case 'home_storage':
        // 模拟家庭储能的充放电
        const hour = new Date().getHours();
        if (hour >= 22 || hour <= 6) { // 深夜充电
          this.deviceData.power.current = this.deviceData.storage.chargeRate * 0.8;
        } else if (hour >= 18 && hour <= 21) { // 晚间放电
          this.deviceData.power.current = -this.deviceData.storage.dischargeRate * 0.6;
        }
        break;

      case 'commercial_storage':
        // 模拟工商业储能的峰谷套利
        if (hour >= 10 && hour <= 15) { // 高峰放电
          this.deviceData.power.current = -this.deviceData.storage.dischargeRate * 0.8;
        } else if (hour >= 0 && hour <= 5) { // 深夜充电
          this.deviceData.power.current = this.deviceData.storage.chargeRate * 0.9;
        }
        break;
    }
  }

  simulateMovement() {
    if (this.deviceData.robot.destination) {
      // 模拟位置移动
      const currentLat = this.deviceData.location.coordinates[1];
      const currentLng = this.deviceData.location.coordinates[0];
      const destLat = this.deviceData.robot.destination.coordinates[1];
      const destLng = this.deviceData.robot.destination.coordinates[0];
      
      // 计算移动步长
      const stepSize = 0.0001; // 约等于11米
      const latStep = (destLat - currentLat) * stepSize;
      const lngStep = (destLng - currentLng) * stepSize;
      
      const newLat = currentLat + latStep;
      const newLng = currentLng + lngStep;
      
      this.deviceData.location.coordinates = [newLng, newLat];
      this.deviceData.robot.lastPositionUpdate = new Date();
      
      // 检查是否到达目的地
      const distance = Math.sqrt(Math.pow(destLat - newLat, 2) + Math.pow(destLng - newLng, 2));
      if (distance < 0.0005) { // 约55米
        this.arriveAtDestination();
      }
    }
  }

  arriveAtDestination() {
    this.deviceData.robot.isMoving = false;
    this.deviceData.robot.destination = null;
    this.deviceData.status = 'available';
    this.deviceData.location.address = this.deviceData.robot.destination?.address || this.config.location.address;
    
    console.log(`${this.config.name} 到达目的地`);
    this.socket.emit('robot_arrived', {
      deviceId: this.config.deviceId,
      location: this.deviceData.location
    });
  }

  handleControlCommand(command, parameters) {
    console.log(`${this.config.name} 收到控制命令: ${command}`, parameters);
    
    switch (command) {
      case 'dispatch':
        this.deviceData.robot.destination = parameters.destination;
        this.deviceData.robot.estimatedArrival = parameters.estimatedArrival;
        this.deviceData.robot.isMoving = true;
        this.deviceData.status = 'moving';
        break;
        
      case 'charge':
        this.deviceData.status = 'charging';
        break;
        
      case 'stop_charge':
        this.deviceData.status = 'available';
        break;
        
      case 'maintenance':
        this.deviceData.status = 'maintenance';
        break;
        
      case 'restart':
        this.deviceData.status = 'offline';
        setTimeout(() => {
          this.deviceData.status = 'available';
        }, 30000);
        break;
    }
    
    this.socket.emit('command_executed', {
      deviceId: this.config.deviceId,
      command,
      status: 'success'
    });
  }

  handleDispatchRequest(data) {
    console.log(`${this.config.name} 收到调度请求`, data);
    this.handleControlCommand('dispatch', {
      destination: data.destination,
      estimatedArrival: data.estimatedArrival
    });
  }

  stopAllIntervals() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
    if (this.movementInterval) {
      clearInterval(this.movementInterval);
      this.movementInterval = null;
    }
    if (this.statusUpdateInterval) {
      clearInterval(this.statusUpdateInterval);
      this.statusUpdateInterval = null;
    }
  }

  destroy() {
    this.stopAllIntervals();
    this.socket.disconnect();
  }
}

// 创建多种类型的设备模拟器
const devices = [
  // 移动充电机器人
  {
    deviceId: 'ROBOT_001',
    name: '移动充电机器人 #001',
    type: 'mobile_robot',
    maxPower: 60,
    batteryCapacity: 100,
    initialBattery: 85,
    location: {
      address: '北京市朝阳区科技园A区',
      coordinates: [116.4830, 39.9042], // 北京坐标
      zone: 'A区',
      floor: '1楼'
    }
  },
  {
    deviceId: 'ROBOT_002', 
    name: '移动充电机器人 #002',
    type: 'mobile_robot',
    maxPower: 50,
    batteryCapacity: 80,
    initialBattery: 92,
    location: {
      address: '北京市朝阳区科技园B区',
      coordinates: [116.4850, 39.9062],
      zone: 'B区',
      floor: '2楼'
    }
  },
  {
    deviceId: 'ROBOT_003',
    name: '移动充电机器人 #003', 
    type: 'mobile_robot',
    maxPower: 70,
    batteryCapacity: 120,
    initialBattery: 78,
    location: {
      address: '北京市朝阳区科技园C区',
      coordinates: [116.4870, 39.9082],
      zone: 'C区',
      floor: '室外停车场'
    }
  },
  
  // 家庭户用储能
  {
    deviceId: 'HOME_001',
    name: '家庭储能系统 #001',
    type: 'home_storage',
    maxPower: 10,
    batteryCapacity: 13.5,
    initialBattery: 65,
    location: {
      address: '北京市海淀区某某小区1号楼',
      coordinates: [116.3080, 39.9942],
      zone: '居民区',
      floor: '地下车库'
    }
  },
  {
    deviceId: 'HOME_002',
    name: '家庭储能系统 #002',
    type: 'home_storage', 
    maxPower: 8,
    batteryCapacity: 10,
    initialBattery: 80,
    location: {
      address: '北京市海淀区某某小区2号楼',
      coordinates: [116.3100, 39.9962],
      zone: '居民区',
      floor: '地下车库'
    }
  },
  
  // 工商业储能
  {
    deviceId: 'COMMERCIAL_001',
    name: '工商业储能系统 #001',
    type: 'commercial_storage',
    maxPower: 500,
    batteryCapacity: 2000,
    initialBattery: 70,
    location: {
      address: '北京市朝阳区某某工业园区',
      coordinates: [116.4900, 39.9100],
      zone: '工业园区',
      floor: '设备房'
    }
  },
  
  // 传统固定充电桩（保留部分）
  {
    deviceId: 'STATION_001',
    name: '固定充电桩 #001',
    type: 'fixed_station',
    maxPower: 120,
    batteryCapacity: 0,
    initialBattery: 100,
    location: {
      address: '北京市朝阳区科技园主楼',
      coordinates: [116.4830, 39.9042],
      zone: 'A区',
      floor: '1楼停车场'
    }
  }
];

// 创建设备模拟器实例
const simulators = devices.map(config => new DeviceSimulator(config));

// 模拟随机事件
setInterval(() => {
  const randomSimulator = simulators[Math.floor(Math.random() * simulators.length)];
  const randomEvent = Math.random();

  if (randomEvent < 0.05) { // 5%概率发生故障
    randomSimulator.deviceData.status = 'error';
    console.log(`设备 ${randomSimulator.config.name} 发生故障`);
  } else if (randomEvent < 0.08) { // 3%概率恢复
    if (randomSimulator.deviceData.status === 'error') {
      randomSimulator.deviceData.status = 'available';
      console.log(`设备 ${randomSimulator.config.name} 故障恢复`);
    }
  } else if (randomEvent < 0.15) { // 7%概率收到调度请求
    if (randomSimulator.config.type === 'mobile_robot' && 
        randomSimulator.deviceData.status === 'available') {
      randomSimulator.handleDispatchRequest({
        destination: {
          address: '随机目的地',
          coordinates: [
            116.4830 + (Math.random() - 0.5) * 0.01,
            39.9042 + (Math.random() - 0.5) * 0.01
          ]
        },
        estimatedArrival: new Date(Date.now() + 30 * 60 * 1000)
      });
    }
  }
}, 30000);

// 优雅关闭
process.on('SIGINT', () => {
  console.log('正在关闭所有设备模拟器...');
  simulators.forEach(simulator => simulator.destroy());
  process.exit(0);
});

console.log('🤖 多类型设备模拟器已启动');
console.log('📊 设备列表:');
devices.forEach(device => {
  const icon = {
    mobile_robot: '🤖',
    home_storage: '🏠',
    commercial_storage: '🏢', 
    fixed_station: '🔌'
  };
  console.log(`  ${icon[device.type]} ${device.name} (${device.type}) - ID: ${device.deviceId}`);
});
console.log('📍 支持的设备类型: 移动机器人、家庭储能、工商业储能、固定充电桩');
console.log('⚡ 所有设备已连接到服务器');