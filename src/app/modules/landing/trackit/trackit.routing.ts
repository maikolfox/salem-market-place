import { Route } from '@angular/router';
import { CanDeactivateFormBuilderDetails } from 'app/modules/admin/form-builder/form-builder.guards';
import { LoadDetailsResolver } from '../../admin/common/details/details.resolvers';
import { DetailsTrackitComponent } from './trackit/details/details.component';
import { ListComponent } from './trackit/list/list.component';
import { AccountSalemResolver, LoanRequestResolver } from './trackit/trackit.resolver';
import { LoadDataResolver } from 'app/modules/admin/common/table-data/table-data.resolver';


const endpoint = 'trackit/auth';

export const trackitRoutes: Route[] = [
    {
        path     : '',
        data : {breadcrumb:'trackit',endpoint:endpoint},
        resolve  : 
        {
            trackits : LoadDataResolver,
            accountProfile : AccountSalemResolver
        },
        component: ListComponent,

               
        children : [
            {
                path         : 'details/:id',
                component    : DetailsTrackitComponent,
                resolve      : {
                    //trackit  : LoanRequestResolver,
                    //accountSalem  : AccountSalemResolver
                },
                data : {breadcrumb:'Détails',endpoint:endpoint},
                canDeactivate: [CanDeactivateFormBuilderDetails]
            }
        ]

    }
];
