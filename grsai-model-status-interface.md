# Model Status Interface

## Hosts

### Host (Global)

`https://grsaiapi.com`

### Host (China)

`https://grsai.dakka.com.cn`

------------------------------------------------------------------------

## Get Credit Balance Interface

-   **Method:** `GET`
-   **Path:** `/client/common/getCredits?apikey=sk-xxxxxx`
-   **Response:** `JSON`

### Request Parameters

-   **apikey**
    -   Replace `sk-xxxxxx` with your specific API key.

------------------------------------------------------------------------

## Return Result (JSON)

``` json
{
  "code": 0,
  "data": {
    "credits": 10000
  },
  "msg": "success"
}
```

------------------------------------------------------------------------

## Response Parameter Description

### `code`

-   **Type:** `number`
-   **Example:** `0`
-   **Description:** Status code

### `msg`

-   **Type:** `string`
-   **Example:** `"success"`
-   **Description:** Status information

### `data`

-   **Type:** `object`
-   **Description:** Data object

### `data.credits`

-   **Type:** `number`
-   **Example:** `10000`
-   **Description:** Current credit balance
