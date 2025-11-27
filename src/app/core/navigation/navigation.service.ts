import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { FuseNavigationItem } from "@fuse/components/navigation";
import { Navigation } from "app/core/navigation/navigation.types";
import { cloneDeep } from "lodash";
import { Observable, ReplaySubject } from "rxjs";
import { SecService } from "../sec/sec.service";
import { UserService } from "../user/user.service";
import { User } from "../user/user.types";

@Injectable({
  providedIn: "root",
})
export class NavigationService {
  noRolesNavigation: FuseNavigationItem[] = [
    {
      id: "NoRoleNavigation",
      title: "Menu",
      type: "group",
      icon: "menu",
      children: [
        {
          id: "sign-in",
          title: "Connexion",
          type: "basic",
          icon: "login", // Utilise une icône Material standard qui s'affiche
          link: "/sign-in",
        },
        {
          id: "sign-up",
          title: "S'inscrire",
          type: "basic",
          icon: "person_add", // Icône Material standard
          disabled: true,
        },
      ],
    },
  ];

  defaultNavigation: FuseNavigationItem[] = [
    
    
    
    {
      id: "marketplace",
      title: "Opportunités de financement",
      subtitle: "",
      type: "basic",
      link: "/marketplace/loans",
      icon: "heroicons_outline:search",
      
    },
    {
      id: "marketplace",
      title: "Mes propositions",
      subtitle: "",
      type: "basic",
      link: "/proposals",
      icon: "heroicons_outline:document",
      
    },





  /*  
  
  {
      id: "smilecheck",
      title: "DASHBOARD",
      subtitle: "",
      type: "group",
      icon: "heroicons_outline:chart-pie",
      children: [
        {
          id: "dashboard",
          title: "Dashboard",
          type: "basic",
          link: "/dashboard",
          icon: "heroicons_outline:chart-pie",
          permission: SecService.permissions.ROLE_VISUALISATION,
        },
      ],
    },

    ,
    //Virement
    {
        id: "smilecheckweb-viements",
        title: "VIREMENTS",
        subtitle: "",
        type: "group",
        icon: "heroicons_outline:document-download",
        permission: SecService.permissions.ROLE_VIREMENT, //CHARG_SALAIRE
        children: [
            {
              id: "chargerSalaire",
              title: "Enregistrer virement",
              type: "basic",
              icon: "heroicons_outline:arrow-circle-down",
              link: "/enregistrementVirements",
              permission: SecService.permissions.ROLE_VIREMENT , //CHARG_SALAIRE
            },
        ]
    },

    {
      id: "smilecheckweb-administration",
      title: "Gestion clients",
      subtitle: "",
      type: "group",
      icon: "heroicons_outline:home",
      children: [
        {
          id: "pages",
          title: "Clients particuliers",
          type: "collapsable",
          icon: "heroicons_outline:user-group",
          permission: SecService.permissions.ROLE_ADMIN,
          children: [
            {
              id: "compte-particulier",
              title: "Ouverture de compte",
              type: "basic",
              icon: "heroicons_outline:document-add",
              link: "/compte-particulier",
              permission: SecService.permissions.ROLE_ADMIN,
            },
            {
              id: "compte-particulier2",
              title: "Demande de crédit",
              type: "basic",
              icon: "heroicons_outline:credit-card",
              link: "/compte-particulier-credit",
              permission: SecService.permissions.ROLE_ADMIN,
            },
          ],


        },
        
        {
          id: "pages",
          title: "Clients entreprises",
          type: "collapsable",
          icon: "heroicons_outline:office-building",
          permission: SecService.permissions.ROLE_ADMIN,
          children: [
            {
              id: "compte-entreprise-ouverture",
              title: "Ouverture de compte",
              type: "basic",
              icon: "heroicons_outline:document-add",
              link: "/tpme-ouverture",
              permission: SecService.permissions.ROLE_ADMIN,
            },
            {
              id: "compte-entreprise-pret",
              title: "Demande de crédit",
              type: "basic",
              icon: "heroicons_outline:currency-dollar",
              link: "/pret-tpme",
              permission: SecService.permissions.ROLE_ADMIN,
            },
          ],


        },



      ],
    },

    {
      id: "smilecheckweb-parametre",
      title: "PARAMETRAGE",
      subtitle: "",
      type: "group",
      icon: "heroicons_outline:home",
      permission: SecService.permissions.ROLE_ADMIN,
      children: [
        {
          id: "smilecheckweb-support",
          title: "ADMINISTRATEUR",
          subtitle: "",
          type: "collapsable",
          icon: "heroicons_outline:shield-check",
          permission: SecService.permissions.ROLE_ADMIN,
          children: [
            {
              id: "formConfiguration",
              title: "Parametrages Services",
              type: "basic",
              //    icon : 'heroicons_outline:support',
              link: "/formConfiguration",
              permission: SecService.permissions.ROLE_ADMIN,
            }
        ]}
      ]
    }
  */
  ];
  user: User;

  private _navigation: ReplaySubject<Navigation> =
    new ReplaySubject<Navigation>(1);

  /**
   * Constructor
   */
  constructor(
    private _httpClient: HttpClient,
    private _userService: UserService
  ) {
    this._userService.user$.subscribe((user: User) => {
      this.user = user;
      if (user) {
        this.get(); //recuperer les menus sur lesquels le user peut naviguer
      }
    });
  }

  // -----------------------------------------------------------------------------------------------------
  // @ Accessors
  // -----------------------------------------------------------------------------------------------------

  /**
   * Getter for navigation
   */
  get navigation$(): Observable<Navigation> {
    return this._navigation.asObservable();
  }

  // -----------------------------------------------------------------------------------------------------
  // @ Public methods
  // -----------------------------------------------------------------------------------------------------

  /**
   * Get all navigation data
   */
  get(): Observable<Navigation> {
    return new Observable((observer) => {
      // filter for user
    //  console.log("user", this.user);
      let items: FuseNavigationItem[] = [];

      // Check if user exists and has roles
      if (!this.user || !this.user.roles || this.user.roles.length === 0) {
        items = this.noRolesNavigation;
      } else {
        this._getAuthorizedItems(
          this.defaultNavigation,
          this.user.roles,
          items
        );
      }

      // construct navigation Menu
      const navigation = {
        default: items && items.length > 0 ? items : this.noRolesNavigation,
      } as Navigation;
    //  console.log(navigation);

      observer.next(navigation);
      observer.complete();
      this._navigation.next(navigation);
    });
  }
  /**
   * Recupérer les menus sur les quels l'utilisateur peut naviguer selon ses rôles
   * @param navigation
   * @param roles
   * @param authorizedNavigation
   */
  private _getAuthorizedItems(
    navigation: FuseNavigationItem[],
    roles: string[],
    authorizedNavigation: FuseNavigationItem[]
  ) {
    for (const item of navigation) {

      if (
        item.id == "home") {
        authorizedNavigation.push(item);
        continue;
      }

      if (
        item.id == "marketplace") {
        authorizedNavigation.push(item);
        continue;
      }

      if (
        item.id == "support") {
        authorizedNavigation.push(item);
        continue;
      }
      if (
        
        (item.type === "basic" &&
          item.permission &&
          roles.includes(item.permission))
      ) {
        authorizedNavigation.push(item);
        continue;
      }

      if (
        (item.type === "aside" ||
          item.type === "collapsable" ||
          item.type === "group") &&
        item.children
      ) {
        const newChildren: FuseNavigationItem[] = [];
        this._getAuthorizedItems(item.children, roles, newChildren);
        if (newChildren.length > 0) {
          const newItem = cloneDeep(item);
          newItem.children = newChildren;
          authorizedNavigation.push(newItem);
        }
      }
    }
  }
}
