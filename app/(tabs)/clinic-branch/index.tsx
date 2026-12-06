import React from "react";
import FragmentDashboard from "@/components/FragmentDashboard";
import {useRouter} from "expo-router";
import ClinicBranchList from "@/components/ClinicBranchList";
import storage from "@/helpers/storage";



const DashboardScreen = ({ navigation }: any) => {

    const router = useRouter();
    const userProfile = storage.useProfileUser();
    return (
       <FragmentDashboard onAddPress={userProfile?.is_super_admin ? () => {
              router.push('/clinic-branch/create');
       } : undefined}>
           <ClinicBranchList />
       </FragmentDashboard>
    );
};

export default DashboardScreen;
