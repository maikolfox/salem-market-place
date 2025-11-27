import { Route } from '@angular/router';
import { CanDeactivateUtilisateursDetails } from 'app/modules/admin/neoapps/utilisateurs/utilisateurs.guards';
import { LoadDataResolver } from '../common/table-data/table-data.resolver';
import { CreateComponent } from '../common/create/create/create.component';
import { DetailsComponent } from '../common/details/details/details.component';
import { ListComponent } from './compteTpme/list/list.component';
import { LoadDetailsResolver } from '../common/details/details.resolvers';
import { CompteTpmeComponent } from './compteTpme/compteTpme.component';
import { DetailsCompteTpmeComponent } from './compteTpme/details/details.component';
import { CompteTpmeByIdResolver } from './compteTpme/compteTpme.resolver';

const endpoint = 'comptes-tpmes';
export const compteTpmeRoutes: Route[] = [
    {
        path     : '',
        component: CompteTpmeComponent,
        children : [
            {
                path     : '',
                data : {breadcrumb:'Liste',endpoint:endpoint},
                component: ListComponent,
                resolve  : {
                    compteTpme : LoadDataResolver
                },
                children : [
                    {
                        path         : 'details/:id',
                        component    : DetailsCompteTpmeComponent,
                        resolve      : {
                            compteTpme  : CompteTpmeByIdResolver
                        },
                        data : {breadcrumb:'Détails',endpoint:"compte-tpme"},
                        canDeactivate: [CanDeactivateUtilisateursDetails]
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
