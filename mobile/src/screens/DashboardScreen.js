import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, ActivityIndicator
} from 'react-native';
import { deviceAPI, dispatchAPI } from '../services/api';

const DashboardScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deviceStats, setDeviceStats] = useState({});
  const [dispatchStats, setDispatchStats] = useState({});

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [deviceData, dispatchData] = await Promise.all([
        deviceAPI.getStats(),
        dispatchAPI.getStats()
      ]);
      setDeviceStats(deviceData);
      setDispatchStats(dispatchData);
    } catch (error) {
      console.error('获取数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  const stats = deviceStats.deviceCounts || {};
  const taskCounts = dispatchStats.taskCounts || {};

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>首页</Text>
        <Text style={styles.subtitle}>动电能源管理平台</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>设备统计</Text>
        <View style={styles.statsGrid}>
          <TouchableOpacity
            style={[styles.statCard, { borderLeftColor: '#3b82f6' }]}
            onPress={() => navigation.navigate('Devices')}
          >
            <Text style={styles.statValue}>{stats.mobile_robots || 0}</Text>
            <Text style={styles.statLabel}>移动机器人</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.statCard, { borderLeftColor: '#22c55e' }]}
            onPress={() => navigation.navigate('Devices')}
          >
            <Text style={styles.statValue}>{stats.home_storage || 0}</Text>
            <Text style={styles.statLabel}>家庭储能</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.statCard, { borderLeftColor: '#a855f7' }]}
            onPress={() => navigation.navigate('Devices')}
          >
            <Text style={styles.statValue}>{stats.commercial_storage || 0}</Text>
            <Text style={styles.statLabel}>工商业储能</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.statCard, { borderLeftColor: '#f97316' }]}
            onPress={() => navigation.navigate('Devices')}
          >
            <Text style={styles.statValue}>{stats.fixed_stations || 0}</Text>
            <Text style={styles.statLabel}>固定充电桩</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.totalText}>设备总数: {stats.total || 0}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>今日调度</Text>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { borderLeftColor: '#f59e0b' }]}>
            <Text style={styles.statValue}>{dispatchStats.todayStats?.requested || 0}</Text>
            <Text style={styles.statLabel}>待处理任务</Text>
          </View>
          <View style={[styles.statCard, { borderLeftColor: '#8b5cf6' }]}>
            <Text style={styles.statValue}>
              {(taskCounts.in_progress || 0) + (taskCounts.assigned || 0)}
            </Text>
            <Text style={styles.statLabel}>进行中</Text>
          </View>
          <View style={[styles.statCard, { borderLeftColor: '#10b981' }]}>
            <Text style={styles.statValue}>{dispatchStats.todayStats?.completed || 0}</Text>
            <Text style={styles.statLabel}>已完成</Text>
          </View>
          <View style={[styles.statCard, { borderLeftColor: '#06b6d4' }]}>
            <Text style={styles.statValue}>{dispatchStats.performance?.successRate || 0}%</Text>
            <Text style={styles.statLabel}>成功率</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>快捷操作</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Dispatch')}
          >
            <Text style={styles.actionIcon}>📦</Text>
            <Text style={styles.actionText}>发起调度</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Devices')}
          >
            <Text style={styles.actionIcon}>📱</Text>
            <Text style={styles.actionText}>设备管理</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Dispatch')}
          >
            <Text style={styles.actionIcon}>📋</Text>
            <Text style={styles.actionText}>任务列表</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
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
  header: {
    padding: 20,
    backgroundColor: '#2563eb'
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff'
  },
  subtitle: {
    fontSize: 14,
    color: '#93c5fd',
    marginTop: 4
  },
  section: {
    margin: 16,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 12
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
  statCard: {
    width: '48%',
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 4
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b'
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4
  },
  totalText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#64748b',
    marginTop: 8
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around'
  },
  actionButton: {
    alignItems: 'center',
    padding: 16
  },
  actionIcon: {
    fontSize: 28,
    marginBottom: 8
  },
  actionText: {
    fontSize: 12,
    color: '#374151'
  }
});

export default DashboardScreen;
