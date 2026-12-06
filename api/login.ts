import axios, { Response } from './axiosInstance';
import {Profile} from "@/api/userApi";

export interface DeviceInformation {
    device_id: string;
    brand: string | null;
    model: string | null;
    os: string | null;
    os_version: string | null;
    app_version: string | null;
    build_number: string | null;
    timezone: string;
    language: string;
    screen_width: number;
    screen_height: number;
}

interface LoginInput {
    username: string;
    password: string;
    is_remember_me: boolean;
    device_information: DeviceInformation;
}

interface LoginResponse {
    token: string;
    profile: Profile;
}

export default async function login(input: LoginInput): Promise<LoginResponse> {
    const response = await axios.post<Response<LoginResponse>>('/auth/login', input);

    return response.data.data;
}
