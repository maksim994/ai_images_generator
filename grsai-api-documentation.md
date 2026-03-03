# API Documentation

## Node information

### Host (Global)

`https://grsaiapi.com`

### Host (China)

`https://grsai.dakka.com.cn`

### Use method

Use **Host + Path**, for example:

`https://grsai.dakka.com.cn/v1/draw/nano-banana`

------------------------------------------------------------------------

## Support Gemini official API format

Replace the base address with the **Grsai** address, and change the
model name from `gemini-2.5-flash-image` to `nano-banana-fast`.

### URL example

`https://grsai.dakka.com.cn/v1beta/models/nano-banana-fast:streamGenerateContent`

------------------------------------------------------------------------

## Nano Banana API

-   **Method:** `POST`
-   **Path:** `/v1/draw/nano-banana`
-   **Response:** `stream` or `callback`

### Request headers

``` json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer apikey"
}
```

### Request parameters (JSON)

``` json
{
  "model": "nano-banana",
  "prompt": "A beautiful girl with long hair and blue eyes",
  "aspectRatio": "auto",
  "imageSize": "1K",
  "urls": [
    "https://example.com/example.png"
  ],
  "webHook": "https://example.com/callback",
  "shutProgress": false
}
```

### Parameter description

#### `model` (required)

-   **Type:** `string`
-   **Example:** `"nano-banana"`
-   **Supported models:**
    -   `nano-banana-2`
    -   `nano-banana-fast`
    -   `nano-banana`
    -   `nano-banana-pro`
    -   `nano-banana-pro-vt`
    -   `nano-banana-pro-cl`
    -   `nano-banana-pro-vip`
    -   `nano-banana-pro-4k-vip`

#### `urls` (optional)

-   **Type:** `array`
-   **Description:** Reference image URL or Base64

#### `prompt` (required)

-   **Type:** `string`
-   **Description:** Prompt text

#### `aspectRatio` (optional)

Supported values:

`auto` (default), `1:1`, `16:9`, `9:16`, `4:3`, `3:4`, `3:2`, `2:3`,
`5:4`, `4:5`, `21:9`

#### `imageSize` (optional)

-   Supported models: `nano-banana-2`, `nano-banana-pro`
-   Supported sizes: `1K` (default), `2K`, `4K`
-   Higher resolution increases generation time

#### `webHook` (optional)

-   Callback URL for progress and result
-   Default response type: stream
-   If set, result is sent via POST to callback URL
-   To return ID immediately for polling, set `webHook` to `"-1"`

#### `shutProgress` (optional)

-   **Type:** `boolean`
-   Default: `false`
-   If `true`, returns only final result

------------------------------------------------------------------------

## webHook result

``` json
{
  "code": 0,
  "msg": "success",
  "data": {
    "id": "id"
  }
}
```

------------------------------------------------------------------------

## Stream / Callback Response Format

``` json
{
  "id": "xxxxx",
  "results": [
    {
      "url": "https://example.com/example.png",
      "content": "A beautiful girl with long hair and blue eyes"
    }
  ],
  "progress": 100,
  "status": "succeeded",
  "failure_reason": "",
  "error": ""
}
```

------------------------------------------------------------------------

## Get result API

-   **Method:** `POST`
-   **Path:** `/v1/draw/result`

### Request

``` json
{
  "id": "xxxxx"
}
```

### Response

``` json
{
  "code": 0,
  "data": {
    "id": "xxxxx",
    "results": [
      {
        "url": "https://example.com/example.png",
        "content": "A beautiful girl with long hair and blue eyes"
      }
    ],
    "progress": 100,
    "status": "succeeded",
    "failure_reason": "",
    "error": ""
  },
  "msg": "success"
}
```
