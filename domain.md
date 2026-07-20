## Domain Layer



This folder contains aggregate roots, entities and value objects. An aggregate root is the only entity that external objects can interact with, ensuring that all business rules and invariants are enforced.



### Examples:



#### Single Table

Any table that has no relations.

Table Name: Listing

Folder Structure: domain/aggregates/ListingAggregate/Listing.ts



#### Parent-Child Tables

Tables that have a one-to-many relationship.

Table Name: Order (Parent) (Aggregate Root)

Table Name: OrderItem (Child) (Entity)



Folder Structure:



Order File: domain/aggregates/OrderAggregate/Order.ts
OrderItem File: domain/aggregates/OrderAggregate/OrderItem.ts


In the above "Parent-Child Tables" example, the "OrderItem" entity can only be accessed through "Order" aggregate root.

