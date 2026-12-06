import axios, {request, Response, ResponseMessage} from './axiosInstance';
import {E_Role} from "@/helpers/Role";

export interface Profile {
    id: number;
    username: string;
    phone_number: string;
    email: string;
    role: E_Role;
    clinic: ProfileClinic | null;
    login_log_id: number;
}

export interface ProfileClinic {
    id: number;
    name: string;
    address: string;
    payment_types: Array<{
        id: number;
        name: string;
    }>
}


export interface User {
    id?: number;
    username: string;
    email: string;
    phone_number: string;
    password?: string;
    role: E_Role;
    clinic_name: string | null;
}

const list = async (search: string): Promise<Array<User>> => {
    const response = await request.search<User>('/users', search);
    return response.data;
};

 const create = async (user: User): Promise<ResponseMessage> => {
    const response = await axios.post<ResponseMessage>('/users', user);
    return response.data;
};

const update = async (id: number, user: User): Promise<ResponseMessage> => {
    const response = await axios.put<ResponseMessage>(`/users/${id}`, user);
    return response.data;
};

const destroy = async (id: number): Promise<ResponseMessage> => {
    const response = await axios.delete<ResponseMessage>(`/users/${id}`);
    return response.data;
};

const detailProfile = async (): Promise<Profile> => {
    const response = await axios.get<Response<Profile>>(`/auth/profile`);
    return response.data.data;

}

const details = async (id: number): Promise<User> => {
    const response = await axios.get<Response<User>>(`/users/${id}`);
    return response.data.data;
}

const logout = async (login_log_id: number, token: string): Promise<void> => {
    await axios.delete<ResponseMessage>(`/auth/${login_log_id}/logout`, {
        data: {
            token
        }
    });

}

export default {
    list,
    create,
    update,
    destroy,
    detailProfile,
    details,
    logout
}
