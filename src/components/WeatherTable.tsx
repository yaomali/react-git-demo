import { useState, useEffect } from 'react';
import type { WeatherData } from '../types/weather';
import { regions } from '../data/mockWeather';
import { fetchAllWeatherData, refreshSingleCityWeather, fetchWeatherDataForCity } from '../services/weatherApi';

const WeatherTable = () => {
  const [data, setData] = useState<WeatherData[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [newCityName, setNewCityName] = useState('');
  const [addingCity, setAddingCity] = useState(false);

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

  const handleAddRow = async () => {
    if (!newCityName.trim()) {
      alert('请输入城市名称');
      return;
    }

    setAddingCity(true);
    
    try {
      const weatherData = await fetchWeatherDataForCity(newCityName.trim());
      
      if (weatherData) {
        const newId = data.length > 0 ? Math.max(...data.map(item => item.id)) + 1 : 1;
        const newRecord: WeatherData = {
          id: newId,
          city: newCityName.trim(),
          region: weatherData.region || '未知',
          temperature: weatherData.temperature,
          humidity: weatherData.humidity,
          condition: weatherData.condition,
          windSpeed: weatherData.windSpeed,
          updateTime: weatherData.updateTime
        };
        
        setData([...data, newRecord]);
        setNewCityName('');
      } else {
        alert(`无法获取"${newCityName}"的天气数据，请检查城市名称是否正确`);
      }
    } catch (err) {
      console.error(err);
      alert(`获取天气数据失败：${err instanceof Error ? err.message : '网络错误'}`);
    } finally {
      setAddingCity(false);
    }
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
            <h3>📍 添加城市（自动获取真实天气）</h3>
            <div className="add-form-simple">
              <input
                type="text"
                placeholder="输入城市名称（如：太原、武汉、重庆）"
                value={newCityName}
                onChange={(e) => setNewCityName(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleAddRow();
                  }
                }}
                disabled={addingCity}
              />
              <button 
                className="add-btn" 
                onClick={handleAddRow}
                disabled={addingCity || !newCityName.trim()}
              >
                {addingCity ? '获取中...' : '🔍 获取天气'}
              </button>
            </div>
            <p className="add-hint">💡 输入任意中英文城市名称，系统将自动从 wttr.in API 获取真实天气数据</p>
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
                        <input
                          type="text"
                          value={item.condition}
                          onChange={(e) => handleUpdateField(item.id, 'condition', e.target.value)}
                        />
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