# API Reference

Generated from `src/main/resources/openapi.yml`.

## GET `/owners`

**Summary:** `Lists pet owners`
**Parameters:**
- Name: `lastName`
  - In: `query`
  - Required: `false`
  - Schema: `{"example":"Davis","type":"string"}`
  - Description: `Last name.`
**Request Body:**
- Not Found
**Responses:**
- Status: `200`
  - Description: `Owner details found and returned.`
  - Headers:
    - Name: `ETag`
      - Description: `An ID for this version of the response.`
      - Schema: `{"type":"string"}`
  - Content:
    - Content type: `application/json`
      - Schema: `{"items":"#/components/schemas/Owner","type":"array"}`
- Status: `304`
  - Description: `Not modified.`
  - Headers:
    - Name: `ETag`
      - Description: `An ID for this version of the response.`
      - Schema: `{"type":"string"}`
  - Content:
    - Not Found
- Status: `500`
  - Description: `Server error.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`

## POST `/owners`

**Summary:** `Adds a pet owner`
**Parameters:**
- Not Found
**Request Body:**
- Description: `The pet owner`
- Required: `true`
- Content:
  - Content type: `application/json`
    - Schema: `#/components/schemas/OwnerFields`
**Responses:**
- Status: `201`
  - Description: `The pet owner was successfully added.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/Owner`
- Status: `400`
  - Description: `Bad request.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`
- Status: `500`
  - Description: `Server error.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`

## DELETE `/owners/{ownerId}`

**Summary:** `Delete an owner by ID`
**Parameters:**
- Name: `ownerId`
  - In: `path`
  - Required: `true`
  - Schema: `{"example":1,"format":"int32","minimum":0,"type":"integer"}`
  - Description: `The ID of the owner.`
**Request Body:**
- Not Found
**Responses:**
- Status: `200`
  - Description: `Owner details found and returned.`
  - Headers:
    - Name: `ETag`
      - Description: `An ID for this version of the response.`
      - Schema: `{"type":"string"}`
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/Owner`
- Status: `304`
  - Description: `Not modified.`
  - Headers:
    - Name: `ETag`
      - Description: `An ID for this version of the response.`
      - Schema: `{"type":"string"}`
  - Content:
    - Not Found
- Status: `400`
  - Description: `Bad request.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`
- Status: `404`
  - Description: `Owner  not found.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`
- Status: `500`
  - Description: `Server error.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`

## GET `/owners/{ownerId}`

**Summary:** `Get a pet owner by ID`
**Parameters:**
- Name: `ownerId`
  - In: `path`
  - Required: `true`
  - Schema: `{"example":1,"format":"int32","minimum":0,"type":"integer"}`
  - Description: `The ID of the pet owner.`
**Request Body:**
- Not Found
**Responses:**
- Status: `200`
  - Description: `Owner details found and returned.`
  - Headers:
    - Name: `ETag`
      - Description: `An ID for this version of the response.`
      - Schema: `{"type":"string"}`
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/Owner`
- Status: `304`
  - Description: `Not modified.`
  - Headers:
    - Name: `ETag`
      - Description: `An ID for this version of the response.`
      - Schema: `{"type":"string"}`
  - Content:
    - Not Found
- Status: `400`
  - Description: `Bad request.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`
- Status: `404`
  - Description: `Owner not found.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`
- Status: `500`
  - Description: `Server error.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`

## PUT `/owners/{ownerId}`

**Summary:** `Update a pet owner's details`
**Parameters:**
- Name: `ownerId`
  - In: `path`
  - Required: `true`
  - Schema: `{"example":1,"format":"int32","minimum":0,"type":"integer"}`
  - Description: `The ID of the pet owner.`
**Request Body:**
- Description: `The pet owner details to use for the update.`
- Required: `true`
- Content:
  - Content type: `application/json`
    - Schema: `#/components/schemas/OwnerFields`
**Responses:**
- Status: `200`
  - Description: `Update successful.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/Owner`
- Status: `400`
  - Description: `Bad request.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`
- Status: `404`
  - Description: `Owner not found.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`
- Status: `500`
  - Description: `Server error.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`

## POST `/owners/{ownerId}/pets`

**Summary:** `Adds a pet to an owner`
**Parameters:**
- Name: `ownerId`
  - In: `path`
  - Required: `true`
  - Schema: `{"example":1,"format":"int32","minimum":0,"type":"integer"}`
  - Description: `The ID of the pet owner.`
**Request Body:**
- Description: `The details of the new pet.`
- Required: `true`
- Content:
  - Content type: `application/json`
    - Schema: `#/components/schemas/PetFields`
**Responses:**
- Status: `201`
  - Description: `The pet was successfully added.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/Pet`
- Status: `400`
  - Description: `Bad request.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`
- Status: `404`
  - Description: `Pet or Owner not found.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`
- Status: `500`
  - Description: `Server error.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`

## GET `/owners/{ownerId}/pets/{petId}`

**Summary:** `Get a pet by ID`
**Parameters:**
- Name: `ownerId`
  - In: `path`
  - Required: `true`
  - Schema: `{"example":1,"format":"int32","minimum":0,"type":"integer"}`
  - Description: `The ID of the pet owner.`
- Name: `petId`
  - In: `path`
  - Required: `true`
  - Schema: `{"example":1,"format":"int32","minimum":0,"type":"integer"}`
  - Description: `The ID of the pet.`
**Request Body:**
- Not Found
**Responses:**
- Status: `200`
  - Description: `Pet details found and returned.`
  - Headers:
    - Name: `ETag`
      - Description: `An ID for this version of the response.`
      - Schema: `{"type":"string"}`
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/Pet`
- Status: `304`
  - Description: `Not modified.`
  - Headers:
    - Name: `ETag`
      - Description: `An ID for this version of the response.`
      - Schema: `{"type":"string"}`
  - Content:
    - Not Found
- Status: `400`
  - Description: `Bad request.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`
- Status: `404`
  - Description: `Owner or pet not found.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`
- Status: `500`
  - Description: `Server error.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`

## PUT `/owners/{ownerId}/pets/{petId}`

**Summary:** `Update a pet's details`
**Parameters:**
- Name: `ownerId`
  - In: `path`
  - Required: `true`
  - Schema: `{"example":1,"format":"int32","minimum":0,"type":"integer"}`
  - Description: `The ID of the pet owner.`
- Name: `petId`
  - In: `path`
  - Required: `true`
  - Schema: `{"example":1,"format":"int32","minimum":0,"type":"integer"}`
  - Description: `The ID of the pet.`
**Request Body:**
- Description: `The pet details to use for the update.`
- Required: `true`
- Content:
  - Content type: `application/json`
    - Schema: `#/components/schemas/PetFields`
**Responses:**
- Status: `204`
  - Description: `Update successful.`
  - Headers:
    - Not Found
  - Content:
    - Not Found
- Status: `400`
  - Description: `Bad request.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`
- Status: `404`
  - Description: `Pet not found for this owner.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`
- Status: `500`
  - Description: `Server error.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`

## POST `/owners/{ownerId}/pets/{petId}/visits`

**Summary:** `Adds a vet visit`
**Parameters:**
- Name: `ownerId`
  - In: `path`
  - Required: `true`
  - Schema: `{"example":1,"format":"int32","minimum":0,"type":"integer"}`
  - Description: `The ID of the pet owner.`
- Name: `petId`
  - In: `path`
  - Required: `true`
  - Schema: `{"example":1,"format":"int32","minimum":0,"type":"integer"}`
  - Description: `The ID of the pet.`
**Request Body:**
- Description: `The details of the new vet visit.`
- Required: `true`
- Content:
  - Content type: `application/json`
    - Schema: `#/components/schemas/VisitFields`
**Responses:**
- Status: `201`
  - Description: `The vet visit was successfully added.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/Visit`
- Status: `400`
  - Description: `Bad request.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`
- Status: `404`
  - Description: `Pet not found for this owner.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`
- Status: `500`
  - Description: `Server error.`
  - Headers:
    - Not Found
  - Content:
    - Content type: `application/json`
      - Schema: `#/components/schemas/ProblemDetail`

Endpoint count: 9
Not Found count: 39
