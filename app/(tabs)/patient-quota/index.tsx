import React from "react";
import FragmentDashboard from "@/components/FragmentDashboard";
import {useRouter} from "expo-router";
import PatientQuotaSettingsList from "@/components/PatientQuotaSettingsList";

const PatientQuotaScreen = ({ navigation }: any) => {

    const router = useRouter();
    return (
       <FragmentDashboard onAddPress={() => {
              router.push('/patient-quota/create');
       }}>
           <PatientQuotaSettingsList />
       </FragmentDashboard>
    );
};

export default PatientQuotaScreen;
