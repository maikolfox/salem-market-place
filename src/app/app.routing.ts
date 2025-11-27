import { Route } from "@angular/router";
import { InitialDataResolver } from "app/app.resolvers";
import { AuthGuard } from "app/core/auth/guards/auth.guard";
import { LayoutComponent } from "app/layout/layout.component";
import { NoAuthGuard } from "./core/auth/guards/noAuth.guard";
// @formatter:off
/* eslint-disable max-len */
/* eslint-disable @typescript-eslint/explicit-function-return-type */
export const appRoutes: Route[] = [


  // Redirect empty path to '/example'
  { path: "", pathMatch: "full", redirectTo: "/marketplace/loans" },
  { path: "marketplace/", pathMatch: "full", redirectTo: "/marketplace/loans" },
  { path: "marketplace", pathMatch: "full", redirectTo: "/marketplace/loans" },

  // Redirect signed in user to the '/example'
  //
  // After the user signs in, the sign in page will redirect the user to the 'signed-in-redirect'
  // path. Below is another redirection for that ,path to redirect the user to the desired
  // location. This is a small convenience to keep all main routes together here on this file.
  { path: "signed-in-redirect", pathMatch: "full", redirectTo: "/marketplace/loans" },
  // Error
  



  {
    path: "error",
    data: { breadcrumb: "Erreur" },
    children: [
      {
        path: "401",
        data: { breadcrumb: "Non autorisé" },
        loadChildren: () =>
          import(
            "app/modules/admin/pages/error/error-403/error-403.module"
          ).then((m) => m.Error403Module),
      },
      {
        path: "404",
        data: { breadcrumb: "Introuvable" },
        loadChildren: () =>
          import(
            "app/modules/admin/pages/error/error-404/error-404.module"
          ).then((m) => m.Error404Module),
      },
      {
        path: "500",
        data: { breadcrumb: "Interne au serveur" },
        loadChildren: () =>
          import(
            "app/modules/admin/pages/error/error-500/error-500.module"
          ).then((m) => m.Error500Module),
      },
    ],
  },

  // Auth routes for authenticated users
  {
    path: "",
    canActivate: [AuthGuard],
    canActivateChild: [AuthGuard],
    component: LayoutComponent,
    data: {
      layout: "empty",
    },
    children: [
      {
        path: "sign-out",
        loadChildren: () =>
          import("app/modules/auth/sign-out/sign-out.module").then(
            (m) => m.AuthSignOutModule
          ),
      },
      {
        path: "unlock-session",
        loadChildren: () =>
          import("app/modules/auth/unlock-session/unlock-session.module").then(
            (m) => m.AuthUnlockSessionModule
          ),
      },
    ],
  },

  //POUR AFFICHER LA PAGE DE CONNEXION
  {
    path: "",
    canActivate: [NoAuthGuard],
    //canActivateChild: [NoAuthGuard],
    component: LayoutComponent,
    data: {
      layout: "empty",
    },
    children: [
      {
        path: "sign-in",
        loadChildren: () =>
          import("app/modules/auth/sign-in/sign-in.module").then(
            (m) => m.AuthSignInModule
          ),
      },
      {
        path: "confirmation",
        loadChildren: () =>
          import(
            "app/modules/admin/confirmation-utilisateur/confirmation-utilisateur.module"
          ).then((m) => m.ConfirmationUtilisateurModule),
      },
      // {path: 'forgot-password', loadChildren: () => import('app/modules/auth/forgot-password/forgot-password.module').then(m => m.AuthForgotPasswordModule)},
      //{path: 'reset-password', loadChildren: () => import('app/modules/auth/reset-password/reset-password.module').then(m => m.AuthResetPasswordModule)},
    ],
  },


  // //Track it routes
  // {
  //   path: "trackit",
  //   canActivate: [NoAuthGuard],
  //   //canActivateChild: [AuthGuard],
  //   component: LayoutComponent,
  //   resolve: {
  //     initialData: InitialDataResolver,
  //   },
  //   children: [
  //     {
  //       path: ":idClient",
  //       data: { breadcrumb: "trackit" },
  //       loadChildren: () =>
  //         import("app/modules/landing/trackit/trackit.module").then(
  //           (m) => m.TrackitModule
  //         ),
  //     },]

  // },


  {
    path: 'trackit/:id',
    component: LayoutComponent,
    canActivate: [NoAuthGuard],
    resolve: {
      initialData: InitialDataResolver,
    },
    children: [
      {
        path: '',
        data: { breadcrumb: "trackit" },
        loadChildren: () =>
          import('./modules/landing/trackit/trackit.module').then((m) => m.TrackitModule),
      
      },
    ],
  },


  {
    path: 'trackit/auth/:id',
    component: LayoutComponent,
    resolve: {
      initialData: InitialDataResolver,
    },
    children: [
      {
        path: '',
        data: { breadcrumb: "trackit" },
        loadChildren: () =>
          import('./modules/landing/trackit/trackit.module').then((m) => m.TrackitModule),
      
      },
    ],
  },

  // Admin routes
  {
    path: "",
    canActivate: [AuthGuard],
    //canActivateChild: [AuthGuard],
    component: LayoutComponent,
    resolve: {
      initialData: InitialDataResolver,
    },
    children: [
      {
        path: "home",
        data: { breadcrumb: "Accueil" },
        loadChildren: () =>
          import("app/modules/admin/home/home.module").then(
            (m) => m.HomeModule
          ),
      },
      

      {
        path: "pret-entreprise",
        data: { breadcrumb: "Prêts entreprise" },
        loadChildren: () =>
          import('app/modules/admin/pret-entreprise/pret-entreprise.module').then(
            (m) => m.PretEntrepriseModule
          ),
      },

      {
        path: "chargerPrelevement",
        data: { breadcrumb: "Charger prélèvement" },
        loadChildren: () =>
          import(
            "app/modules/admin/prelevement-aller/prelevement-aller.module"
          ).then((m) => m.PrelevementAllerModule),
      },
      {
        path: "compte-particulier",
        data: { breadcrumb: "Clients particuliers" },
        loadChildren: () =>
          import(
            "app/modules/admin/compteParticulier/compteParticulier.module"
          ).then((m) => m.CompteParticulierModule),
      },
      {
        path: "pret-tpme",
        data: { breadcrumb: "Prêts TPME" },
        loadChildren: () =>
          import(
            "app/modules/admin/pretTpme/pretTpme.module"
          ).then((m) => m.PretTpmeModule),
      },
      {
        path: "tpme-ouverture",
        data: { breadcrumb: "Prêts TPME" },
        loadChildren: () =>
          import(
            "app/modules/admin/compteTpme/compteTpme.module"
          ).then((m) => m.CompteTpmeModule),
      },

      {
        path: "traitementRetourPrelevement",
        data: { breadcrumb: "Retour prélèvement" },
        loadChildren: () =>
          import(
            "app/modules/admin/prelevement-retour/prelevement-retour.module"
          ).then((m) => m.PrelevementRetourModule),
      },

      
      {
        path: "help-center",
        data: { breadcrumb: "Support" },
        loadChildren: () =>
          import("app/modules/admin/help-center/help-center.module").then(
            (m) => m.HelpCenterModule
          ),
      },
      {
        path: "help-centerfaqs",
        data: { breadcrumb: "Faqs" },
        loadChildren: () =>
          import("app/modules/admin/help-center/help-center.module").then(
            (m) => m.HelpCenterModule
          ),
      },

      {
        path: "dashboard",
        data: { breadcrumb: "Dashboard" },
        loadChildren: () =>
          import("app/modules/admin/dashboard/dashboard.module").then(
            (m) => m.DashboardModule
          ),
      },



      // {
      //   path: "help-centerguides",
      //   data: { breadcrumb: "Guides Utilisateurs" },
      //   loadChildren: () =>
      //     import("app/modules/admin/help-center/help-center.module").then(
      //       (m) => m.HelpCenterModule
      //     ),
      // },

 /*     
      {
        path: "parametreUser",
        data: { breadcrumb: "Parametrage de compte utilisateur" },
        loadChildren: () =>
          import(
            "app/modules/admin/neoapps/utilisateurs/utilisateurs.module"
          ).then((m) => m.UtilisateursModule),
      },
*/



    
      {
        path: "monProfil",
        data: { breadcrumb: "Mon profil" },
        loadChildren: () =>
          import("app/modules/admin/user-profile/user-profile.module").then(
            (m) => m.UserProfileModule
          ),
      },

      { 
        path: "form",
        data: { breadcrumb: "Formulaires" },
        loadChildren: () =>
          import('app/modules/admin/form-builder/form-builder.module').then(
            (m) => m.FormBuilderModule
          ),
      },

      //Affiche les demandes disponibles sur le marketplace
      {
        path: "marketplace",
        data: { breadcrumb: "Marketplace" },
        loadChildren: () =>
          import('app/modules/admin/marketplace/marketplace.module').then(
            (m) => m.MarketplaceModule
          ),
      },

      {
        path: "proposals",
        data: { breadcrumb: "Propositions" },
        loadChildren: () =>
          import('app/modules/admin/proposals/proposals.module').then(
            (m) => m.ProposalsModule
          ),
      },







    ]
  },
  { path: '', redirectTo: '/trackit/default', pathMatch: 'full' },
  //not-found
  { path: "**", redirectTo: "/error/404" },
];
