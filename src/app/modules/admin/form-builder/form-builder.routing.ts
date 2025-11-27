import { Route } from '@angular/router';
import { CanDeactivateFormBuilderDetails } from 'app/modules/admin/form-builder/form-builder.guards';
import { LoadDetailsResolver } from '../common/details/details.resolvers';
import { LoadDataResolver } from '../common/table-data/table-data.resolver';
import { CreateFormComponent } from './form-builder/create/create.component';
import { DetailsFormComponent } from './form-builder/details/details.component';
import { FormBuilderComponent } from './form-builder/form-builder.component';
import { ListComponent } from './form-builder/list/list.component';

const endpoint = 'formsList';

export const formBuilderRoutes: Route[] = [
    {
        path     : '',
        component: FormBuilderComponent,
        children : [
            {
                path     : '',
                data : {breadcrumb:'Liste',endpoint:endpoint},
                component: ListComponent,
                resolve  : {
                    formBuilder : LoadDataResolver
                },
                children : [
                    {
                        path         : 'details/:id',
                        component    : DetailsFormComponent,
                        resolve      : {
                            formBuilder  : LoadDetailsResolver
                        },
                        data : {breadcrumb:'Détails',endpoint:endpoint},
                        canDeactivate: [CanDeactivateFormBuilderDetails]
                    },
                    {
                        path         : 'creation',
                        data: { breadcrumb: 'Création' },
                        component    : CreateFormComponent
                    }
                ]
            }
        ]
    }
];
