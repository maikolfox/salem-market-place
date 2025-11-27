import { Route } from '@angular/router';
// import { CanDeactivateUtilisateursDetails } from 'app/modules/admin/neoapps/utilisateurs/utilisateurs.guards';
import { LoadDataResolver } from '../common/table-data/table-data.resolver';
import { CreateComponent } from '../common/create/create/create.component';
import { DetailsComponent } from '../common/details/details/details.component';
import { BanqueComponent } from './banque/banque.component';
import { ListComponent } from './banque/list/list.component';
import { LoadDetailsResolver } from '../common/details/details.resolvers';

const endpoint = 'banques';
export const banqueRoutes: Route[] = [
    {
        path     : '',
        component: BanqueComponent,
        children : [
            {
                path     : '',
                data : {breadcrumb:'Liste',endpoint:endpoint},
                component: ListComponent,
                resolve  : {
                    banques : LoadDataResolver
                },
                children : [
                    {
                        path         : 'details/:id',
                        component    : DetailsComponent,
                        resolve      : {
                            banques  : LoadDetailsResolver
                        },
                        data : {breadcrumb:'Détails',endpoint:endpoint},
                        // canDeactivate: [CanDeactivateUtilisateursDetails]
                    },
                    {
                        path         : 'creation',
                        data: { breadcrumb: 'Création' },
                        component    : CreateComponent
                    }
                ]
            }
        ]
    }
];
