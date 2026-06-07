import axios from 'axios';
import { API_BASE_URL } from '@/shared/config';

const apiKey = process.env.NEXT_PUBLIC_API_KEY;

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: apiKey ? { 'X-API-Key': apiKey } : undefined,
  timeout: 30000
});
