import { Route } from '@angular/router';
import { LoadDetailsResolver } from '../common/details/details.resolvers';
import { LoadDataResolver } from '../common/table-data/table-data.resolver';
import { CanDeactivateAccountDetails } from './account.guards';
import { AccountComponent } from './account/account.component';
import { DetailsAccountComponent } from './account/details/details.component';
import { ListComponent } from './account/list/list.component';


const endpoint = 'accounts';

export const accountRoutes: Route[] = [
    {
        path     : '',
        component: AccountComponent,
        children : [
            {
                path     : '',
                data : {breadcrumb:'Liste',endpoint:endpoint},
                component: ListComponent,
                resolve  : {
                    account : LoadDataResolver
                },
                children : [
                    {
                        path         : 'details/:id',
                        component    : DetailsAccountComponent,
                        resolve      : {
                            account  : LoadDetailsResolver
                        },
                        data : {breadcrumb:'Détails',endpoint:endpoint},
                        canDeactivate: [CanDeactivateAccountDetails]
                    },
                    // {
                    //     path         : 'creation',
                    //     data: { breadcrumb: 'Création' },
                    //     component    : CreateFormComponent
                    // }
                ]
            }
        ]
    }
];
