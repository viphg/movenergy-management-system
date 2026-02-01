// 简单的API测试脚本
const http = require('http');

const testAPITargets = [
    { path: '/', expected: '充电桩管理系统API正在运行' },
    { path: '/api/test/chargers', expected: 'charger' }
];

console.log('🔍 开始API稳定性测试...\n');

testAPITargets.forEach((target, index) => {
    const options = {
        hostname: 'localhost',
        port: 5000,
        path: target.path,
        method: 'GET'
    };

    const req = http.request(options, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
            data += chunk;
        });
        
        res.on('end', () => {
            if (res.statusCode === 200) {
                console.log(`✅ 测试 ${index + 1}: ${target.path}`);
                console.log(`   状态码: ${res.statusCode}`);
                console.log(`   响应长度: ${data.length} 字符`);
                
                if (data.includes(target.expected)) {
                    console.log(`   内容验证: ✓ 包含预期内容`);
                } else {
                    console.log(`   内容验证: ⚠ 内容可能不符合预期`);
                }
            } else {
                console.log(`❌ 测试 ${index + 1}: ${target.path}`);
                console.log(`   状态码: ${res.statusCode} (错误)`);
            }
            console.log('');
        });
    });

    req.on('error', (err) => {
        console.log(`❌ 测试 ${index + 1}: ${target.path}`);
        console.log(`   错误: ${err.message}`);
        console.log('');
    });

    req.setTimeout(5000, () => {
        req.destroy();
        console.log(`⏰ 测试 ${index + 1}: ${target.path} - 超时`);
        console.log('');
    });

    req.end();
});

// 测试前端连接
console.log('🌐 前端连接测试...');
setTimeout(() => {
    const frontEndOptions = {
        hostname: 'localhost',
        port: 3000,
        path: '/',
        method: 'GET'
    };

    const frontEndReq = http.request(frontEndOptions, (res) => {
        console.log(`✅ 前端服务: 状态码 ${res.statusCode}`);
        if (res.statusCode === 200) {
            console.log('   前端应用正常运行');
        }
    });

    frontEndReq.on('error', (err) => {
        console.log(`❌ 前端服务错误: ${err.message}`);
    });

    frontEndReq.setTimeout(3000, () => {
        frontEndReq.destroy();
        console.log('⏰ 前端连接超时（这是正常的，前端可能还在启动中）');
    });

    frontEndReq.end();
    
    setTimeout(() => {
        console.log('\n🎯 测试完成！');
        console.log('如果前端测试失败，请等待1-2分钟后重试');
    }, 2000);
}, 1000);