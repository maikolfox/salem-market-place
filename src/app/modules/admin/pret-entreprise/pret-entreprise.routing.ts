import { Route } from '@angular/router';
import { CanDeactivatePretEntrepriseDetails } from 'app/modules/admin/pret-entreprise/pret-entreprise.guards';
import { CreateComponent } from '../common/create/create/create.component';
import { LoadDataResolver } from '../common/table-data/table-data.resolver';
import { ListComponent } from './pret-entreprise/list/list.component';
import { DetailsComponent } from './pret-entreprise/details/details.component';
import { PretEntrepriseComponent } from './pret-entreprise/pret-entreprise.component';
import { PretByIdResolver } from './pret-entreprise/pret-entreprise.resolver';

const endpoint = 'loans';

export const institutionRoutes: Route[] = [
    {
        path     : '',
        component: PretEntrepriseComponent,
        children : [
            {
                path     : '',
                data : {breadcrumb:'Liste',endpoint:endpoint},
                component: ListComponent,
                resolve  : {
                    pretEntreprise : LoadDataResolver
                },
                children : [
                    {
                        path         : 'details/:id',
                        component    : DetailsComponent,
                        resolve      : {
                            pret  : PretByIdResolver
                        },
                        data : {breadcrumb:'Détails',endpoint:endpoint},
                        canDeactivate: [CanDeactivatePretEntrepriseDetails]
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
