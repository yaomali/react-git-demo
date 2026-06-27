export interface WeatherApiResponse {
  current_condition: Array<{
    temp_C: string;
    FeelsLikeC: string;
    humidity: string;
    weatherDesc: Array<{ value: string }>;
    windspeedKmph: string;
    weatherCode: number;
    observation_time: string;
  }>;
  nearest_area: Array<{
    areaName: Array<{ value: string }>;
    region: Array<{ value: string }>;
    country: Array<{ value: string }>;
  }>;
}

const cityMapping: Record<string, string> = {
  '北京': 'Beijing',
  '上海': 'Shanghai',
  '广州': 'Guangzhou',
  '成都': 'Chengdu',
  '西安': "Xi'an",
  '沈阳': 'Shenyang',
  '杭州': 'Hangzhou',
  '深圳': 'Shenzhen'
};

export const fetchWeatherData = async (city: string): Promise<WeatherApiResponse | null> => {
  try {
    const englishCity = cityMapping[city] || city;
    const response = await fetch(`https://wttr.in/${englishCity}?format=j1`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`Failed to fetch weather data for ${city}:`, error);
    return null;
  }
};

export const fetchAllWeatherData = async (): Promise<Array<{
  id: number;
  city: string;
  region: string;
  temperature: number;
  humidity: number;
  condition: string;
  windSpeed: number;
  updateTime: string
}>> => {
  const cities = Object.keys(cityMapping);
  const results = [];

  for (let i = 0; i < cities.length; i++) {
    const city = cities[i];
    const data = await fetchWeatherData(city);
    
    if (data && data.current_condition && data.nearest_area) {
      const current = data.current_condition[0];
      const area = data.nearest_area[0];
      
      results.push({
        id: i + 1,
        city: city,
        region: getChineseRegion(area.region?.[0]?.value || ''),
        temperature: parseInt(current.temp_C) || 0,
        humidity: parseInt(current.humidity) || 0,
        condition: current.weatherDesc?.[0]?.value || '未知',
        windSpeed: parseInt(current.windspeedKmph) || 0,
        updateTime: `${new Date().toLocaleDateString('zh-CN')} ${current.observation_time}`
      });
    }
    
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  return results;
};

function getChineseRegion(_englishRegion: string): string {
  return '华北';
}

export const refreshSingleCityWeather = async (
  city: string, 
  existingId: number
): Promise<{
  id: number;
  city: string;
  region: string;
  temperature: number;
  humidity: number;
  condition: string;
  windSpeed: number;
  updateTime: string
} | null> => {
  const data = await fetchWeatherData(city);
  
  if (data && data.current_condition && data.nearest_area) {
    const current = data.current_condition[0];
    
    return {
      id: existingId,
      city: city,
      region: '',
      temperature: parseInt(current.temp_C) || 0,
      humidity: parseInt(current.humidity) || 0,
      condition: current.weatherDesc?.[0]?.value || '未知',
      windSpeed: parseInt(current.windspeedKmph) || 0,
      updateTime: `${new Date().toLocaleDateString('zh-CN')} ${current.observation_time}`
    };
  }
  
  return null;
};

export const fetchWeatherDataForCity = async (
  cityName: string
): Promise<{
  region: string;
  temperature: number;
  humidity: number;
  condition: string;
  windSpeed: number;
  updateTime: string
} | null> => {
  try {
    const englishCity = cityMapping[cityName] || cityName;
    const response = await fetch(`https://wttr.in/${encodeURIComponent(englishCity)}?format=j1`);
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(`未找到城市"${cityName}"的天气信息`);
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data: WeatherApiResponse = await response.json();
    
    if (data.current_condition && data.nearest_area) {
      const current = data.current_condition[0];
      const area = data.nearest_area[0];
      
      return {
        region: getChineseRegionForCity(cityName, area.region?.[0]?.value),
        temperature: parseInt(current.temp_C) || 0,
        humidity: parseInt(current.humidity) || 0,
        condition: current.weatherDesc?.[0]?.value || '未知',
        windSpeed: parseInt(current.windspeedKmph) || 0,
        updateTime: `${new Date().toLocaleDateString('zh-CN')} ${current.observation_time}`
      };
    }
    
    return null;
  } catch (error) {
    console.error(`Failed to fetch weather for ${cityName}:`, error);
    throw error;
  }
};

function getChineseRegionForCity(chineseCityName: string, _englishRegion?: string): string {
  const cityToRegionMap: Record<string, string> = {
    '北京': '华北', '天津': '华北', '石家庄': '华北', '太原': '华北', '呼和浩特': '华北',
    '上海': '华东', '南京': '华东', '杭州': '华东', '合肥': '华东', '福州': '华东', '南昌': '华东', '济南': '华东',
    '广州': '华南', '深圳': '华南', '南宁': '华南', '海口': '华南', '厦门': '华南',
    '成都': '西南', '重庆': '西南', '贵阳': '西南', '昆明': '西南', '拉萨': '西南',
    "西安": '西北', '兰州': '西北', '西宁': '西北', '银川': '西北', '乌鲁木齐': '西北',
    '沈阳': '东北', '长春': '东北', '哈尔滨': '东北',
    '武汉': '华中', '长沙': '华中', '郑州': '华中'
  };
  
  if (cityToRegionMap[chineseCityName]) {
    return cityToRegionMap[chineseCityName];
  }
  
  return '其他';
}