import {SelectOption} from "@/components/Select";

export type E_Role = 'super_admin' | 'central_admin' | 'clinic_admin';

export const Role = {
    display(role: E_Role): string {
        switch (role) {
            case 'clinic_admin':
                return 'Admin Klinik';
            case 'central_admin':
                return 'Admin Pusat';
            case 'super_admin':
                return 'Super Admin';
        }
    },
    list(): E_Role[] {
        return ['super_admin', 'central_admin', 'clinic_admin'];
    },
    options(): Array<SelectOption<E_Role>> {
        return Role.list().map(role => ({
            label: Role.display(role),
            value: role
        }));
    }
}
