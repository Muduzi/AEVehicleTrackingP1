import axios from 'axios';
import { setItem } from 'expo-secure-store';
import { deleteItem, getItem } from '../utils/secureStorage';


const api = axios.create({
    baseURL: 'http://192.168.13.29:8000',
    timeout: 100000
});


// request interceptor
api.interceptors.request.use(
    async (config) => {
        try{
            const token = await getItem('access');            
            if (token){
                config.headers.Authorization = `Bearer ${token}`;
            };
        } catch(error){
            console.log(`failed to read token ${error}`);
        };
    
        return config;
    }
);


// response interceptor
api.interceptors.response.use(
    response => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry){
            originalRequest._retry = true;
            try{
                const refreshToken = await getItem('refresh');
                if (!refreshToken) throw new Error('No refresh token available');

                const response = await axios.post(`${api.defaults.baseURL}/auth/token/refresh/`, {
                        refresh: refreshToken
                    });

                const newToken = response.data;
                await setItem('access', newToken);

                // updating failed request
                originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
                //retry original request
                return api.request(originalRequest);   
        
            }catch (refreshError) {
                console.log(`refresh error ===============================${refreshError}`);
                await deleteItem('access');
                await deleteItem('refresh');
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
)
export default api;