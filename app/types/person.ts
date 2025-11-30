export interface Person {
    id: string;
    first_name: string;
    middle_name?: string;
    last_name?: string;
    maiden_name?: string,
    gender?: string;
    birth_date?: Date;
    birth_place?: string;
    is_living?: boolean;
    death_date?: Date;
    death_place?: string;
    residence_place?: string;
    occupation?: string;
    academic_level?: string;
    notes?: string;
}
