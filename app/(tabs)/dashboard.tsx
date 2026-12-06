import React from "react";
import FragmentDashboard from "@/components/FragmentDashboard";
import UserList from "@/components/UserList";
import {useRouter} from "expo-router";



const DashboardScreen = ({ navigation }: any) => {

    const router = useRouter();
    return (
       <FragmentDashboard onAddPress={() => {
              router.push('/user/create');
       }}>
           <UserList />
       </FragmentDashboard>
    );
};

export default DashboardScreen;
