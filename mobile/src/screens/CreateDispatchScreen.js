import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, ActivityIndicator, Alert
} from 'react-native';
import { deviceAPI, dispatchAPI } from '../services/api';

const CreateDispatchScreen = ({ navigation }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [robots, setRobots] = useState([]);
  const [robotsLoading, setRobotsLoading] = useState(true);

  const [formData, setFormData] = useState({
    robotId: '',
    city: '北京',
    pickupAddress: '',
    destinationAddress: '',
    priority: 'normal',
    notes: ''
  });

  useEffect(() => {
    fetchRobots();
  }, []);

  const fetchRobots = async () => {
    try {
      const response = await deviceAPI.getAll({ type: 'mobile_robot', status: 'available' });
      setRobots(response.devices || []);
    } catch (err) {
      console.error('获取机器人失败:', err);
    } finally {
      setRobotsLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.robotId || !formData.destinationAddress) {
      setError('请填写必填项');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await dispatchAPI.createRequest({
        type: 'robot_relocation',
        robotId: formData.robotId,
        locations: {
          pickup: { address: formData.pickupAddress || `${formData.city}市`, city: formData.city },
          destination: { address: formData.destinationAddress, city: formData.city }
        },
        priority: formData.priority,
        notes: formData.notes
      });

      Alert.alert('成功', '调度任务已创建', [
        { text: '确定', onPress: () => navigation.goBack() }
      ]);
    } catch (err) {
      setError(err.response?.data?.message || '创建失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const selectedRobot = robots.find(r => r._id === formData.robotId);

  const cities = ['北京', '上海', '广州', '深圳', '成都', '大连', '沈阳', '重庆'];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        <View style={styles.stepIndicator}>
          <View style={[styles.step, step >= 1 && styles.stepActive]}>
            <Text style={[styles.stepText, step >= 1 && styles.stepTextActive]}>1</Text>
            <Text style={styles.stepLabel}>选择机器人</Text>
          </View>
          <View style={styles.stepLine} />
          <View style={[styles.step, step >= 2 && styles.stepActive]}>
            <Text style={[styles.stepText, step >= 2 && styles.stepTextActive]}>2</Text>
            <Text style={styles.stepLabel}>填写信息</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>选择机器人</Text>
        {robotsLoading ? (
          <ActivityIndicator style={styles.loader} color="#2563eb" />
        ) : robots.length > 0 ? (
          robots.map(robot => (
            <TouchableOpacity
              key={robot._id}
              style={[styles.robotCard, formData.robotId === robot._id && styles.robotCardSelected]}
              onPress={() => handleInputChange('robotId', robot._id)}
            >
              <Text style={styles.robotIcon}>🤖</Text>
              <View style={styles.robotInfo}>
                <Text style={styles.robotName}>{robot.name}</Text>
                <Text style={styles.robotLocation}>{robot.location?.address || '位置未知'}</Text>
              </View>
              <View style={styles.robotBattery}>
                <Text style={styles.batteryLevel}>{robot.battery?.currentLevel}%</Text>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <Text style={styles.noRobotText}>暂无可用机器人</Text>
        )}

        <Text style={styles.sectionTitle}>调度信息</Text>

        <Text style={styles.label}>目标城市 <Text style={styles.required}>*</Text></Text>
        <View style={styles.cityGrid}>
          {cities.map(city => (
            <TouchableOpacity
              key={city}
              style={[styles.cityButton, formData.city === city && styles.cityButtonActive]}
              onPress={() => handleInputChange('city', city)}
            >
              <Text style={[styles.cityText, formData.city === city && styles.cityTextActive]}>
                {city}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>当前位置 <Text style={styles.required}>*</Text></Text>
        <TextInput
          style={styles.input}
          placeholder="例如: 朝阳区某大厦停车场"
          value={formData.pickupAddress}
          onChangeText={v => handleInputChange('pickupAddress', v)}
        />

        <Text style={styles.label}>目标位置 <Text style={styles.required}>*</Text></Text>
        <TextInput
          style={styles.input}
          placeholder="例如: 海淀区某科技园"
          value={formData.destinationAddress}
          onChangeText={v => handleInputChange('destinationAddress', v)}
        />

        <Text style={styles.label}>优先级</Text>
        <View style={styles.priorityRow}>
          {['low', 'normal', 'high', 'urgent'].map(p => (
            <TouchableOpacity
              key={p}
              style={[styles.priorityButton, formData.priority === p && styles.priorityButtonActive]}
              onPress={() => handleInputChange('priority', p)}
            >
              <Text style={[styles.priorityText, formData.priority === p && styles.priorityTextActive]}>
                {p === 'low' ? '低' : p === 'normal' ? '普通' : p === 'high' ? '高' : '紧急'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>备注说明</Text>
        <TextInput
          style={[styles.input, { height: 80 }]}
          placeholder="可选: 添加调度相关的备注信息"
          value={formData.notes}
          onChangeText={v => handleInputChange('notes', v)}
          multiline
          textAlignVertical="top"
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>发起调度</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc'
  },
  form: {
    padding: 16
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24
  },
  step: {
    alignItems: 'center',
    flex: 1
  },
  stepActive: {},
  stepText: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#e2e8f0',
    textAlign: 'center',
    lineHeight: 28,
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b'
  },
  stepTextActive: {
    backgroundColor: '#2563eb',
    color: '#fff'
  },
  stepLabel: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4
  },
  stepLine: {
    flex: 0.3,
    height: 2,
    backgroundColor: '#e2e8f0'
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 12
  },
  loader: {
    paddingVertical: 24
  },
  robotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent'
  },
  robotCardSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff'
  },
  robotIcon: {
    fontSize: 28,
    marginRight: 12
  },
  robotInfo: {
    flex: 1
  },
  robotName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1e293b'
  },
  robotLocation: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2
  },
  robotBattery: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12
  },
  batteryLevel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#166534'
  },
  noRobotText: {
    textAlign: 'center',
    color: '#64748b',
    paddingVertical: 24
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginTop: 8
  },
  required: {
    color: '#ef4444'
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 8
  },
  cityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  cityButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
    borderRadius: 20,
    backgroundColor: '#fff'
  },
  cityButtonActive: {
    backgroundColor: '#2563eb'
  },
  cityText: {
    fontSize: 14,
    color: '#374151'
  },
  cityTextActive: {
    color: '#fff'
  },
  priorityRow: {
    flexDirection: 'row'
  },
  priorityButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#fff',
    marginRight: 4
  },
  priorityButtonActive: {
    backgroundColor: '#2563eb'
  },
  priorityText: {
    fontSize: 14,
    color: '#374151'
  },
  priorityTextActive: {
    color: '#fff'
  },
  error: {
    color: '#ef4444',
    fontSize: 14,
    marginBottom: 12
  },
  submitButton: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  }
});

export default CreateDispatchScreen;
