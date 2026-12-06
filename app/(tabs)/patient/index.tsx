import React, {useCallback, useEffect, useState} from "react";
import FragmentDashboard from "@/components/FragmentDashboard";
import {useRouter} from "expo-router";
import storage from "@/helpers/storage";
import  {ClinicBranch} from "@/api/clinicBranch";
import {View, Text, ScrollView} from "react-native";
import Title from "@/components/Title";
import CardList from "@/components/CardList";
import Container from "@/components/Container";
import clinicBranchApi from "@/api/clinicBranch";
import SearchInput from "@/components/SeachInput";
import {Colors} from "@/constants/Colors";


const PatientScreen = ({ navigation }: any) => {

    const router = useRouter();

    const clinicId = storage.useProfileUser()?.clinic?.id;

    useEffect(() => {
        if (clinicId) {
            router.push(`/clinic-branch/${clinicId}/patient`);
        }
    }, [clinicId]);
    const [searchText, setSearchText] = useState('');

    const ClinicBranchList =  () => {

        const [clinicBranchesList, setClinicBranchesList] = React.useState<Array<ClinicBranch>>([]);
        const [isLoading, setIsLoading] = React.useState(false);

        const fetchClinicBranches = useCallback(async () => {
            setIsLoading(true);
            try {
                const clinicBranches = await clinicBranchApi.list(searchText);
                setClinicBranchesList(clinicBranches);
            } catch (error) {
                setClinicBranchesList([]);
            } finally {
                setIsLoading(false);
            }
        }, [searchText]);

        useEffect(() => {
            fetchClinicBranches();
        }, [searchText]);

        const renderItem = ({ item }: { item: ClinicBranch }) => {
            return (
                <View>
                    <Text style={{fontWeight: 'bold', color: 'white'}} onPress={() => router.push(`/clinic-branch/${item.id}/patient`)}>{item.name}</Text>
                </View>
            );
        };


        return (
            <Container>
                <Title>Pilih Daftar Cabang klinik</Title>
                <SearchInput
                    placeholder="Cari cabang klinik..."
                    value={searchText}
                    onChangeText={setSearchText}
                    debounceTime={350}
                />
                <CardList
                    marginBottom={5}
                    emptyText="Data cabang klinik tidak ada"
                    data={clinicBranchesList}
                    renderItem={renderItem}
                    isLoading={isLoading}
                    backgroundColor={Colors.primary}
                />
            </Container>
        );
    };

    return (
       <FragmentDashboard>
           {<ClinicBranchList />}
       </FragmentDashboard>
    );
};

export default PatientScreen;
