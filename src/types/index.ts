export type InputRecord = {
    user_id: number;
    organisation_id: number;
    steps_data?: Array<{ date_time: string; count: number }>;

    forename?: string
    surname?: string
    email?: string
    age?: number
    zip_postcode?: string

    [k: string]: unknown
}

export type OutputRecord = {
    user_id: number;
    organisation_id: number;
    steps_data: Array<{ date_time: string; count: number }>
}
