import { Observable } from "rxjs";

export class BasicActionConfirmation {
    title: string='Voulez-vous effectuer cette action ?';
    label: string;
    color?: 'primary' | 'accent' | 'warn'='warn';

    disabledKey?: string;
    disableValue?: any;
    icon?: string ='heroicons_outline:cog';
    // confirmationTitle?: string='Voulez-vous effectuer cette action ?';
    actionType:'create'|'update'|'delete';
    payload?:Record<string, any>;
    id?:string

    serviceMethod?: (id: string, payload: Record<string, any>) => Observable<any>;
    

    serviceMethodCreate?: ( payload: Record<string, any>) => Observable<any>;

}

