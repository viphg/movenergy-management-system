import React, { useEffect, useRef, useState } from 'react';

const DeviceMap = ({ devices = [], selectedDevice, onDeviceSelect, height = '400px' }) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const initializedRef = useRef(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState(null);

  const defaultCenter = [39.9042, 116.4074];

  useEffect(() => {
    let map = null;
    let leaflet = null;

    const initMap = async () => {
      try {
        if (!mapContainerRef.current) return;
        
        // 检查是否已经初始化
        if (initializedRef.current && mapRef.current) {
          setIsLoaded(true);
          return;
        }

        // 动态加载 Leaflet
        leaflet = await import('leaflet');
        await import('leaflet/dist/leaflet.css');

        // 清除容器内容
        mapContainerRef.current.innerHTML = '';

        // 检查容器是否已经有地图实例
        if (mapContainerRef.current._leaflet_id) {
          delete mapContainerRef.current._leaflet_id;
        }

        // 创建新地图
        map = leaflet.map(mapContainerRef.current, {
          center: defaultCenter,
          zoom: 11,
          zoomControl: true
        });

        // 使用高德地图（国内服务器，响应更快）
        leaflet.tileLayer('https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}&key=68bdc82c771b5827d15894bffa9afeb6', {
          subdomains: '1234',
          attribution: '&copy; <a href="https://www.amap.com/">高德地图</a>'
        }).addTo(map);

        mapRef.current = map;
        initializedRef.current = true;
        setIsLoaded(true);

      } catch (err) {
        console.error('地图初始化失败:', err);
        setError('地图加载失败');
        setIsLoaded(true);
      }
    };

    initMap();

    return () => {
      // 清理函数
      if (mapRef.current) {
        try {
          mapRef.current.remove();
          mapRef.current = null;
          initializedRef.current = false;
        } catch (e) {
          // 忽略清理错误
        }
      }
    };
  }, []);

  // 添加设备标记
  useEffect(() => {
    if (!mapRef.current || !isLoaded || !devices || devices.length === 0) return;

    const L = window.L;
    if (!L) return;

    // 清除现有标记
    try {
      mapRef.current.eachLayer((layer) => {
        if (layer instanceof L.Marker) {
          mapRef.current.removeLayer(layer);
        }
      });
    } catch (e) {
      console.warn('清除标记时出错:', e);
    }

    const validDevices = devices.filter(d => 
      d.location && 
      d.location.coordinates && 
      Array.isArray(d.location.coordinates) && 
      d.location.coordinates.length === 2
    );

    if (validDevices.length === 0) return;

    const markers = [];

    const colors = {
      available: '#10B981',
      busy: '#3B82F6',
      charging: '#F59E0B',
      discharging: '#F97316',
      offline: '#EF4444',
      moving: '#8B5CF6'
    };

    const typeIcons = {
      mobile_robot: '🤖',
      home_storage: '🏠',
      commercial_storage: '🏢',
      fixed_station: '🔌'
    };

    const statusLabels = {
      available: '可用',
      busy: '忙碌',
      moving: '移动中',
      charging: '充电中',
      discharging: '放电中',
      offline: '离线'
    };

    validDevices.forEach(device => {
      const lat = device.location.coordinates[1];
      const lng = device.location.coordinates[0];
      const color = colors[device.status] || colors.offline;
      const icon = typeIcons[device.type] || '📟';

      const customIcon = L.divIcon({
        className: 'device-marker',
        html: `<div style="
          width: 32px;
          height: 32px;
          background: ${color};
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          border: 2px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        ">${icon}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      try {
        const marker = L.marker([lat, lng], { icon: customIcon }).addTo(mapRef.current);

        const popupContent = `
          <div style="padding: 8px; min-width: 180px;">
            <h4 style="margin: 0 0 8px 0; font-size: 14px; font-weight: bold;">${device.name}</h4>
            <p style="margin: 0 0 4px 0; font-size: 12px; color: #666;">${device.location?.address || '未知位置'}</p>
            <p style="margin: 0; font-size: 12px;">
              <strong>状态:</strong> ${statusLabels[device.status] || device.status}
            </p>
            ${device.power?.current ? `<p style="margin: 4px 0 0 0; font-size: 12px;"><strong>功率:</strong> ${device.power.current.toFixed(1)} kW</p>` : ''}
          </div>
        `;

        marker.bindPopup(popupContent);
        markers.push(marker);
      } catch (e) {
        console.warn('添加标记失败:', device.name, e);
      }
    });

    // 自动调整视图
    if (markers.length > 0) {
      try {
        const group = L.featureGroup(markers);
        mapRef.current.fitBounds(group.getBounds().pad(0.1), { maxZoom: 12 });
      } catch (e) {
        console.warn('调整视图失败:', e);
      }
    }

  }, [devices, isLoaded]);

  if (error) {
    return (
      <div 
        style={{ 
          height, 
          width: '100%', 
          borderRadius: '12px', 
          backgroundColor: '#f3f4f6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: '#666', marginBottom: '8px' }}>{error}</p>
          <button 
            onClick={() => window.location.reload()}
            style={{
              padding: '8px 16px',
              background: '#3B82F6',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            刷新页面
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative' }}>
      {!isLoaded && (
        <div 
          style={{ 
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            height, 
            width: '100%', 
            borderRadius: '12px', 
            backgroundColor: '#f3f4f6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: '32px',
              height: '32px',
              border: '3px solid #e5e7eb',
              borderTopColor: '#3B82F6',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 8px auto'
            }}></div>
            <p style={{ color: '#666', fontSize: '14px' }}>地图加载中...</p>
          </div>
        </div>
      )}
      <div 
        ref={mapContainerRef}
        style={{ 
          height, 
          width: '100%', 
          borderRadius: '12px',
          backgroundColor: '#e5e7eb'
        }}
      />
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .device-marker {
          background: none !important;
          border: none !important;
        }
      `}</style>
    </div>
  );
};

export default DeviceMap;
