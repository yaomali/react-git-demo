import type { WeatherData } from '../types/weather';

export const mockWeatherData: WeatherData[] = [
  {
    id: 1,
    city: '北京',
    region: '华北',
    temperature: 28,
    humidity: 65,
    condition: '晴',
    windSpeed: 12,
    updateTime: '2024-01-15 14:30'
  },
  {
    id: 2,
    city: '上海',
    region: '华东',
    temperature: 32,
    humidity: 78,
    condition: '多云',
    windSpeed: 8,
    updateTime: '2024-01-15 14:25'
  },
  {
    id: 3,
    city: '广州',
    region: '华南',
    temperature: 35,
    humidity: 85,
    condition: '雷阵雨',
    windSpeed: 15,
    updateTime: '2024-01-15 14:20'
  },
  {
    id: 4,
    city: '成都',
    region: '西南',
    temperature: 25,
    humidity: 70,
    condition: '阴',
    windSpeed: 6,
    updateTime: '2024-01-15 14:15'
  },
  {
    id: 5,
    city: '西安',
    region: '西北',
    temperature: 22,
    humidity: 55,
    condition: '晴',
    windSpeed: 10,
    updateTime: '2024-01-15 14:10'
  },
  {
    id: 6,
    city: '沈阳',
    region: '东北',
    temperature: 15,
    humidity: 60,
    condition: '多云',
    windSpeed: 18,
    updateTime: '2024-01-15 14:05'
  },
  {
    id: 7,
    city: '杭州',
    region: '华东',
    temperature: 30,
    humidity: 72,
    condition: '小雨',
    windSpeed: 9,
    updateTime: '2024-01-15 14:00'
  },
  {
    id: 8,
    city: '深圳',
    region: '华南',
    temperature: 33,
    humidity: 82,
    condition: '晴转多云',
    windSpeed: 11,
    updateTime: '2024-01-15 13:55'
  }
];

export const weatherConditions = ['晴', '多云', '阴', '小雨', '中雨', '大雨', '雷阵雨', '雪', '雾', '霾'];

export const regions = ['华北', '华东', '华南', '西南', '西北', '东北', '华中'];