import { Route } from '@angular/router';
import { CanDeactivateInstitutionDetails } from 'app/modules/admin/institution/institution.guards';
import { LoadDataResolver } from '../common/table-data/table-data.resolver';
import { CreateComponent } from '../common/create/create/create.component';
import { DetailsComponent } from '../common/details/details/details.component';
import { InstitutionComponent } from './institution/institution.component';
import { ListComponent } from './institution/list/list.component';
import { LoadDetailsResolver } from '../common/details/details.resolvers';

const endpoint = 'institutions';

export const institutionRoutes: Route[] = [
    {
        path     : '',
        component: InstitutionComponent,
        children : [
            {
                path     : '',
                data : {breadcrumb:'Liste',endpoint:endpoint},
                component: ListComponent,
                resolve  : {
                    institution : LoadDataResolver
                },
                children : [
                    {
                        path         : 'details/:id',
                        component    : DetailsComponent,
                        resolve      : {
                            institution  : LoadDetailsResolver
                        },
                        data : {breadcrumb:'Détails',endpoint:endpoint},
                        canDeactivate: [CanDeactivateInstitutionDetails]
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
