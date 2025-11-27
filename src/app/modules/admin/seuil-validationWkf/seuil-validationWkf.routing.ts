import { Route } from '@angular/router';
// import { CanDeactivateUtilisateursDetails } from 'app/modules/admin/neoapps/utilisateurs/utilisateurs.guards';
import { LoadDataResolver } from '../common/table-data/table-data.resolver';
import { CreateComponent } from '../common/create/create/create.component';
import { DetailsComponent } from '../common/details/details/details.component';
import { SeuilValidationWkfComponent } from './seuil-validationWkf/seuil-validationWkf.component';
import { ListComponent } from './seuil-validationWkf/list/list.component';
import { LoadDetailsResolver } from '../common/details/details.resolvers';

const endpoint = 'seuilValidationWkf';
export const seuilValidationWkfRoute: Route[] = [
    {
        path     : '',
        component: SeuilValidationWkfComponent,
        children : [
            {
                path     : '',
                data : {breadcrumb:'Liste',endpoint:endpoint},
                component: ListComponent,
                resolve  : {
                    seuilValidationWkf : LoadDataResolver
                },
                children : [
                    {
                        path         : 'details/:id',
                        component    : DetailsComponent,
                        resolve      : {
                            seuilValidationWkf  : LoadDetailsResolver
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
