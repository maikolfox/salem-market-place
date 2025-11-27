module.exports = function (plop) {
    plop.setGenerator('angular-module', {
        description: 'Créer un module Angular complet avec composant, service, routing, etc.',
        prompts: [
            {
                type: 'input',
                name: 'moduleName',
                message: 'Nom du module (ex: Agence, User, Product) :'
            }
        ],
        actions: [
            // Fichiers principaux du module
            {
                type: 'add',
                path: 'src/app/modules/admin/{{kebabCase moduleName}}/{{kebabCase moduleName}}.module.ts',
                templateFile: 'plop-templates/angular-module/module.ts.hbs'
            },
            {
                type: 'add',
                path: 'src/app/modules/admin/{{kebabCase moduleName}}/{{kebabCase moduleName}}.routing.ts',
                templateFile: 'plop-templates/angular-module/routing.ts.hbs'
            },
            {
                type: 'add',
                path: 'src/app/modules/admin/{{kebabCase moduleName}}/{{kebabCase moduleName}}.guards.ts',
                templateFile: 'plop-templates/angular-module/guards.ts.hbs'
            },

            // Fichiers dans le dossier `{{kebabCase moduleName}}/`

            {
                type: 'add',
                path: 'src/app/modules/admin/{{kebabCase moduleName}}/{{kebabCase moduleName}}/{{kebabCase moduleName}}.component.ts',
                templateFile: 'plop-templates/angular-module/component.ts.hbs'
            },
            {
                type: 'add',
                path: 'src/app/modules/admin/{{kebabCase moduleName}}/{{kebabCase moduleName}}/{{kebabCase moduleName}}.component.html',
                templateFile: 'plop-templates/angular-module/component.html.hbs'
            },

            {
                type: 'add',
                path: 'src/app/modules/admin/{{kebabCase moduleName}}/{{kebabCase moduleName}}/{{kebabCase moduleName}}.service.ts',
                templateFile: 'plop-templates/angular-module/service.ts.hbs'
            },
            {
                type: 'add',
                path: 'src/app/modules/admin/{{kebabCase moduleName}}/{{kebabCase moduleName}}/{{kebabCase moduleName}}.types.ts',
                templateFile: 'plop-templates/angular-module/types.ts.hbs'
            },
            {
                type: 'add',
                path: 'src/app/modules/admin/{{kebabCase moduleName}}/{{kebabCase moduleName}}/{{kebabCase moduleName}}.resolver.ts',
                templateFile: 'plop-templates/angular-module/resolver.ts.hbs'
            },


            // Dossier `list/`
            {
                type: 'add',
                path: 'src/app/modules/admin/{{kebabCase moduleName}}/{{kebabCase moduleName}}/list/list.component.ts',
                templateFile: 'plop-templates/component/list/list.component.ts.hbs'
            },
            {
                type: 'add',
                path: 'src/app/modules/admin/{{kebabCase moduleName}}/{{kebabCase moduleName}}/list/list.component.html',
                templateFile: 'plop-templates/component/list/list.component.html.hbs'
            },
            //Ajout de route dans app.routing
            {
                type: 'modify',
                path: 'src/app/app.routing.ts',
                pattern: /(const appRoutes: Route\[\] = \[)/g,
                template: `$1\n  { \n    path: "{{kebabCase moduleName}}",\n    data: { breadcrumb: "{{pascalCase moduleName}}" },\n    loadChildren: () =>\n      import('app/modules/admin/{{kebabCase moduleName}}/{{kebabCase moduleName}}.module').then(\n        (m) => m.{{pascalCase moduleName}}Module\n      ),\n  },`
            }
        ]
    });
};
