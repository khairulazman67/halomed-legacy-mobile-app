import axios, {request, Response, ResponseMessage} from './axiosInstance';
import {PaymentType} from "@/api/patient";
import {SelectedPayment} from "@/components/PaymentTypeInput";


export interface ClinicBranch {
    id: number;
    name: string;
    address: string;
    morning_patient_quota: number;
    afternoon_patient_quota: number;
    evening_patient_quota: number;
    payment_types: Array<PaymentType>;
}

const list = async (search: string): Promise<Array<ClinicBranch>> => {
    const response = await request.search<ClinicBranch>('/clinic-branches', search);
    return response.data;
};


export interface SaveClinicBranch {
    id: number;
    name: string;
    address: string;
    morning_patient_quota: number;
    afternoon_patient_quota: number;
    evening_patient_quota: number;
    payment_types: Array<SelectedPayment>;
}

export interface DetailsClinicBranch extends SaveClinicBranch {

}

 const create = async (user: SaveClinicBranch): Promise<ResponseMessage> => {
    const response = await axios.post<ResponseMessage>('/clinic-branches', user);
    return response.data;
};

const update = async (id: number, user: SaveClinicBranch): Promise<ResponseMessage> => {
    const response = await axios.put<ResponseMessage>(`/clinic-branches/${id}`, user);
    return response.data;
};

const destroy = async (id: number): Promise<ResponseMessage> => {
    const response = await axios.delete<ResponseMessage>(`/clinic-branches/${id}`);
    return response.data;
};

const details = async (id: number): Promise<DetailsClinicBranch> => {
    const response = await axios.get<Response<DetailsClinicBranch>>(`/clinic-branches/${id}`);
    return response.data.data;
}


export default {
    list,
    create,
    update,
    destroy,
    details,
}
