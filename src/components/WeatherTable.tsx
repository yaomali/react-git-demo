import { useState } from 'react';
import type { WeatherData } from '../types/weather';
import { mockWeatherData, weatherConditions, regions } from '../data/mockWeather';

const WeatherTable = () => {
  const [data, setData] = useState<WeatherData[]>(mockWeatherData);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [newRow, setNewRow] = useState<Omit<WeatherData, 'id'>>({
    city: '',
    region: '华北',
    temperature: 20,
    humidity: 60,
    condition: '晴',
    windSpeed: 10,
    updateTime: new Date().toLocaleString('zh-CN')
  });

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
    setData(mockWeatherData);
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
    const newId = Math.max(...data.map(item => item.id)) + 1;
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
    const icons: Record<string, string> = {
      '晴': '☀️',
      '多云': '⛅',
      '阴': '☁️',
      '小雨': '🌧️',
      '中雨': '🌧️',
      '大雨': '⛈️',
      '雷阵雨': '⛈️',
      '雪': '❄️',
      '雾': '🌫️',
      '霾': '😶‍🌫️'
    };
    return icons[condition] || '🌤️';
  };

  return (
    <div className="weather-container">
      <div className="header">
        <h1>🌤️ 地区天气数据管理</h1>
        <div className="search-bar">
          <input
            type="text"
            placeholder="搜索城市、地区或天气状况..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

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
                      <button className="edit-btn" onClick={() => handleEdit(item.id)}>编辑</button>
                      <button className="delete-btn" onClick={() => handleDelete(item.id)}>删除</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredData.length === 0 && (
          <div className="empty-state">
            <p>😔 没有找到匹配的记录</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WeatherTable;