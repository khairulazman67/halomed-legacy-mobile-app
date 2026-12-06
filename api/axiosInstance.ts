import axiosLib from 'axios';
import storage from "@/helpers/storage";
import { router } from 'expo-router';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export interface Response<T> {
    data: T;
    code: string;
}

export interface ResponseMessage {
    message: string;
    code: string;
}

export interface ResponseDataShowMore<T> {
    items: Array<T>;
    is_show_more: boolean;
}
export interface ResponseShowMore<T> {
    data: ResponseDataShowMore<T>,
    code: string;
}


const axiosInstance = axiosLib.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
});

axiosInstance.interceptors.request.use(
    async config => {
        const token = await storage.getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    error => {
        return Promise.reject(error);
    }
);

axiosInstance.interceptors.response.use(
    response => response,
    async error => {
        if (error.response?.status === 401) {
            router.replace('/');
        }
        return Promise.reject(error);
    }
);

export const search = async <T>(url: string, search: string): Promise<Response<Array<T>>> => {
    const response = await axiosInstance.get<Response<Array<T>>>(url, {
        params: { search }
    });
    return response.data;
}

export interface DataShowMore {
    page: number;
    limit: number;
    search: string;
}

const showMore = async <T>(url: string, data: DataShowMore): Promise<ResponseDataShowMore<T>> => {
    const response = await axiosInstance.get<ResponseShowMore<T>>(url, {
        params: data
    });
    return response.data.data;
}

export interface ResponseFile {
    blob: Blob;
    filename: string;
}

const download = async <T>(url: string, data: T): Promise<ResponseFile> => {
    const response = await axiosInstance.get<Blob>(url, {
        params: data,
        responseType: 'blob'
    });

    const contentDisposition = response.headers['content-disposition'];
    const filename = contentDisposition
        ? contentDisposition.split(';')[1].split('=')[1].replace(/"/g, '')
        : 'default_filename.xlsx';
    return {
        blob: response.data,
        filename
    };
}

export const request = {
    search,
    showMore,
    download
}

export default axiosInstance;
