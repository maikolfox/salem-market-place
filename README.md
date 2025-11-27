### Deploy online


### Start the proxy server foxy-server
```



lcp --proxyUrl https://marketplace.business-salem.com/api/ --origin http://localhost:4201 --credentials --port 8011


```

##Execution de plop :

Depuis la racine , saisir la commande npx plop , puis saisir le nom du module

```
PLOP TEMPLATE FILE

plop-templates/
├── angular-module/
│   ├── module.ts.hbs
│   ├── routing.ts.hbs
│   ├── guards.ts.hbs
│   ├── service.ts.hbs
│   ├── types.ts.hbs
│   ├── resolver.ts.hbs
│   ├── component.ts.hbs
│   ├── component.html.hbs
│   ├── component.scss.hbs
│   └── component/
│       ├── list/
│       │   ├── list.component.ts.hbs
│       │   ├── list.component.html.hbs
│       │   └── list.component.scss.hbs

PLOP FOLDER STRUCTURE OUTPUT

moduleName/
├── moduleName.module.ts
├── moduleName.routing.ts
├── moduleName.guards.ts
├── moduleName/
│   │── list/
│   │   ├── list.component.ts
│   │   ├── list.component.html
│   │   └── list.component.scss
│   │── moduleName.component.ts
│   │── moduleName.component.html
│   │── moduleName.component.scss
│   |── moduleName.types.ts
│   |── moduleName.resolver.ts
│   |── moduleName.service.ts

```

deploiement sur s3

npm run build

aws s3 sync ./dist/salem_business s3://marketplace-business-salem-bucket/ --delete --profile business-salem