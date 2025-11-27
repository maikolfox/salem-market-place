import { Route } from '@angular/router';
import { CanDeactivateUtilisateursDetails } from 'app/modules/admin/neoapps/utilisateurs/utilisateurs.guards';
import { LoadDataResolver } from '../common/table-data/table-data.resolver';
import { CreateComponent } from '../common/create/create/create.component';
import { DetailsComponent } from '../common/details/details/details.component';
import { DetailsPretTpmeComponent } from './pretTpme/details/details.component';
import { ListComponent } from './pretTpme/list/list.component';
import { PretTpmeComponent } from './pretTpme/pretTpme.component';
import { PretTpmeByIdResolver } from './pretTpme/pretTpme.resolver';
// import { ListComponent } from './compteParticulier/list/list.component';
// import { LoadDetailsResolver } from '../common/details/details.resolvers';
// import { CompteParticulierComponent } from './compteParticulier/compteParticulier.component';
// import { DetailsCompteParticulierComponent } from './compteParticulier/details/details.component';
// import { CompteParticulierByIdResolver } from './compteParticulier/compteParticulier.resolver';

const endpoint = 'prets-tpmes';
export const pretParticulierRoutes: Route[] = [
    {
        path     : '',
        component: PretTpmeComponent,
        children : [
            {
                path     : '',
                data : {breadcrumb:'Liste',endpoint:endpoint},
                component: ListComponent,
                resolve  : {
                    compteParticulier : LoadDataResolver
                },
                children : [
                    {
                        path         : 'details/:id',
                        component    : DetailsPretTpmeComponent,
                        resolve      : {
                            compteParticulier  : PretTpmeByIdResolver
                        },
                        data : {breadcrumb:'Détails',endpoint:endpoint},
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
