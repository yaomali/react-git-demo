import { useState, useEffect } from 'react';
import type { WeatherData } from '../types/weather';
import { weatherConditions, regions } from '../data/mockWeather';
import { fetchAllWeatherData, refreshSingleCityWeather } from '../services/weatherApi';

const WeatherTable = () => {
  const [data, setData] = useState<WeatherData[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [newRow, setNewRow] = useState<Omit<WeatherData, 'id'>>({
    city: '',
    region: '华北',
    temperature: 20,
    humidity: 60,
    condition: '晴',
    windSpeed: 10,
    updateTime: new Date().toLocaleString('zh-CN')
  });

  useEffect(() => {
    loadWeatherData();
  }, []);

  const loadWeatherData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const weatherData = await fetchAllWeatherData();
      if (weatherData.length > 0) {
        setData(weatherData as WeatherData[]);
        setLastUpdated(new Date().toLocaleString('zh-CN'));
      } else {
        setError('无法获取天气数据，请稍后重试');
      }
    } catch (err) {
      setError('网络错误，无法连接天气服务');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const refreshCityData = async (city: string, id: number) => {
    try {
      const updatedData = await refreshSingleCityWeather(city, id);
      if (updatedData) {
        setData(data.map(item => 
          item.id === id ? { ...item, ...updatedData } : item
        ));
      }
    } catch (error) {
      console.error(`Failed to refresh ${city}:`, error);
    }
  };

  const filteredData = data.filter(item => 
    item.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.region.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.condition.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (id: number) => {
    setEditingId(id);
  };

  const handleSave = (_id: number) => {
    setEditingId(null);
  };

  const handleCancel = () => {
    setEditingId(null);
    loadWeatherData();
  };

  const handleDelete = (id: number) => {
    if (window.confirm('确定要删除这条记录吗？')) {
      setData(data.filter(item => item.id !== id));
    }
  };

  const handleUpdateField = (id: number, field: keyof WeatherData, value: string | number) => {
    setData(data.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const handleAddRow = () => {
    if (!newRow.city.trim()) {
      alert('请输入城市名称');
      return;
    }
    const newId = data.length > 0 ? Math.max(...data.map(item => item.id)) + 1 : 1;
    setData([...data, { ...newRow, id: newId }]);
    setNewRow({
      city: '',
      region: '华北',
      temperature: 20,
      humidity: 60,
      condition: '晴',
      windSpeed: 10,
      updateTime: new Date().toLocaleString('zh-CN')
    });
  };

  const getConditionIcon = (condition: string) => {
    if (condition.includes('Sunny') || condition.includes('Clear') || condition.includes('晴')) {
      return '☀️';
    } else if (condition.includes('Partly cloudy') || condition.includes('多云')) {
      return '⛅';
    } else if (condition.includes('Cloudy') || condition.includes('Overcast') || condition.includes('阴')) {
      return '☁️';
    } else if (condition.includes('Light rain') || condition.includes('小雨') || condition.includes('Drizzle')) {
      return '🌦️';
    } else if (condition.includes('Rain') || condition.includes('雨') || condition.includes('Shower')) {
      return '🌧️';
    } else if (condition.includes('Thunder') || condition.includes('雷') || condition.includes('Storm')) {
      return '⛈️';
    } else if (condition.includes('Snow') || condition.includes('雪')) {
      return '❄️';
    } else if (condition.includes('Fog') || condition.includes('Mist') || condition.includes('雾')) {
      return '🌫️';
    } else if (condition.includes('Haze') || condition.includes('霾')) {
      return '😶‍🌫️';
    }
    return '🌤️';
  };

  return (
    <div className="weather-container">
      <div className="header">
        <h1>🌤️ 地区天气数据管理（实时数据）</h1>
        <div className="header-actions">
          <button className="refresh-btn" onClick={loadWeatherData} disabled={loading}>
            🔄 刷新全部数据
          </button>
          {lastUpdated && (
            <span className="update-time">最后更新: {lastUpdated}</span>
          )}
        </div>
        <div className="search-bar">
          <input
            type="text"
            placeholder="搜索城市、地区或天气状况..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="error-message">
          ⚠️ {error}
          <button onClick={loadWeatherData}>重试</button>
        </div>
      )}

      {loading && data.length === 0 ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>正在从 wttr.in API 获取真实天气数据...</p>
        </div>
      ) : (
        <>
          <div className="add-row">
            <h3>添加新记录</h3>
            <div className="add-form">
              <input
                type="text"
                placeholder="城市名称"
                value={newRow.city}
                onChange={(e) => setNewRow({ ...newRow, city: e.target.value })}
              />
              <select
                value={newRow.region}
                onChange={(e) => setNewRow({ ...newRow, region: e.target.value })}
              >
                {regions.map(region => (
                  <option key={region} value={region}>{region}</option>
                ))}
              </select>
              <input
                type="number"
                placeholder="温度"
                value={newRow.temperature}
                onChange={(e) => setNewRow({ ...newRow, temperature: Number(e.target.value) })}
              />
              <input
                type="number"
                placeholder="湿度%"
                value={newRow.humidity}
                onChange={(e) => setNewRow({ ...newRow, humidity: Number(e.target.value) })}
              />
              <select
                value={newRow.condition}
                onChange={(e) => setNewRow({ ...newRow, condition: e.target.value })}
              >
                {weatherConditions.map(cond => (
                  <option key={cond} value={cond}>{cond}</option>
                ))}
              </select>
              <input
                type="number"
                placeholder="风速 km/h"
                value={newRow.windSpeed}
                onChange={(e) => setNewRow({ ...newRow, windSpeed: Number(e.target.value) })}
              />
              <button className="add-btn" onClick={handleAddRow}>添加</button>
            </div>
          </div>

          <div className="table-wrapper">
            <table className="weather-table">
              <thead>
                <tr>
                  <th>序号</th>
                  <th>城市</th>
                  <th>地区</th>
                  <th>温度</th>
                  <th>湿度</th>
                  <th>天气状况</th>
                  <th>风速</th>
                  <th>更新时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td>
                      {editingId === item.id ? (
                        <input
                          type="text"
                          value={item.city}
                          onChange={(e) => handleUpdateField(item.id, 'city', e.target.value)}
                        />
                      ) : (
                        item.city
                      )}
                    </td>
                    <td>
                      {editingId === item.id ? (
                        <select
                          value={item.region}
                          onChange={(e) => handleUpdateField(item.id, 'region', e.target.value)}
                        >
                          {regions.map(region => (
                            <option key={region} value={region}>{region}</option>
                          ))}
                        </select>
                      ) : (
                        item.region
                      )}
                    </td>
                    <td>
                      {editingId === item.id ? (
                        <input
                          type="number"
                          value={item.temperature}
                          onChange={(e) => handleUpdateField(item.id, 'temperature', Number(e.target.value))}
                        />
                      ) : (
                        <span className="temp">{item.temperature}°C</span>
                      )}
                    </td>
                    <td>
                      {editingId === item.id ? (
                        <input
                          type="number"
                          value={item.humidity}
                          onChange={(e) => handleUpdateField(item.id, 'humidity', Number(e.target.value))}
                        />
                      ) : (
                        <span>{item.humidity}%</span>
                      )}
                    </td>
                    <td>
                      {editingId === item.id ? (
                        <select
                          value={item.condition}
                          onChange={(e) => handleUpdateField(item.id, 'condition', e.target.value)}
                        >
                          {weatherConditions.map(cond => (
                            <option key={cond} value={cond}>{cond}</option>
                          ))}
                        </select>
                      ) : (
                        <span className="condition">{getConditionIcon(item.condition)} {item.condition}</span>
                      )}
                    </td>
                    <td>
                      {editingId === item.id ? (
                        <input
                          type="number"
                          value={item.windSpeed}
                          onChange={(e) => handleUpdateField(item.id, 'windSpeed', Number(e.target.value))}
                        />
                      ) : (
                        <span>{item.windSpeed} km/h</span>
                      )}
                    </td>
                    <td>{item.updateTime}</td>
                    <td className="actions">
                      {editingId === item.id ? (
                        <>
                          <button className="save-btn" onClick={() => handleSave(item.id)}>保存</button>
                          <button className="cancel-btn" onClick={handleCancel}>取消</button>
                        </>
                      ) : (
                        <>
                          <button className="refresh-single-btn" onClick={() => refreshCityData(item.city, item.id)}>
                            🔃
                          </button>
                          <button className="edit-btn" onClick={() => handleEdit(item.id)}>编辑</button>
                          <button className="delete-btn" onClick={() => handleDelete(item.id)}>删除</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredData.length === 0 && !loading && (
              <div className="empty-state">
                <p>😔 没有找到匹配的记录</p>
              </div>
            )}
          </div>
        </>
      )}

      <div className="api-info">
        <p>📡 数据来源: <a href="https://wttr.in" target="_blank" rel="noopener noreferrer">wttr.in</a> - 免费开放天气API</p>
        <p>💡 提示: 点击每行的 🔃 按钮可刷新单个城市的最新天气数据</p>
      </div>
    </div>
  );
};

export default WeatherTable;