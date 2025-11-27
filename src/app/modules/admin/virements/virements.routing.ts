import { Route } from "@angular/router";
// import { DetailsChequeComponent } from "./virements/details-cheque/details-cheque.component";
import { VirementsComponent } from "./virements/virements.component";
import { CreateVirementComponent } from "./virements/creer/create.component";
import { ListVirementsComponent } from "./virements/list/list.component";
import { LoadDataResolver } from "../common/table-data/table-data.resolver";
// import { LoadDataCompteEntrepriseResolver } from "./virements/virements.resolver";

var endpoint = "virements";
export const VirementsRoutes: Route[] = [
  {
    path: "",
    component: VirementsComponent,
    data: { breadcrumb:'Liste', endpoint: endpoint },
    resolve  : {
      virements : LoadDataResolver,
    },
    children: [
      {
        path: "",
        component: ListVirementsComponent,
        data: { onSameUrlNavigation: "reload"  }, // Ajout de la stratégie "reload"
        children: [
          {
            path         : 'creation',
            data: { breadcrumb: 'Création' },
            component    : CreateVirementComponent
        }
        ],
      },
    ],
  },
];
