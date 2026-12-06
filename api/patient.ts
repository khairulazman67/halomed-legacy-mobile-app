import axios, {
    DataShowMore,
    ResponseDataShowMore, ResponseMessage,
    Response, ResponseFile, request

} from './axiosInstance';
import dayjs from "dayjs";


export type ArrivalTime = 'PAGI' | 'SIANG' | 'SORE';
export type I_PatientInformation = 'NOT_CHECKED' | 'RESCHEDULED' | 'NOT_PRESENT' | 'CHECKED';

export interface PaymentType {
    id: number;
    clinic_id: number;
    name: string;
}
export interface I_PatientList {
    id: number;
    clinic_name: string | null;
    name: string;
    status: string;
    inspection_date: string;
    reschedule_date: string | null;
    queue_number: number;
    information: I_PatientInformation;
    arrival_time: ArrivalTime;
    payment_types: Array<PaymentType>;
}


export interface SavePatient {
    format: string;
    clinic_id: number;
}

export interface SaveFormPatient {
    clinic_id: number;
    name: string;
    phone_number: string;
    age: number;
    inspection_date: string;
    arrival_time: ArrivalTime;
    payment_type: string;
}


export interface UpdatePatient {
    age: number;
    name: string;
    phone_number: string;
    reschedule_date: string | null;
    information: I_PatientInformation;
    payment_type: string;
    reschedule_arrival_time: ArrivalTime | null;
}

export interface DetailsPatient {
    clinic_name: string;
    clinic_address: string;
    clinic_id: number;
    name: string;
    phone_number: string;
    inspection_date: string;
    reschedule_date: string | null;
    queue_number: number;
    arrival_time: ArrivalTime;
    age: number;
    status: string;
    reschedule_arrival_time: ArrivalTime | null;
    information: I_PatientInformation;
    payment_type: string;
}


interface SearchPatient extends DataShowMore {
    start_date: string | null;
    end_date: string | null;
    clinic_name: string;
}
const list = async (data: SearchPatient): Promise<ResponseDataShowMore<I_PatientList>> => {
    return await request.showMore<I_PatientList>('/patients', data);
};

const create = async (data: SavePatient): Promise<ResponseMessage> => {
    const response = await axios.post<ResponseMessage>('/patients', data);
    return response.data;
}

const createForm = async (data: SaveFormPatient): Promise<ResponseMessage> => {
    const response = await axios.post<ResponseMessage>('/patients/form', data);
    return response.data;
}

const update = async (id: number, data: UpdatePatient): Promise<ResponseMessage> => {
    const response = await axios.put<ResponseMessage>(`/patients/${id}`, data);
    return response.data;
}

const details = async (id: number): Promise<DetailsPatient> => {
    const response = await axios.get<Response<DetailsPatient>>(`/patients/${id}`);
    return response.data.data;
}

interface DataDownloadExcel {
    start_date: string;
    end_date: string;
    // arrival_time: ArrivalTime;
}
const downloadExcel = async (clinic_id: number, data: DataDownloadExcel): Promise<ResponseFile> => {
    return await request.download(`/patients/${clinic_id}/export/excel`, data);
}

export interface CreatePatientQuotaSettings {
    clinic_name: string;
    date: string;
    morning_patient_quota: number;
    afternoon_patient_quota: number;
    evening_patient_quota: number;
}

const createQuotaSettings = async (data: CreatePatientQuotaSettings): Promise<ResponseMessage> => {
    const response = await axios.post<ResponseMessage>('/patients/quota/settings', data);
    return response.data;
}

export interface I_PatientQuotaSettingsList extends CreatePatientQuotaSettings {
    id: number;
}

const quotaSettingsList = async (data: DataShowMore): Promise<ResponseDataShowMore<I_PatientQuotaSettingsList>> => {
    return await request.showMore('/patients/quota/settings', data);
}

export interface DetailsClinicPatientList {
    id: string;
    queue_number: number;
    name: string;
    phone_number: string;
    payment_type: string;
    information: string;
    status: string;
    is_reschedule: boolean;
}

const detailsClinicPatientList = async (clinic_id: number, date: Date, arrival_time: ArrivalTime): Promise<Array<DetailsClinicPatientList>> => {
    const response = await axios.get<Response<Array<DetailsClinicPatientList>>>(`/patients/${clinic_id}/details`, {
        params: {
            date: dayjs(date).format('YYYY-MM-DD'),
            arrival_time
        }
    });
    return response.data.data;
}

const destroy = async (id: number): Promise<ResponseMessage> => {
    const response = await axios.delete<ResponseMessage>(`/patients/${id}`);
    return response.data;
}

export default {
    list,
    create,
    update,
    details,
    downloadExcel,
    createQuotaSettings,
    quotaSettingsList,
    detailsClinicPatientList,
    destroy,
    createForm
}
