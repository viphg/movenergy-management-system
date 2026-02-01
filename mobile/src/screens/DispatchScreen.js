import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, ActivityIndicator, TextInput
} from 'react-native';
import { dispatchAPI } from '../services/api';

const DispatchScreen = ({ navigation }) => {
  const [dispatches, setDispatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchText, setSearchText] = useState('');

  const statusFilters = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '等待中' },
    { key: 'in_progress', label: '进行中' },
    { key: 'completed', label: '已完成' }
  ];

  useEffect(() => {
    fetchDispatches();
  }, [filterStatus]);

  const fetchDispatches = async () => {
    try {
      const params = filterStatus !== 'all' ? { status: filterStatus } : {};
      const response = await dispatchAPI.getAll(params);
      let data = response.dispatches || [];
      
      if (searchText) {
        const search = searchText.toLowerCase();
        data = data.filter(d => 
          d.taskId?.toLowerCase().includes(search) ||
          d.user?.name?.toLowerCase().includes(search)
        );
      }
      
      setDispatches(data);
    } catch (error) {
      console.error('获取调度列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDispatches();
    setRefreshing(false);
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { bg: '#fef9c3', text: '#854d0e', label: '等待中' },
      assigned: { bg: '#dbeafe', text: '#1e40af', label: '已分配' },
      in_progress: { bg: '#f3e8ff', text: '#6b21a8', label: '进行中' },
      completed: { bg: '#dcfce7', text: '#166534', label: '已完成' },
      failed: { bg: '#fee2e2', text: '#991b1b', label: '失败' },
      cancelled: { bg: '#f3f4f6', text: '#374151', label: '已取消' }
    };
    return badges[status] || { bg: '#f3f4f6', text: '#374151', label: status };
  };

  const getPhaseLabel = (phase) => {
    const labels = {
      dispatching: '调度中',
      moving_to_pickup: '前往取车点',
      pickup: '取车中',
      moving_to_destination: '前往充电点',
      charging: '充电中',
      returning: '返回中',
      completed: '已完成'
    };
    return labels[phase] || phase;
  };

  const renderDispatchItem = ({ item }) => {
    const status = getStatusBadge(item.status);
    return (
      <TouchableOpacity
        style={styles.dispatchCard}
        onPress={() => navigation.navigate('DispatchDetail', { taskId: item._id })}
      >
        <View style={styles.dispatchHeader}>
          <View style={styles.taskInfo}>
            <Text style={styles.taskId}>{item.taskId}</Text>
            <Text style={styles.city}>{item.city}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
            <Text style={[styles.statusText, { color: status.text }]}>{status.label}</Text>
          </View>
        </View>

        <View style={styles.dispatchBody}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>用户:</Text>
            <Text style={styles.infoValue}>{item.user?.name || '-'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>车辆:</Text>
            <Text style={styles.infoValue}>{item.charging?.vehicleType || '-'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>电量:</Text>
            <Text style={styles.infoValue}>
              {item.charging?.currentLevel}% → {item.charging?.targetLevel}%
            </Text>
          </View>
          {item.tracking && (
            <View style={styles.progressRow}>
              <Text style={styles.progressLabel}>进度: {getPhaseLabel(item.tracking.currentPhase)}</Text>
              <View style={styles.progressBar}>
                <View 
                  style={[styles.progressFill, { width: `${item.tracking.progress || 0}%` }]} 
                />
              </View>
              <Text style={styles.progressText}>{Math.round(item.tracking.progress || 0)}%</Text>
            </View>
          )}
        </View>

        <View style={styles.dispatchFooter}>
          <Text style={styles.cost}>¥{item.charging?.actualCost || item.charging?.estimatedCost || 0}</Text>
          <Text style={styles.time}>{new Date(item.schedule?.requestedAt).toLocaleDateString()}</Text>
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
      <View style={styles.headerActions}>
        <TextInput
          style={styles.searchInput}
          placeholder="搜索任务ID、用户..."
          value={searchText}
          onChangeText={setSearchText}
          onBlur={fetchDispatches}
        />
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => navigation.navigate('CreateDispatch')}
        >
          <Text style={styles.createButtonText}>+ 发起调度</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {statusFilters.map(filter => (
            <TouchableOpacity
              key={filter.key}
              style={[styles.filterButton, filterStatus === filter.key && styles.filterActive]}
              onPress={() => setFilterStatus(filter.key)}
            >
              <Text style={[styles.filterText, filterStatus === filter.key && styles.filterTextActive]}>
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={dispatches}
        keyExtractor={item => item._id}
        renderItem={renderDispatchItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>没有找到调度任务</Text>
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
  headerActions: {
    padding: 12,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center'
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginRight: 12
  },
  createButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8
  },
  createButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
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
  dispatchCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2
  },
  dispatchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  taskInfo: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  taskId: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b'
  },
  city: {
    fontSize: 12,
    color: '#64748b',
    marginLeft: 8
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
  dispatchBody: {
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 12
  },
  infoRow: {
    flexDirection: 'row',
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
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8
  },
  progressLabel: {
    fontSize: 12,
    color: '#64748b',
    width: 100
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
    overflow: 'hidden',
    marginHorizontal: 8
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2563eb',
    borderRadius: 3
  },
  progressText: {
    fontSize: 12,
    color: '#1e293b',
    width: 40,
    textAlign: 'right'
  },
  dispatchFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9'
  },
  cost: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b'
  },
  time: {
    fontSize: 12,
    color: '#64748b'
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

export default DispatchScreen;
