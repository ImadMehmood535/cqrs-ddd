## Application Layer



This folder contains use cases and application logic.



### Feature based Implementation



#### Example



Module: Product



Feature: Add/Create Product



Folder Structure:



Request: modules/product/features/createproduct/CreateProductRequest.ts
Response: modules/product/features/createproduct/CreateProductResponse.ts
Service: modules/product/features/createproduct/CreateProductService.ts



Folder hierarchy:



* modules

  * product

    * features

      * createproduct

        * CreateProductRequest.ts
        * CreateProductResponse.ts
        * CreateProductService.ts
      * changeproduct

        * ChangeProductRequest.ts
        * ChangeProductResponse.ts
        * ChangeProductService.ts
  * user

    * features

      * createuser

        * CreateUserRequest.ts
        * CreateUserResponse.ts
        * CreateUserService.ts



### Note



This folder can also contains some other classes or components that are specific to "Application Layer" or can be used in "API" layer.

