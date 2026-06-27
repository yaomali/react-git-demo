export interface WeatherData {
  id: number;
  city: string;
  region: string;
  temperature: number;
  humidity: number;
  condition: string;
  windSpeed: number;
  updateTime: string;
}