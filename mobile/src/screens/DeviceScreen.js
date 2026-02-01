import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, ActivityIndicator, TextInput
} from 'react-native';
import { deviceAPI } from '../services/api';

const DeviceIcon = ({ type }) => {
  const icons = {
    mobile_robot: '🤖',
    home_storage: '🏠',
    commercial_storage: '🏢',
    fixed_station: '🔌'
  };
  return <Text style={styles.deviceIcon}>{icons[type] || '📱'}</Text>;
};

const DeviceScreen = ({ navigation }) => {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [searchText, setSearchText] = useState('');

  const deviceTypes = [
    { key: 'all', label: '全部' },
    { key: 'mobile_robot', label: '移动机器人' },
    { key: 'home_storage', label: '家庭储能' },
    { key: 'commercial_storage', label: '工商业储能' },
    { key: 'fixed_station', label: '固定充电桩' }
  ];

  useEffect(() => {
    fetchDevices();
  }, [filterType]);

  const fetchDevices = async () => {
    try {
      const params = filterType !== 'all' ? { type: filterType } : {};
      const response = await deviceAPI.getAll(params);
      let data = response.devices || [];
      
      if (searchText) {
        const search = searchText.toLowerCase();
        data = data.filter(d => 
          d.name?.toLowerCase().includes(search) ||
          d.deviceId?.toLowerCase().includes(search)
        );
      }
      
      setDevices(data);
    } catch (error) {
      console.error('获取设备列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDevices();
    setRefreshing(false);
  };

  const getStatusBadge = (status) => {
    const badges = {
      available: { bg: '#dcfce7', text: '#166534', label: '可用' },
      busy: { bg: '#dbeafe', text: '#1e40af', label: '忙碌' },
      charging: { bg: '#fef9c3', text: '#854d0e', label: '充电中' },
      offline: { bg: '#fee2e2', text: '#991b1b', label: '离线' }
    };
    return badges[status] || { bg: '#f3f4f6', text: '#374151', label: status };
  };

  const getTypeLabel = (type) => {
    const labels = {
      mobile_robot: '移动机器人',
      home_storage: '家庭储能',
      commercial_storage: '工商业储能',
      fixed_station: '固定充电桩'
    };
    return labels[type] || type;
  };

  const renderDeviceItem = ({ item }) => {
    const status = getStatusBadge(item.status);
    return (
      <TouchableOpacity
        style={styles.deviceCard}
        onPress={() => navigation.navigate('DeviceDetail', { deviceId: item._id })}
      >
        <View style={styles.deviceHeader}>
          <View style={styles.deviceInfo}>
            <DeviceIcon type={item.type} />
            <View>
              <Text style={styles.deviceName}>{item.name}</Text>
              <Text style={styles.deviceType}>{getTypeLabel(item.type)}</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
            <Text style={[styles.statusText, { color: status.text }]}>{status.label}</Text>
          </View>
        </View>

        <View style={styles.deviceBody}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>位置:</Text>
            <Text style={styles.infoValue}>{item.location?.address || '未知'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>功率:</Text>
            <Text style={styles.infoValue}>{item.power?.current?.toFixed(1) || 0} / {item.power?.maxPower || 0} kW</Text>
          </View>
          {item.battery?.capacity > 0 && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>电量:</Text>
              <View style={styles.batteryRow}>
                <View style={styles.batteryBar}>
                  <View 
                    style={[
                      styles.batteryFill, 
                      { width: `${item.battery.currentLevel}%` }
                    ]} 
                  />
                </View>
                <Text style={styles.batteryText}>{item.battery.currentLevel}%</Text>
              </View>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="搜索设备名称、ID..."
          value={searchText}
          onChangeText={setSearchText}
          onBlur={fetchDevices}
        />
      </View>

      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {deviceTypes.map(type => (
            <TouchableOpacity
              key={type.key}
              style={[styles.filterButton, filterType === type.key && styles.filterActive]}
              onPress={() => setFilterType(type.key)}
            >
              <Text style={[styles.filterText, filterType === type.key && styles.filterTextActive]}>
                {type.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={devices}
        keyExtractor={item => item._id}
        renderItem={renderDeviceItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📱</Text>
            <Text style={styles.emptyText}>没有找到设备</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc'
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  searchContainer: {
    padding: 12,
    backgroundColor: '#fff'
  },
  searchInput: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14
  },
  filterContainer: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#fff'
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#f3f4f6'
  },
  filterActive: {
    backgroundColor: '#2563eb'
  },
  filterText: {
    fontSize: 14,
    color: '#64748b'
  },
  filterTextActive: {
    color: '#fff'
  },
  listContent: {
    padding: 12
  },
  deviceCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2
  },
  deviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  deviceIcon: {
    fontSize: 32,
    marginRight: 12
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b'
  },
  deviceType: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500'
  },
  deviceBody: {
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 12
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6
  },
  infoLabel: {
    fontSize: 13,
    color: '#64748b',
    width: 60
  },
  infoValue: {
    fontSize: 13,
    color: '#1e293b',
    flex: 1
  },
  batteryRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center'
  },
  batteryBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
    overflow: 'hidden'
  },
  batteryFill: {
    height: '100%',
    backgroundColor: '#22c55e',
    borderRadius: 3
  },
  batteryText: {
    fontSize: 12,
    color: '#1e293b',
    marginLeft: 8
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 48
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12
  },
  emptyText: {
    fontSize: 14,
    color: '#64748b'
  }
});

export default DeviceScreen;
