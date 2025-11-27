import { Route } from '@angular/router';
import { CanDeactivateUtilisateursDetails } from 'app/modules/admin/neoapps/utilisateurs/utilisateurs.guards';
import { LoadDataResolver } from '../common/table-data/table-data.resolver';
import { CreateComponent } from '../common/create/create/create.component';
import { DetailsComponent } from '../common/details/details/details.component';
import { FormConfigurationComponent } from './formConfiguration/formConfiguration.component';
import { ListComponent } from './formConfiguration/list/list.component';
import { LoadDetailsResolver } from '../common/details/details.resolvers';
const endpoint = 'agences';
export const formConfigurationRoutes: Route[] = [
    {
        path     : '',
        component: FormConfigurationComponent,
        children : [
            {
                path     : '',
                data : {breadcrumb:'Liste', endpoint: endpoint},
                component: CreateComponent,
                resolve  : {
                    //agence : LoadDataResolver
                },
                children : [
                    {
                        path         : 'details/:id',
                        component    : DetailsComponent,
                        resolve      : {
                            formConfiguration  : LoadDetailsResolver
                        },
                        data : {breadcrumb:'Détails', endpoint: endpoint},
                        canDeactivate: [CanDeactivateUtilisateursDetails]
                    },
                    {
                        path         : 'creation',
                        data: { breadcrumb: 'Création' },
                        component    : CreateComponent
                    }  // Fixed: Removed semicolon (;) here
                ]
            }
        ]  
    }
];